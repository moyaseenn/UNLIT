/**
 * Which key to press now, and what it does: a small board painted like the signs of the houses, with keys on it and a word beside them. Somebody holds it up on a stick from under the
 * picture, always in the middle of the lower edge, so one always knows where to look and it never hangs in front of a name or a face. Only while she walks and climbs for the first time
 * the next key goes along right over her head, because then one looks at her: whoever holds it has a longer stick and walks along. That one gives way: to the paper somebody's words are
 * on, to a name over a door, to a face. And its stick goes down behind her back, never across her or across a face.
 */
import { gust } from '../physics/wind'
import type { Rect } from '../stage/plan'
import type { V3 } from '../world/pen'

/** so many metres over our feet hangs a key that goes along with us, clear of the hood and the stick */
export const OVER = 1.8

/** What a key does, as long as nobody says it better. */
const DOES: Record<string, string> = { '←': 'walk', '→': 'walk', space: 'jump' }
/** which keys of the keyboard push the painted one down */
const IS: Record<string, string> = { ArrowLeft: '←', KeyA: '←', ArrowRight: '→', KeyD: '→', Space: 'space', Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Esc', KeyM: 'M' }
/** A board on a stick in a hand: how fast it follows (radians a second), and how soon it comes to rest. The long stick is slower. */
const FAST = 15, SLOW = 10, REST = 0.62
/** where the long stick can go down, in metres beside her, the best first */
const BESIDE = [-0.62, 0.62, -1.1, 1.1]

interface Hint {
  el: HTMLElement; at: () => V3 | null; on: boolean; w: number; h: number
  /** near: it goes along over her head. gone: how far it is from its own place there right now, because something else needs that one. to: where it's going */
  near: boolean; gone: { x: number; y: number }; to: { x: number; y: number }
  /** how far it's down: 0 it's held up, 1 it's under the picture, and how fast that changes. x: where it stands on the lower edge */
  down: number; v: number; x: number
  /** near: how many metres beside her its stick goes down, where that is on the board now, in dots, and how long it was when it was last drawn */
  foot: number; stick: number; drawn: string
  /** and how it lies in the picture, so it also goes down right when she has gone on */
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
    const press = (e: KeyboardEvent, down: boolean): void => { const k = IS[e.code]; if (k) for (const c of document.querySelectorAll('.hint .cap, .map-key .cap, .meet .cap')) if (c.textContent === k) c.classList.toggle('down', down) }
    addEventListener('keydown', e => press(e, true), true); addEventListener('keyup', e => press(e, false), true); addEventListener('blur', () => { for (const c of document.querySelectorAll('.hint .cap.down, .map-key .cap.down, .meet .cap.down')) c.classList.remove('down') })
  }

  /** at: null = not right now. big: for whoever has never played anything. near: it goes along over that place and doesn't stand on the lower edge */
  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false, near = false): void {
    let h = this.list.get(id)
    if (!h) {
      const el = document.createElement('div'); el.className = 'hint board'; el.style.visibility = 'hidden'
      el.addEventListener('pointerdown', e => { if (!h!.on || !el.dataset.is?.startsWith('Enter|')) return; e.preventDefault(); e.stopPropagation(); this.press('Enter') })
      this.list.set(id, (h = { el, at, on: false, w: 0, h: 0, near, gone: { x: 0, y: 0 }, to: { x: 0, y: 0 }, down: 1, v: 0, x: 0, foot: 0, stick: 0, drawn: '' })); this.el.append(el)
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
        s.append(...q.keys.map(k => { const c = document.createElement('span'); c.className = 'cap'; c.textContent = k; return c }), ...(q.does ? [b] : [])); return s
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
    let taken: readonly Rect[] | null = null; const air = innerHeight * 0.02, t = performance.now() / 1000, all = [...this.list.values()], up = new Map(all.map(h => [h, h.on ? h.at() : null]))
    // the ones on the lower edge stand side by side
    const row = all.filter(h => !h.near && up.get(h)); let x = (innerWidth - row.reduce((a, h) => a + h.w, 0) - air * Math.max(0, row.length - 1)) / 2
    for (const h of all) {
      const p = up.get(h)!, on = !!p, s = h.el.style; h.el.classList.toggle('on', on)
      const fresh = h.down >= 1, fast = h.near ? SLOW : FAST; for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 120) { const d = Math.min(left, 1 / 120); h.v += (fast * fast * ((on ? 0 : 1) - h.down) - 2 * (h.near ? 0.8 : REST) * fast * h.v) * d; h.down += h.v * d }
      if (!on && h.down > 0.995) { h.down = 1; h.v = 0; s.visibility = 'hidden'; continue }
      s.visibility = 'visible'
      if (!h.near) {
        if (on) { h.x = fresh ? x : h.x + (x - h.x) * (1 - Math.exp(-dt * 11)); x += h.w + air }
        s.transform = `translate(${h.x.toFixed(1)}px, ${(innerHeight - air * 0.6 - h.h + h.down * (h.h + air)).toFixed(1)}px) rotate(${(0.5 * gust(3, t) * Math.sin(t * 1.7) - h.v * 0.12).toFixed(2)}deg)`; continue
      }
      if (!p) { if (h.over) s.transform = h.over(h.down); continue }
      const q = this.project(p), X = Math.max(8, Math.min(innerWidth - h.w - 8, q.x - h.w / 2)), Y = Math.max(8, q.y - h.h)
      h.to = aside({ x0: X, y0: Y, x1: X + h.w, y1: Y + h.h }, (taken ??= this.taken()), h.to, { w: innerWidth, h: innerHeight })
      // it comes up where there's room, and later it slides
      const k = fresh ? 1 : 1 - Math.exp(-dt * 11); h.gone.x += (h.to.x - h.gone.x) * k; h.gone.y += (h.to.y - h.gone.y) * k
      // the stick: down beside her, where it crosses nobody's face and no word
      const bx = X + h.gone.x, by = Y + h.gone.y, m = Math.abs(q.y - this.project([p[0], p[1] + 1, p[2]]).y), free = (f: number): boolean => { const x = q.x + f * m; return x > bx + h.w * 0.08 && x < bx + h.w * 0.92 && !taken!.some(r => x > r.x0 - 12 && x < r.x1 + 12 && r.y1 > by + h.h) }
      if (fresh || !free(h.foot)) h.foot = BESIDE.find(free) ?? (fresh ? BESIDE[0]! : h.foot)
      const want = Math.max(h.w * 0.08, Math.min(h.w * 0.92, q.x + h.foot * m - bx)); h.stick = fresh ? want : h.stick + (want - h.stick) * (1 - Math.exp(-dt * 11))
      const drawn = `${h.stick.toFixed(0)}px ${(innerHeight - by + 30).toFixed(0)}px`; if (drawn !== h.drawn) { h.drawn = drawn; const [x, long] = drawn.split(' '); s.setProperty('--stick', x!); s.setProperty('--long', long!) }
      h.over = down => `translate(${bx.toFixed(1)}px, ${(by + down * (innerHeight - by + air)).toFixed(1)}px) rotate(${(0.25 * gust(3, t) * Math.sin(t * 1.7) - h.v * 0.04).toFixed(2)}deg)`; s.transform = h.over(h.down)
    }
  }
}
