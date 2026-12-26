/**
 * The place where code is written. There is no box and no gutter: it is light
 * on a wall, thrown there by your lamp. CodeMirror does the typing, this file
 * decides what may be touched, what Enter means and where every letter is on
 * the screen, so the flame can walk on it.
 */
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentLess, indentMore } from '@codemirror/commands'
import { java } from '@codemirror/lang-java'
import { python } from '@codemirror/lang-python'
import { bracketMatching, HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { Annotation, Compartment, EditorSelection, EditorState, Prec, StateEffect, StateField, type Extension, type Range } from '@codemirror/state'
import { Decoration, type DecorationSet, drawSelection, EditorView, keymap, tooltips, WidgetType } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import type { Lang } from '../engine/types'
import { chalk, setLight } from './chalk'
import { edgeOf } from './edge'
import { FACE, LETTER, NUMBERS } from './plan'
import { typed } from './typed'

export interface Span {
  /** 1-based line, 0-based columns, end not included */
  line: number
  c0: number
  c1: number
}

/** A part of the code the player fills in. `wide` is how many letters it looks like while it's empty. dial: it isn't typed but turned: the at-th word of so many stands there, and on says it's this one's turn. */
export interface Hole extends Span {
  wide?: number
  dial?: { at: number; of: number; on: boolean }
}

/** Something shown on the code: a whole line, or columns c0..c1 of it. */
export type Mark = Partial<Span> & { line: number; class: string }

/**
 * A new line begins right under the one above it, and one step further in after a `:` or a `{`. Nothing else moves it: an editor that lines the next
 * line up with a bracket somebody forgot to close pushes it to the right, and a beginner then hunts for a mistake they never made.
 */
function newLine(view: EditorView, lang: Lang | undefined): boolean {
  const { state } = view, { from, to } = state.selection.main, line = state.doc.lineAt(from), last = state.doc.lineAt(to)
  const before = line.text.slice(0, from - line.from), after = last.text.slice(to - last.from), edge = /^\s*/.exec(before)![0]
  // What stands in quotes or in a note opens nothing.
  const code = before.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '_').replace(lang === 'java' ? /\/\/.*/ : /#.*/, '').trimEnd()
  const opens = /[:{]$/.test(code) && !/["']/.test(code), under = `\n${edge}${opens ? state.facet(indentUnit) : ''}`, closes = opens && /^\s*\}/.test(after)
  // The rest of the line goes along, without the spaces that stood between the two.
  const gap = before.trim() ? /^ */.exec(after)![0].length : 0
  view.dispatch({ changes: { from, to: to + gap, insert: closes ? `${under}\n${edge}` : under }, selection: { anchor: from + under.length }, scrollIntoView: true, userEvent: 'input' })
  return true
}

/** `:` ends an `else` or an `elif`: it goes back to where its `if` starts (edge.ts). */
function joins(view: EditorView, from: number, to: number, text: string, lang: Lang | undefined): boolean {
  if (text !== ':' || (lang ?? 'python') !== 'python' || view.state.field(holesField)) return false
  const { doc } = view.state, line = doc.lineAt(from), before = line.text.slice(0, from - line.from)
  if (to > line.to || line.text.slice(to - line.from).trim()) return false
  const at = edgeOf(Array.from({ length: line.number - 1 }, (_, i) => doc.line(i + 1).text), before), was = before.search(/\S/)
  if (at === null) return false
  view.dispatch({ changes: [{ from: line.from, to: line.from + was, insert: ' '.repeat(at) }, { from, to, insert: ':' }], selection: { anchor: from - was + at + 1 }, scrollIntoView: true, userEvent: 'input.type' })
  return true
}

export interface EditorOptions {
  code?: string
  lang?: Lang
  /** only these parts can change; Tab goes to the next one */
  holes?: Hole[]
  /** Enter on a single line runs it instead of starting a second one */
  enterRuns?: boolean
  /** quotes and brackets close themselves */
  closing?: boolean
  fixed?: boolean
  label?: string
  onChange?(code: string): void
  /** the cursor went somewhere else, and nothing was written */
  onMove?(): void
  onRun?(): void
  onLeave?(): void
}

const ink = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.modifier], class: 'c-key' },
  { tag: [t.string, t.special(t.string), t.character], class: 'c-str' },
  { tag: [t.number, t.integer, t.float], class: 'c-num' },
  { tag: [t.bool, t.null, t.atom, t.self], class: 'c-num' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.standard(t.variableName)], class: 'c-fn' },
  { tag: [t.definition(t.variableName), t.function(t.definition(t.variableName)), t.className, t.definition(t.className), t.typeName], class: 'c-def' },
  { tag: [t.lineComment, t.blockComment, t.comment], class: 'c-note' },
  { tag: [t.operator, t.punctuation, t.paren, t.squareBracket, t.brace, t.separator, t.derefOperator], class: 'c-op' },
])

const setMarks = StateEffect.define<Range<Decoration>[]>()
const marks = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, tr) {
    value = value.map(tr.changes)
    for (const e of tr.effects) if (e.is(setMarks)) value = Decoration.set(e.value, true)
    return value
  },
  provide: f => EditorView.decorations.from(f),
})

interface Open {
  from: number
  to: number
  wide: number
  dial?: Hole['dial']
}
const setHoles = StateEffect.define<Open[] | null>()
/** set by the game, not by the player's hands */
const fromGame = Annotation.define<boolean>()

/** The parts that may change, kept in step while the text around them grows. */
const holesField = StateField.define<Open[] | null>({
  create: () => null,
  update(value, tr) {
    for (const e of tr.effects) if (e.is(setHoles)) return e.value
    if (!value || !tr.docChanged) return value
    return value.map(h => ({ ...h, from: tr.changes.mapPos(h.from, -1), to: tr.changes.mapPos(h.to, 1) }))
  },
})

const onlyHoles = EditorState.transactionFilter.of(tr => {
  const holes = tr.startState.field(holesField)
  if (!holes || tr.effects.some(e => e.is(setHoles)) || tr.annotation(fromGame)) return tr
  if (tr.docChanged) {
    let ok = true
    tr.changes.iterChanges((a, b, _c, _d, text) => {
      if (text.lines > 1 || !holes.some(h => a >= h.from && b <= h.to)) ok = false
    })
    if (!ok) return []
  } else if (tr.selection && holes.length) {
    // The cursor lives in the gaps: a click beside them goes to the nearest one, an arrow key to the next, so typing always lands somewhere.
    const { anchor, head } = tr.selection.main, was = tr.startState.selection.main.head
    const at = (p: number) => holes.find(h => p >= h.from && p <= h.to), clip = (p: number, h: Open) => Math.max(h.from, Math.min(h.to, p)), own = at(anchor)
    if (own && own === at(head)) return tr
    if (own && anchor !== head) return [tr, { selection: EditorSelection.range(anchor, clip(head, own)) }]
    const here = at(was)
    if (here && !tr.isUserEvent('select.pointer')) {
      // one step over the edge goes on to the next gap. A jump to the end of the line only goes to the end of this gap.
      const { doc } = tr.startState, jump = Math.abs(head - was) > 1 && doc.lineAt(head).number === doc.lineAt(was).number
      const next = jump ? null : head > was ? holes.find(h => h.from > here.to) : holes.findLast(h => h.to < here.from)
      return [tr, { selection: { anchor: next ? (head > was ? next.from : next.to) : clip(head, here) } }]
    }
    const near = holes.reduce((a, b) => (Math.abs(clip(head, b) - head) < Math.abs(clip(head, a) - head) ? b : a))
    return [tr, { selection: { anchor: clip(head, near) } }]
  }
  return tr
})
/** how much room is before and behind a word on its strip, in letters */
export const SIDE = 0.75
/** Room on a strip where a word is missing: a little before the word, and behind it as much as the strip is still empty. So it never shrinks, and it only grows when the word is longer. */
class Room extends WidgetType {
  constructor(readonly wide: number, readonly end: boolean) {
    super()
  }
  override eq(other: Room): boolean {
    return other.wide === this.wide && other.end === this.end
  }
  /** a click on the bare wood of a gap is a click into that gap (left alone, the editor doesn't hear it) */
  override ignoreEvent(): boolean {
    return false
  }
  toDOM(): HTMLElement {
    const el = document.createElement('span')
    el.className = 'c-room'
    el.style.paddingLeft = `${this.wide}ch`
    el.dataset.room = String(this.wide)
    if (this.end) el.dataset.end = 'yes'
    return el
  }
}
const room = (h: Open): number => Math.max(0, h.wide - (h.to - h.from))
/** how much of the strip is before the word and behind it. A word on a dial lies in the middle, one that is typed begins on the left */
const before = (h: Open): number => SIDE + (h.dial ? room(h) / 2 : 0), after = (h: Open): number => SIDE + room(h) / (h.dial ? 2 : 1)
/** a letter that stands right beside a strip keeps a little away from its edge. (A bracket or a quote is thin and has that air already.) */
const air = (s: EditorState, at: number): number => (/\w/.test(s.sliceDoc(Math.max(0, at), at + 1)) ? 0.4 : 0)
const holeMarks = EditorView.decorations.compute([holesField, 'doc'], state =>
  Decoration.set(
    (state.field(holesField) ?? []).flatMap(h => [
      Decoration.widget({ widget: new Room(air(state, h.from - 1) + before(h), false), side: -1 }).range(h.from),
      Decoration.widget({ widget: new Room(after(h) + air(state, h.to), true), side: 1 }).range(h.to),
    ]),
    true,
  ),
)

export class Editor {
  readonly view: EditorView
  private locked = new Compartment()
  private closing = new Compartment()
  private tongue = new Compartment()
  private opts: EditorOptions

  constructor(parent: HTMLElement, opts: EditorOptions = {}) {
    this.opts = opts
    this.view = new EditorView({ parent, state: this.fresh(opts) })
    this.pages()
    if (opts.holes) this.holes(opts.holes)
  }

  private fresh(opts: EditorOptions): EditorState {
    const run = () => {
      this.opts.onRun?.()
      return true
    }
    const extensions: Extension[] = [
      history(),
      drawSelection({ cursorBlinkRate: 1100 }),
      this.closing.of(opts.closing ? closeBrackets() : []),
      this.tongue.of(tongueOf(opts.lang ?? 'python')),
      this.locked.of([EditorState.readOnly.of(!!opts.fixed), EditorView.editable.of(!opts.fixed)]),
      indentUnit.of('    '),
      EditorState.tabSize.of(4),
      bracketMatching(),
      syntaxHighlighting(ink),
      marks,
      chalk,
      holesField,
      onlyHoles,
      holeMarks,
      tooltips({ position: 'fixed' }),
      EditorView.contentAttributes.of({
        'aria-label': opts.label ?? 'Your code',
        spellcheck: 'false',
        autocorrect: 'off',
        autocapitalize: 'off',
        translate: 'no',
        'data-gramm': 'false',
      }),
      Prec.highest(
        keymap.of([
          { key: 'Mod-Enter', run },
          { key: 'Ctrl-Enter', run },
          {
            key: 'Enter',
            run: view => {
              if (performance.now() < this.deaf) return true
              // In a program with gaps Enter goes to the next one that is still empty, and when none is, it runs.
              if (view.state.field(holesField)) return this.nextEmpty() || run()
              if (this.opts.enterRuns && view.state.doc.lines === 1) return run()
              // Nobody begins with an empty line on purpose, and everybody's first line is line 1.
              return !view.state.doc.length || newLine(view, this.opts.lang)
            },
            shift: view => performance.now() < this.deaf || !view.state.doc.length || newLine(view, this.opts.lang),
          },
          { key: 'Tab', run: view => (view.state.field(holesField) ? this.nextHole(1) || true : indentMore(view)), shift: view => (view.state.field(holesField) ? this.nextHole(-1) || true : indentLess(view)) },
          { key: 'ArrowDown', run: () => this.lineHole(1) },
          { key: 'ArrowUp', run: () => this.lineHole(-1) },
          {
            key: 'Escape',
            run: () => {
              this.opts.onLeave?.()
              return true
            },
          },
        ]),
      ),
      keymap.of([...(opts.closing ? closeBracketsKeymap : []), ...defaultKeymap, ...historyKeymap]),
      EditorView.inputHandler.of((view, from, to, text) => joins(view, from, to, text, this.opts.lang)),
      EditorView.scrollHandler.of((view, range) => { if (this.page.rows) this.turn(view.state.doc.lineAt(range.head).number); return !!this.page.rows }),
      EditorView.updateListener.of(u => {
        if (u.selectionSet && !u.docChanged) this.opts.onMove?.()
        if (!u.docChanged || u.transactions.every(tr => tr.annotation(fromGame))) return
        this.deaf = 0
        typed(u.changes)
        this.opts.onChange?.(this.code)
      }),
    ]
    return EditorState.create({ doc: opts.code ?? '', extensions })
  }

  get code(): string {
    return this.view.state.doc.toString()
  }

  /** A whole program can be longer than its board. So many lines are seen at once, and one is so high. It only moves by whole lines, so none is ever cut through. rows 0: everything is there */
  page = { rows: 0, row: 0, counts: false }
  /** the first line that can be seen */
  get top(): number { return this.page.rows ? Math.round(this.view.scrollDOM.scrollTop / this.page.row) + 1 : 1 }
  /** Just so far that this line can be seen. */
  private turn(line: number): void {
    const { rows, row } = this.page, to = Math.max(1, line - rows + 1, Math.min(this.top, line))
    if (to !== this.top) this.view.scrollDOM.scrollTop = (to - 1) * row
  }
  /** The line somebody writes in can be seen, also after the window has got another size. */
  see(): void { if (this.page.rows) this.turn(this.view.state.doc.lineAt(this.view.state.selection.main.head).number) }
  private pages(): void {
    const el = this.view.scrollDOM; let rest = 0
    el.addEventListener('wheel', e => {
      const { rows, row } = this.page; if (!rows) return
      e.preventDefault(); rest += e.deltaMode ? e.deltaY * row : e.deltaY
      const n = Math.trunc(rest / row); if (n) { rest -= n * row; el.scrollTop = (this.top - 1 + n) * row }
    }, { passive: false })
    // whatever the browser scrolls by itself ends on a whole line too
    el.addEventListener('scroll', () => { const { rows, row } = this.page; if (rows && Math.abs(el.scrollTop - (this.top - 1) * row) > 1) el.scrollTop = (this.top - 1) * row })
  }

  /** Put text on the wall. Not something the player typed. */
  write(code: string, holes: Hole[] | null = null): void {
    this.swapped = true
    this.view.dispatch({ changes: { from: 0, to: this.view.state.doc.length, insert: code }, annotations: fromGame.of(true), effects: setHoles.of(null) })
    this.holes(holes)
    this.unlit = new Map()
    this.mark([])
  }

  private swapped = false
  /** Has the game put another program here since somebody asked last? */
  rewritten(): boolean { const was = this.swapped; this.swapped = false; return was }

  holes(spans: Hole[] | null): void {
    const doc = this.view.state.doc
    const at = spans?.map(s => {
      const line = doc.line(s.line)
      return { from: line.from + s.c0, to: line.from + s.c1, wide: s.wide ?? 3, dial: s.dial }
    })
    this.view.dispatch({ effects: setHoles.of(at ?? null) })
    this.view.dom.parentElement?.classList.toggle('gaps', !!at)
    this.view.dom.parentElement?.classList.toggle('turns', !!at?.some(h => h.dial))
    if (at?.[0]) this.view.dispatch({ selection: EditorSelection.range(at[0].from, at[0].to) })
  }

  /** How many letters its widest line takes, with the room on the strips. */
  get cols(): number {
    const { doc } = this.view.state, holes = this.view.state.field(holesField) ?? []
    let most = 1
    for (let n = 1; n <= doc.lines; n++) {
      const l = doc.line(n)
      most = Math.max(most, holes.filter(h => h.from >= l.from && h.to <= l.to).reduce((all, h) => all + 2 * SIDE + room(h) + air(this.view.state, h.from - 1) + air(this.view.state, h.to), l.length))
    }
    return most
  }

  /** The gaps in a line: from which to which column, how many letters of empty strip are before and behind the word, and how much bare wood to its left and right belongs to it. */
  gaps(line: number): { c0: number; c1: number; before: number; after: number; left: number; right: number; dial?: Hole['dial'] }[] {
    const { state } = this.view, l = state.doc.line(line)
    return (this.view.state.field(holesField) ?? []).filter(h => h.from >= l.from && h.to <= l.to).map(h => ({ c0: h.from - l.from, c1: h.to - l.from, before: before(h), after: after(h), left: h.from > l.from ? air(state, h.from - 1) : 0, right: air(state, h.to), dial: h.dial }))
  }
  /** How wide a piece of a line is, in letters, with the room on the strips. */
  span(line: number, c0: number, c1: number): number {
    return this.gaps(line).reduce((all, g) => all + (g.c0 >= c0 && g.c0 < c1 ? g.left + g.before : 0) + (g.c1 > c0 && g.c1 <= c1 ? g.after + g.right : 0), c1 - c0)
  }

  /** How wide a letter is on the page, in dots, and how many of them fit on the board. */
  get letter(): number { return parseFloat(getComputedStyle(this.view.contentDOM).fontSize) * LETTER }
  get most(): number { return this.view.scrollDOM.clientWidth / this.letter - (FACE.left + (this.page.counts ? NUMBERS.wide : 0) + FACE.right * 0.2) / LETTER }

  /** Is there a gap with nothing in it? */
  get gap(): boolean {
    return this.filled.some(text => !text.trim())
  }

  /** What stands in the gaps now, in order. */
  get filled(): string[] {
    return (this.view.state.field(holesField) ?? []).map(h => this.view.state.sliceDoc(h.from, h.to))
  }

  /** The gap Enter goes to: the next empty one behind the cursor, or else the first empty one of all. */
  nextEmpty(): boolean {
    const holes = this.view.state.field(holesField) ?? [], at = this.view.state.selection.main.head
    const empty = holes.filter(h => !this.view.state.sliceDoc(h.from, h.to).trim() && !(at >= h.from && at <= h.to)), next = empty.find(h => h.from > at) ?? empty[0]
    if (next) this.view.dispatch({ selection: EditorSelection.cursor(next.from), scrollIntoView: true })
    return !!next
  }
  /** Would Enter go to another gap now? */
  get more(): boolean {
    const holes = this.view.state.field(holesField) ?? [], at = this.view.state.selection.main.head
    return holes.some(h => !this.view.state.sliceDoc(h.from, h.to).trim() && !(at >= h.from && at <= h.to))
  }

  private nextHole(way: 1 | -1): boolean {
    const holes = this.view.state.field(holesField)
    if (!holes || holes.length < 2) return false
    const at = this.view.state.selection.main.head
    const now = holes.findIndex(h => at >= h.from && at <= h.to)
    const next = holes[now + way]
    if (!next) return false
    this.view.dispatch({ selection: EditorSelection.range(next.from, next.to) })
    return true
  }

  /** An arrow down goes to the gap under this one, up to the one over it. Where no other line has one it's the next one in the same line, so an arrow always goes somewhere as long as there's another gap. */
  private lineHole(way: 1 | -1): boolean {
    const { doc, selection } = this.view.state, holes = this.view.state.field(holesField), at = selection.main.head, here = doc.lineAt(at)
    if (!holes) return false
    const far = (h: Open): number => { const l = doc.lineAt(h.from); return Math.abs(l.number - here.number) * 1000 + Math.abs(h.from - l.from - (at - here.from)) }
    const next = holes.filter(h => (doc.lineAt(h.from).number - here.number) * way > 0).sort((a, b) => far(a) - far(b))[0] ?? holes[holes.findIndex(h => at >= h.from && at <= h.to) + way]
    if (next) this.view.dispatch({ selection: EditorSelection.cursor(next.to) })
    return true
  }

  setup(opts: Partial<EditorOptions>): void {
    this.opts = { ...this.opts, ...opts }
    const effects = []
    if (opts.fixed !== undefined) effects.push(this.locked.reconfigure([EditorState.readOnly.of(opts.fixed), EditorView.editable.of(!opts.fixed)]))
    if (opts.closing !== undefined) effects.push(this.closing.reconfigure(opts.closing ? [closeBrackets(), keymap.of(closeBracketsKeymap)] : []))
    if (opts.lang) effects.push(this.tongue.reconfigure(tongueOf(opts.lang)))
    this.view.dispatch({ effects })
  }

  lock(on: boolean): void {
    this.setup({ fixed: on })
  }

  private deaf = 0
  /** The code is there to be written now. An Enter in the first moment, before anything is typed, was meant for the screen before. */
  settle(ms = 600): void {
    this.deaf = performance.now() + ms
  }

  /** `write`: where the player goes on writing. That is the line a starter leaves empty, or else behind the last letter. */
  focus(write = false): void {
    this.view.focus()
    if (!write) return
    const doc = this.view.state.doc
    let at = doc.length
    for (let n = doc.lines; n > 0; n--) if (/^ +$/.test(doc.line(n).text)) at = doc.line(n).to
    this.view.dispatch({ selection: { anchor: at } })
  }

  /** The line where one types goes to this word: behind the last letter of its gap, or right behind the word. In a program with gaps and none in that line it stays where it is. */
  goTo(line: number, span?: readonly [number, number]): void {
    const { state } = this.view, l = state.doc.line(Math.min(line, state.doc.lines)), from = span ? Math.min(l.to, l.from + span[0] - 1) : l.from, to = span ? Math.min(l.to, l.from + span[1] - 1) : l.to, all = state.field(holesField)
    const far = (h: { from: number; to: number }): number => Math.max(h.from - to, from - h.to, 0), gap = all?.filter(h => h.from >= l.from && h.to <= l.to).sort((a, b) => far(a) - far(b))[0]
    if (gap || !all) this.view.dispatch({ selection: EditorSelection.cursor(gap ? gap.to : to) })
  }
  /** The letters have another size or another place on the page now, so the chalk under them moves along. */
  moved(): void { this.view.plugin(chalk)?.later() }
  /** On the sign the letters from here on stand so many letters further to the right, because the line where one types is in front of them. The chalk under them goes along. */
  makesRoom(at: { line: number; col: number } | null, letters: number): void {
    const c = this.view.plugin(chalk), now = at && { ...at, letters }; if (!c || (c.open?.line === now?.line && c.open?.col === now?.col)) return
    c.open = now; c.later()
  }

  private marked: Mark[] = []
  private unlit: ReadonlyMap<number, number> = new Map()
  /** The lines nobody has walked, and how dark each of them is, from 1 to 3 (untaken.ts). They stay like that whatever else gets marked, until another program hangs here. */
  get dim(): ReadonlyMap<number, number> { return this.unlit }
  set dim(lines: ReadonlyMap<number, number>) { this.unlit = lines; this.mark(this.marked) }

  /** Underline parts of the text: where a moth sits, which line is running. */
  mark(list: Mark[]): void {
    const own = new Set(list.flatMap(m => (m.c0 === undefined ? [m.line] : []))), all: Mark[] = [...[...this.unlit].flatMap(([line, how]) => (own.has(line) ? [] : [{ line, class: how < 3 ? `l-dim d${how}` : 'l-dim' }])), ...list]
    this.marked = list
    const doc = this.view.state.doc
    const ranges: Range<Decoration>[] = []
    const light = new Map<number, string>()
    for (const m of all) {
      if (m.line < 1 || m.line > doc.lines) continue
      const line = doc.line(m.line)
      if (m.c0 === undefined) {
        ranges.push(Decoration.line({ class: m.class }).range(line.from))
        light.set(m.line, `${light.get(m.line) ?? ''} ${m.class}`.trim())
      }
      else {
        const from = Math.min(line.to, line.from + m.c0)
        const to = Math.min(line.to, line.from + (m.c1 ?? m.c0 + 1))
        if (to > from) ranges.push(Decoration.mark({ class: m.class }).range(from, to))
      }
    }
    this.view.dispatch({ effects: [setMarks.of(ranges.sort((a, b) => a.from - b.from)), setLight.of(light)] })
  }

  /** Bring a line into the part of a long program that can be seen. */
  async reveal(line: number): Promise<void> {
    const doc = this.view.state.doc
    if (line < 1 || line > doc.lines) return
    const box = this.box(line)
    const seen = this.view.scrollDOM.getBoundingClientRect()
    if (box && box.y0 >= seen.top - 1 && box.y1 <= seen.bottom + 1) return
    this.view.dispatch({ effects: EditorView.scrollIntoView(doc.line(line).from, { y: 'center' }) })
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
  }

  /** Where a piece of a line is on the screen, in CSS pixels. */
  box(line: number, c0 = 0, c1?: number): { x0: number; x1: number; y0: number; y1: number } | null {
    const doc = this.view.state.doc
    if (line < 1 || line > doc.lines) return null
    const l = doc.line(line)
    const a = this.view.coordsAtPos(Math.min(l.to, l.from + c0), 1)
    const b = this.view.coordsAtPos(Math.min(l.to, l.from + (c1 ?? l.length)), -1)
    if (!a || !b) return null
    return { x0: a.left, x1: Math.max(a.left, b.right), y0: a.top, y1: a.bottom }
  }

  lineText(line: number): string {
    const doc = this.view.state.doc
    return line >= 1 && line <= doc.lines ? doc.line(line).text : ''
  }

  /** What stands under a point on the screen, for asking about it. */
  wordAt(x: number, y: number): { line: number; c0: number; c1: number; text: string } | null {
    const pos = this.view.posAtCoords({ x, y })
    if (pos === null) return null
    const line = this.view.state.doc.lineAt(pos)
    const word = this.view.state.wordAt(pos)
    if (word) return { line: line.number, c0: word.from - line.from, c1: word.to - line.from, text: this.view.state.sliceDoc(word.from, word.to) }
    const text = this.view.state.sliceDoc(pos, Math.min(line.to, pos + 1))
    return text.trim() ? { line: line.number, c0: pos - line.from, c1: pos - line.from + 1, text } : null
  }

  destroy(): void {
    this.view.destroy()
  }
}

function tongueOf(lang: Lang): Extension {
  if (lang === 'java') return java()
  if (lang === 'python') return python()
  return []
}
