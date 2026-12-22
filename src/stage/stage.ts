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
import { mothOf } from '../engine/explain/moths'
import { mothSvg } from '../moth/draw'
import { Flame } from './flame'
import { Nights } from './nights'
import { seedOf, sheet, words } from './paper'
import { Say } from './say'
import { Wire } from './wire'

export interface Rect {
  x0: number
  y0: number
  x1: number
  y1: number
}

export interface Plan {
  w: number
  h: number
  /** one hundredth of the stage's height, never taller than a 16:9 screen allows */
  u: number
  code: number
  /** where the camera puts the front of the building */
  front: Rect
  nights: Rect
  wire: Rect
  slip: Rect
  text: Rect
  keys: Rect
}

/**
 * Where everything goes on a screen of this size. The camera uses the same
 * numbers. `wide` is for whole programs: the order hangs over the building, the
 * lanterns get a thin strip, and the code has the rest of the height.
 */
export function plan(w: number, h: number, wide = false): Plan {
  const u = Math.min(h, w * 0.5625) / 100
  const left = w * 0.485
  const right = w - Math.max(14, w * 0.018)
  const top = wide ? h * 0.205 : h * 0.31
  const slip = wide ? { x0: w * 0.03, y0: h * 0.012, x1: w * 0.03 + Math.min(w * 0.385, u * 58), y1: top } : { x0: left + u * 10, y0: h * 0.09, x1: left + u * 10 + Math.min((right - left) * 0.52, u * 47), y1: top }
  return {
    w,
    h,
    u,
    code: wide ? Math.max(17.5, Math.min(34, u * 2.55)) : Math.max(19, Math.min(46, u * 3.35)),
    front: { x0: w * 0.03, y0: h * 0.07, x1: w * 0.415, y1: h * 0.93 },
    nights: { x0: w * 0.43, y0: h * 0.2, x1: w * 0.43 + u * 5.6, y1: h * 0.86 },
    wire: { x0: left, y0: 0, x1: right, y1: wide ? h * 0.195 : h * 0.3 },
    slip,
    text: { x0: left - u * 0.5, y0: top, x1: right, y1: h * 0.895 },
    keys: { x0: left, y0: h * 0.915, x1: right, y1: h * 0.975 },
  }
}

/** A board with letters on it, in dots of the page: its left upper corner, how big the letters are, how high a line is, how far in the first letter is, how wide one is, and how many lines and letters have room. */
export interface Boarding {
  x: number
  y: number
  size: number
  row: number
  left: number
  letter: number
  rows: number
  cols: number
  paper: { x: number; y: number; wide: number; high: number } | null
}

export interface Prompt {
  key: string
  label: string
  run(): void
}

export class Stage {
  readonly el = document.createElement('div')
  readonly wire: Wire
  readonly nights: Nights
  readonly flame: Flame
  readonly editor: Editor
  readonly owner: Say
  readonly glim: Say
  readonly aside: Say
  readonly code = document.createElement('div')
  private slip = document.createElement('div')
  private slipWords = document.createElement('div')
  private keys = document.createElement('div')
  private scrapEl: HTMLElement | null = null
  private prompts: Prompt[] = []
  plan: Plan = plan(innerWidth, innerHeight)
  /** a whole program is being written, not one floor's */
  private big = false
  onScrap?: () => void

  constructor(parent: HTMLElement, opts: EditorOptions = {}) {
    this.el.className = 'stage'
    parent.append(this.el)
    this.wire = new Wire(this.el)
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
    this.flame = new Flame(this.el)
    this.mothEl.className = 'on-line'
    this.machineEl.className = 'machine'
    this.machineEl.hidden = true
    this.el.append(this.mothEl, this.machineEl)
    this.owner = new Say(this.el)
    this.glim = new Say(this.el)
    this.aside = new Say(this.el)
    this.keys.className = 'keys'
    this.el.append(this.keys)
    this.fit()
  }

  /** Lay everything out again for the size of the window. */
  fit(w = innerWidth, h = innerHeight): void {
    const p = (this.plan = plan(w, h, this.big))
    this.el.style.setProperty('--u', `${p.u}px`)
    this.el.style.setProperty('--code', `${this.codeSize()}px`)
    const put = (el: HTMLElement, r: Rect): void => {
      el.style.left = `${r.x0}px`
      el.style.top = `${r.y0}px`
      el.style.width = `${r.x1 - r.x0}px`
      el.style.height = `${r.y1 - r.y0}px`
    }
    put(this.code, p.text)
    this.wire.el.style.left = `${p.wire.x0}px`
    this.wire.el.style.top = `${p.wire.y0}px`
    this.nights.el.style.left = `${p.nights.x0}px`
    this.nights.el.style.width = `${p.nights.x1 - p.nights.x0}px`
    this.nights.el.style.gap = `${p.u * 1.1}px`
    this.nights.el.style.top = `${p.nights.y0}px`
    this.keys.style.right = `${p.w - p.keys.x1}px`
    this.keys.style.top = `${p.keys.y0}px`
    this.flame.resize()
    this.flame.size = Math.max(26, this.codeSize() * 1.36)
    this.sheets()
  }

  /** Make room for a whole program, or go back to a floor's few lines. */
  wide(on: boolean): void {
    this.big = on
    this.el.classList.toggle('wide', on)
    this.fit()
  }

  /** How much code to expect here, so the letters can be big and never change size under the hand. */
  private roomFor = { lines: 1, cols: 18 }
  expect(...codes: string[]): void {
    const rows = codes.map(c => c.split('\n'))
    this.roomFor = { lines: Math.max(1, ...rows.map(r => r.length)), cols: Math.max(18, ...rows.flat().map(l => l.length)) }
    this.regrow()
  }

  /** The board the letters are painted on and the paper with the order, in dots of the page. The sign in the street is built to this (game/door.ts). */
  board(): Boarding {
    const size = this.codeSize(), { text } = this.plan, mine = this.editor.code.split('\n'), s = this.slip
    return {
      x: text.x0, y: text.y0 + size * 0.5, size, row: size * (this.big ? 1.5 : 1.62), left: size * 1.9, letter: size * 0.6,
      rows: Math.max(this.roomFor.lines, mine.length) + 1, cols: Math.max(this.roomFor.cols, ...mine.map(l => l.length)),
      paper: s.hidden || s.classList.contains('away') ? null : { x: s.offsetLeft, y: s.offsetTop, wide: s.offsetWidth, high: s.offsetHeight },
    }
  }
  /** something about the board or the paper is different now */
  onBoard?: () => void

  /** Short programs are written large. Long ones smaller, never below what can be read. */
  private codeSize(): number {
    const p = this.plan
    if (this.big) return p.code
    const mine = this.editor?.code.split('\n') ?? ['']
    const lines = Math.max(this.roomFor?.lines ?? 1, mine.length)
    const widest = Math.max(this.roomFor?.cols ?? 18, ...mine.map(l => l.length))
    // Under the last line there stays room for Glim's words and the tickets, so they never lie over the code.
    const tall = (p.text.y1 - p.text.y0 - p.u * 12) / ((lines + 0.7) * 1.62)
    const wide = (p.text.x1 - p.text.x0) / ((widest + 5) * 0.6)
    const best = p.code * (lines <= 3 ? 1.46 : lines <= 6 ? 1.28 : lines <= 9 ? 1.12 : 1)
    return Math.max(17.5, Math.min(best, Math.max(p.code * 0.66, Math.min(tall, wide))))
  }

  /** The code has more or longer lines than before. */
  regrow(): void {
    const size = this.codeSize()
    this.el.style.setProperty('--code', `${size}px`)
    this.flame.size = Math.max(26, size * 1.36)
    this.editor.view.requestMeasure()
    this.onBoard?.()
  }

  private sheets(): void {
    const p = this.plan
    if (!this.slip.hidden) {
      this.slip.style.left = `${p.slip.x0}px`
      this.slip.style.top = `${p.slip.y0}px`
      this.slip.style.width = `${p.slip.x1 - p.slip.x0}px`
      const w = this.slip.offsetWidth
      const h = this.slip.offsetHeight
      const pin = (x: number): string => `<path d="M${x - 5} ${-p.u}h10l-1.5 ${p.u * 3}h-7z" fill="#d98a4b" stroke="#120a2a" stroke-width="2.4" stroke-linejoin="round"/>`
      this.slip.firstElementChild!.innerHTML = sheet(w, h, seedOf(this.slipWords.textContent ?? ''), 'b', Math.max(2, p.u * 0.36)) + pin(w * 0.13) + pin(w * 0.87)
    }
    const busy = !this.big && !this.slip.hidden && !this.slip.classList.contains('away')
    this.wire.place(p.wire.x1 - p.wire.x0, p.wire.y1 - p.wire.y0, Math.max(13, p.u * 2.62), busy ? p.slip.x1 - p.slip.x0 + p.u * 2 : 0)
    this.onBoard?.()
  }

  /** The order, pegged to the rope. */
  order(text: string | null): void {
    this.slip.hidden = !text
    if (text) {
      this.slipWords.replaceChildren(words(text))
      this.slip.classList.remove('away')
      this.sheets()
      this.slip.animate([{ transform: 'translateY(-110%) rotate(3deg)' }, { transform: 'translateY(6px) rotate(-1.4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' })
    }
    this.sheets()
  }

  /** How far down the order hangs over the building, so nobody's words cover it. */
  get under(): number {
    return this.big && !this.slip.hidden ? this.plan.slip.y0 + this.slip.offsetHeight : 0
  }

  /** While a program runs the slip is pulled up, so the lanterns have the rope. */
  slipAway(on: boolean): void {
    this.slip.classList.toggle('away', on)
    this.sheets()
  }

  /** A piece of N.'s old paper, stuck to the wall by the code. */
  scrap(o: { note: string; code?: string } | null): void {
    this.scrapEl?.remove()
    this.scrapEl = null
    if (!o) return
    const el = document.createElement('div')
    el.className = 'scrap'
    const p = document.createElement('div')
    p.className = 'words'
    if (o.code) {
      const pre = document.createElement('pre')
      pre.textContent = o.code
      p.append(pre)
    }
    const note = document.createElement('div')
    note.append(words(o.note))
    const by = document.createElement('span')
    by.className = 'by'
    by.textContent = 'N.'
    p.append(note, by)
    el.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p)
    el.firstElementChild!.setAttribute('class', 'sheet')
    this.el.append(el)
    const { u, text } = this.plan
    el.style.width = `${Math.min(text.x1 - text.x0, u * 46)}px`
    el.style.right = `${this.plan.w - text.x1 + u}px`
    el.style.bottom = `${this.plan.h - text.y1 + u}px`
    el.firstElementChild!.innerHTML = sheet(el.offsetWidth, el.offsetHeight, seedOf(o.note), 'tlr', Math.max(2, u * 0.34))
    el.style.transform = 'rotate(1.4deg)'
    // Where it would lie over the code it goes to the other side, over the pavement.
    const r = el.getBoundingClientRect(), rows = this.editor.code.split('\n').map((t, i) => (t.trim() ? this.editor.box(i + 1) : null))
    if (rows.some(b => b && b.y1 > r.top && b.y0 < r.bottom && b.x1 > r.left && b.x0 < r.right)) { el.style.right = ''; el.style.left = `${this.plan.front.x0}px`; el.style.bottom = `${u * 1.5}px` }
    el.animate([{ transform: 'translateX(60px) rotate(9deg)', opacity: 0 }, { transform: 'rotate(.2deg)', opacity: 1, offset: 0.7 }, { transform: 'rotate(1.4deg)' }], { duration: 300, easing: 'ease-out' })
    el.addEventListener('pointerdown', () => this.onScrap?.())
    this.scrapEl = el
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
    if (!at || !box) {
      this.mothEl.replaceChildren()
      return
    }
    const size = this.codeSize() * 2.3
    if (!same) this.mothEl.innerHTML = mothSvg(mothOf(at.species).wings, size)
    this.mothEl.style.transform = `translate(${Math.min(box.x1 + size * 0.12, this.plan.w - size)}px, ${(box.y0 + box.y1) / 2 - size * 0.5}px)`
    if (!same) this.mothEl.firstElementChild?.animate([{ transform: 'translate(160px,-190px) rotate(50deg) scale(.6)' }, { transform: 'translate(40px,-26px) rotate(-24deg) scale(1.1)', offset: 0.6 }, { transform: 'rotate(12deg)' }], { duration: 620, easing: 'ease-out' })
  }
  private mothEl = document.createElement('div')

  /** The machine's own words when it stops, exactly as any computer in the world would say them. */
  machine(text: string | null): void {
    this.machineEl.hidden = !text
    // Java often stops without saying more than the name of what happened.
    this.machineEl.textContent = text && text.replace(/: ?(?=$| {3}line)/, '')
    const low = this.editor.box(this.editor.code.split('\n').length)
    this.machineEl.style.left = `${low?.x0 ?? this.plan.text.x0}px`
    this.machineEl.style.top = `${(low?.y1 ?? this.plan.text.y0) + this.plan.u}px`
  }
  /** Room the machine's words take under the code. */
  get machineRoom(): number {
    return this.machineEl.hidden ? 0 : this.machineEl.offsetHeight + this.plan.u
  }
  private machineEl = document.createElement('div')

  /** What can be pressed right now, as keycaps along the bottom. */
  prompt(list: Prompt[]): void {
    this.prompts = list
    this.keys.replaceChildren(
      ...list.map(p => {
        const b = document.createElement('button')
        b.type = 'button'
        b.tabIndex = -1
        for (const k of p.key ? p.key.split('+') : []) {
          const cap = document.createElement('span')
          cap.className = 'cap'
          cap.textContent = k
          b.append(cap)
        }
        b.append(p.label)
        b.addEventListener('pointerdown', e => {
          e.preventDefault()
          p.run()
        })
        return b
      }),
    )
  }

  /** Press a key cap by its letter. */
  press(key: string): boolean {
    const p = this.prompts.find(x => x.key.toLowerCase() === key.toLowerCase())
    p?.run()
    return !!p
  }

  /** Where Glim waits while you write: just left of the first line. */
  home(line = 1): { x: number; y: number } {
    const b = this.editor.box(line)
    const { text } = this.plan
    return b ? { x: b.x0 - this.flame.size * 0.72, y: b.y1 - 2 } : { x: text.x0 + 40, y: text.y0 + 60 }
  }

  talkSize(): number {
    return Math.max(14.5, this.plan.u * 2.35)
  }

  close(): void {
    this.owner.hide()
    this.glim.hide()
    this.aside.hide()
    this.scrap(null)
    this.moth(null)
    this.machine(null)
    this.order(null)
    this.prompt([])
    this.wire.clear()
    this.nights.set(0)
    this.flame.show(false)
  }

  destroy(): void {
    this.flame.stop()
    this.editor.destroy()
    this.el.remove()
  }
}
