// The paper and the brushes that paint our shared strips. Metres along (u, it runs round and meets itself) and across (v).
// Every dab carries two things at once: the real colour, only to compare with, and what the game keeps of it:
// tone (0 dark, .5 the thing's own colour, 1 light), line, wear and cool.
export type V2 = [number, number]
export type Col = [number, number, number]
export interface Dab { c: Col; m: [number, number, number, number] }

export const hex = (h: string): Col => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as Col
export const tone = (h: string, t: number, cool = 0): Dab => ({ c: hex(h), m: [t, 0, 0, cool] })
export const line = (h: string, k = 1): Dab => ({ c: hex(h), m: [0.2, k, 0, 0] })
export const wear = (h: string, t = 0.5): Dab => ({ c: hex(h), m: [t, 0, 1, 0] })
export const between = (a: Dab, b: Dab, t: number): Dab => ({ c: a.c.map((x, i) => x + (b.c[i]! - x) * t) as Col, m: a.m.map((x, i) => x + (b.m[i]! - x) * t) as Dab['m'] })
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const mod = (a: number, n: number) => ((a % n) + n) % n

/** Dice that always fall the same way for the same word. */
export interface Dice { (): number; f(a: number, b: number): number; s(a: number): number; int(a: number, b: number): number; pick<T>(l: readonly T[]): T }
export function dice(word: string | number): Dice {
  let h = 2166136261; for (const c of String(word)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const r = (() => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }) as Dice
  r.f = (a, b) => a + (b - a) * r(); r.s = a => (r() * 2 - 1) * a; r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = l => l[Math.floor(r() * l.length)]!
  return r
}
const tables = new Map<string, Float32Array>()
/** Smooth noise, -1..1. px, py: after how many steps it meets itself again. */
export function grit(seed: string | number, px = 128, py = 128): (x: number, y: number) => number {
  let t = tables.get(String(seed)); if (!t) { const r = dice('g' + seed); t = Float32Array.from({ length: 16384 }, () => r() * 2 - 1); tables.set(String(seed), t) }
  const T = t; return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = mod(i, px) & 127, b = mod(i + 1, px) & 127, c = (mod(j, py) & 127) << 7, d = (mod(j + 1, py) & 127) << 7; return (T[a + c]! * (1 - f) + T[b + c]! * f) * (1 - g) + (T[a + d]! * (1 - f) + T[b + d]! * f) * g }
}
/** An unsteady line, -1..1. */
export const wave = (seed: string | number) => { const r = dice('w' + seed), a = r.f(0, 9), b = r.f(0, 9), c = r.f(0, 9); return (x: number) => Math.sin(x + a) * 0.5 + Math.sin(x * 2.3 + b) * 0.3 + Math.sin(x * 4.7 + c) * 0.2 }

export interface Stroke {
  a?: number; soft?: number | [number, number]; taper?: [number, number]; thin?: number; dry?: number; run?: number
  hairs?: number; wob?: number; vary?: number; to?: Dab; seed?: string | number; keep?: (i: number) => number
}

export class Paper {
  c: Float32Array; m: Float32Array; a: Float32Array; w: number; h: number; k: number; round: boolean; both: boolean; r: Dice
  /** see-through paper, for marks: what is painted keeps its own strength, and `a` says how much it covers */
  clear = false
  private D = new Float32Array(0); private L = this.D; private Q = this.D
  /** w x h dots, k dots a metre. round: the right end meets the left one. both: top and bottom meet too. */
  constructor(w: number, h: number, k: number, name: string, round = true, both = false) { this.w = w; this.h = h; this.k = k; this.round = round; this.both = both; this.r = dice('paper' + name); const n = w * h; this.c = new Float32Array(n * 3); this.m = new Float32Array(n * 4); this.a = new Float32Array(n) }
  get long() { return this.w / this.k } get wide() { return this.h / this.k }
  u(i: number) { return ((i % this.w) + 0.5) / this.k } v(i: number) { return (Math.floor(i / this.w) + 0.5) / this.k }
  put(i: number, d: Dab, a: number, shade = 1) {
    const q = i * 3, p = i * 4, c = this.c, m = this.m
    if (this.clear) { const n = this.a[i]! + (1 - this.a[i]!) * a; this.a[i] = n; a = n > 1e-6 ? a / n : 0; for (let y = 0; y < 3; y++) c[q + y]! += (d.c[y]! * shade - c[q + y]!) * a; m[p]! += (clamp(d.m[0] + (shade - 1) * 1.2) - m[p]!) * a; for (let y = 1; y < 4; y++) m[p + y]! += (d.m[y]! - m[p + y]!) * a; return }
    for (let y = 0; y < 3; y++) c[q + y]! += (d.c[y]! * shade - c[q + y]!) * a
    m[p]! += (clamp(d.m[0] + (shade - 1) * 1.2) - m[p]!) * a; for (let y = 1; y < 4; y++) m[p + y]! += (d.m[y]! - m[p + y]!) * a
    this.a[i]! += (1 - this.a[i]!) * a
  }
  fill(d: Dab) { for (let i = 0; i < this.w * this.h; i++) { for (let y = 0; y < 3; y++) this.c[i * 3 + y] = d.c[y]!; for (let y = 0; y < 4; y++) this.m[i * 4 + y] = d.m[y]!; this.a[i] = 1 } return this }
  wash(d: Dab, f: (u: number, v: number, i: number) => number) { const { w, h, k } = this; for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i++) { const t = f((x + 0.5) / k, (j + 0.5) / k, i); if (t > 0) this.put(i, d, t > 1 ? 1 : t) } return this }
  /** soft clouds of one tone; size in metres, they meet themselves at the ends */
  cloud(d: Dab, o: { size: number; a?: number; seed: string | number; from?: number; soft?: number; keep?: (i: number) => number; flat?: number }) {
    const px = Math.max(1, Math.round(this.long / o.size)), s = px / this.long, fy = (o.flat ?? 1) * s, py = this.both ? Math.max(1, Math.round(this.wide * fy)) : 128, sy = this.both ? py / this.wide : fy, A = grit('c1' + o.seed, px, py), B = grit('c2' + o.seed, px * 2, py * 2), C = grit('c3' + o.seed, px * 4, py * 4), from = o.from ?? 0, soft = o.soft ?? 0.3
    return this.wash(d, (u, v, i) => { const n = A(u * s, v * sy) * 0.62 + B(u * s * 2, v * sy * 2) * 0.3 + C(u * s * 4, v * sy * 4) * 0.14; return step(from, from + soft, n) * (o.a ?? 0.7) * (o.keep ? o.keep(i) : 1) })
  }
  static flow(p: V2[], n = 6): V2[] {
    if (p.length < 3) return p
    const o: V2[] = []
    for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(p.length - 1, i + 2)]!; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(q => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * t + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * t2 + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * t3)) as V2) } }
    o.push(p[p.length - 1]!); return o
  }
  /** the heart of every brush: all dots near a path, how far along it (0..1) and how far beside it */
  private along(path: V2[], half: (t: number) => number, max: number, f: (i: number, t: number, q: number, hw: number) => void) {
    const { w, h, k } = this, n = path.length, X = path.map(p => p[0] * k - 0.5), Y = path.map(p => p[1] * k - 0.5), len = [0]
    for (let i = 1; i < n; i++) len.push(len[i - 1]! + Math.hypot(X[i]! - X[i - 1]!, Y[i]! - Y[i - 1]!))
    const T = len[n - 1] || 1, R = max * k + 2
    let x0 = Math.floor(Math.min(...X) - R), x1 = Math.ceil(Math.max(...X) + R), y0 = Math.floor(Math.min(...Y) - R), y1 = Math.ceil(Math.max(...Y) + R)
    if (!this.round) { x0 = Math.max(0, x0); x1 = Math.min(w - 1, x1) } if (!this.both) { y0 = Math.max(0, y0); y1 = Math.min(h - 1, y1) }
    if (x1 < x0 || y1 < y0) return
    const W = x1 - x0 + 1, H = y1 - y0 + 1; if (this.D.length < W * H) { this.D = new Float32Array(W * H * 1.5); this.L = new Float32Array(W * H * 1.5); this.Q = new Float32Array(W * H * 1.5) }
    const { D, L, Q } = this; D.fill(1e9, 0, W * H)
    for (let s = 0; s + 1 < n; s++) {
      const ax = X[s]!, ay = Y[s]!, dx = X[s + 1]! - ax, dy = Y[s + 1]! - ay, l2 = dx * dx + dy * dy; if (l2 < 1e-9) continue
      const l = Math.sqrt(l2), a = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - R)), b = Math.min(x1, Math.ceil(Math.max(ax, ax + dx) + R)), c = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - R)), d = Math.min(y1, Math.ceil(Math.max(ay, ay + dy) + R))
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const px = i - ax, py = j - ay, t = clamp((px * dx + py * dy) / l2), qx = px - dx * t, qy = py - dy * t, dd = Math.sqrt(qx * qx + qy * qy), o = (j - y0) * W + i - x0; if (dd < D[o]!) { D[o] = dd; L[o] = (len[s]! + l * t) / T; Q[o] = dx * py - dy * px < 0 ? -1 : 1 } }
    }
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const o = (j - y0) * W + i - x0; if (D[o]! > R) continue; const t = L[o]!, hw = half(t) * k; if (D[o]! > hw + 1.5) continue; f(mod(j, h) * w + mod(i, w), t, Q[o]! * D[o]!, hw) }
  }
  /** one stroke of a flat brush, width in metres */
  stroke(pts: V2[], width: number, d: Dab, o: Stroke = {}) {
    const B = o.to, a = o.a ?? 1, [sl, sr] = Array.isArray(o.soft) ? o.soft : [o.soft ?? 0, o.soft ?? 0], [ti, to] = o.taper ?? [0.08, 0.15], thin = o.thin ?? 0, seed = o.seed ?? this.r.int(0, 60), H = grit('h' + seed), W = wave('w' + seed), off = this.r() * 90, hairs = o.hairs ?? 7, dry = o.dry ?? 0, run = o.run ?? 0, vary = o.vary ?? 0, wob = o.wob ?? 0.15
    const path = Paper.flow(pts), long = path.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - path[i - 1]![0], q[1] - path[i - 1]![1]) : 0), 0)
    const prof = (t: number) => { let p = 1; if (ti > 0 && t < ti) p = thin + (1 - thin) * Math.sqrt(t / ti); if (to > 0 && t > 1 - to) p = Math.min(p, thin + (1 - thin) * Math.sqrt(Math.max(0, (1 - t) / to))); return p }
    this.along(path, t => (width / 2) * prof(t) * (1 + wob * W(t * long * 7 + off)), width * 0.5 * (1 + wob), (i, t, q0, hw) => {
      const q = q0 / (hw || 1), e = Math.abs(q0); let m = clamp(hw - e + 0.5); const s = q0 < 0 ? sl : sr; if (s > 0) m *= 1 - step(1 - s, 1, Math.abs(q)); if (m <= 0) return
      const n = H(q * hairs * 0.5 + off, t * long * 1.6 + off), dd = dry + run * t; if (dd > 0) m *= step(dd * 1.7 - 1.05, dd * 1.7 - 0.65, n + H(q * hairs * 1.6 + 7, t * long * 5) * 0.35)
      if (o.keep) m *= o.keep(i); m *= a; if (m <= 0) return
      this.put(i, B ? between(d, B, t) : d, m > 1 ? 1 : m, 1 + vary * n)
    }); return this
  }
  /** a drawn line: crisp, swelling, ends in points */
  ink(pts: V2[], width: number, d: Dab, o: Stroke = {}) { return this.stroke(pts, width, d, { taper: [0.25, 0.4], wob: 0.5, ...o }) }
  /** how far a dot lies inside an outline (negative: outside), metres */
  static inside(P: V2[]): (x: number, y: number) => number {
    const n = P.length; return (x, y) => { let d = 1e9, on = false; for (let a = 0, e = n - 1; a < n; e = a++) { const A = P[a]!, B = P[e]!, dx = B[0] - A[0], dy = B[1] - A[1], t = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1)), q = (A[0] + dx * t - x) ** 2 + (A[1] + dy * t - y) ** 2; if (q < d) d = q; if (A[1] > y !== B[1] > y && x < ((B[0] - A[0]) * (y - A[1])) / (B[1] - A[1]) + A[0]) on = !on } return on ? Math.sqrt(d) : -Math.sqrt(d) }
  }
  /** a flat patch with a hand-cut border */
  patch(P: V2[], d: Dab, o: { a?: number; rough?: number; soft?: number; seed?: string | number; size?: number; keep?: (i: number) => number } = {}) {
    const { w, h, k } = this, N = grit('p' + (o.seed ?? this.r.int(0, 40))), ro = o.rough ?? 0.02, sz = o.size ?? 9, so = Math.max(1 / k, o.soft ?? 0), R = ro + so, F = Paper.inside(P)
    let x0 = Math.floor((Math.min(...P.map(p => p[0])) - R) * k), x1 = Math.ceil((Math.max(...P.map(p => p[0])) + R) * k), y0 = Math.floor((Math.min(...P.map(p => p[1])) - R) * k), y1 = Math.ceil((Math.max(...P.map(p => p[1])) + R) * k)
    if (!this.round) { x0 = Math.max(0, x0); x1 = Math.min(w - 1, x1) } if (!this.both) { y0 = Math.max(0, y0); y1 = Math.min(h - 1, y1) }
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const x = (i + 0.5) / k, y = (j + 0.5) / k, s = F(x, y) + (N(x * sz, y * sz) * 0.7 + N(x * sz * 2.3 + 9, y * sz * 2.3) * 0.3) * ro; let m = clamp(s / so + 0.5) * (o.a ?? 1); const q = mod(j, h) * w + mod(i, w); if (o.keep) m *= o.keep(q); if (m > 0) this.put(q, d, m) }
    return this
  }
}
