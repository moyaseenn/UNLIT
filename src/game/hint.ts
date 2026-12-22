/**
 * Which key to press now, and what it does: a small board painted like the signs of the houses, with keys on it and a word beside them. Somebody holds it up on a stick from under the
 * picture, in the middle of the lower edge, so one always knows where to look, and a step beside it when there are words down there. Only while she walks and climbs for the first time the
 * next key goes along right over her head, because then one looks at her. That board is let down from above on two ropes: up there nothing is lit yet, and below her stand the words she has
 * just written. It gives way: to the paper somebody's words are on, to a name over a door, to a face. And its ropes come down where they cross none of that. It's there for whoever stands
 * and looks: with the first step it's hauled up, out of the way, and comes back when she has stood for three seconds. Only the keys of a climb stay while she walks, up to the jump they're about. Every board is whole in the picture with some air round it, at every size
 * of the window. Where two don't fit beside each other one stands over the other. And the words on a board never change while it's there: it goes, and comes back with the next ones on it.
 */
import { gust } from '../physics/wind'
import { EDGE, type Rect } from '../stage/plan'
import type { V3 } from '../world/pen'

/** so many metres over our feet hangs a key that goes along with us, clear of the hood and the stick */
export const OVER = 1.8

/** What a key does, as long as nobody says it better. */
const DOES: Record<string, string> = { '←': 'walk', '→': 'walk', '⇠': 'to the edge', '⇢': 'to the edge', space: 'jump' }
/** what stands on a key whose name here isn't what's painted on it. ⇠ and ⇢ are the arrows as well, but only as far as the end of what she stands on */
const CAP: Record<string, string> = { space: 'Space', '⇠': '←', '⇢': '→' }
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
/** so many seconds she has to stand before the board over her head comes back, and so fast (metres a second) isn't standing any more */
const STOOD = 3, STEPS = 0.3
/** so many seconds until a board looks again whether its place is still free. And so many heights of its own it may hang away from whoever it names */
const LOOKS = 0.08, CLOSE = 2.4
/** how far down a board at the side of the picture hangs, in heights of the window: over the roofs of the houses next door */
const SIDE = 0.15

interface Hint {
  el: HTMLElement; at: () => V3 | null; on: boolean; w: number; h: number
  /** near: it goes along over her head. gone: how far it is from its own place there right now, because something else needs that one. to: where it's going */
  near: boolean; gone: { x: number; y: number }; to: { x: number; y: number }
  /** near: -1 or 1 when it doesn't hang over anybody but at that side of the picture, because what it's about is further along there. stood: so many seconds somebody has to stand before it comes */
  side: -1 | 0 | 1; stood: number // (0: it also stays while she walks)
  /** near: seconds until it looks again whether its place is still free. lost: somebody's name that has no room close to them any more */
  look: number; lost: boolean
  /** how far it's gone: 0 it's held up, 1 it's under the picture (near: over it), and how fast that changes. x: where it stands on the lower edge, and y: how high over it, when another one stands under it */
  down: number; v: number; x: number; y: number
  /** near: where its ropes are tied, how far it has swung in degrees and how fast, where she was in the last picture, and how it was last drawn */
  tied: readonly [number, number]; swing: number; spin: number; from: V3 | null; drawn: string
  /** near: how long she has been standing, and where she was a moment ago */
  calm: number; was: V3 | null
  /** what it's meant to say now */
  says: { keys: string[]; label: string; big: boolean }
  /** and how it lies in the picture, so it also goes up right when she has gone on */
  over?: (down: number) => string
}

/** What a board gives way to. dear: a face, what somebody says, another board. It lies on that only when there's really no other place, and on anything else sooner than that. */
export type Taken = Rect & { dear?: boolean }
const price = (r: Taken): number => (r.dear ? 6000 : 900)

/**
 * The shortest way out of everybody's way: sideways or up, so that this box lies on none of the others and stays in the picture. It stays where it has gone
 * (`was`) as long as that's nearly as short, because a key that jumps to and fro is worse than one that hangs a bit further away. Nothing free: where it costs the least.
 */
export function aside(b: Rect, taken: readonly Taken[], was: { x: number; y: number }, size: { w: number; h: number }, air = 8): { x: number; y: number } {
  const X = [0, was.x], Y = [0, was.y]
  for (const r of taken) { X.push(r.x0 - air - b.x1, r.x1 + air - b.x0); Y.push(r.y0 - air - b.y1) }
  let best = { x: 0, y: 0 }, least = Infinity
  for (const x of X) for (const y of Y) {
    if (y > 0 || b.x0 + x < EDGE || b.x1 + x > size.w - EDGE || b.y0 + y < EDGE || b.y1 + y > size.h - EDGE) continue
    let cost = Math.hypot(x, y * 1.4) + Math.hypot(x - was.x, y - was.y) * 0.3
    for (const r of taken) if (b.x0 + x < r.x1 + air - 1 && b.x1 + x > r.x0 - air + 1 && b.y0 + y < r.y1 + air - 1 && b.y1 + y > r.y0 - air + 1) cost += price(r)
    if (cost < least) { best = { x, y }; least = cost }
  }
  return best
}

/** Who chooses first: the next key, then the name at the side of the picture, then the one over somebody. */
const rank = (h: Hint): number => (h.side ? 1 : h.stood < STOOD ? 2 : 0)

export class Hints {
  readonly el = document.createElement('div')
  private list = new Map<string, Hint>()
  /** how big each of them is, whenever that changes: other words, another window, the real letters instead of the ones before them */
  private sizes = new ResizeObserver(() => this.measure())
  /** a click on a hint is the key it shows, so a mouse can do whatever Enter can */
  press: (code: string) => void = () => undefined
  /** what no key may hang on, in dots of the page. The game knows (game.ts) */
  taken: () => readonly Taken[] = () => []
  constructor(parent: HTMLElement, private project: (p: V3) => { x: number; y: number }) {
    this.el.className = 'hud'; parent.append(this.el); addEventListener('resize', this.measure)
    // whoever presses a key sees the painted one go down
    const press = (e: KeyboardEvent, down: boolean): void => { const k = IS[e.code] ?? /^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]; if (k) for (const c of document.querySelectorAll(CAPS)) if (c.textContent === k) c.classList.toggle('down', down) }
    addEventListener('keydown', e => press(e, true), true); addEventListener('keyup', e => press(e, false), true); addEventListener('blur', () => { for (const c of document.querySelectorAll(CAPS)) c.classList.remove('down') })
  }

  /** at: null = not right now. big: for whoever has never played anything. near: it goes along over that place and doesn't stand on the lower edge. side, stood: see Hint */
  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false, near = false, side: -1 | 0 | 1 = 0, stood = STOOD): void {
    let h = this.list.get(id)
    if (!h) {
      const el = document.createElement('div'); el.className = 'hint board'; el.style.visibility = 'hidden'
      el.addEventListener('pointerdown', e => { if (!h!.on || !el.dataset.is?.startsWith('Enter|')) return; e.preventDefault(); e.stopPropagation(); this.press('Enter') })
      this.list.set(id, (h = { el, at, on: false, w: 0, h: 0, near, side, stood, gone: { x: 0, y: 0 }, to: { x: 0, y: 0 }, down: 1, v: 0, x: 0, y: 0, tied: TIED[0]!, swing: 0, spin: 0, from: null, drawn: '', calm: stood < STOOD ? 0 : STOOD, was: null, look: 0, lost: false, says: { keys, label, big } })); this.el.append(el); this.sizes.observe(el)
    }
    h.at = at; h.near = near; h.stood = stood; h.says = { keys, label, big }; h.on = true; if (h.down >= 1) h.side = side
  }
  /** Is what it's meant to say already on it? Other words are only painted on it while it's away. */
  private ready(h: Hint): boolean {
    const { keys, label, big } = h.says, want = keys.join('+') + '|' + label, now = `${want}|${big}|${h.near}`
    if (h.el.dataset.was === now) return true
    if (h.down < 1) return false
    h.el.dataset.was = now; h.el.dataset.is = want; h.el.classList.toggle('can', want.startsWith('Enter|')); h.el.classList.toggle('big', big); h.el.classList.toggle('near', h.near)
    // keys that do the same stand together, and beside them stands what they do
    const all: { keys: string[]; does: string }[] = keys.length ? [] : [{ keys: [], does: label }]
    for (const k of keys) { const does = label || (DOES[k] ?? ''), last = all[all.length - 1]; if (last?.does === does) last.keys.push(k); else all.push({ keys: [k], does }) }
    h.el.replaceChildren(...all.map(q => {
      const s = document.createElement('span'), b = document.createElement('b'); b.textContent = q.does
      s.append(...q.keys.map(k => { const c = document.createElement('span'); c.className = 'cap'; c.textContent = CAP[k] ?? k; return c }), ...(q.does ? [b] : [])); return s
    }))
    h.w = h.el.offsetWidth; h.h = h.el.offsetHeight; return true
  }
  private measure = (): void => { for (const h of this.list.values()) { h.w = h.el.offsetWidth; h.h = h.el.offsetHeight } }
  hide(id: string): void { const h = this.list.get(id); if (h) h.on = false }
  /** Is it meant to be there right now? */
  has(id: string): boolean { const h = this.list.get(id); return !!h && this.hangs(h) }
  /** where a key hangs in the picture right now, so that nobody talks over it */
  box(id: string): DOMRect | null { const h = this.list.get(id); return h && this.hangs(h) ? h.el.getBoundingClientRect() : null }
  /** The ones over somebody only while they stand, and a name only as long as it finds room close to them */
  private hangs(h: Hint): boolean { return h.on && !h.lost && (!h.near || h.side !== 0 || h.calm >= h.stood) }
  clear(): void { for (const h of this.list.values()) h.on = false }

  update(dt = 1 / 60): void {
    let all: readonly Taken[] | null = null; const taken = (): readonly Taken[] => (all ??= this.taken()), air = innerHeight * 0.02, t = performance.now() / 1000, list = [...this.list.values()].sort((a, b) => rank(a) - rank(b))
    for (const h of list) if (h.near) this.stands(h, dt)
    const up = new Map(list.map(h => [h, this.hangs(h) && this.ready(h) ? h.at() : null])), boards: Taken[] = []
    // the ones on the lower edge stand side by side, as many as fit, and the others over them
    const low = Math.max(EDGE + 4, air * 0.6), stand = new Map<Hint, { x: number; y: number }>(), wide = (r: Hint[]): number => r.reduce((a, h) => a + h.w, (r.length - 1) * air), rows: Hint[][] = []
    for (const h of list) if (!h.near && up.get(h)) { const r = rows[rows.length - 1]; if (r && wide([...r, h]) <= innerWidth - 2 * EDGE) r.push(h); else rows.push([h]) }
    let y = low
    for (const r of rows) {
      const high = Math.max(...r.map(h => h.h)); let x = this.beside(wide(r), y, high, r.find(h => h.down < 1)?.x, taken())
      for (const h of r) { stand.set(h, { x, y: y - low }); x += h.w + air } y += high + air * 0.6
    }
    for (const h of list) {
      const p = up.get(h)!, on = !!p, s = h.el.style; h.el.classList.toggle('on', on)
      const fresh = h.down >= 1, fast = h.near && h.stood ? SLOW : FAST; for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const d = Math.min(left, 1 / 120); h.v += (fast * fast * ((on ? 0 : 1) - h.down) - 2 * (h.near ? 0.8 : REST) * fast * h.v) * d; h.down += h.v * d }
      if (!on && h.down > 0.995) { h.down = 1; h.v = h.swing = h.spin = 0; h.from = null; h.lost = false; s.visibility = 'hidden'; continue }
      s.visibility = '' // (not 'visible': that would show it over the map as well, where everything of the street is away)
      if (!h.near) {
        const to = stand.get(h); if (to) { const k = fresh ? 1 : 1 - Math.exp(-dt * 11); h.x += (to.x - h.x) * k; h.y += (to.y - h.y) * k }
        s.transform = `translate(${h.x.toFixed(1)}px, ${(innerHeight - low - h.y - h.h + h.down * (h.h + low + h.y + 8)).toFixed(1)}px) rotate(${(0.5 * gust(3, t) * Math.sin(t * 1.7) - h.v * 0.12).toFixed(2)}deg)`; continue
      }
      if (!p) { if (h.over) s.transform = h.over(h.down); continue }
      const q = this.project(p), X = h.side ? (h.side < 0 ? EDGE : innerWidth - h.w - EDGE) : Math.max(EDGE, Math.min(innerWidth - h.w - EDGE, q.x - h.w / 2)), Y = h.side ? Math.max(EDGE, innerHeight * SIDE) : Math.max(EDGE, q.y - h.h)
      // (where there's no room over her it hangs beside her, never in front of her)
      const feet = this.project([p[0], p[1] - OVER, p[2]]).y, half = (feet - q.y) * 0.2, room = Math.max(8, innerHeight * 0.016), her: Taken = { x0: q.x - half, y0: q.y + room, x1: q.x + half, y1: feet, dear: true }
      if (fresh || (h.look -= dt) <= 0) { h.look = LOOKS; h.to = aside({ x0: X, y0: Y, x1: X + h.w, y1: Y + h.h }, [...taken(), ...boards, ...(h.side ? [] : [her])], h.to, { w: innerWidth, h: innerHeight }, room) }
      // somebody's name only comes down where it's close to them, and goes up again when somebody talks there. Further away nobody would know whose it is, and pushed aside by a third of itself it already hangs over somebody else
      if (h.stood < STOOD && !h.side && !h.says.keys.length) { const far = Math.max(Math.hypot(h.to.x, h.to.y) / h.h, (Math.abs(h.to.x) / h.w) * 3.4 * CLOSE); if (fresh && far > CLOSE) { h.down = 1; h.v = 0; s.visibility = 'hidden'; continue } h.lost = far > CLOSE * 1.4 }
      boards.push({ x0: X + h.to.x, y0: 0, x1: X + h.to.x + h.w, y1: innerHeight, dear: true }) // (its ropes are over it, and under it the next one's ropes would run right across its words)
      // it comes down where there's room, and later it slides
      const k = fresh ? 1 : 1 - Math.exp(-dt * 11); h.gone.x += (h.to.x - h.gone.x) * k; h.gone.y += (h.to.y - h.gone.y) * k
      const bx = X + h.gone.x, by = Y + h.gone.y, free = (a: number): boolean => { const x = bx + (h.w / 2) * (1 + a); return !taken().some(r => x > r.x0 - 9 && x < r.x1 + 9 && r.y0 < by) }
      if (fresh || !h.tied.every(free)) h.tied = TIED.find(q => q.every(free)) ?? h.tied
      // it hangs, so it stays a little behind when she runs, and swings on when she stops
      const runs = h.from && dt > 0 && !h.side ? (q.x - this.project(h.from).x) / dt : 0, pull = Math.max(-2.6, Math.min(2.6, runs * BACK)) + 0.3 * gust(3, t) * Math.sin(t * 1.7); h.from = [p[0], p[1], p[2]]
      for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const d = Math.min(left, 1 / 120); h.spin += (SWINGS * SWINGS * (pull - h.swing) - 2 * STILL * SWINGS * h.spin) * d; h.swing += h.spin * d }
      const drawn = `${h.tied} ${Math.ceil(by / 40) * 40 + 60}`; if (drawn !== h.drawn) { h.drawn = drawn; const [a, b] = h.tied; s.setProperty('--from', `${(50 + a * 50).toFixed(1)}%`); s.setProperty('--wide', `${((b - a) * 50).toFixed(1)}%`); s.setProperty('--long', `${drawn.split(' ')[1]}px`) }
      h.over = down => `translate(${bx.toFixed(1)}px, ${(by - down * (by + h.h + air)).toFixed(1)}px) rotate(${h.swing.toFixed(2)}deg)`; s.transform = h.over(h.down)
    }
  }
  /** How long she has been standing. It's counted in every picture, also as long as no board is up, so it's known when somebody calls. */
  private stands(h: Hint, dt: number): void {
    const p = h.at(); if (!p) return
    const far = h.was ? Math.hypot(p[0] - h.was[0], p[1] - h.was[1], p[2] - h.was[2]) : 0; h.was = [p[0], p[1], p[2]]
    if (dt > 0) h.calm = far > STEPS * dt ? 0 : h.calm + dt
  }
  /**
   * Where boards begin that stand so many dots (`up`) over the lower edge and are so wide and high: in the middle, or as near to it as the words down there let them. They stay where they
   * were (`was`) as long as that's nearly as good.
   */
  private beside(wide: number, up: number, high: number, was: number | undefined, taken: readonly Taken[]): number {
    const mid = (innerWidth - wide) / 2, air = Math.max(EDGE, innerHeight * 0.02), low = taken.filter(r => r.y1 > innerHeight - up - high - 6 && r.y0 < innerHeight - up + 6)
    let best = mid, least = Infinity
    for (const x of [mid, was ?? mid, ...low.flatMap(r => [r.x0 - air - wide, r.x1 + air])]) {
      if (x < air || x + wide > innerWidth - air) continue
      let cost = Math.abs(x - mid) + Math.abs(x - (was ?? mid)) * 0.3; for (const r of low) if (x < r.x1 + 6 && x + wide > r.x0 - 6) cost += price(r)
      if (cost < least) { best = x; least = cost }
    }
    return best
  }
}
