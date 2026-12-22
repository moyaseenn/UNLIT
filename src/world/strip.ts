/**
 * The street. Every island is one long strip: flat stretches with a building
 * on each, joined by short curved flights of stairs. A point on it is (s, r, y):
 * s metres along the street, r metres away from the reader and into the
 * buildings, y metres above the sea.
 *
 * The strip bends round an island, but only in the stairs. A building and
 * everything that belongs to it (its letters, its balconies, whoever climbs it)
 * stands on a straight stretch, so its own flat metres are the world's metres.
 *
 * side 1: the street runs round the outside and you look in at it.
 * side -1: it runs round the inside, of a lagoon or a shaft, and you look out.
 */
export const TAU = Math.PI * 2
/** half the street's width */
export const HALF = 2.5
/** r of the building line */
export const FACADE = 2.5

export interface Piece {
  /** metres of flat street */
  len: number
  /** metres of stairs before it */
  gap: number
  /** how much higher it is than the one before */
  step: number
}

export interface Plan {
  side: 1 | -1
  /** radius of the street's middle line at the start and at the end */
  from: number
  to: number
  /** height of the first stretch above the sea */
  y: number
  /** where round the circle it starts, in radians */
  turn: number
  pieces: Piece[]
}

export interface Lot {
  i: number
  s0: number
  s1: number
  /** the middle, where the building's own x is 0 */
  s: number
  y: number
  /** the middle of the street there, and which way is along */
  x: number
  z: number
  tx: number
  tz: number
}

export interface Frame { x: number; z: number; tx: number; tz: number }

const FINE = 0.5

export class Strip {
  readonly side: 1 | -1
  readonly lots: Lot[] = []
  readonly min: number
  readonly max: number
  readonly plan: Plan
  private angles: number[] = []
  private smooth: number[] = []

  constructor(plan: Plan) {
    this.plan = plan
    this.side = plan.side
    let s = 0
    let y = plan.y
    for (const p of plan.pieces) {
      if (this.lots.length) { s += p.gap; y += p.step }
      this.lots.push({ i: this.lots.length, s0: s, s1: s + p.len, s: s + p.len / 2, y, x: 0, z: 0, tx: 1, tz: 0 })
      s += p.len
    }
    this.min = 0
    this.max = s
    // the ideal curve, one sample every half metre
    let a = plan.turn
    for (let q = 0; q <= this.max + FINE * 2; q += FINE) {
      this.angles.push(a)
      a -= (this.side * FINE) / this.radiusAt(q + FINE / 2)
    }
    for (const l of this.lots) {
      const an = this.angleAt(l.s), R = this.radiusAt(l.s)
      l.x = R * Math.cos(an); l.z = R * Math.sin(an)
      l.tx = this.side * Math.sin(an); l.tz = -this.side * Math.cos(an)
    }
    // an even climb with no steps in it, for the camera and the shadows
    let v = Array.from({ length: this.angles.length }, (_, k) => this.ground(k * FINE))
    for (let pass = 0; pass < 2; pass++) {
      const sum = [0]; for (const q of v) sum.push(sum[sum.length - 1]! + q)
      const w = 14
      v = v.map((_, k) => { const lo = Math.max(0, k - w), hi = Math.min(v.length - 1, k + w); return (sum[hi + 1]! - sum[lo]!) / (hi - lo + 1) })
    }
    this.smooth = v
  }

  private sample(list: number[], s: number): number {
    const q = Math.min(list.length - 1.001, Math.max(0, s / FINE)), k = Math.floor(q), t = q - k
    return list[k]! + (list[k + 1]! - list[k]!) * t
  }
  radiusAt(s: number): number {
    const t = Math.min(1, Math.max(0, s / this.max))
    return this.plan.from + (this.plan.to - this.plan.from) * t
  }
  /** Where round the circle, on the ideal curve. Past either end it goes on. */
  angleAt(s: number): number {
    const over = s < 0 ? s : s > this.max ? s - this.max : 0
    return this.sample(this.angles, s) - (this.side * over) / this.radiusAt(s)
  }
  /** The even climb: camera and shadow map use this one. */
  smoothY(s: number): number { return this.sample(this.smooth, s) }

  /** The last stretch that starts at or before s. */
  private before(s: number): number {
    let lo = 0, hi = this.lots.length - 1
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.lots[m]!.s0 <= s) lo = m; else hi = m - 1 }
    return lo
  }
  /** The stretch you are on, or the nearest one when you are on the stairs. */
  lotAt(s: number): Lot {
    const l = this.lots[this.before(s)]!, n = this.lots[l.i + 1]
    return n && s - l.s1 > n.s0 - s ? n : l
  }
  /** The stairs you are on, if you are on any. */
  stairAt(s: number): { from: Lot; to: Lot } | null {
    const l = this.lots[this.before(s)]!, n = this.lots[l.i + 1]
    return n && s > l.s1 ? { from: l, to: n } : null
  }

  /** Middle of the street and its direction. Straight along every stretch, turning only on the stairs. */
  frame(s: number, out: Frame = { x: 0, z: 0, tx: 1, tz: 0 }): Frame {
    const l = this.lots[this.before(s)]!, n = this.lots[l.i + 1]
    if (s <= l.s1 || !n) {
      const d = s - l.s
      out.x = l.x + l.tx * d; out.z = l.z + l.tz * d; out.tx = l.tx; out.tz = l.tz
      return out
    }
    const half = l.s1 - l.s, half2 = n.s - n.s0
    const ax = l.x + l.tx * half, az = l.z + l.tz * half, bx = n.x - n.tx * half2, bz = n.z - n.tz * half2
    const t = (s - l.s1) / (n.s0 - l.s1), m = Math.hypot(bx - ax, bz - az) * 1.05
    const t2 = t * t, t3 = t2 * t
    const h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = -2 * t3 + 3 * t2, h3 = t3 - t2
    out.x = h0 * ax + h1 * m * l.tx + h2 * bx + h3 * m * n.tx
    out.z = h0 * az + h1 * m * l.tz + h2 * bz + h3 * m * n.tz
    const d0 = 6 * t2 - 6 * t, d1 = 3 * t2 - 4 * t + 1, d3 = 3 * t2 - 2 * t
    const dx = d0 * (ax - bx) + d1 * m * l.tx + d3 * m * n.tx, dz = d0 * (az - bz) + d1 * m * l.tz + d3 * m * n.tz
    const k = Math.hypot(dx, dz) || 1
    out.tx = dx / k; out.tz = dz / k
    return out
  }

  /** Height of the walking surface. */
  ground(s: number): number {
    const l = this.lots[this.before(s)]!, n = this.lots[l.i + 1]
    if (s <= l.s1 || !n) return l.y
    const [a, b] = this.flight(l, n)
    return l.y + (n.y - l.y) * Math.min(1, Math.max(0, (s - a) / (b - a)))
  }
  /** How high the stone under a boot is: the street, or the step it stands on. (The feet of the game walk up a smooth slope, `ground`, so nothing jolts.) */
  tread(s: number): number {
    const l = this.lots[this.before(s)]!, n = this.lots[l.i + 1]; if (s <= l.s1 || !n) return l.y
    const { a, b, run, up } = this.steps(l, n); return s <= a ? l.y : s >= b ? n.y : up ? l.y + up * (Math.floor((s - a) / run) + (up > 0 ? 1 : 0)) : this.ground(s)
  }
  /** The steps between two stretches: from a to b, how many, how deep and how high each one is. Nearly level ground has none (up: 0) */
  steps(l: Lot, n: Lot): { a: number; b: number; many: number; run: number; up: number } {
    const [a, b] = this.flight(l, n), h = n.y - l.y, many = Math.max(3, Math.round(Math.abs(h) / 0.17)); return { a, b, many, run: (b - a) / many, up: Math.abs(h) < 0.05 ? 0 : h / many }
  }
  /** The steps between two stretches leave a hand's width of landing at both ends. */
  flight(l: Lot, n: Lot): [number, number] {
    const m = Math.min(0.3, (n.s0 - l.s1) * 0.15)
    return [l.s1 + m, n.s0 - m]
  }
}

// ---- the island being drawn right now. One at a time, so the pen can just ask.
let now = new Strip({ side: -1, from: 100, to: 100, y: 3, turn: 0, pieces: [{ len: 10, gap: 0, step: 0 }] })
export const useStrip = (s: Strip): Strip => (now = s)
export const strip = (): Strip => now

const f0: Frame = { x: 0, z: 0, tx: 1, tz: 0 }
/** (s, r, absolute height) to the world. */
export function place<T extends { x: number; y: number; z: number }>(s: number, r: number, y: number, out: T): T {
  now.frame(s, f0)
  out.x = f0.x + f0.tz * r; out.y = y; out.z = f0.z - f0.tx * r
  return out
}
export const at = (s: number, r: number, y: number): { x: number; y: number; z: number } => place(s, r, y, { x: 0, y: 0, z: 0 })
export const ground = (s: number): number => now.ground(s)
export const smoothY = (s: number): number => now.smoothY(s)
/** three.js rotation.y that turns a thing's own +x along the street and its front to the reader. */
export const yawAt = (s: number): number => { now.frame(s, f0); return Math.atan2(-f0.tz, f0.tx) }
