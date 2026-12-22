/**
 * What the moth has on its wings, big enough to read: the program, what every line of it did, and what
 * you can do now. It hangs right of the gate on two ropes from over the picture: a sheet of paper with the eyes
 * and the question, under it the program on the same dark planks as in every house, then the pebbles on their
 * ledge, and a slip with what happened. For the next question all of it is hauled up and comes down again.
 * Nothing ever lies over the program, and its letters shrink until all of it fits.
 */
import './wings.css'
import { Keys } from '../stage/keys'
import { hanging, peg, rope, sheet } from '../stage/paper'

const WORD = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(and|as|break|class|continue|def|del|elif|else|except|for|from|if|import|in|is|not|or|pass|return|try|while|with)\b|\b(True|False|None|\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|([^\s\w]+)/g
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e }
/** A line of a program in the colours the stage gives it. */
export function inked(line: string): Node[] {
  const out: Node[] = []; let at = 0
  for (const m of line.matchAll(WORD)) {
    if (m.index > at) out.push(document.createTextNode(line.slice(at, m.index)))
    out.push(el('span', m[1] ? 'w-str' : m[2] ? 'w-key' : m[3] ? 'w-num' : m[4] ? 'w-fn' : m[5] ? '' : 'w-op', m[0])); at = m.index + m[0].length
  }
  out.push(document.createTextNode(line.slice(at))); return out
}
/** Tab and Backspace in front of the words move four spaces at a time, like in an editor. */
function indent(e: KeyboardEvent, f: HTMLInputElement): void {
  const at = f.selectionStart ?? 0, lead = /^ */.exec(f.value)![0].length, put = (n: number): void => { e.preventDefault(); f.value = ' '.repeat(n) + f.value.slice(lead); const c = Math.max(n, at + n - lead); f.setSelectionRange(c, c) }
  if (e.key === 'Tab') put(e.shiftKey ? Math.max(0, Math.ceil(lead / 4) * 4 - 4) : Math.floor(lead / 4) * 4 + 4)
  else if (e.key === 'Backspace' && at === f.selectionEnd && at > 0 && at <= lead && !e.metaKey && !e.altKey) put(Math.max(0, lead - (at % 4 || 4)))
}
/** Words with `code` in them. */
const mixed = (text: string): Node[] => text.split('`').map((t, i) => (i % 2 ? el('code', '', t) : document.createTextNode(t)))

/** A key and what it does. Without `run` it's only a word, and nothing to click on. */
export interface Press { key: string; label: string; run?(): void }

/** How the ropes with everything on them go up, and come down again: they stretch a little when they stop, and swing out. H: as high as the picture */
const UP = (H: number): [Keyframe[], KeyframeAnimationOptions] => [[{ transform: 'none' }, { transform: `translateY(${-H}px)` }], { duration: 300, easing: 'cubic-bezier(.5, 0, .85, .5)', fill: 'forwards' }]
const DOWN = (H: number, delay: number): [Keyframe[], KeyframeAnimationOptions] => [[{ transform: `translateY(${-H}px)`, easing: 'cubic-bezier(.3, .5, .4, 1)' }, { transform: 'translateY(1.1%) rotate(.42deg)', offset: 0.5, easing: 'ease-in-out' }, { transform: 'translateY(-.35%) rotate(-.26deg)', offset: 0.7, easing: 'ease-in-out' }, { transform: 'translateY(.1%) rotate(.11deg)', offset: 0.86, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 760, delay, fill: 'backwards' }]

export class Wings {
  readonly el = el('div', 'wings')
  /** the line that's being written */
  field: HTMLInputElement | null = null
  /** all that hangs on the two ropes */
  private rack = el('div', 'w-rack')
  private paper = el('div', 'w-paper')
  private dots = el('div', 'w-eyes')
  private question = el('p', 'w-ask')
  private given = el('p', 'w-given')
  private sign = el('div', 'w-sign')
  private prog = el('div', 'w-prog')
  private picks = el('div', 'w-picks')
  private slip = el('div', 'w-slip')
  private word = el('p', 'w-told')
  private still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches
  private keys = new Keys(this.still)
  private rows: HTMLElement[] = []
  private notes = new Map<number, { set: string; out: string[] }>()
  /** the ropes are on their way already, everything else that changes now comes down with them */
  private going = false
  private size = (): void => this.fit()

  constructor() {
    this.word.setAttribute('role', 'status')
    for (const e of [this.paper, this.sign, this.slip]) e.innerHTML = '<svg aria-hidden="true"></svg>'
    this.paper.append(this.dots, this.question, this.given); this.sign.append(this.prog); this.slip.append(this.word)
    this.rack.append(this.paper, this.sign, this.picks, this.slip); this.keys.el.classList.add('w-keys'); this.el.append(this.rack, this.keys.el)
    document.body.append(this.el); addEventListener('resize', this.size)
    requestAnimationFrame(() => this.el.classList.add('in'))
  }
  /** Whatever hangs there is hauled up before something else is asked. Called before anything on it changes. */
  private next(): void {
    if (this.going) return
    this.going = true; setTimeout(() => { this.going = false }, 0); this.rack.classList.add('on')
    if (this.still()) return
    const H = innerHeight * 1.1, was = this.question.childNodes.length > 0
    if (was) { const old = this.rack.cloneNode(true) as HTMLElement, f = old.querySelector('input'); if (f && this.field) f.value = this.field.value; old.setAttribute('aria-hidden', 'true'); old.querySelector('.w-told')?.removeAttribute('role'); old.classList.add('old'); this.el.append(old); void old.animate(...UP(H)).finished.then(() => old.remove()) }
    this.rack.animate(...DOWN(H, was ? 240 : 0))
  }
  /** One painted eye for every eye, open or shut, and the one that looks at you now is the biggest. */
  eyes(all: number, shut: number, name: string): void {
    if (this.dots.childElementCount !== all + 1) this.dots.replaceChildren(...Array.from({ length: all }, () => el('i')), el('span'))
    ;[...this.dots.children].forEach((e, i) => { if (i === all) e.textContent = name; else e.className = i < shut ? 'shut' : i === shut ? 'now' : '' })
    this.dots.setAttribute('aria-label', `${name}: ${all - shut} of ${all} eyes open`)
  }
  ask(text: string): void { if (text !== this.asked) { this.next(); this.asked = text; this.question.replaceChildren(...mixed(text)) } this.fit() }
  private asked = ''
  /** What happened, on a slip under the program. The one before drops off. */
  tell(text: string, how: 'yes' | 'no' | '' = ''): void {
    const on = this.slip.classList.contains('on'), same = on && this.said === text
    if (on && !same && !this.going && !this.still()) { const old = this.slip.cloneNode(true) as HTMLElement; old.style.cssText = `position:absolute;left:${this.slip.offsetLeft}px;top:${this.slip.offsetTop}px;width:${this.slip.offsetWidth}px`; old.setAttribute('aria-hidden', 'true'); old.firstElementChild!.nextElementSibling?.removeAttribute('role'); this.rack.append(old); void old.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.4 }, { transform: 'translate(1.5em, 9em) rotate(7deg)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5, 0, .9, .7)', fill: 'forwards' }).finished.then(() => old.remove()) }
    this.said = text; this.word.className = `w-told ${how}`; this.word.replaceChildren(...mixed(text)); this.slip.classList.toggle('on', !!text); this.slip.classList.toggle('yes', how === 'yes')
    if (text && !same && !this.still()) this.slip.animate([{ transform: 'translateY(-1.1em) rotate(-1.2deg)', opacity: 0 }, { transform: 'translateY(.18em) rotate(.5deg)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 300, delay: on ? 90 : 0, fill: 'backwards', easing: 'ease-out' })
    this.fit()
  }
  private said = ''

  /** The program. `wrong` is a line that's crossed out, with an empty one under it to write on. */
  show(code: string, o: { wrong?: number; given?: string } = {}): void {
    this.next(); this.notes.clear(); this.rows = []; this.field = null; this.picks.replaceChildren(); this.tell('')
    this.given.replaceChildren(...(o.given ? mixed(o.given) : []))
    this.prog.replaceChildren(...code.split('\n').flatMap((line, i) => {
      const row = el('div', 'w-row'), text = el('code'), note = el('span', 'w-note')
      text.append(...inked(line)); if (!line) text.textContent = ' '
      row.append(text, note); this.rows.push(row)
      if (o.wrong !== i + 1) return [row]
      row.classList.add('crossed')
      const mine = el('div', 'w-row mine'), f = (this.field = el('input', 'w-field'))
      f.type = 'text'; f.spellcheck = false; f.autocomplete = 'off'; f.setAttribute('autocapitalize', 'off'); f.setAttribute('autocorrect', 'off'); f.setAttribute('aria-label', 'The right line'); f.placeholder = 'write it right'
      // the spaces in front are the player's too: sometimes they're what is wrong
      f.value = line.match(/^ */)![0]; f.addEventListener('keydown', e => indent(e, f)); mine.append(f); return [row, mine]
    }))
    this.fit()
  }
  /** The line that runs now, or none. */
  line(n: number | null): void { this.rows.forEach((r, i) => r.classList.toggle('now', i + 1 === n)) }
  /** What a line did: gave a name a value, or put out a lamp. */
  note(line: number, o: { set?: string; out?: string }): void {
    const n = this.notes.get(line) ?? { set: '', out: [] }; this.notes.set(line, n)
    if (o.set) n.set = o.set
    if (o.out && !n.out.includes(o.out)) n.out.push(o.out)
    const at = this.rows[line - 1]?.querySelector('.w-note'); at?.classList.remove('later'); if (at) at.replaceChildren(...(n.set ? [el('b', 'set', n.set)] : []), ...(n.out.length ? [el('b', 'out', `${n.out.join(' ')} out`)] : []))
  }
  /** What will be written behind the lines later is there from the start, only not to be seen, so nothing moves when it comes. */
  keep(list: { line: number; set?: string; out?: string }[]): void { for (const n of list) this.note(n.line, n); this.fit(); this.wipe() }
  wipe(): void { this.notes.clear(); for (const r of this.rows) r.querySelector('.w-note')?.classList.add('later'); this.line(null) }
  /** Three pebbles on a ledge, with a value on each. */
  stones(name: string, values: readonly string[], pick: (n: number) => void): void {
    const sign = el('code', 'w-name'); sign.append(el('b', '', `${name} =`)); this.picks.replaceChildren(sign, ...values.map((v, i) => {
      const b = el('button', 'w-stone'); b.type = 'button'; b.tabIndex = -1; b.append(el('span', 'cap', String(i + 1)), el('code', '', v)); b.addEventListener('pointerdown', e => { e.preventDefault(); pick(i) }); return b
    })); this.fit()
  }
  used(n: number, how: 'now' | 'dull' | ''): void { this.picks.querySelectorAll('.w-stone').forEach((b, i) => { if (i === n) b.className = `w-stone ${how}`; else b.classList.remove('now') }) }
  press(list: Press[]): void { this.keys.set(list.map(p => ({ key: p.key.split(' ').join('+'), label: p.label, run: () => p.run?.() }))) }
  hush(): void { this.next(); this.asked = ''; this.question.replaceChildren(); this.given.replaceChildren(); this.prog.replaceChildren(); this.picks.replaceChildren(); this.tell(''); this.keys.set([]); this.rows = []; this.field = null }
  /** The biggest letters with which everything still fits. A line that would need small ones is folded instead, the way an editor does. */
  private fit(): void {
    const most = Math.min(34, innerHeight * 0.041), fits = (f: number): boolean => { this.el.style.setProperty('--code', `${f}px`); return this.prog.scrollWidth <= this.prog.clientWidth + 1 && this.rack.scrollHeight <= this.rack.clientHeight + 1 }
    search: for (const [fold, least] of [[false, 18], [true, 11]] as const) { this.prog.classList.toggle('folded', fold); for (let f = most; f >= least; f -= 1) if (fits(f)) break search }
    this.draw()
  }
  /** The papers are as big as their words, and the two ropes run from over the picture through everything that hangs on them. */
  private draw(): void {
    const u = innerHeight / 100, svg = (e: HTMLElement): SVGSVGElement => e.querySelector('svg')!, { paper, sign, picks, slip } = this, wide = paper.offsetWidth, at = [Math.min(wide * 0.13, u * 11), Math.max(wide * 0.87, wide - u * 11)], thick = u * 1.5
    svg(paper).innerHTML = hanging(wide, paper.offsetHeight, 59, u)
    const has = this.rows.length > 0; sign.classList.toggle('bare', !has)
    // under the paper they go twice round the upper beam of the sign, and from its lower one down to whatever hangs there
    const x0 = sign.offsetLeft - paper.offsetLeft, high = sign.offsetHeight, beam = parseFloat(getComputedStyle(sign).paddingTop), low = picks.childElementCount ? picks.offsetTop + picks.offsetHeight - sign.offsetTop - u : slip.classList.contains('on') ? slip.offsetTop - sign.offsetTop : 0
    svg(sign).innerHTML = has ? at.map(x => { const q = x - x0; return `${rope(q, -u * 3, 0, thick)}${rope(q - thick * 0.45, -thick * 0.2, beam * 0.98, thick)}${rope(q + thick * 0.45, -thick * 0.1, beam * 1.02, thick)}${low > high ? rope(q, high - thick * 0.3, low, thick) : ''}` }).join('') : ''
    if (slip.classList.contains('on')) { const w = slip.offsetWidth, h = slip.offsetHeight, mine = at.map(x => x - (slip.offsetLeft - paper.offsetLeft)).map((x, i) => (i ? Math.min(w - u * 3, x) : Math.max(u * 3, x))); svg(slip).innerHTML = sheet(w, h, 31, 'b', Math.max(2, u * 0.4)) + mine.map(x => peg(x, u * 0.86)).join('') }
  }
  close(): void { removeEventListener('resize', this.size); this.keys.set([]); this.el.classList.remove('in'); if (!this.still()) this.rack.animate(...UP(innerHeight * 1.1)); setTimeout(() => this.el.remove(), 420) }
}
