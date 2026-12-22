/**
 * Where somebody's words go, and how the tongue of their paper gets to their mouth. It tries every place there is and takes the best one:
 *
 * never  on the code, an answer, a face, a lamp, the lantern, the flame, the order or the keys, and it leaves some air around them
 * hardly on the rest of a body or on what somebody would miss (a price each)
 * best   close to whoever is talking, on the side they look to, with a tongue that gets to their mouth without crossing anything
 *
 * The rules come from comics (docs/research/real/bubbles.md). Pure numbers in dots of the page, nothing of the browser in here, so a test can
 * try every sentence on every screen.
 */
import type { Rect } from './plan'

export interface Spot { x: number; y: number }
/** Something nobody's words may cover. front: it hangs nearer to us than the paper, so a tail may pass behind it. area: room that something will need, so no paper lies there, and a tail may go through */
export interface Keep extends Rect { front?: boolean; area?: boolean }
/**
 * Whose words they are: the middle of their mouth. looks: how much they look to the right on the page, -1 to 1, and 0 means at us.
 * head: the round of their face. The tongue ends on its edge, or `far` dots from the mouth where the edge is further away, and never nearer than `near`.
 */
export interface Mouth extends Spot { looks?: number; near?: number; far?: number; head?: Spot & { r: number } }
export interface Room {
  /** how big the paper may be: the same words in a wide, a middle and a narrow block */
  sizes: readonly { w: number; h: number }[]
  mouth: Mouth
  /** the part of the screen it may use */
  within: Rect
  /** never covered */
  keep: readonly Keep[]
  /** better not covered: a price for lying on all of it */
  spare?: readonly { box: Rect; price: number }[]
  /** size of its letters. Everything else is measured in them */
  letter: number
  /** where the last sentence of the same mouth hung, and the side its tongue left it on: whoever goes on talking does it from where they talked before */
  was?: Spot | null
  side?: Side | null
  /** the paper hangs there already, and its tongue leaves it on this side, wherever the mouth goes */
  tied?: Side
  /** where the mouth will be as well while these words hang there: the paper stays, and its tongue has to get to all of them */
  also?: readonly Mouth[]
  /** two people in the street walk about under it, so it better hangs over their heads than beside them */
  over?: boolean
  /** a slip hangs on its lower edge, so its tongue better doesn't come out there */
  hung?: boolean
}

export type Side = 'left' | 'right' | 'up' | 'down'
/** The tongue: it leaves the paper on this side, at this spot of its edge, and bends to its tip. way: from the mouth outwards. */
export interface Tongue { side: Side; root: Spot; tip: Spot; way: Spot }

const over = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))
const grown = (r: Rect, by: number): Rect => ({ x0: r.x0 - by, y0: r.y0 - by, x1: r.x1 + by, y1: r.y1 + by })
const inside = (p: Spot, r: Rect): boolean => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x))
const unit = (x: number, y: number): Spot => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l } }
/** out of the paper, on each of its sides */
export const OUT: Record<Side, Spot> = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } }

/** From the mouth in this direction: how far to the edge of the face. */
function edge(m: Mouth, way: Spot): number {
  const near = m.near ?? 6, far = m.far ?? 14; if (!m.head) return near
  const dx = m.x - m.head.x, dy = m.y - m.head.y, b = dx * way.x + dy * way.y, c = dx * dx + dy * dy - m.head.r * m.head.r, d = b * b - c
  return clamp(d <= 0 ? near : -b + Math.sqrt(d) + 2, near, far)
}

/** Which side of the paper the tongue leaves. Up or down where there's a bit of way to go, else to the side. */
export function sideOf(b: Rect, m: Spot, letter: number): Side {
  const under = m.y - b.y1, above = b.y0 - m.y, right = m.x - b.x1, left = b.x0 - m.x
  if (Math.max(under, above) > letter * 1.1) return under > above ? 'down' : 'up'
  if (Math.max(right, left) > 0) return right > left ? 'right' : 'left'
  return under > above ? 'down' : 'up'
}

/** How far this mouth has got behind the edge its tongue leaves the paper on. More than nothing, and the tongue would have to go back under its own paper. */
export const past = (b: Rect, m: Spot, side: Side): number => (side === 'down' ? b.y1 - m.y : side === 'up' ? m.y - b.y0 : side === 'left' ? m.x - b.x0 : b.x1 - m.x)

/** The side its tongue leaves it on. When the mouth is going to be in other places too, it's the one from where it gets to all of them. */
function sideFor(b: Rect, m: Spot, letter: number, also: readonly Spot[] = []): Side {
  const side = sideOf(b, m, letter), all = [m, ...also]
  return also.length ? ([side, 'right', 'left', 'down', 'up'] as const).find(s => all.every(q => past(b, q, s) < 0)) ?? side : side
}

/** So many letters is the longest way from a mouth to its paper that anybody still sees as one thing. */
export const REACH = 7.5
/** From the mouth to the nearest edge of the paper, in letters. */
export const farFrom = (b: Rect, m: Spot, letter: number): number => Math.hypot(m.x - clamp(m.x, b.x0, b.x1), m.y - clamp(m.y, b.y0, b.y1)) / letter
/** How steeply the tongue may come to the mouth: nearly level, slanting, or steep, where there is hardly any room beside the face */
export const BENDS = [0.3, 0.65, 1.3] as const
/** Where the tongue of somebody who looks at us leaves the paper: nearer to its middle than the mouth, right under or over the mouth, or further out. The first one looks best, the others get past what's in the way. */
const LEANS = [1, 0, -1] as const
/** Half as wide as the tongue is where it grows from the paper, in letters (thick, below), and how round the paper's roundest corner is, in dots (scrap.ts cuts them). */
const GROWS = 1.08
export const rounded = (b: Rect): number => Math.min(14.2, (b.y1 - b.y0) * 0.27)
/** So far from every corner the middle of the tongue leaves the paper. Any nearer, and a bit of the corner sticks out beside it. */
export const clear = (b: Rect, letter: number): number => letter * GROWS + rounded(b) + 2
/** Half as wide as the tongue is halfway (what scrap.ts calls its foot), in dots: on a low sheet it's a bit thinner, so it still begins between the corners. */
export const footOf = (b: Rect, side: Side, letter: number): number => Math.min(letter * 0.6, ((side === 'left' || side === 'right' ? b.y1 - b.y0 : b.x1 - b.x0) / 2 - rounded(b) * 0.6) / 1.8)
/**
 * How the tongue goes from this sheet to that mouth: from the front of whoever looks to a side, from under the chin or over the brow of somebody who looks at us, and never across the face.
 * When the whole paper hangs behind their back it comes from there, level with the mouth, to their cheek: round to the front it would run over their eyes.
 */
export function tongue(b: Rect, m: Mouth, letter: number, side: Side = sideOf(b, m, letter), bend: number = BENDS[0], lean = 1): Tongue {
  const looks = m.looks ?? 0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, flat = side === 'left' || side === 'right', ahead = Math.abs(looks) > 0.25 ? Math.sign(looks) : 0
  const front = (ahead > 0 && b.x1 < m.x + letter) || (ahead < 0 && b.x0 > m.x - letter) ? -ahead : ahead
  let way: Spot
  if (flat) way = unit(front || (side === 'right' ? -1 : 1), clamp((cy - m.y) / (letter * 8), -0.35, 0.35))
  else way = front ? unit(front, side === 'down' ? -bend : bend) : unit((clamp((cx - m.x) / (letter * 6), -1, 1) || 0.4) * lean, side === 'down' ? -bend : 0.5 + bend)
  const off = edge(m, way), tip = { x: m.x + way.x * off, y: m.y + way.y * off }
  // it leaves the paper a bit further on in the direction it came from, so it bends once and softly
  const far = flat ? Math.abs(tip.x - (side === 'left' ? b.x0 : b.x1)) : Math.abs(tip.y - (side === 'up' ? b.y0 : b.y1)), corner = clear(b, letter), on = (v: number, lo: number, hi: number): number => clamp(v, Math.min(lo + corner, (lo + hi) / 2), Math.max(hi - corner, (lo + hi) / 2))
  const root = flat ? { x: side === 'left' ? b.x0 : b.x1, y: on(tip.y + way.y * far * 0.7, b.y0, b.y1) } : { x: on(tip.x + way.x * far * 0.7, b.x0, b.x1), y: side === 'up' ? b.y0 : b.y1 }
  return { side, root, tip, way }
}

/** A place on the tongue's middle line, 0 at the tip and 1 at the edge of the paper. */
export function along(t: Tongue, q: number): Spot {
  const far = Math.hypot(t.root.x - t.tip.x, t.root.y - t.tip.y) * 0.4, o = OUT[t.side], p = 1 - q, a = p * p * p, b = 3 * p * p * q, c = 3 * p * q * q, d = q * q * q
  return { x: t.tip.x * (a + b) + t.way.x * far * b + (t.root.x + o.x * far) * c + t.root.x * d, y: t.tip.y * (a + b) + t.way.y * far * b + (t.root.y + o.y * far) * c + t.root.y * d }
}

/** Half as wide as the tongue is here, in letters: a point at the mouth, wider and wider towards the paper, and it flares out where it grows from it (painted like this in scrap.ts). */
const thick = (q: number): number => 0.6 * (q ** 1.15 + 0.8 * Math.max(0, (q - 0.66) / 0.34) ** 2.2)

/** How many of its steps run over something, and how many of those over something nearer to us, behind which it only passes. */
export function crosses(t: Tongue, keep: readonly Keep[], letter: number): { over: number; behind: number } {
  let over = 0, behind = 0
  for (let i = 1; i < 12; i++) {
    const p = along(t, i / 12), half = letter * thick(i / 12)
    for (const q of keep) if (!q.area && p.x > q.x0 - half && p.x < q.x1 + half && p.y > q.y0 - half && p.y < q.y1 + half && !inside(t.tip, q)) { if (q.front) behind++; else over++; break }
  }
  return { over, behind }
}

/** What a place costs, less is better. hit: how much of something that is never covered it would cover, in dots. limit: it stops counting when it costs more than that. */
export function price(b: Rect, r: Room, limit = Infinity): { cost: number; hit: number; bend: number; lean: number; side: Side } {
  const { mouth: m, letter } = r, w = b.x1 - b.x0, h = b.y1 - b.y0, size = w * h, looks = m.looks ?? 0
  // how far the paper is from the mouth. The tongue needs a little way, and every step more is one too many
  const far = farFrom(b, m, letter)
  let cost = Math.max(0, 2.2 - far) * 45 + Math.max(0, far - 2.8) * 11 + Math.max(0, far - REACH) * 90 + (Math.abs(m.x - (b.x0 + b.x1) / 2) / letter) * 0.7, hit = 0
  if (Math.abs(looks) > 0.25 && ((b.x0 + b.x1) / 2 - m.x) * looks < 0) cost += 14 // behind somebody's back
  if (b.y0 > m.y) cost += 24 // words come out of a mouth and go up
  cost += Math.abs(Math.log(w / h / 3.4)) * 7
  const side = r.tied ?? sideFor(b, m, letter, r.also)
  if (side === 'left' || side === 'right') cost += (Math.max(0, b.y0 + clear(b, letter) - m.y, m.y - b.y1 + clear(b, letter)) / letter) * 8 // somebody beside a corner: the paper goes up or down a bit
  if (r.was) cost += (Math.hypot(b.x0 - r.was.x, b.y0 - r.was.y) / letter) * 0.6
  if (r.side && side !== r.side) cost += 40
  if (r.over ? side !== 'down' : r.hung && side === 'down') cost += 30
  for (const q of r.also ?? []) { const long = farFrom(b, q, letter); cost += Math.max(0, long - 2.8) * 4 + Math.max(0, long - REACH) * 30 + (past(b, q, side) > 0 ? 300 : 0) }
  if (cost >= limit) return { cost, hit, bend: BENDS[0], lean: 1, side }
  for (const k of r.keep) { const near = over(b, grown(k, letter * 0.75)); if (near) { hit += over(b, k); cost += (near / size) * 2200 } } // some air round everything
  if (hit) cost += 1e5 + (hit / size) * 1e5
  for (const s of r.spare ?? []) cost += (over(b, s.box) / size) * s.price
  if (cost >= limit) return { cost, hit, bend: BENDS[0], lean: 1, side }
  // what the tongue would cross, coming one way or the other
  const h2 = m.head; let least = Infinity, bend: number = BENDS[0], lean = 1
  for (const q of LEANS) {
    if (least < 24) break // (nothing in the way, and most of it is there to see)
    for (const k of BENDS) {
      const t = tongue(b, m, letter, side, k, q), on = crosses(t, r.keep, letter); let more = (k - BENDS[0]) * 6 + (1 - q) * 4 + on.over * 60 + on.behind * 6
      if (h2) for (let i = 2; i < 12; i++) { const p = along(t, i / 12); if (Math.hypot(p.x - h2.x, p.y - h2.y) < h2.r * 1.12) more += 40 }
      if (more < least) { least = more; bend = k; lean = q }
    }
  }
  for (const q of r.also ?? []) least += crosses(tongue(b, q, letter, side, bend, lean), r.keep, letter).over * 20
  return { cost: cost + least, hit, bend, lean, side }
}

export interface Found extends Rect { /** false when something that is never covered had to be covered after all */ free: boolean; /** which of the sizes */ size: number; /** the side its tongue leaves it on, how steeply it comes to the mouth, and how far in it leaves the paper */ side: Side; bend: number; lean: number; cost: number }
/** The best place and the best shape of the paper: first with big steps, then round the best few with small ones. */
export function room(r: Room): Found {
  const { within: a, letter } = r, step = letter * 1.7
  let best: Found = { x0: a.x0, y0: a.y0, x1: a.x0 + r.sizes[0]!.w, y1: a.y0 + r.sizes[0]!.h, free: false, size: 0, side: 'down', bend: BENDS[0], lean: 1, cost: Infinity }
  r.sizes.forEach(({ w, h }, size) => {
    const X = Math.max(a.x0, a.x1 - w), Y = Math.max(a.y0, a.y1 - h), top: Found[] = []
    const at = (x: number, y: number, limit: number): Found | null => { const b = { x0: clamp(x, a.x0, X), y0: clamp(y, a.y0, Y), x1: 0, y1: 0 }; b.x1 = b.x0 + w; b.y1 = b.y0 + h; const p = price(b, r, limit); return p.cost < limit ? { ...b, free: !p.hit, size, side: p.side, bend: p.bend, lean: p.lean, cost: p.cost } : null }
    const nx = Math.max(1, Math.ceil((X - a.x0) / step)), ny = Math.max(1, Math.ceil((Y - a.y0) / step))
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const f = at(a.x0 + ((X - a.x0) * i) / nx, a.y0 + ((Y - a.y0) * j) / ny, top[3]?.cost ?? Infinity); if (f) { top.push(f); top.sort((p, q) => p.cost - q.cost); top.length = Math.min(4, top.length) } }
    for (const from of top) {
      let now = from
      for (let s = step / 2; s > 1.5; s /= 2) for (let turn = 0; turn < 3; turn++) { const was = now; for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) now = at(now.x0 + x * s, now.y0 + y * s, now.cost) ?? now; if (now === was) break }
      if (now.cost < best.cost) best = now
    }
  })
  return best
}
