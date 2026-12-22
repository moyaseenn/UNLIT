/** Keys and a word or two that hang over something in the town. */
import type { V3 } from '../world/pen'

/** so many metres over our feet hangs every key that is for us, clear of the hood and the stick */
export const OVER = 1.8

interface Hint { el: HTMLElement; at: () => V3 | null; on: boolean }

export class Hints {
  readonly el = document.createElement('div')
  private list = new Map<string, Hint>()
  /** a click on a hint is the key it shows, so a mouse can do whatever Enter can */
  press: (code: string) => void = () => undefined
  constructor(parent: HTMLElement, private project: (p: V3) => { x: number; y: number }) { this.el.className = 'hud'; parent.append(this.el) }

  /** big: for the one key somebody has to see who has never played anything */
  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false): void {
    let h = this.list.get(id)
    if (!h) {
      const el = document.createElement('div'); el.className = 'hint'
      el.addEventListener('pointerdown', e => { if (!h!.on || !el.dataset.is?.startsWith('Enter|')) return; e.preventDefault(); e.stopPropagation(); this.press('Enter') })
      this.list.set(id, (h = { el, at, on: false })); this.el.append(el)
    }
    h.at = at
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

  update(): void {
    for (const h of this.list.values()) {
      const p = h.on ? h.at() : null
      h.el.classList.toggle('on', !!p)
      if (!p) continue
      const q = this.project(p), w = h.el.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, q.x - w / 2))
      h.el.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(8, q.y - h.el.offsetHeight).toFixed(1)}px)`
    }
  }
}
