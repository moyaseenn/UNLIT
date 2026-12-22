/**
 * The nights a program has to survive. An iron arm sticks out of the sign's frame, and from it hangs one small board for every night, each hooked into
 * the one above. The board of the night you see is lit. A night that came out right turns gold, and where it went wrong the board hangs crooked and a
 * moth sits on it. In a queue there's a name on every board, and Git's boards say what has to be true at the end.
 */
import { paintOf } from './balloon'

const INK = '#120a2a'

/** A small resting moth, 40 wide, for a board or a letter. */
export const littleMoth = (a = '#8f92d6', b = '#d9d2ff'): string =>
  `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M20 17C14 5 4 2 1 6c-2 5 1 13 8 16-4 1-5 6-2 9 4 3 10-2 13-9Z" fill="${a}"/><path d="M20 17C26 5 36 2 39 6c2 5-1 13-8 16 4 1 5 6 2 9-4 3-10-2-13-9Z" fill="${a}"/><circle cx="9" cy="12" r="2.6" fill="${b}" stroke="none"/><circle cx="31" cy="12" r="2.6" fill="${b}" stroke="none"/><path d="M20 12c3 0 4 4 3.4 9S21 31 20 32c-1-1-3-6-3.4-11S17 12 20 12Z" fill="${b}"/><path d="M18.5 12C17 8 14 6 12 6M21.5 12C23 8 26 6 28 6" fill="none" stroke-width="1.8" stroke-linecap="round"/></g>`

export type NightState = 'shut' | 'open' | 'pass' | 'fail'

/** An eye of iron and the hook in it, at x, from y up. */
const link = (x: number, y: number, high: number): string =>
  `<path d="M${x} ${y}v${-high}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}v${-high}" fill="none" stroke="#8d93a6" stroke-width="3" stroke-linecap="round"/>`

/** One board, w by h, cut a little unevenly. Its number makes the cut. */
function plank(w: number, h: number, i: number, gap: number): string {
  const j = (k: number): number => (((i * 37 + k * 53) % 7) - 3) * 0.5
  const d = `M${2 + j(1)} ${4 + j(2)}L${w * 0.5} ${2 + j(3)}L${w - 3 + j(4)} ${3 + j(5)}L${w - 1 + j(6)} ${h * 0.55}L${w - 4 + j(7)} ${h - 3 + j(8)}L${w * 0.4} ${h - 1 + j(9)}L${3 + j(10)} ${h - 4 + j(11)}L${1 + j(12)} ${h * 0.4}Z`
  return `${link(w * 0.2, 5, gap)}${link(w * 0.8, 5, gap)}<path d="${d}" transform="translate(1.5 2.5)" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path class="wood" d="${d}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M8 ${6 + j(3) * 0.4}L${w - 9} ${5.5 + j(5) * 0.4}" fill="none" stroke="#fff3d6" stroke-width="1.8" stroke-linecap="round" opacity=".34"/>`
}

export class Nights {
  readonly el = document.createElement('div')
  private arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  private panes: HTMLButtonElement[] = []
  private state: NightState[] = []
  private names: string[] = []
  private room = { wide: 60, words: 15 }
  onPick?: (i: number) => void

  constructor(parent: HTMLElement) {
    this.el.className = 'nights'
    this.arm.setAttribute('class', 'arm')
    parent.append(this.el)
  }

  /** How wide the boards are, and how big the letters on them. */
  size(wide: number, words: number): void {
    this.room = { wide, words }
    this.draw()
  }

  /** `open` nights can be looked at before anything runs. who: names for the boards, or what each of them stands for. */
  set(count: number, open = 2, who?: string[]): void {
    this.el.hidden = count < 2 // one night alone has nothing to choose from
    this.names = Array.from({ length: count }, (_, i) => who?.[i] || `Night ${i + 1}`)
    this.state = this.names.map((_, i) => (i < open ? 'open' : 'shut'))
    this.panes = this.names.map((name, i) => {
      const b = document.createElement('button')
      b.className = 'night'
      b.type = 'button'
      b.tabIndex = -1
      const words = document.createElement('span')
      words.textContent = name
      const sitter = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      sitter.setAttribute('class', 'sitter')
      sitter.setAttribute('viewBox', '0 0 40 34')
      b.append(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), words, sitter)
      b.addEventListener('pointerdown', e => {
        e.preventDefault()
        if (this.state[i] !== 'shut') this.onPick?.(i)
      })
      return b
    })
    this.el.replaceChildren(this.arm, ...this.panes)
    this.draw()
  }

  private draw(): void {
    if (this.panes.length < 2) return
    const { wide, words } = this.room, gap = words * 0.5, drop = words * 1.1
    this.el.style.fontSize = `${words}px`
    // the arm comes out of the frame on the right, and a brace holds it up
    this.arm.style.cssText = `width:${wide}px;height:${drop}px`
    this.arm.setAttribute('viewBox', `0 0 ${wide} ${drop}`)
    const bar = `M${wide * 0.12} ${drop * 0.42}H${wide + words * 0.9}`, brace = `M${wide * 0.62} ${drop * 0.42}Q${wide + words * 0.2} ${drop * 0.6} ${wide + words * 0.6} ${drop * 1.7}`
    this.arm.innerHTML = [bar, brace].map((d, i) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${i ? 7 : 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6d7388" stroke-width="${i ? 3 : 4.4}" stroke-linecap="round"/>`).join('') + `<circle cx="${wide * 0.12}" cy="${drop * 0.42}" r="4.6" fill="#8d93a6" stroke="${INK}" stroke-width="2.6"/>`
    this.panes.forEach((b, i) => {
      b.style.cssText = `width:${wide}px;margin-top:${i ? gap : drop}px`
      const h = b.offsetHeight || words * 2, svg = b.firstElementChild!
      svg.setAttribute('viewBox', `0 0 ${wide} ${h}`)
      svg.innerHTML = plank(wide, h, i, i ? gap + 6 : drop * 0.62)
      this.put(i, this.state[i]!, true)
    })
  }

  put(i: number, s: NightState, quiet = false): void {
    const b = this.panes[i]
    if (!b) return
    this.state[i] = s
    for (const k of ['open', 'pass', 'fail']) b.classList.toggle(k, s === k)
    b.querySelector('.wood')?.setAttribute('fill', paintOf(s === 'pass' ? 'glim' : s === 'shut' ? 'dark' : 'wood'))
    b.setAttribute('aria-label', `${this.names[i]}, ${s === 'pass' ? 'right' : s === 'fail' ? 'a moth is on it' : s === 'open' ? 'open' : 'still to come'}`)
    b.querySelector('.sitter')!.innerHTML = s === 'fail' ? littleMoth() : ''
    if (quiet) return
    if (s === 'pass') b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' })
    if (s === 'fail') b.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(2deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' })
  }

  now(i: number): void {
    this.panes.forEach((b, k) => b.classList.toggle('now', k === i))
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
}
