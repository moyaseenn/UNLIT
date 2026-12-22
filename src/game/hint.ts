/**
 * Which key to press now, and what it does: a small board painted like the signs of the houses, with keys on it and a word beside them. Somebody holds it up on a stick from under the
 * picture, in the middle of the lower edge, so one always knows where to look, and a step beside it when there are words down there. Only while she walks and climbs for the first time the
 * next key goes along right over her head, because then one looks at her. That board is let down from above on two ropes: up there nothing is lit yet, and below her stand the words she has
 * just written. It gives way: to the paper somebody's words are on, to a name over a door, to a face. And its ropes come down where they cross none of that.
 */
import { gust } from '../physics/wind'
import type { Rect } from '../stage/plan'
import type { V3 } from '../world/pen'

/** so many metres over our feet hangs a key that goes along with us, clear of the hood and the stick */
export const OVER = 1.8

/** What a key does, as long as nobody says it better. */
const DOES: Record<string, string> = { '←': 'walk', '→': 'walk', space: 'jump' }
/** which keys of the keyboard push the painted one down */
const IS: Record<string, string> = { ArrowLeft: '←', KeyA: '←', ArrowRight: '→', KeyD: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Esc', KeyM: 'M' }
/** and where such keys are painted: on a board in the street, in the corner of the coding screen, on a card to choose */
const CAPS = ['.hint', '.map-key', '.meet', '.keys', '.ticket'].map(q => `${q} .cap`).join()
/** A board on a stick in a hand: how fast it follows (radians a second), and how soon it comes to rest. On its ropes it's slower. */
const FAST = 15, SLOW = 10, REST = 0.62
/** where the two ropes are tied, in halves of the board from its middle, the best first */
const TIED: readonly (readonly [number, number])[] = [[-0.74, 0.74], [-0.5, 0.5], [-0.84, 0.3], [-0.3, 0.84], [-0.28, 0.28], [-0.84, -0.3], [0.3, 0.84]]
/** how it swings there (radians a second, and how soon it's still), and how many degrees it hangs back when she runs so many dots a second */
const SWINGS = 5.2, STILL = 0.2, BACK = 2.6 / 420

interface Hint {
  el: HTMLElement; at: () => V3 | null; on: boolean; w: number; h: number
  /** near: it goes along over her head. gone: how far it is from its own place there right now, because something else needs that one. to: where it's going */
  near: boolean; gone: { x: number; y: number }; to: { x: number; y: number }
  /** how far it's gone: 0 it's held up, 1 it's under the picture (near: over it), and how fast that changes. x: where it stands on the lower edge */
  down: number; v: number; x: number
  /** near: where its ropes are tied, how far it has swung in degrees and how fast, where she was in the last picture, and how it was last drawn */
  tied: readonly [number, number]; swing: number; spin: number; from: V3 | null; drawn: string
  /** and how it lies in the picture, so it also goes up right when she has gone on */
  over?: (down: number) => string
}

/**
 * The shortest way out of everybody's way: sideways or up, so that this box lies on none of the others and stays in the picture. It stays where it has gone
 * (`was`) as long as that's nearly as short, because a key that jumps to and fro is worse than one that hangs a bit further away. Nothing free: it doesn't move.
 */
export function aside(b: Rect, taken: readonly Rect[], was: { x: number; y: number }, size: { w: number; h: number }, air = 8): { x: number; y: number } {
  const X = [0, was.x], Y = [0, was.y]
  for (const r of taken) { X.push(r.x0 - air - b.x1, r.x1 + air - b.x0); Y.push(r.y0 - air - b.y1) }
  let best = { x: 0, y: 0 }, least = Infinity
  for (const x of X) for (const y of Y) {
    if (y > 0 || b.x0 + x < 8 || b.x1 + x > size.w - 8 || b.y0 + y < 8 || b.y1 + y > size.h - 8) continue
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
  constructor(parent: HTMLElement, private project: (p: V3) => { x: number; y: number }) {
    this.el.className = 'hud'; parent.append(this.el); addEventListener('resize', this.measure); void document.fonts.ready.then(this.measure)
    // whoever presses a key sees the painted one go down
    const press = (e: KeyboardEvent, down: boolean): void => { const k = IS[e.code] ?? /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]; if (k) for (const c of document.querySelectorAll(CAPS)) if (c.textContent === k) c.classList.toggle('down', down) }
    addEventListener('keydown', e => press(e, true), true); addEventListener('keyup', e => press(e, false), true); addEventListener('blur', () => { for (const c of document.querySelectorAll(CAPS)) c.classList.remove('down') })
  }

  /** at: null = not right now. big: for whoever has never played anything. near: it goes along over that place and doesn't stand on the lower edge */
  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false, near = false): void {
    let h = this.list.get(id)
    if (!h) {
      const el = document.createElement('div'); el.className = 'hint board'; el.style.visibility = 'hidden'
      el.addEventListener('pointerdown', e => { if (!h!.on || !el.dataset.is?.startsWith('Enter|')) return; e.preventDefault(); e.stopPropagation(); this.press('Enter') })
      this.list.set(id, (h = { el, at, on: false, w: 0, h: 0, near, gone: { x: 0, y: 0 }, to: { x: 0, y: 0 }, down: 1, v: 0, x: 0, tied: TIED[0]!, swing: 0, spin: 0, from: null, drawn: '' })); this.el.append(el)
    }
    h.at = at; h.near = near
    const want = keys.join('+') + '|' + label, now = `${want}|${big}|${near}`
    if (h.el.dataset.was !== now) {
      h.el.dataset.was = now; h.el.dataset.is = want; h.el.classList.toggle('can', want.startsWith('Enter|')); h.el.classList.toggle('big', big); h.el.classList.toggle('near', near)
      // keys that do the same stand together, and beside them stands what they do
      const all: { keys: string[]; does: string }[] = keys.length ? [] : [{ keys: [], does: label }]
      for (const k of keys) { const does = label || (DOES[k] ?? ''), last = all[all.length - 1]; if (last?.does === does) last.keys.push(k); else all.push({ keys: [k], does }) }
      h.el.replaceChildren(...all.map(q => {
        const s = document.createElement('span'), b = document.createElement('b'); b.textContent = q.does
        s.append(...q.keys.map(k => { const c = document.createElement('span'); c.className = 'cap'; c.textContent = k === 'space' ? 'Space' : k; return c }), ...(q.does ? [b] : [])); return s
      }))
      h.w = h.el.offsetWidth; h.h = h.el.offsetHeight
    }
    h.on = true
  }
  private measure = (): void => { for (const h of this.list.values()) { h.w = h.el.offsetWidth; h.h = h.el.offsetHeight } }
  hide(id: string): void { const h = this.list.get(id); if (h) h.on = false }
  /** where a key hangs in the picture right now, so that nobody talks over it */
  box(id: string): DOMRect | null { const h = this.list.get(id); return h?.on ? h.el.getBoundingClientRect() : null }
  clear(): void { for (const h of this.list.values()) h.on = false }

  update(dt = 1 / 60): void {
    let all: readonly Rect[] | null = null; const taken = (): readonly Rect[] => (all ??= this.taken()), air = innerHeight * 0.02, t = performance.now() / 1000, list = [...this.list.values()], up = new Map(list.map(h => [h, h.on ? h.at() : null]))
    // the ones on the lower edge stand side by side
    const row = list.filter(h => !h.near && up.get(h)), wide = row.reduce((a, h) => a + h.w, 0) + air * Math.max(0, row.length - 1)
    let x = row.length ? this.beside(wide, Math.max(...row.map(h => h.h)) + air * 0.6, row.find(h => h.down < 1)?.x, taken()) : 0
    for (const h of list) {
      const p = up.get(h)!, on = !!p, s = h.el.style; h.el.classList.toggle('on', on)
      const fresh = h.down >= 1, fast = h.near ? SLOW : FAST; for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const d = Math.min(left, 1 / 120); h.v += (fast * fast * ((on ? 0 : 1) - h.down) - 2 * (h.near ? 0.8 : REST) * fast * h.v) * d; h.down += h.v * d }
      if (!on && h.down > 0.995) { h.down = 1; h.v = h.swing = h.spin = 0; h.from = null; s.visibility = 'hidden'; continue }
      s.visibility = 'visible'
      if (!h.near) {
        if (on) { h.x = fresh ? x : h.x + (x - h.x) * (1 - Math.exp(-dt * 11)); x += h.w + air }
        s.transform = `translate(${h.x.toFixed(1)}px, ${(innerHeight - air * 0.6 - h.h + h.down * (h.h + air)).toFixed(1)}px) rotate(${(0.5 * gust(3, t) * Math.sin(t * 1.7) - h.v * 0.12).toFixed(2)}deg)`; continue
      }
      if (!p) { if (h.over) s.transform = h.over(h.down); continue }
      const q = this.project(p), X = Math.max(8, Math.min(innerWidth - h.w - 8, q.x - h.w / 2)), Y = Math.max(8, q.y - h.h)
      h.to = aside({ x0: X, y0: Y, x1: X + h.w, y1: Y + h.h }, taken(), h.to, { w: innerWidth, h: innerHeight })
      // it comes down where there's room, and later it slides
      const k = fresh ? 1 : 1 - Math.exp(-dt * 11); h.gone.x += (h.to.x - h.gone.x) * k; h.gone.y += (h.to.y - h.gone.y) * k
      const bx = X + h.gone.x, by = Y + h.gone.y, free = (a: number): boolean => { const x = bx + (h.w / 2) * (1 + a); return !taken().some(r => x > r.x0 - 9 && x < r.x1 + 9 && r.y0 < by) }
      if (fresh || !h.tied.every(free)) h.tied = TIED.find(q => q.every(free)) ?? h.tied
      // it hangs, so it stays a little behind when she runs, and swings on when she stops
      const runs = h.from && dt > 0 ? (q.x - this.project(h.from).x) / dt : 0, pull = Math.max(-2.6, Math.min(2.6, runs * BACK)) + 0.3 * gust(3, t) * Math.sin(t * 1.7); h.from = [p[0], p[1], p[2]]
      for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const d = Math.min(left, 1 / 120); h.spin += (SWINGS * SWINGS * (pull - h.swing) - 2 * STILL * SWINGS * h.spin) * d; h.swing += h.spin * d }
      const drawn = `${h.tied} ${Math.ceil(by / 40) * 40 + 60}`; if (drawn !== h.drawn) { h.drawn = drawn; const [a, b] = h.tied; s.setProperty('--from', `${(50 + a * 50).toFixed(1)}%`); s.setProperty('--wide', `${((b - a) * 50).toFixed(1)}%`); s.setProperty('--long', `${drawn.split(' ')[1]}px`) }
      h.over = down => `translate(${bx.toFixed(1)}px, ${(by - down * (by + h.h + air)).toFixed(1)}px) rotate(${h.swing.toFixed(2)}deg)`; s.transform = h.over(h.down)
    }
  }
  /** Where the boards on the lower edge begin, so many dots wide and high: in the middle, or as near to it as the words down there let them. They stay where they were (`was`) as long as that's nearly as good. */
  private beside(wide: number, high: number, was: number | undefined, taken: readonly Rect[]): number {
    const mid = (innerWidth - wide) / 2, air = innerHeight * 0.02, low = taken.filter(r => r.y1 > innerHeight - high - 6 && r.y0 < innerHeight)
    let best = mid, least = Infinity
    for (const x of [mid, was ?? mid, ...low.flatMap(r => [r.x0 - air - wide, r.x1 + air])]) {
      const cost = Math.abs(x - mid) + Math.abs(x - (was ?? mid)) * 0.3
      if (cost < least && x >= air && x + wide <= innerWidth - air && !low.some(r => x < r.x1 + 6 && x + wide > r.x0 - 6)) { best = x; least = cost }
    }
    return best
  }
}
