/**
 * The nights: a column of small windows between the building and the code, one
 * for every night the program has to survive. The first two stand open so their
 * lanterns and their answer can be read, the rest are shuttered until they run.
 * A night that comes out right lights its window. A moth sits on one that doesn't.
 * In a queue every window is somebody waiting, and a tag says who.
 */
const INK = '#120a2a'

/** A small resting moth, 40 wide, for a window or a letter. */
export const littleMoth = (a = '#8f92d6', b = '#d9d2ff'): string =>
  `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M20 17C14 5 4 2 1 6c-2 5 1 13 8 16-4 1-5 6-2 9 4 3 10-2 13-9Z" fill="${a}"/><path d="M20 17C26 5 36 2 39 6c2 5-1 13-8 16 4 1 5 6 2 9-4 3-10-2-13-9Z" fill="${a}"/><circle cx="9" cy="12" r="2.6" fill="${b}" stroke="none"/><circle cx="31" cy="12" r="2.6" fill="${b}" stroke="none"/><path d="M20 12c3 0 4 4 3.4 9S21 31 20 32c-1-1-3-6-3.4-11S17 12 20 12Z" fill="${b}"/><path d="M18.5 12C17 8 14 6 12 6M21.5 12C23 8 26 6 28 6" fill="none" stroke-width="1.8" stroke-linecap="round"/></g>`

const WINDOW = (n: number): string => `<svg viewBox="0 0 64 74" aria-hidden="true">
<path d="M8 70V32C8 16 18 6 32 6s24 10 24 26v38Z" fill="#3a2258" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path class="glass" d="M14 66V32c0-12 8-20 18-20s18 8 18 20v34Z"/>
<path d="M32 13v53M14 40h36" stroke="${INK}" stroke-width="2.6"/>
<g class="leaf l"><path d="M12 67V32C12 19 20 10.5 32 10.5V67Z" fill="#4f51a0" stroke="${INK}" stroke-width="3"/><path d="M16 30h12M15 38h13M15 46h13M15 54h13" stroke="${INK}" stroke-width="2.2"/></g>
<g class="leaf r"><path d="M52 67V32C52 19 44 10.5 32 10.5V67Z" fill="#4f51a0" stroke="${INK}" stroke-width="3"/><path d="M36 30h12M36 38h13M36 46h13M36 54h13" stroke="${INK}" stroke-width="2.2"/></g>
<path d="M4 66h56v7H4z" fill="#d98a4b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<text x="32" y="73" text-anchor="middle" font-family="Unlit Code" font-weight="800" font-size="8.5" fill="${INK}">${n}</text>
<g class="sitter" transform="translate(12 26)"></g></svg>`

export type NightState = 'shut' | 'open' | 'pass' | 'fail'

export class Nights {
  readonly el = document.createElement('div')
  private panes: HTMLButtonElement[] = []
  private state: NightState[] = []
  onPick?: (i: number) => void

  constructor(parent: HTMLElement) {
    this.el.className = 'nights'
    parent.append(this.el)
  }

  /** `open` nights can be looked at before anything runs. */
  set(count: number, open = 2, who?: string[]): void {
    this.el.replaceChildren()
    this.el.hidden = count < 2 // one night alone has nothing to choose from
    this.panes = []
    this.state = []
    for (let i = 0; i < count; i++) {
      const b = document.createElement('button')
      b.className = 'night'
      b.type = 'button'
      b.tabIndex = -1
      b.innerHTML = WINDOW(i + 1)
      if (who?.[i]) {
        const tag = document.createElement('span')
        tag.className = 'who'
        tag.textContent = who[i]!
        b.append(tag)
      }
      b.addEventListener('pointerdown', e => {
        e.preventDefault()
        if (this.state[i] !== 'shut') this.onPick?.(i)
      })
      this.el.append(b)
      this.panes.push(b)
      this.state.push('shut')
      this.put(i, i < open ? 'open' : 'shut')
    }
  }

  put(i: number, s: NightState): void {
    const b = this.panes[i]
    if (!b) return
    this.state[i] = s
    for (const k of ['open', 'pass', 'fail']) b.classList.toggle(k, s === k)
    b.setAttribute('aria-label', `Night ${i + 1}, ${s === 'pass' ? 'lit' : s === 'fail' ? 'a moth is on it' : s === 'open' ? 'open' : 'shuttered'}`)
    const sit = b.querySelector('.sitter')!
    sit.innerHTML = s === 'fail' ? littleMoth() : ''
    if (s === 'pass') b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' })
    if (s === 'fail') b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 300 })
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

  spot(i: number): { x: number; y: number } | null {
    const r = this.panes[i]?.getBoundingClientRect()
    return r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.45 } : null
  }
}
