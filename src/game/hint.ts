/** Keys and a word or two that hang over something in the town. They give way: to the paper somebody's words are on, to a name over a door, to a face. */
import type { Rect } from '../stage/plan'
import type { V3 } from '../world/pen'

/** so many metres over our feet hangs every key that is for us, clear of the hood and the stick */
export const OVER = 1.8

/** under: it lies under its place and not over it. gone: how far it is from its own place right now, because something else needs that one. to: where it's going */
interface Hint { el: HTMLElement; at: () => V3 | null; on: boolean; up: boolean; under: boolean; gone: { x: number; y: number }; to: { x: number; y: number } }

/**
 * The shortest way out of everybody's way: sideways, or up (down for one that lies under us), so that this box lies on none of the others and stays in the picture. It stays where it has gone
 * (`was`) as long as that's nearly as short, because a key that jumps to and fro is worse than one that hangs a bit further away. Nothing free: it doesn't move.
 */
export function aside(b: Rect, taken: readonly Rect[], was: { x: number; y: number }, size: { w: number; h: number }, under = false, air = 8): { x: number; y: number } {
  const X = [0, was.x], Y = [0, was.y]
  for (const r of taken) { X.push(r.x0 - air - b.x1, r.x1 + air - b.x0); Y.push(under ? r.y1 + air - b.y0 : r.y0 - air - b.y1) }
  let best = { x: 0, y: 0 }, least = Infinity
  for (const x of X) for (const y of Y) {
    if ((under ? y < 0 : y > 0) || b.x0 + x < 8 || b.x1 + x > size.w - 8 || b.y0 + y < 8 || b.y1 + y > size.h - 8) continue
    const cost = Math.hypot(x, y * 1.4) + Math.hypot(x - was.x, y - was.y) * 0.3; if (cost >= least) continue
    if (taken.some(r => b.x0 + x < r.x1 + air - 1 && b.x1 + x > r.x0 - air + 1 && b.y0 + y < r.y1 + air - 1 && b.y1 + y > r.y0 - air + 1)) continue
    best = { x, y }; least = cost
  }
  return best
}

export class Hints {
  readonly el = document.createElement('div')
  private list = new Map<string, Hint>()
  /** a click on a hint is the key it shows, so a mouse can do whatever Enter can */
  press: (code: string) => void = () => undefined
  /** what no key may hang on, in dots of the page. The game knows (game.ts) */
  taken: () => readonly Rect[] = () => []
  constructor(parent: HTMLElement, private project: (p: V3) => { x: number; y: number }) { this.el.className = 'hud'; parent.append(this.el) }

  /** big: for the one key somebody has to see who has never played anything. under: it lies under that place and not over it */
  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false, under = false): void {
    let h = this.list.get(id)
    if (!h) {
      const el = document.createElement('div'); el.className = 'hint'
      el.addEventListener('pointerdown', e => { if (!h!.on || !el.dataset.is?.startsWith('Enter|')) return; e.preventDefault(); e.stopPropagation(); this.press('Enter') })
      this.list.set(id, (h = { el, at, on: false, up: false, under, gone: { x: 0, y: 0 }, to: { x: 0, y: 0 } })); this.el.append(el)
    }
    h.at = at; if (h.under !== under) { h.under = under; h.up = false }
    const want = keys.join('+') + '|' + label
    if (h.el.dataset.is !== want) {
      h.el.dataset.is = want; h.el.classList.toggle('can', want.startsWith('Enter|')); h.el.classList.toggle('big', big)
      // the keys, and under them what happens when you press them
      const row = document.createElement('span'), what = document.createElement('b'); row.className = 'row'; what.textContent = label
      row.append(...keys.map(k => { const c = document.createElement('span'); c.className = 'cap'; c.textContent = k; return c }))
      h.el.replaceChildren(...(keys.length ? [row] : []), ...(label ? [what] : []))
    }
    h.on = true
  }
  hide(id: string): void { const h = this.list.get(id); if (h) h.on = false }
  /** where a key hangs in the picture right now, so that nobody talks over it */
  box(id: string): DOMRect | null { const h = this.list.get(id); return h?.on ? h.el.getBoundingClientRect() : null }
  clear(): void { for (const h of this.list.values()) h.on = false }

  update(dt = 1 / 60): void {
    let taken: readonly Rect[] | null = null
    for (const h of this.list.values()) {
      const p = h.on ? h.at() : null
      h.el.classList.toggle('on', !!p)
      if (!p) { h.up = false; continue }
      const q = this.project(p), w = h.el.offsetWidth, high = h.el.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, q.x - w / 2)), y = h.under ? Math.min(innerHeight - high - 8, q.y) : Math.max(8, q.y - high)
      h.to = aside({ x0: x, y0: y, x1: x + w, y1: y + high }, (taken ??= this.taken()), h.to, { w: innerWidth, h: innerHeight }, h.under)
      // it comes up where there's room, and later it slides
      const k = h.up ? 1 - Math.exp(-dt * 11) : 1; h.up = true
      h.gone.x += (h.to.x - h.gone.x) * k; h.gone.y += (h.to.y - h.gone.y) * k
      h.el.style.transform = `translate(${(x + h.gone.x).toFixed(1)}px, ${(y + h.gone.y).toFixed(1)}px)`
    }
  }
}
