/**
 * The stage: everything that hangs in front of the city while code is read,
 * written and run. The building with the answer stands on the left, the code
 * hangs over the dark street on the right, because the dark ahead is where you
 * write. Between them a column of night windows. Over the code runs a rope from
 * the building, with the order slip and the lanterns on it.
 *
 * This file owns the parts and where they go. What happens on it is decided by
 * floor.ts, and how a run looks by perform.ts.
 */
import { Editor, type EditorOptions } from './editor'
import { MOTHS, mothOf } from '../engine/explain/moths'
import { mothSvg } from '../moth/draw'
import { flyIn, flyOff } from '../moth/lands'
import type { Seat } from '../world/life/moth/perch'
import { BESIDE, Flame } from './flame'
import { Nights } from './nights'
import { Picture } from './picture'
import { Keys } from './keys'
import { between, seedOf, sheet, words } from './paper'
import { lay, type Spot } from './lay'
import type { Written } from '../world/writing'
import { written } from './written'
import { Fold } from './fold'
import { CHAIN, EDGE, FACE, LETTER, letters, LINE, NUMBERS, plan, TIGHT, whole, type Need, type Plan, type Rect } from './plan'
import type { Keep } from './room'
import { Say } from './say'
import { Wire } from './wire'

export { plan, type Plan, type Rect } from './plan'

/** A board with letters on it, in dots of the page: its left upper corner, how big the letters are, how wide it is, how high a line is, how far in the first letter is, how wide one is, and how many lines have room. */
export interface Boarding {
  x: number
  y: number
  wide: number
  high: number
  size: number
  row: number
  /** from the upper edge of the face down to the first line */
  top: number
  left: number
  letter: number
  rows: number
  paper: { x: number; y: number; wide: number; high: number } | null
}

export interface Prompt {
  key: string
  label: string
  run(): void
}

/** The town's moths that one sees well on dark wood: a white one with black dots, a yellow one, a pure white one (the grey ones of the night are lost there). The same mistake always brings the same one. */
const KIND = [0, 2, 1] as const, kindOf = (species: string): number => KIND[Math.max(0, MOTHS.findIndex(m => m.id === species)) % KIND.length]!

export class Stage {
  readonly el = document.createElement('div')
  readonly wire: Wire
  readonly picture: Picture
  readonly nights: Nights
  readonly flame: Flame
  readonly editor: Editor
  /** the line that is being worked out right now */
  readonly fold = new Fold()
  readonly owner: Say
  readonly glim: Say
  readonly code = document.createElement('div')
  private slip = document.createElement('div')
  private slipWords = document.createElement('div')
  private keys = new Keys(() => this.el.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches)
  private scrapEl: HTMLElement | null = null
  /** what this floor needs: sizes are settled once for all of it, so nothing on the stage ever jumps */
  private need: Need = { lines: 3, cols: 24 }
  plan: Plan = plan(innerWidth, innerHeight)
  /** a whole program is being written, not one floor's */
  private big = false
  get whole(): boolean {
    return this.big
  }
  onScrap?: () => void
  /** the sizes are different now: the camera has to know */
  onPlan?: () => void
  /** somebody speaks and there is nothing to write yet, so you look at them */
  listening = false

  constructor(parent: HTMLElement, opts: EditorOptions = {}) {
    this.el.className = 'stage'
    parent.append(this.el)
    this.wire = new Wire(this.el)
    this.wire.onNew = () => { if (this.runs && !this.slip.classList.contains('away')) this.slipAway(true) }
    this.picture = this.wire.picture = new Picture(this.el)
    this.nights = new Nights(this.el)
    this.slip.className = 'slip'
    this.slip.hidden = true
    this.slipWords.className = 'words'
    this.slip.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), this.slipWords)
    this.slip.firstElementChild!.setAttribute('class', 'sheet')
    this.el.append(this.slip)
    this.code.className = 'code'
    this.el.append(this.code)
    this.editor = new Editor(this.code, opts)
    this.picture.code = () => this.editor.code
    this.flame = new Flame(this.el)
    // as long as its words hang there it stays where it is: at the line it talks about, and under a whole program down on the beam
    this.flame.follow(this.editor, n => (this.glim.up ? { x: this.flame.x, y: this.flame.y } : this.home(n)))
    this.mothEl.className = 'on-line'
    this.el.append(this.mothEl)
    this.owner = new Say(this.el)
    this.glim = new Say(this.el)
    this.el.append(this.keys.el)
    this.keys.onBoard = () => { this.corner(); if (this.scrapEl) this.pin() } // with the hands off the code there are more keys, and a note makes room for them
    this.fit()
  }

  /** Lay everything out again for the size of the window. */
  fit(w = innerWidth, h = innerHeight): void {
    const p = (this.plan = plan(w, h, this.need, this.big))
    this.el.style.setProperty('--u', `${p.u}px`)
    this.el.style.setProperty('--words', `${p.words}px`)
    this.paint()
    const put = (el: HTMLElement, r: Rect): void => {
      el.style.left = `${r.x0}px`
      el.style.top = `${r.y0}px`
      el.style.width = `${r.x1 - r.x0}px`
      el.style.height = `${r.y1 - r.y0}px`
    }
    put(this.code, p.text)
    this.picture.place(p.over)
    this.wire.el.style.left = `${p.wire.x0}px`
    this.wire.el.style.top = `${p.wire.y0}px`
    this.nights.el.style.left = `${p.nights.x0}px`
    this.nights.el.style.top = `${p.nights.y0}px`
    this.nights.size(p.nights.x1 - p.nights.x0, Math.max(14.5, p.u * (this.big ? 2.35 : 1.95)))
    // as far from the edges as [M] Map in the street, whose place it takes (game/ferry.css)
    this.keys.el.style.bottom = `${Math.max(EDGE, p.h * 0.013)}px`
    this.corner()
    this.flame.resize()
    this.flame.size = Math.max(20, this.codeSize() * 1.36)
    this.flame.top = this.plan.text.y0
    this.sheets()
    this.pin()
    this.onPlan?.()
  }

  /** Make room for a whole program, or go back to a floor's few lines. */
  wide(on: boolean): void {
    this.big = on
    this.el.classList.toggle('wide', on)
    this.fit()
  }

  /** All the code this floor will show, and the biggest answer: the sign, the letters and the camera are made for that, and never change size under the hand. */
  expect(need: Need): void {
    this.need = need
    this.fit()
  }

  /** The board the letters are painted on and the paper with the order, in dots of the page. The sign in the street is built to this (game/sign.ts). */
  board(): Boarding {
    const size = this.codeSize(), { text } = this.plan, s = this.slip, row = size * this.line, high = text.y1 - text.y0, rows = this.rows(size)
    return {
      x: text.x0, y: text.y0, wide: text.x1 - text.x0, high, size, row, left: size * (FACE.left + (this.big ? NUMBERS.wide : 0)), letter: size * LETTER, rows, top: (high - rows * row) / 2,
      paper: s.hidden || !this.job || s.classList.contains('away') ? null : { x: s.offsetLeft, y: s.offsetTop, wide: s.offsetWidth, high: s.offsetHeight },
    }
  }
  /** Where the numbers of the lines stand on the page of a whole program. What went wrong is told with them, so no paper lies on one. */
  get numbers(): Rect | null {
    if (!this.big) return null
    const b = this.board(), y = b.y + b.top
    return { x0: b.x, y0: y, x1: b.x + b.left - b.size * (FACE.left + NUMBERS.gap), y1: y + b.row * Math.min(b.rows, this.editor.code.split('\n').length) }
  }
  /** So many lines have their plank. The longest program of this floor fits, so nothing moves while somebody writes. */
  private rows(size: number): number {
    if (this.big) return Math.max(3, Math.floor((this.plan.text.y1 - this.plan.text.y0 - size * 0.7) / (size * TIGHT) + 0.02))
    // (more than the board has room for: it would run out over the frame at the top and at the bottom)
    const all = this.editor?.view.state.doc.lines ?? 1, most = Math.max(3, Math.floor((this.plan.text.y1 - this.plan.text.y0 - size * 0.7) / (size * LINE) + 0.02))
    return all > most ? most : Math.max(this.need.lines, all)
  }
  /** how high a line is, in letters */
  private get line(): number { return this.big ? TIGHT : LINE }
  /** something about the board or the paper is different now */
  onBoard?: () => void
  /** What stands on the board right now, for the world to paint. */
  written(): Written { return written(this.editor, this.fold) }
  /** The world paints the letters on the planks, so the page doesn't show its own. */
  painted(on: boolean): void { this.el.classList.toggle('painted', on) }
  /** Will values hang beside the order? */
  get lit(): boolean { return this.big || !!this.need.lamps }
  /** The board hangs there on the screen now (its four corners), so the letters and the order go along. */
  layOn(corners: readonly Spot[]): void {
    const b = this.board(), m = lay({ x: b.x, y: b.y, wide: b.wide, high: b.high }, corners)
    if (m === this.laid) return
    this.laid = m
    for (const el of [this.code, this.slip, this.nights.el, this.wire.el]) { el.style.transformOrigin = m ? `${-el.offsetLeft}px ${-el.offsetTop}px` : ''; el.style.transform = m ?? '' }
  }
  private laid: string | null = null

  /** Whoever writes more than anybody expected gets smaller letters, so it all stays on the sign. */
  private codeSize(): number {
    // (a longer line than anybody expected makes the letters smaller in steps, not with every key)
    if (this.big) return whole(this.plan, this.need.lines, Math.max(this.need.cols, Math.ceil((this.editor?.cols ?? 1) / 8) * 8))
    return letters(this.plan, this.editor?.view.state.doc.lines ?? 1, this.editor?.cols ?? 1)
  }

  /** How big the letters are, and where the first line begins: as much wood over the program as under it. */
  private paint(): void {
    const size = this.codeSize()
    this.el.style.setProperty('--code', `${size}px`)
    const rows = this.rows(size), row = size * this.line
    this.el.style.setProperty('--over', `${(this.plan.text.y1 - this.plan.text.y0 - rows * row) / 2}px`)
    this.el.style.setProperty('--high', `${rows * row}px`)
    if (!this.editor) return
    const long = !this.big && this.editor.view.state.doc.lines > rows; this.el.classList.toggle('long', long)
    this.editor.page = { rows: this.big || long ? rows : 0, row, counts: this.big }; if (long) this.editor.see(); this.editor.moved()
  }

  /** The code has more or longer lines than before. */
  regrow(): void {
    this.paint()
    this.flame.size = Math.max(20, this.codeSize() * 1.36)
    this.editor.view.requestMeasure()
    this.onBoard?.()
  }

  private sheets(): void {
    const p = this.plan
    if (!this.slip.hidden) {
      // the sheet is as wide as its words
      const most = p.slip.x1 - p.slip.x0, words = document.createRange()
      this.slip.style.transform = '' // (measured flat on the page)
      this.slip.style.width = `${most}px`
      const like = this.slipWords.querySelector<HTMLElement>('.like'), em = parseFloat(getComputedStyle(this.slipWords).fontSize)
      words.selectNodeContents(this.slipWords.querySelector('.job') ?? this.slipWords)
      const lines = [...words.getClientRects()], pad = em * 2.6 + (like ? like.offsetWidth + em * 1.3 + 2 : 0)
      const wide = !lines.length ? most : Math.min(most, Math.max(...lines.map(r => r.right)) - Math.min(...lines.map(r => r.left)) + pad)
      this.slip.style.left = `${this.big || this.need.lamps ? p.slip.x0 : (p.slip.x0 + p.slip.x1 - wide) / 2}px`
      this.slip.style.top = `${p.slip.y0}px`
      this.slip.style.width = `${wide}px`
      this.slip.style.transform = this.laid ?? ''
    }
    const busy = !this.slip.hidden && !(this.slip.classList.contains('away') && (this.gone || !this.onBoard)) // (as long as it's on its way up the values stay beside it)
    const { wire, sign, u } = p, paper = this.slip.hidden ? 0 : this.slip.offsetLeft + this.slip.offsetWidth - wire.x0 + u * 2
    if (this.big) this.wire.place(wire.x1 - wire.x0, wire.y1 - wire.y0, p.lamp, busy ? paper : p.text.x0 + CHAIN - wire.x0, false)
    else this.wire.place(wire.x1 - wire.x0 - u * 6.5, wire.y1 - wire.y0, p.lamp, paper, !busy, [sign.x0 + CHAIN - wire.x0, sign.x1 - CHAIN - wire.x0], this.need.lamps)
    this.onBoard?.()
  }

  /** What is on the paper with the order, and what will be on it next: a new order comes after the old one has been pulled up. */
  private job: string | null = null
  private next: { text: string | null; like: string | null } = { text: null, like: null }
  /** The order for this floor has been given: it hangs over the sign, or it's pulled up while a program runs. */
  get ordered(): boolean { return !!this.job }
  /** Where the values are going to hang, as long as there's no order. Nobody's words lie there, or the first lantern would come down behind them. */
  get rope(): Rect | null { return this.need.lamps && !this.big && !this.job ? this.plan.wire : null }
  /** The order, pegged to the rope. null: it's pulled up. `like`: how it could look, as a little sign beside the words. An empty line on it is a rod with no board. */
  order(text: string | null, like: string | null = null): void {
    this.next = { text, like }; this.runs = false // (nothing runs any more: it stays, whatever hangs beside it)
    if (this.job && this.job !== text && this.onBoard) { this.job = null; this.onBoard(); return }
    this.paper()
  }
  /** The little sign beside the job, as it looks tonight. */
  like(text: string): void {
    const rows = text.split('\n')
    this.slipWords.querySelectorAll('.like i').forEach((board, i) => { const row = rows[i]?.trim() ? rows[i]! : ''; if (board.textContent !== row) board.textContent = row })
  }
  /** This light is on already: the paper with the job says so (finished.ts). */
  completed = false
  /** The words of the next order are on the paper now. */
  private paper(): void {
    const { text, like } = this.next
    this.job = text
    this.slip.hidden = !text
    if (text) {
      this.slipWords.classList.toggle('beside', !!like)
      const job = document.createElement('div'), sign = document.createElement('div')
      job.className = 'job'; sign.className = 'like'; job.append(words(text))
      for (const row of like?.split('\n') ?? []) { const rod = document.createElement('b'), board = document.createElement('i'); board.textContent = row.trim() ? row : ''; rod.append(board); sign.append(rod) }
      sign.style.minWidth = `${((this.need.like?.wide ?? 0) * 0.6 + 2.6).toFixed(2)}em` // (as wide as on any night, so the paper never changes its size)
      if (this.completed) { const done = document.createElement('div'); done.className = 'completed'; done.textContent = 'Completed'; job.append(done) }
      this.slipWords.replaceChildren(...(like ? [job, sign] : this.completed ? [job] : [words(text)]))
      this.slip.classList.remove('away')
      this.sheets()
    }
    this.sheets()
  }
  /** the paper is all the way up, behind the arm */
  private gone = false
  /** The paper is this far above its place right now, and its words go along. Behind the arm (from there up) nobody sees them. */
  hoist(up: number, arm: number, gone: boolean): void {
    const { style, hidden, offsetTop } = this.slip
    if (gone !== this.gone) { this.gone = gone; if (gone && !hidden && this.slip.classList.contains('away')) this.sheets() }
    if (hidden) return
    if (gone && !this.job) return this.paper()
    style.translate = up ? `0 ${-up.toFixed(1)}px` : ''
    style.clipPath = up ? `inset(${Math.max(0, arm - offsetTop + up).toFixed(1)}px -60px -60px -60px)` : ''
    style.visibility = gone ? 'hidden' : 'visible'
  }

  /** How far down the order hangs over the building, so nobody's words cover it. */
  get under(): number {
    return Math.max(this.picture.bottom, this.big && !this.slip.hidden ? this.plan.slip.y0 + this.slip.offsetHeight : 0)
  }

  /** While a program with values runs the order is pulled up, so the values have the whole rope. Where nobody expected any it goes when the first one comes. */
  slipAway(on: boolean): void {
    this.runs = on
    this.slip.classList.toggle('away', on && (this.big || !!this.need.lamps || this.wire.names.length > 0))
    this.sheets()
  }
  private runs = false

  /** A piece of N.'s old paper, stuck to the wall by the code. */
  scrap(o: { note: string; code?: string; /** who N. is, the first time anybody sees a note */ who?: string; /** it's no note of N.'s but a program of our own that is right already: which light it's from */ done?: number } | null): void {
    this.scrapEl?.remove()
    this.scrapEl = null
    if (!o) return
    const el = document.createElement('div')
    el.className = o.done ? 'scrap done' : 'scrap'; if (o.done) el.dataset.n = String(o.done)
    const p = document.createElement('div')
    p.className = 'words'
    if (o.done) { const head = document.createElement('b'); head.className = 'light'; head.textContent = `Light ${o.done}`; const mark = document.createElement('span'); mark.className = 'completed'; mark.textContent = 'Completed'; head.append(mark); p.append(head) }
    if (o.code) {
      const pre = document.createElement('pre')
      pre.textContent = o.code
      p.append(pre)
    }
    const note = document.createElement('div')
    note.append(words(o.note))
    const by = document.createElement('span')
    by.className = o.who ? 'by whole' : 'by'
    by.textContent = o.who ?? 'N.'
    if (o.done) note.hidden = true; else note.append(by) // at the end of the last line, or under it when that one is full
    p.append(note)
    el.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p)
    el.firstElementChild!.setAttribute('class', 'sheet')
    this.el.append(el)
    this.scrapEl = el
    this.pin()
    el.animate([{ transform: 'translateX(60px) rotate(9deg)', opacity: 0 }, { transform: 'rotate(.2deg)', opacity: 1, offset: 0.7 }, { transform: 'rotate(1.4deg)' }], { duration: 300, easing: 'ease-out' })
    el.addEventListener('pointerdown', () => this.onScrap?.())
    // Who asked for a note reads the note. Words somebody said there before make room for it
    const n = el.getBoundingClientRect()
    for (const s of [this.glim, this.owner]) { const b = s.up ? s.el.getBoundingClientRect() : null; if (b && b.left < n.right && b.right > n.left && b.top < n.bottom && b.bottom > n.top) s.hide() }
  }

  /** Which light's program lies there on its paper right now, 0 when none does. */
  get old(): number { return this.scrapEl?.classList.contains('done') ? Number(this.scrapEl.dataset.n) : 0 }

  private keysAt(): Rect { const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = this.keys.el; return { x0: x, y0: y, x1: x + w, y1: y + h } }

  /** What a note never covers: everybody's face and the lantern, and then what the town shows for this program. words: what's written on the houses behind all of this */
  clear?: () => { faces: Rect[]; things: Rect[]; words?: Rect[] }

  /** Where the keys stand: in the lower right corner, or beside the words of the town that are right behind it. Nobody can read a sign on a sign. It's only asked when another board comes up. */
  private corner(): void {
    const el = this.keys.el, { w, h } = this.plan, edge = Math.max(EDGE, h * 0.024), wide = el.offsetWidth, y0 = h - Math.max(EDGE, h * 0.013) - el.offsetHeight
    const words = (this.clear?.().words ?? []).filter(r => r.y1 > y0 - edge * 0.5 && r.y0 < h && r.x1 > 0 && r.x0 < w), air = h * 0.066 /* (the wood they're painted on goes on beside them) */, free = (right: number): boolean => right >= edge && right + wide <= w - edge && !words.some(r => w - right > r.x0 - air + 1 && w - right - wide < r.x1 + air - 1)
    el.style.right = `${[edge, ...words.flatMap(r => [w - r.x0 + air, w - r.x1 - air - wide])].filter(free).sort((a, b) => a - b)[0] ?? edge}px`
  }

  /**
   * Where a note hangs. On a floor it lies in the corner of the sign, or over the pavement where it would cover the code.
   * A whole program grows while somebody reads it: right of what is written, or under that, and only where both are full
   * it lies low over the pavement, or in a small window wherever nobody's face is. It never lies on the board with the keys, because the next one to press is on there.
   */
  pin(): void {
    const el = this.scrapEl
    if (!el) return
    const was = el.isConnected && el.style.bottom ? { x: el.offsetLeft, y: el.offsetTop } : null
    el.style.transform = 'none'
    const { u, w, h, text, front } = this.plan, corner = { right: w - text.x1 + u, bottom: h - text.y1 + u }, pre = el.querySelector('pre'), note = el.querySelector<HTMLElement>('.words > div')!
    const put = (wide: number, low: boolean, at: { left?: number; right?: number; bottom: number }, size = 1): void => {
      el.classList.toggle('low', low)
      el.style.setProperty('--s', String(size))
      note.style.width = ''
      el.style.width = `${wide}px`
      if (low && pre) {
        // the paper is as wide as what stands on it, and the words beside a program don't make it higher than the program
        const em = parseFloat(getComputedStyle(note).fontSize), most = note.offsetWidth
        el.style.width = 'max-content'
        for (const n of [12, 15, 18, 22, 27, 99]) { note.style.width = `${Math.min(most, n * em)}px`; if (n * em >= most || note.offsetHeight <= pre.offsetHeight) break }
      }
      el.style.left = at.left === undefined ? '' : `${at.left}px`
      el.style.right = at.right === undefined ? '' : `${at.right}px`
      el.style.bottom = `${at.bottom}px`
    }
    if (this.big) {
      const b = this.board(), lines = this.editor.code.split('\n'), code = Math.max(0, ...(pre?.textContent ?? '').split('\n').map(l => l.length))
      const room = b.wide - b.left - Math.max(24, ...lines.map(l => l.length)) * b.letter - u * 2.5, under = b.high - b.top - (lines.length + 1) * b.row - u * 2
      // a little smaller is better than somewhere else: here it is right beside what somebody is writing
      const beside = [1, 0.9, 0.8].some(size => { put(Math.min(u * 46, room), false, corner, size); return room >= Math.max(u * 28, code * u * 1.45 * size + u * 5.5) && el.offsetHeight <= b.high - u * 2 })
      if (!beside) {
        put(Math.min(b.wide - u * 2, code ? code * u * 1.4 + u * 34 : u * 60), true, corner)
        if (el.offsetHeight > under) {
          const free = this.clear?.() ?? { faces: [], things: [] }, { things } = free, faces = [...free.faces, this.keysAt()], sizes = [1, 0.93, 0.86, 0.8, 0.74]
          const lies = (all: Rect[], bottom: number): boolean => { const y1 = h - bottom, y0 = y1 - el.offsetHeight, x1 = front.x0 + el.offsetWidth; return !all.some(f => f.x0 < x1 + u && f.x1 > front.x0 - u && f.y0 < y1 + u && f.y1 > y0 - u) }
          const over = (size: number, bottom = u): void => put(front.x1 - front.x0, true, { left: front.x0, bottom }, size)
          const low = sizes.some(size => { over(size); return lies(faces, u) })
          if (!low) [[...faces, ...things], faces].some(all => sizes.some(size => { over(size); for (let y = u; y + el.offsetHeight < h - u; y += u) if (lies(all, y)) { over(size, y); return true } return false })) || over(0.74)
        }
      }
    } else {
      // (a program of our own is as wide as it is, and none of its lines gets broken)
      const cols = this.old ? Math.max(...(pre?.textContent ?? '').split('\n').map(l => l.length)) : 0, most = Math.min(text.x1 - text.x0, Math.max(u * 46, cols * Math.max(12.5, u * 2.35) * LETTER + u * 9))
      put(most, false, corner)
      // Where it would lie over the code, or over what is still to be written, it goes to the other side, over the pavement.
      const r = el.getBoundingClientRect(), b = this.board(), end = b.x + b.left + this.need.cols * b.letter // (a few lines stand in the middle of their sign, and not at its upper edge)
      if (r.top < b.y + b.top + b.rows * b.row && r.left < end) {
        const all = [...(this.clear?.().faces ?? []), this.keysAt()], wide = most
        const free = (size: number, bottom: number): boolean => { put(wide, false, { left: front.x0, bottom }, size); const x0 = el.offsetLeft, y0 = el.offsetTop, x1 = x0 + el.offsetWidth, y1 = y0 + el.offsetHeight; return !all.some(f => f.x0 < x1 + u * 0.6 && f.x1 > x0 - u * 0.6 && f.y0 < y1 + u * 0.6 && f.y1 > y0 - u * 0.6) }
        if (![1, 0.92, 0.85, 0.78].some(size => { for (let y = u * 1.5; y < h * 0.4; y += u * 0.5) if (free(size, y)) return true; return false })) free(1, h - this.keysAt().y0 + u)
      }
    }
    el.firstElementChild!.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(el.textContent ?? ''), 'tlr', Math.max(2, u * 0.34), between(el.querySelector<HTMLElement>('.words')!))
    el.style.transform = 'rotate(1.4deg)'
    // it was there already: then somebody moves it over, and it doesn't jump
    if (was && Math.hypot(was.x - el.offsetLeft, was.y - el.offsetTop) > 2) el.animate([{ translate: `${was.x - el.offsetLeft}px ${was.y - el.offsetTop}px` }, { translate: '0 0' }], { duration: 280, easing: 'cubic-bezier(.35, 0, .2, 1)' })
  }

  get scrapUp(): boolean {
    return !!this.scrapEl
  }

  /** A moth on the end of a line of code. */
  sitting: { line: number; species: string } | null = null
  moth(at: { line: number; species: string } | null): void {
    const same = at && this.sitting && at.line === this.sitting.line && at.species === this.sitting.species
    this.sitting = at
    const box = at && this.editor.box(at.line)
    const size = this.codeSize() * 2.3, sits = this.mothEl.querySelector(':scope > .moth:not(.off)'), far = (x: number): number => this.plan.w + size * 0.3 - x
    if (sits && !same) { sits.classList.add('off'); flyOff(sits, far(sits.getBoundingClientRect().left), size) }
    if (!at || !box || this.el.classList.contains('painted')) return // (on the painted sign a real one comes: perched)
    const x = Math.min(box.x1 + size * 0.12, this.plan.w - size)
    if (!same) this.mothEl.innerHTML = mothSvg(mothOf(at.species).wings, size)
    this.mothEl.style.transform = `translate(${x}px, ${(box.y0 + box.y1) / 2 - size * 0.5}px)`
    if (!same) flyIn(this.mothEl.firstElementChild, far(x), size)
  }
  private mothEl = document.createElement('div')
  /**
   * Where the painted moth sits (world/life/moth/perch.ts), in dots of the page from the middle of the board's upper edge. It's asked in every picture and counts lines of the code and not places on the
   * screen, so the moth is on its own line whatever moves: a program somebody turns over, a window of another size. null: none, or its line is turned away.
   */
  perched(): { name: string; seat: Seat } | null {
    const at = this.sitting; if (!at) return null
    const e = this.editor, b = this.board(), row = at.line - e.top; if (row < 0 || row >= b.rows || at.line > e.view.state.doc.lines) return null
    const text = e.lineText(at.line).trimEnd(), q = this.laid ? null : e.box(at.line), end = q && text ? q.x1 - b.x : b.left + text.length * b.letter
    // It's hardly higher than its row, so it lies on no letter of the lines over and under it. Where its own line is nearly as long as the board it gets smaller, but never so small that nobody sees it
    const size = Math.min(b.row * 1.7, Math.max(b.row * 0.9, b.wide - end - b.letter)), x = Math.min(end + b.letter * 0.8 + size / 2, b.wide - size * 0.46)
    return { name: `${at.line} ${at.species}`, seat: { x: x - b.wide / 2, y: b.top + (row + 0.5) * b.row, size, far: this.plan.w - b.x - x + size, kind: kindOf(at.species) } }
  }

  /** What can be pressed right now, on the board in the corner. */
  prompt(list: Prompt[]): void {
    this.keys.set(list)
  }

  /** Press a key by its name. */
  press(key: string): boolean {
    return this.keys.press(key)
  }

  /** Where Glim waits while you write: in the free strip left of all letters. */
  home(line = 1): { x: number; y: number } {
    const b = this.editor.box(line, 0, 1) ?? this.editor.box(line)
    const { text } = this.plan
    return b ? { x: b.x0 - this.flame.size * BESIDE, y: b.y1 - 2 } : { x: text.x0 + 40, y: text.y0 + 60 }
  }

  /** The lower beam of the sign: how far down it is, and the middle of the posts at its two ends. */
  get beam(): { y: number; left: number; right: number } {
    const { sign, text } = this.plan
    return { y: sign.y1, left: (sign.x0 + text.x0) / 2, right: (sign.x1 + text.x1) / 2 }
  }

  talkSize(): number {
    return this.plan.words * 1.08
  }

  /** The boards of the nights hang there, and under them is room for a few lines of words. In a very low window there isn't. */
  get roomy(): boolean { const b = this.nights.box, { h, words } = this.plan; return !!b && h - b.y1 > words * 7 }

  /** The board with the keys, when it's there. */
  get plate(): Rect | null { const { el } = this.keys; return el.hidden || el.offsetWidth < 3 ? null : { x0: el.offsetLeft, y0: el.offsetTop, x1: el.offsetLeft + el.offsetWidth, y1: el.offsetTop + el.offsetHeight } }

  /** What hangs or lies on the page right now, apart from the sign: nobody's words may cover it. */
  taken(): Keep[] {
    const all: Keep[] = [], add = (x: number, y: number, w: number, h: number, front = false): void => void (w > 2 && h > 2 && all.push({ x0: x, y0: y, x1: x + w, y1: y + h, front }))
    // where it ends up, not where it is while it's still swinging in
    const lies = (el: HTMLElement | null): void => { if (el && !el.hidden) add(el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight) }
    if (!this.slip.classList.contains('away')) lies(this.slip)
    for (const el of [this.keys.el, this.scrapEl]) lies(el)
    // (with the bars they hang between: a tail that went in behind them would seem to belong to one of the boards)
    const hung = this.nights.box; if (hung) add(hung.x0, hung.y0, hung.x1 - hung.x0, hung.y1 - hung.y0, !this.roomy)
    for (const el of this.el.querySelectorAll('.wire:not(.behind) .lantern .body, .wire:not(.behind) .room, .answer:not([data-held]), .album')) { const r = el.getBoundingClientRect(); add(r.left, r.top, r.width, r.height) }
    if (this.picture.up) add(this.plan.over.x0, this.plan.over.y0, this.plan.over.x1 - this.plan.over.x0, this.picture.bottom - this.plan.over.y0)
    return all
  }

  close(): void {
    this.owner.hide()
    this.glim.hide()
    this.scrap(null)
    this.moth(null)
    this.order(null)
    this.prompt([])
    this.wire.clear()
    this.picture.set(null)
    this.nights.set(0)
    this.flame.show(false)
  }

  destroy(): void {
    this.flame.stop()
    this.editor.destroy()
    this.el.remove()
  }
}
