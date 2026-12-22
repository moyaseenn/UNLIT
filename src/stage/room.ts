/**
 * Where a balloon goes. It tries every place there is and takes the best one:
 *
 * never  on the code, an answer, a face, the lantern, the paper or the keys, and it leaves a hand's width of air around them
 * hardly on the rest of a body or on what somebody would miss (a price each)
 * best   close to whoever is talking, with a tail that reaches their mouth without crossing anything
 *
 * The rules come from comics (docs/research/real/picture-and-words.md). Pure numbers in CSS pixels, nothing of the browser in here, so a test can try
 * every sentence on every screen.
 */
import type { Rect } from './plan'

export interface Spot { x: number; y: number }
export interface Room {
  /** how big the balloon is */
  w: number
  h: number
  /** where the words come from */
  mouth: Spot
  /** the part of the screen it may use */
  within: Rect
  /** never covered */
  keep: Rect[]
  /** better not covered: a price for lying on all of it */
  spare?: { box: Rect; price: number }[]
  /** air round everything that is never covered */
  air: number
  /** where it was for the last sentence: words that jump about are hard to read */
  was?: Spot | null
}

const over = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
const grown = (r: Rect, by: number): Rect => ({ x0: r.x0 - by, y0: r.y0 - by, x1: r.x1 + by, y1: r.y1 + by })
const inside = (p: Spot, r: Rect): boolean => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1

/** How far along the way from a to b the box begins, 1 when it's never met. */
function meets(a: Spot, b: Spot, r: Rect): number {
  let t0 = 0, t1 = 1
  for (const [p, d, lo, hi] of [[a.x, b.x - a.x, r.x0, r.x1], [a.y, b.y - a.y, r.y0, r.y1]] as const) {
    if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return 1; continue }
    const u = (lo - p) / d, v = (hi - p) / d
    t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v))
  }
  return t0 <= t1 ? t0 : 1
}

/** From where to where the tail goes: out of the balloon's edge, towards the mouth, and it stops before it touches the face. */
export function tail(b: Rect, mouth: Spot, longest: number, gap: number, face?: Rect): { from: Spot; to: Spot } {
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, w = b.x1 - b.x0, h = b.y1 - b.y0
  // It leaves the long side as near to the mouth as it can without sitting on a corner.
  const above = mouth.y < b.y0, under = mouth.y > b.y1
  const from = above || under
    ? { x: Math.max(b.x0 + w * 0.2, Math.min(b.x1 - w * 0.2, mouth.x + (cx - mouth.x) * 0.25)), y: above ? b.y0 : b.y1 }
    : { x: mouth.x < cx ? b.x0 : b.x1, y: Math.max(b.y0 + h * 0.3, Math.min(b.y1 - h * 0.3, mouth.y + (cy - mouth.y) * 0.4)) }
  const dx = mouth.x - from.x, dy = mouth.y - from.y, far = Math.hypot(dx, dy) || 1, long = Math.max(0, Math.min(longest, far * (face ? meets(from, mouth, face) : 1) - gap))
  return { from, to: { x: from.x + (dx / far) * long, y: from.y + (dy / far) * long } }
}

/** The upper left corner of the best place. `free` is false when something that is never covered had to be covered after all. */
export function room(r: Room): Spot & { free: boolean } {
  const { w, h, mouth, within, was } = r, air = r.air, keep = r.keep.map(k => grown(k, air)), size = w * h
  const x1 = Math.max(within.x0, within.x1 - w), y1 = Math.max(within.y0, within.y1 - h), nx = Math.max(1, Math.round((x1 - within.x0) / 9)), ny = Math.max(1, Math.round((y1 - within.y0) / 9))
  let best = { x: within.x0, y: within.y0, free: false }, least = Infinity
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
    const x = within.x0 + ((x1 - within.x0) * i) / nx, y = within.y0 + ((y1 - within.y0) * j) / ny, b = { x0: x, y0: y, x1: x + w, y1: y + h }
    let hit = 0, cost = 0
    for (const k of keep) hit += over(b, k)
    if (hit) cost += 1e5 + (hit / size) * 1e5
    for (const s of r.spare ?? []) cost += (over(b, s.box) / size) * s.price
    // how far the words are from the mouth, counted from the edge. Right above it is the natural place
    const nearX = Math.max(b.x0, Math.min(b.x1, mouth.x)), nearY = Math.max(b.y0, Math.min(b.y1, mouth.y)), far = Math.hypot(mouth.x - nearX, mouth.y - nearY)
    if (inside(mouth, b)) cost += 400
    cost += Math.max(0, far - air * 2) * 0.32 + Math.max(0, air * 1.3 - far) * 3 + Math.abs(mouth.x - (x + w / 2)) * 0.05 + (y > mouth.y ? 6 : 0)
    // what the tail would cross
    const t = tail(b, mouth, 1e4, 0)
    for (let q = 1; q < 14; q++) { const p = { x: t.from.x + ((mouth.x - t.from.x) * q) / 14, y: t.from.y + ((mouth.y - t.from.y) * q) / 14 }; for (const k of r.keep) if (inside(p, k) && !inside(mouth, k)) { cost += 7; break } }
    if (was) cost += Math.hypot(x - was.x, y - was.y) * 0.03
    if (cost < least) { least = cost; best = { x, y, free: !hit } }
  }
  return best
}
