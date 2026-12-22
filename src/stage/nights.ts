/**
 * The nights a program has to survive, and on a building site the wishes of whoever owns it: one small board for each, one under the other beside the sign.
 * The page keeps their places, their words and what a click on them does. The world builds them out of wood and moves them (world/nights.ts).
 */
export type NightState = 'shut' | 'open' | 'pass' | 'fail'
/** What the world needs to build one: its place in dots of the page, the lines on it, how big those letters are, how it stands, and whether it's the one that is looked at. */
export interface Night { x: number; y: number; w: number; h: number; em: number; lines: string[]; state: NightState; now: boolean }

export class Nights {
  readonly el = document.createElement('div')
  private panes: HTMLButtonElement[] = []
  private state: NightState[] = []
  private names: string[] = []
  private room = { wide: 60, words: 15 }
  private at = -1
  onPick?: (i: number) => void
  /** whoever builds them. Called whenever one of them is different */
  built: ((list: readonly Night[]) => void) | null = null

  constructor(parent: HTMLElement) {
    this.el.className = 'nights'
    parent.append(this.el)
  }

  /** How wide the boards are, and how big the letters on them. */
  size(wide: number, words: number): void {
    this.room = { wide, words }
    this.tell()
  }

  /** All of them with the two bars they hang between, as a box on the page. Null while there are none. */
  get box(): { x0: number; y0: number; x1: number; y1: number } | null {
    if (this.el.hidden) return null
    const r = [...this.el.querySelectorAll('.night')].map(e => e.getBoundingClientRect()).filter(q => q.width > 2), a = r[0], b = r[r.length - 1]
    return a && b ? { x0: a.left - 6, y0: a.top - 14, x1: a.right + 6, y1: b.bottom + 9 } : null
  }

  /** `open` nights can be looked at before anything runs. who: names for the boards, or what each of them stands for. */
  set(count: number, open = 2, who?: string[]): void {
    this.el.hidden = count < 2 // one night alone has nothing to choose from
    this.names = Array.from({ length: count }, (_, i) => who?.[i] || `Night ${i + 1}`)
    this.state = this.names.map((_, i) => (i < open ? 'open' : 'shut'))
    this.at = -1
    this.panes = this.names.map((name, i) => {
      const b = document.createElement('button')
      b.className = 'night'
      b.type = 'button'
      b.tabIndex = -1
      b.textContent = name
      b.addEventListener('pointerdown', e => {
        e.preventDefault()
        if (this.state[i] !== 'shut') this.onPick?.(i)
      })
      return b
    })
    this.el.replaceChildren(...this.panes)
    this.tell()
  }

  put(i: number, s: NightState): void {
    if (!this.panes[i]) return
    this.state[i] = s
    this.tell()
  }

  now(i: number): void {
    this.at = i
    this.tell()
  }

  stateOf(i: number): NightState {
    return this.state[i] ?? 'shut'
  }

  get count(): number {
    return this.panes.length
  }

  /** The left edge of a board: whoever has their name on it talks from there. */
  spot(i: number): { x: number; y: number } | null {
    const r = this.panes[i]?.getBoundingClientRect()
    return r ? { x: r.left, y: r.top + r.height * 0.5 } : null
  }

  /** The words as the page has broken them into lines. */
  private lines(b: HTMLElement): string[] {
    const node = b.firstChild, out: string[] = [], range = document.createRange(); let last = -1e9
    if (!(node instanceof Text)) return out
    for (const m of node.data.matchAll(/\S+/g)) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length)
      const y = range.getBoundingClientRect().top
      if (y > last + 4) { out.push(m[0]); last = y } else out[out.length - 1] += ` ${m[0]}`
    }
    return out
  }

  private tell(): void {
    const { wide, words } = this.room
    this.el.style.fontSize = `${words}px`
    this.el.style.width = `${wide}px`
    this.panes.forEach((b, i) => {
      const s = this.state[i]!
      b.setAttribute('aria-label', `${this.names[i]}, ${s === 'pass' ? 'right' : s === 'fail' ? 'it went wrong here' : s === 'open' ? 'open' : 'still to come'}`)
      b.classList.toggle('shut', s === 'shut')
    })
    const em = this.panes[0] ? parseFloat(getComputedStyle(this.panes[0]).fontSize) : words
    this.built?.(this.panes.length < 2 ? [] : this.panes.map((b, i) => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight, em, lines: this.lines(b), state: this.state[i]!, now: i === this.at })))
  }
  /** Somebody new builds them: tell them what's there. */
  again(): void { this.tell() }
}
