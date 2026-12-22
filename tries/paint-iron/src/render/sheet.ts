/**
 * The painted sheet: everything small that a hand draws on top of plain shapes. Grain and splits in
 * wood, cracks in stone, a few half-drawn bricks, the strands of a rope, the veins of a leaf.
 *
 * Big things are built, small things are drawn here, once, stroke by stroke, when the game starts.
 * The sheet never says which colour something has, only what happens there, so every material keeps
 * its own colours and the lamps still decide what is lit:
 *
 *   R  a brush mark: lighter above a half, darker below it. Weak marks only show where the light
 *      changes, which is what makes the borders between two tones look cut by hand.
 *   G  a line of ink.
 *   B  how easily the surface wears here. Even spread, so 0.9 leaves a tenth of it.
 *   A  where the second colour comes through: bare wood, rust, moss, the brick under the plaster.
 *
 * Each painting is 4 metres long and 2 metres high and goes on for ever in both directions.
 */
export const SHEET_M = [4, 2] as const

/** The paintings. A material says which one it wears (palette.ts), a pattern can ask for another. */
export const LAYER = {
  none: 0, paint: 1, wood: 2, metal: 3, stone: 4, cloth: 5, leaf: 6, skin: 7, hair: 8, plaster: 9,
  paving: 10, wall: 11, boards: 12, tiles: 13, weave: 14, rope: 15, rings: 16, rock: 17, bush: 18, bricks: 19,
} as const
export type LayerName = keyof typeof LAYER
export const LAYERS = 20

type P = [number, number]
interface Rnd { (): number; r(a: number, b: number): number; i(a: number, b: number): number; c(p: number): boolean; s(): number }
function random(seed: number): Rnd {
  let a = (seed * 7919 + 13) >>> 0
  const f = (): number => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  return Object.assign(f, { r: (x: number, y: number) => x + (y - x) * f(), i: (x: number, y: number) => Math.floor(x + (y - x + 1) * f()), c: (p: number) => f() < p, s: () => (f() < 0.5 ? -1 : 1) })
}

/** One painting while it is being made. All lengths are metres. */
class Painting {
  R: Float32Array; G: Float32Array; B: Float32Array; A: Float32Array
  private mask: Float32Array; private hit: number[] = []
  k: number
  constructor(readonly w: number, readonly h: number, readonly rnd: Rnd) {
    const n = w * h
    this.R = new Float32Array(n).fill(0.5); this.G = new Float32Array(n); this.B = new Float32Array(n); this.A = new Float32Array(n); this.mask = new Float32Array(n)
    this.k = w / SHEET_M[0]
  }

  /** One stretch of a stroke, fat at one end and thin at the other. Leaves its mark in the mask. */
  private cap(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): void {
    const { w, h, mask } = this, rm = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-9
    const xa = Math.floor(Math.min(x0, x1) - rm), xb = Math.ceil(Math.max(x0, x1) + rm), ya = Math.floor(Math.min(y0, y1) - rm), yb = Math.ceil(Math.max(y0, y1) + rm)
    for (let y = ya; y <= yb; y++) {
      const row = (((y % h) + h) % h) * w
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5 - x0, py = y + 0.5 - y0
        let t = (px * dx + py * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t
        const qx = px - dx * t, qy = py - dy * t, d = r0 + (r1 - r0) * t - Math.sqrt(qx * qx + qy * qy) + 0.5
        if (d <= 0) continue
        const at = row + (((x % w) + w) % w), was = mask[at]!, v = d > 1 ? 1 : d
        if (v > was) { if (was === 0) this.hit.push(at); mask[at] = v }
      }
    }
  }
  /** A line through these points, `wide(t)` metres across. */
  trace(pts: P[], wide: (t: number) => number): this {
    const k = this.k, n = pts.length
    for (let i = 1; i < n; i++) {
      const a = pts[i - 1]!, b = pts[i]!, r0 = (wide((i - 1) / (n - 1)) * k) / 2, r1 = (wide(i / (n - 1)) * k) / 2
      if (r0 <= 0.05 && r1 <= 0.05) continue
      this.cap(a[0] * k, a[1] * k, r0, b[0] * k, b[1] * k, r1)
    }
    return this
  }
  /** A filled shape. */
  fill(pts: P[]): this {
    const { w, h, mask, k } = this, q = pts.map(([x, y]) => [x * k, y * k] as P)
    let ya = 1e9, yb = -1e9; for (const p of q) { ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]) }
    for (let y = Math.floor(ya); y <= Math.ceil(yb); y++) {
      const row = (((y % h) + h) % h) * w, xs: number[] = []
      // four thin rows make a soft edge
      const cover = new Map<number, number>()
      for (let s = 0; s < 3; s++) {
        const yy = y + (s + 0.5) / 3; xs.length = 0
        for (let i = 0; i < q.length; i++) { const a = q[i]!, b = q[(i + 1) % q.length]!; if (a[1] > yy !== b[1] > yy) xs.push(a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) }
        xs.sort((a, b) => a - b)
        for (let i = 0; i + 1 < xs.length; i += 2) { const x0 = xs[i]!, x1 = xs[i + 1]!; for (let x = Math.floor(x0); x <= Math.floor(x1); x++) { const c = Math.min(x + 1, x1) - Math.max(x, x0); if (c > 0) cover.set(x, (cover.get(x) ?? 0) + c / 3) } }
      }
      for (const [x, c] of cover) { const at = row + (((x % w) + w) % w), was = mask[at]!; if (c > was) { if (was === 0) this.hit.push(at); mask[at] = Math.min(1, c) } }
    }
    return this
  }
  /** Lays what was traced since the last time onto one of the four, and starts again. */
  to(ch: 'R' | 'G' | 'B' | 'A', v: number, strength = 1): this {
    const c = this[ch], m = this.mask
    for (const i of this.hit) { const s = m[i]! * strength; c[i] = c[i]! + (v - c[i]!) * s; m[i] = 0 }
    this.hit.length = 0
    return this
  }
  /** The same onto two of them at once. */
  also(list: ['R' | 'G' | 'B' | 'A', number, number?][]): this {
    const m = this.mask
    for (const [ch, v, s = 1] of list) { const c = this[ch]; for (const i of this.hit) c[i] = c[i]! + (v - c[i]!) * m[i]! * s }
    for (const i of this.hit) m[i] = 0
    this.hit.length = 0
    return this
  }
}

// ---------------------------------------------------------------- the hand
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
/** Pressure along a stroke: comes down, leans in somewhere, lifts off. */
const press = (r: Rnd, w: number, lo = 0.25): ((t: number) => number) => {
  const m = r.r(0.25, 0.6), a = r.r(3, 7), b = r() * 6
  return t => { const e = t < m ? t / m : (1 - t) / (1 - m); return w * (lo + (1 - lo) * Math.sin((e * Math.PI) / 2)) * (1 + 0.22 * Math.sin(t * a + b)) * (t <= 0 || t >= 1 ? 0.25 : 1) }
}
/** A long line that is almost straight, never quite. */
const drift = (r: Rnd, x0: number, y0: number, x1: number, y1: number, wob: number, step = 0.05): P[] => {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L / step)), a = r() * 6.3, b = r() * 6.3, f = r.r(2.2, 4.4), nx = -(y1 - y0) / L, ny = (x1 - x0) / L
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = wob * (Math.sin(t * L * f + a) * 0.65 + Math.sin(t * L * f * 2.3 + b) * 0.35); return [lerp(x0, x1, t) + nx * w, lerp(y0, y1, t) + ny * w] })
}
/** One pull of a dry brush: a bundle of hairs that start and stop where they like. */
function dry(p: Painting, x: number, y: number, len: number, wide: number, ang: number, r: Rnd, hairs = Math.max(4, Math.round(wide / 0.013))): Painting {
  const c = Math.cos(ang), s = Math.sin(ang), bend = r.r(-0.03, 0.03)
  for (let i = 0; i < hairs; i++) {
    const v = ((i + 0.5) / hairs - 0.5) * wide, edge = Math.abs(v / wide) * 2, a = -len / 2 + len * r.r(0, 0.10 + 0.22 * edge), b = len / 2 - len * r.r(0, 0.12 + 0.34 * edge)
    if (b <= a) continue
    const n = Math.max(2, Math.ceil((b - a) / 0.09)), w = (wide / hairs) * r.r(0.95, 1.5)
    p.trace(Array.from({ length: n + 1 }, (_, j) => { const u = lerp(a, b, j / n), q = v + bend * Math.sin((u / len) * 5) + r.r(-1, 1) * 0.0016; return [x + u * c - q * s, y + u * s + q * c] as P }), t => w * (t < 0.08 || t > 0.86 ? 0.45 : 1))
  }
  return p
}
/** A patch with a torn outline. `far` pulls it out of round. */
const patch = (r: Rnd, x: number, y: number, rx: number, ry: number, rough = 0.35, n = 26): P[] => {
  const a = r() * 6.3, b = r() * 6.3, c = r() * 6.3
  return Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, f = 1 + rough * (0.45 * Math.sin(t * 2 + a) + 0.3 * Math.sin(t * 3 + b) + 0.3 * Math.sin(t * 5 + c)) + r.r(-1, 1) * rough * 0.28; return [x + Math.cos(t) * rx * f, y + Math.sin(t) * ry * f] })
}
/** A crack: short straight runs, each a little finer, with a side branch now and then. */
function crack(p: Painting, r: Rnd, x: number, y: number, ang: number, len: number, w: number, branch = 0.6): void {
  let a = ang, L = 0; const pts: P[] = [[x, y]]
  while (L < len) { const s = r.r(0.05, 0.13); a += r.r(-0.75, 0.75); a = lerp(a, ang, 0.35); const q = pts[pts.length - 1]!; pts.push([q[0] + Math.cos(a) * s, q[1] + Math.sin(a) * s]); L += s }
  p.trace(pts, t => w * (1 - t) ** 0.7 + 0.004).to('G', 1)
  p.trace(pts.map(([u, v]) => [u + 0.012, v - 0.014] as P), t => w * 0.6 * (1 - t)).to('R', 0.95, 0.9)
  if (pts.length > 3 && r.c(branch)) { const q = pts[r.i(1, pts.length - 2)]!; crack(p, r, q[0], q[1], ang + r.s() * r.r(0.6, 1.1), len * 0.4, w * 0.6, 0) }
}
/** Soft blotches that repeat with the sheet; sx and sy are how many fit across. */
function cloud(p: Painting, r: Rnd, layers: [number, number, number][]): Float32Array {
  const { w, h } = p, out = new Float32Array(w * h)
  for (const [sx, sy, amp] of layers) {
    const g = Array.from({ length: sx * sy }, () => r()), e = (t: number): number => t * t * (3 - 2 * t)
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * sy, iy = Math.floor(fy), ty = e(fy - iy), y0 = (iy % sy) * sx, y1 = ((iy + 1) % sy) * sx
      for (let x = 0; x < w; x++) { const fx = (x / w) * sx, ix = Math.floor(fx), tx = e(fx - ix), a = ix % sx, b = (ix + 1) % sx; out[y * w + x]! += amp * lerp(lerp(g[y0 + a]!, g[y0 + b]!, tx), lerp(g[y1 + a]!, g[y1 + b]!, tx), ty) }
    }
  }
  return out
}
/** Spreads values evenly between 0 and 1, so a threshold is a share of the surface. */
function even(f: Float32Array): Float32Array {
  const n = 4096, bins = new Uint32Array(n); let lo = Infinity, hi = -Infinity
  for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v }
  const k = (n - 1) / (hi - lo || 1); for (const v of f) bins[Math.floor((v - lo) * k)]!++
  const up = new Float32Array(n); let run = 0; for (let i = 0; i < n; i++) { run += bins[i]!; up[i] = run / f.length }
  for (let i = 0; i < f.length; i++) f[i] = up[Math.floor((f[i]! - lo) * k)]!
  return f
}
/** Under every painting: the tooth of the brush, and how the surface wears. */
function ground(p: Painting, r: Rnd, tone: [number, number, number][], amp: number, wear: [number, number, number][]): void {
  const t = even(cloud(p, r, tone)); for (let i = 0; i < t.length; i++) p.R[i] = 0.5 + (t[i]! - 0.5) * amp
  p.B.set(even(cloud(p, r, wear)))
}
const U = SHEET_M[0], V = SHEET_M[1]

// ---------------------------------------------------------------- the paintings
type Draw = (p: Painting, r: Rnd) => void
const PAINTINGS: Record<LayerName, Draw> = {
  none() {},

  /** Old house paint, put on along the piece with a stiff brush, thin in places. */
  paint(p, r) {
    ground(p, r, [[10, 90, 1], [26, 140, 0.5]], 0.34, [[26, 22, 1], [60, 60, 0.7], [128, 128, 0.45]])
    for (let i = 0; i < 30; i++) dry(p, r() * U, r() * V, r.r(0.5, 1.7), r.r(0.05, 0.15), r.r(-0.03, 0.03), r).to('R', r.c(0.55) ? 0.8 : 0.2, 0.75)
    for (let i = 0; i < 9; i++) dry(p, r() * U, r() * V, r.r(0.35, 0.9), r.r(0.02, 0.05), r.r(-0.03, 0.03), r).to('R', 1)
    for (let i = 0; i < 6; i++) dry(p, r() * U, r() * V, r.r(0.3, 0.8), r.r(0.015, 0.035), r.r(-0.03, 0.03), r).to('R', 0)
    for (let i = 0; i < 9; i++) { const x = r() * U, y = r() * V, L = r.r(0.25, 0.9); p.trace(drift(r, x, y, x + L, y + r.r(-0.03, 0.03), 0.008), press(r, r.r(0.009, 0.016))).to('G', 1) }
    for (let i = 0; i < 7; i++) { const x = r() * U, y = r() * V, a = r.r(0.05, 0.13), q = patch(r, x, y, a, a * r.r(0.25, 0.5), 0.5); p.fill(q).to('A', 1); p.trace(q.slice(2, 14).map(([u, v]) => [u, v] as P), press(r, 0.012)).to('G', 1) }
  },

  /** A board seen along its length. It starts at u = 0 with the sawn end: splits run in from there. */
  wood(p, r) {
    ground(p, r, [[7, 70, 1], [16, 120, 0.6]], 0.42, [[14, 40, 1], [50, 90, 0.7], [128, 128, 0.4]])
    const knots = Array.from({ length: 5 }, (_, i) => [1.15 + i * 0.58 + r.r(-0.15, 0.15), r() * V, r.r(0.03, 0.05)] as [number, number, number])
    const near = (u: number, v: number, sideways = 0.13): number => { let d = 0; for (const [ku, kv, kr] of knots) { let q = v - kv; q -= Math.round(q / V) * V; d += Math.sign(q || 1) * kr * 1.7 * Math.exp(-(((u - ku) / 0.2) ** 2)) * Math.exp(-Math.abs(q) / sideways) } return d }
    for (let i = 0; i < 34; i++) dry(p, r() * U, r() * V, r.r(0.6, 1.9), r.r(0.04, 0.12), r.r(-0.02, 0.02), r).to('R', r.c(0.5) ? 0.86 : 0.16, 0.8)
    const N = 25
    for (let i = 0; i < N; i++) {
      const v0 = ((i + r.r(0.15, 0.85)) / N) * V, a = r() * 6.3, wob = r.r(0.006, 0.02)
      const at = (u: number): P => { const v = v0 + wob * Math.sin((u * Math.PI * 2 * 2) / U + a) + wob * 0.6 * Math.sin((u * Math.PI * 2 * 5) / U + a * 2); return [u, v + near(u, v)] }
      // three to five pieces, never the whole way
      let u = r.r(0.25, 1.1); const heavy = r.c(0.3)
      while (u < U - 0.15) { const L = r.r(0.35, heavy ? 1.6 : 1.1), e = Math.min(U - 0.05, u + L), n = Math.max(3, Math.ceil((e - u) / 0.04)), w = r.r(0.009, heavy ? 0.024 : 0.015); const q = Array.from({ length: n + 1 }, (_, j) => at(lerp(u, e, j / n))); p.trace(q, press(r, w)).to('G', 1); if (r.c(0.55)) p.trace(q.slice(1, -1).map(([x, y]) => [x, y - 0.019] as P), press(r, w * 0.9)).to('R', 1, 0.85); u = e + r.r(0.12, 0.8) }
    }
    for (const [u, v, k] of knots) { for (const f of [1, 0.52]) p.trace(Array.from({ length: 19 }, (_, i) => { const t = (i / 18) * Math.PI * 1.86 + f * 3; return [u + Math.cos(t) * k * 1.9 * f, v + Math.sin(t) * k * f] as P }), press(r, 0.014)).to('G', 1); p.trace([[u - 0.012, v], [u + 0.012, v]], () => 0.022).to('G', 1) }
    // the sawn end: pale wood in ragged fingers, and wedges split open by the weather
    for (let v = 0; v < V; v += 0.03) p.trace([[-0.12, v], [r.r(0.02, 0.09) + (r.c(0.2) ? r.r(0.04, 0.1) : 0), v + r.r(-0.01, 0.01)]], t => 0.042 * (1 - 0.6 * t)).to('A', 1)
    let v = 0.03
    while (v < V) {
      const L = r.c(0.4) ? r.r(0.32, 0.72) : r.r(0.1, 0.28), w = L > 0.3 ? r.r(0.03, 0.044) : r.r(0.018, 0.03), y = r.r(-0.03, 0.03), q = drift(r, -0.05, v, L, v + y, 0.006, 0.03)
      p.trace(q.slice(2).map(([a, b]) => [a, b - w * 0.55 - 0.006] as P), t => 0.02 * (1 - t)).to('R', 1)
      p.trace(q, t => w * (1 - t) ** 0.8 + 0.003).to('G', 1)
      v += r.r(0.075, 0.17)
    }
  },

  /** Iron, brass, tin: wiped along its length, scratched, with rust that starts somewhere and runs. */
  metal(p, r) {
    ground(p, r, [[12, 60, 1], [30, 100, 0.5]], 0.3, [[18, 14, 1], [44, 40, 0.8], [120, 100, 0.5]])
    for (let i = 0; i < 16; i++) dry(p, r() * U, r() * V, r.r(0.4, 1.3), r.r(0.04, 0.12), r.r(-0.04, 0.04), r).to('R', r.c(0.5) ? 0.78 : 0.22, 0.7)
    for (let i = 0; i < 7; i++) { const x = r() * U, y = r() * V, a = r.r(-0.9, -0.3); for (let j = 0, n = r.i(2, 3); j < n; j++) p.trace([[x + j * 0.035, y + j * 0.012], [x + j * 0.035 + Math.cos(a) * r.r(0.07, 0.16), y + Math.sin(a) * r.r(0.05, 0.12)]], t => 0.011 * Math.sin(Math.PI * (0.1 + 0.8 * t))).to(r.c(0.6) ? 'R' : 'G', 1) }
    for (let i = 0; i < 9; i++) {
      const x = r() * U, y = r() * V, a = r.r(0.06, 0.2)
      p.fill(patch(r, x, y, a, a * r.r(0.4, 0.8), 0.55)).to('A', 1)
      for (let j = 0, n = r.i(2, 5); j < n; j++) { const q = x + r.r(-0.8, 0.8) * a; p.trace(drift(r, q, y, q + r.r(-0.02, 0.02), y - r.r(0.08, 0.34), 0.006), t => 0.03 * (1 - t) + 0.004).to('A', 1) }
      for (let j = 0; j < 5; j++) p.fill(patch(r, x + r.r(-1.9, 1.9) * a, y + r.r(-1.4, 1.4) * a, 0.014, 0.011, 0.4, 9)).to('A', 1)
    }
    for (let i = 0; i < 26; i++) { const x = r() * U, y = r() * V; p.trace([[x, y], [x + 0.008, y]], () => r.r(0.01, 0.018)).to('G', 1) }
  },

  /** Cut stone: flat facets, a few deep cracks, pits. */
  stone(p, r) {
    ground(p, r, [[9, 6, 1], [22, 14, 0.5], [80, 50, 0.3]], 0.36, [[16, 10, 1], [40, 26, 0.8], [110, 70, 0.5]])
    p.A.set(even(cloud(p, r, [[12, 7, 1], [34, 20, 0.75], [90, 54, 0.4]])))
    for (let i = 0; i < 26; i++) { // the chisel took it off in planes
      const x = r() * U, y = r() * V, a = r() * 3, n = r.i(4, 6), R = r.r(0.1, 0.32), q = Array.from({ length: n }, (_, j) => { const t = a + (j / n) * 6.28 + r.r(-0.3, 0.3); return [x + Math.cos(t) * R * 1.4 * r.r(0.7, 1.1), y + Math.sin(t) * R * 0.75 * r.r(0.7, 1.1)] as P })
      p.fill(q).to('R', r.c(0.55) ? 0.82 : 0.2, 0.85)
    }
    for (let i = 0; i < 8; i++) crack(p, r, r() * U, r() * V, r.r(-2.4, -0.7), r.r(0.22, 0.7), r.r(0.022, 0.04))
    for (let i = 0; i < 24; i++) { const x = r() * U, y = r() * V, a = r.r(-0.5, 0.5); p.trace([[x, y], [x + 0.035 * Math.cos(a), y + 0.035 * Math.sin(a)]], t => 0.015 * (1 - 0.7 * t)).to('G', 1) }
    for (let i = 0; i < 9; i++) { const x = r() * U, y = r() * V, a = r.r(-1.2, -0.7); for (let j = 0, n = r.i(3, 5); j < n; j++) p.trace([[x + j * 0.045, y + j * r.r(0, 0.012)], [x + j * 0.045 + Math.cos(a) * 0.12, y + Math.sin(a) * r.r(0.08, 0.13)]], t => 0.012 * (1 - 0.6 * t)).to('G', 1) }
  },

  /** Cloth: folds that hang, a run of stitches, a small darn. */
  cloth(p, r) {
    ground(p, r, [[60, 7, 1], [110, 16, 0.4]], 0.36, [[60, 60, 1], [128, 128, 0.6]])
    for (let i = 0; i < 15; i++) { const x = r() * U, y = r() * V, L = r.r(0.4, 1.2); p.trace(drift(r, x, y, x + r.r(-0.12, 0.12), y - L, 0.03), press(r, r.r(0.04, 0.09), 0.05)).to('R', r.c(0.5) ? 0.9 : 0.1, 0.9) }
    for (let i = 0; i < 9; i++) { const x = r() * U, y = r() * V, L = r.r(0.25, 0.6); p.trace(drift(r, x, y, x + r.r(-0.08, 0.08), y - L, 0.02), press(r, 0.014, 0.1)).to('G', 1) }
  },

  /** Leaves, sixteen to a sheet, each a metre long and half a metre wide, stalk at u = 0. */
  leaf(p, r) {
    ground(p, r, [[24, 16, 1]], 0.12, [[40, 30, 1], [110, 80, 0.7]])
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const u = a, v = b * 0.5 + 0.25, bend = r.r(-0.03, 0.03), mid = (t: number): P => [u + t, v + bend * Math.sin(t * Math.PI)]
      // the side that faces the light, then the shadow side, then the drawn veins
      p.fill([...Array.from({ length: 12 }, (_, i) => mid(i / 11)), [u + 1, v + 0.26], [u, v + 0.26]]).to('R', 0.86)
      p.fill([...Array.from({ length: 12 }, (_, i) => mid(i / 11)), [u + 1, v - 0.26], [u, v - 0.26]]).to('R', 0.24)
      for (let i = 0; i < 3; i++) { const t = r.r(0.1, 0.6); dry(p, u + t + 0.15, v + r.r(0.05, 0.16), r.r(0.2, 0.4), 0.04, 0.12, r).to('R', 1) }
      p.trace(Array.from({ length: 15 }, (_, i) => mid(0.02 + (i / 14) * 0.9)), t => 0.034 * (1 - t) + 0.006).to('G', 1)
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) if (r.c(0.74)) { const t = 0.14 + i * 0.15 + r.r(-0.03, 0.03), q = mid(t); p.trace([q, [q[0] + 0.08, q[1] + s * 0.09], [q[0] + 0.19, q[1] + s * r.r(0.15, 0.21)]], w => 0.017 * (1 - w) + 0.003).to('G', 1) }
    }
  },

  /** Skin: next to nothing. */
  skin(p, r) { ground(p, r, [[12, 8, 1], [30, 20, 0.4]], 0.16, [[60, 60, 1]]) },

  /** Hair: locks along v, dark between them, a light one here and there. */
  hair(p, r) {
    ground(p, r, [[90, 5, 1], [128, 12, 0.4]], 0.4, [[90, 20, 1]])
    for (let i = 0; i < 46; i++) { const x = (i / 46) * U + r.r(-0.02, 0.02), y = r() * V, L = r.r(0.5, 1.5); p.trace(drift(r, x, y, x + r.r(-0.1, 0.1), y - L, 0.03), press(r, r.r(0.014, 0.034), 0.1)).to(r.c(0.6) ? 'G' : 'R', 1) }
    for (let i = 0; i < 12; i++) { const x = r() * U, y = r() * V; dry(p, x, y, r.r(0.3, 0.8), 0.07, 1.57, r).to('R', 0.95) }
  },

  /** A plastered wall: almost nothing on it. Two places where the bricks look through, half drawn, and one crack. */
  plaster(p, r) {
    ground(p, r, [[7, 5, 1], [20, 12, 0.5], [70, 40, 0.22]], 0.3, [[20, 14, 1], [56, 40, 0.8], [128, 90, 0.5]])
    for (let i = 0; i < 16; i++) dry(p, r() * U, r() * V, r.r(0.5, 1.2), r.r(0.08, 0.2), r.r(-0.5, 0.2), r).to('R', r.c(0.5) ? 0.74 : 0.27, 0.7)
    const brick = (x: number, y: number, w: number, h: number, full: number): void => {
      const j = (): number => r.r(-0.012, 0.012), c: P[] = [[x + j(), y + j()], [x + w + j(), y + j()], [x + w + j(), y + h + j()], [x + j(), y + h + j()]]
      if (r.c(full)) p.fill(patchy(r, c)).to('A', 1)
      // two or three of its four sides, and never the corners
      const skip = r.i(0, 5)
      for (let s = 0; s < 4; s++) { if (s === skip) continue; const a = c[s]!, b = c[(s + 1) % 4]!, t0 = r.r(0.0, 0.18), t1 = r.r(0.72, 1); p.trace(drift(r, lerp(a[0], b[0], t0), lerp(a[1], b[1], t0), lerp(a[0], b[0], t1), lerp(a[1], b[1], t1), 0.005, 0.03), press(r, s === 0 || s === 1 ? 0.026 : 0.015, 0.2)).to('G', 1) }
    }
    for (const [x, y] of [[0.6, 1.02], [2.75, 0.3]] as P[]) { brick(x, y, 0.44, 0.17, 0.8); brick(x + 0.52, y + 0.02, 0.4, 0.17, 0.35); brick(x + 0.24, y - 0.25, 0.46, 0.17, 0.5); if (r.c(0.8)) brick(x + 0.8, y - 0.23, 0.32, 0.16, 0.2) }
    crack(p, r, 1.98, 1.86, -1.75, 0.62, 0.026)
    crack(p, r, 3.7, 1.2, -1.2, 0.34, 0.02, 0.2)
    for (let i = 0; i < 6; i++) { const x = r() * U, y = r() * V; p.trace([[x, y], [x + r.r(0.03, 0.06), y + r.r(-0.02, 0.02)]], t => 0.014 * (1 - 0.6 * t)).to('G', 1) }
  },

  /** Flagstones. Seen flat, so they are drawn longer than they are wide. */
  paving(p, r) {
    ground(p, r, [[9, 7, 1], [26, 20, 0.5], [90, 60, 0.25]], 0.34, [[18, 14, 1], [52, 40, 0.8], [128, 90, 0.5]])
    const rows = 4, H = V / rows
    for (let j = 0; j < rows; j++) {
      let x = j * 0.37; const end = x + U, cuts: number[] = []
      while (x < end - 0.35) { cuts.push(x); x += r.r(0.62, 1.05) }
      cuts.push(end)
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = cuts[i]!, b = cuts[i + 1]!, y = j * H, g = 0.022, c: P[] = [[a + g, y + g], [b - g, y + g], [b - g, y + H - g], [a + g, y + H - g]].map(([u, v]) => [u! + r.r(-0.02, 0.02), v! + r.r(-0.015, 0.015)] as P)
        const t = r(); if (t < 0.24) p.fill(patchy(r, c, 0.02)).to('R', 0.9, 0.9); else if (t < 0.42) p.fill(patchy(r, c, 0.02)).to('R', 0.1, 0.9)
        // a stone is drawn by its shadow side; the other sides only here and there
        for (let s = 0; s < 4; s++) { if (r.c(s === 0 || s === 1 ? 0.16 : 0.58)) continue; const u = c[s]!, w = c[(s + 1) % 4]!, t0 = r.r(0, 0.2), t1 = r.r(0.6, 1); p.trace(drift(r, lerp(u[0], w[0], t0), lerp(u[1], w[1], t0), lerp(u[0], w[0], t1), lerp(u[1], w[1], t1), 0.007, 0.04), press(r, s < 2 ? 0.03 : 0.016, 0.2)).to('G', 1) }
        if (r.c(0.2)) crack(p, r, lerp(a, b, r.r(0.2, 0.8)), y + H - g, -1.5 + r.r(-0.5, 0.5), H * 0.6, 0.02, 0.4)
        if (r.c(0.3)) { const u = lerp(a, b, r()), v = y + r.r(0.1, 0.3); for (let q = 0; q < 3; q++) p.trace([[u + q * 0.05, v], [u + q * 0.05 + 0.05, v + 0.012]], () => 0.011).to('G', 1) }
        if (r.c(0.42)) for (let q = 0; q < 9; q++) p.fill(patch(r, a + r.r(-0.05, 0.22), y + r.r(-0.03, 0.05), r.r(0.02, 0.05), r.r(0.012, 0.03), 0.5, 10)).to('A', 1)
      }
    }
  },

  /** Big blocks in the walls that hold the town up. */
  wall(p, r) {
    ground(p, r, [[9, 6, 1], [22, 14, 0.5], [80, 50, 0.3]], 0.4, [[16, 10, 1], [44, 30, 0.8], [120, 80, 0.5]])
    p.A.set(even(cloud(p, r, [[14, 6, 1], [40, 22, 0.7], [100, 60, 0.4]])))
    const rows = 4, H = V / rows
    for (let j = 0; j < rows; j++) {
      let x = (j % 2) * 0.55 + r.r(0, 0.1); const end = x + U, cuts: number[] = []
      while (x < end - 0.5) { cuts.push(x); x += r.r(0.8, 1.25) }
      cuts.push(end)
      for (let i = 0; i + 1 < cuts.length; i++) {
        const a = cuts[i]!, b = cuts[i + 1]!, y = j * H, g = 0.026, R = 0.07, s = (): number => r.r(-0.018, 0.018)
        const c: P[] = [[a + g + R, y + g], [b - g - R, y + g], [b - g, y + g + R], [b - g, y + H - g - R], [b - g - R, y + H - g], [a + g + R, y + H - g], [a + g, y + H - g - R], [a + g, y + g + R]].map(([u, v]) => [u! + s(), v! + s()] as P)
        const t = r(); p.fill(patchy(r, c, 0.016)).to('R', t < 0.2 ? 0.9 : t < 0.42 ? 0.14 : 0.52, t < 0.42 ? 0.9 : 0.6)
        if (r.c(0.86)) { // the lower and right side in one heavy pull, then a light touch along the top
          p.trace([c[7]!, c[0]!, ...drift(r, c[0]![0], c[0]![1], c[1]![0], c[1]![1], 0.007).slice(1), c[2]!, c[3]!], press(r, 0.036, 0.3)).to('G', 1)
          p.trace([[c[6]![0] + 0.03, c[6]![1] - 0.01], [c[5]![0], c[5]![1] - 0.03], ...drift(r, c[5]![0] + 0.03, c[5]![1] - 0.03, lerp(c[5]![0], c[4]![0], r.r(0.4, 0.9)), c[4]![1] - 0.03, 0.006)], press(r, 0.024, 0.2)).to('R', 1)
          if (r.c(0.6)) p.trace(drift(r, c[5]![0], c[5]![1], lerp(c[5]![0], c[4]![0], r.r(0.35, 1)), c[4]![1], 0.007), press(r, 0.016, 0.2)).to('G', 1)
        }
        if (r.c(0.3)) crack(p, r, lerp(a, b, r.r(0.2, 0.8)), y + H - g, -1.57 + r.r(-0.5, 0.5), H * r.r(0.4, 0.8), 0.03, 0.5)
        if (r.c(0.4)) { const u = lerp(a, b, r.r(0.15, 0.7)), v = y + r.r(0.12, 0.34); for (let q = 0, n = r.i(2, 4); q < n; q++) p.trace([[u + q * 0.045, v], [u + q * 0.045 - 0.035, v - 0.1]], t => 0.013 * (1 - 0.5 * t)).to('G', 1) }
      }
    }
  },

  /** Eight boards side by side, each a quarter of a metre, nailed by somebody in a hurry. */
  boards(p, r) {
    ground(p, r, [[6, 64, 1], [16, 128, 0.6]], 0.34, [[14, 40, 1], [50, 90, 0.7], [128, 128, 0.4]])
    for (let i = 0; i < 8; i++) {
      const y = i * 0.25, tone = r(); if (tone < 0.5) p.fill([[0, y + 0.012], [U, y + 0.012], [U, y + 0.238], [0, y + 0.238]]).to('R', tone < 0.25 ? 0.72 : 0.3, 0.85)
      for (let j = 0; j < 4; j++) dry(p, r() * U, y + r.r(0.05, 0.2), r.r(0.5, 1.4), r.r(0.03, 0.07), 0, r).to('R', r.c(0.5) ? 0.9 : 0.12, 0.8)
      for (let u = 0; u < U;) { const L = r.r(0.7, 1.7); p.trace(drift(r, u, y, Math.min(U, u + L), y, 0.006), press(r, 0.024, 0.4)).to('G', 1); u += L * r.r(0.92, 1.06) }
      for (let j = 0, n = r.i(1, 3); j < n; j++) { const x = r() * U, v = y + r.r(0.06, 0.2), L = r.r(0.35, 1.2); p.trace(drift(r, x, v, x + L, v + r.r(-0.02, 0.02), 0.012), press(r, r.r(0.009, 0.015), 0.1)).to('G', 1) }
      const x = r() * U; p.trace([[x, y + 0.01], [x + r.r(-0.008, 0.008), y + 0.24]], () => 0.018).to('G', 1)
      for (const s of [-0.055, 0.055]) for (const v of [0.07, 0.18]) p.trace([[x + s, y + v], [x + s + 0.004, y + v]], () => 0.022).to('G', 1)
      for (const s of [-1, 1]) if (r.c(0.7)) p.trace(drift(r, x, y + r.r(0.08, 0.17), x + s * r.r(0.12, 0.34), y + r.r(0.08, 0.17), 0.004), t => 0.022 * (1 - t) + 0.003).to('G', 1)
    }
  },

  /** Roof tiles, from far away: rows of fat ends, dirt under each row. */
  tiles(p, r) {
    ground(p, r, [[12, 50, 1], [40, 80, 0.5]], 0.3, [[30, 20, 1], [90, 60, 0.7]])
    const gx = 0.25, gy = 0.25
    for (let j = 0; j < V / gy; j++) for (let i = 0; i < U / gx; i++) {
      const x = i * gx + (j % 2) * gx * 0.5, y = j * gy, t = r(), a = gx * 0.46
      const c: P[] = [[x + a, y + gy], [x + a, y + 0.09], ...Array.from({ length: 7 }, (_, q) => { const an = (q / 6) * Math.PI; return [x + Math.cos(an) * a, y + 0.09 - Math.sin(an) * 0.075] as P }), [x - a, y + 0.09], [x - a, y + gy]]
      if (t < 0.18) p.fill(c).to('A', 1); else if (t < 0.4) p.fill(c).to('R', 0.12, 0.9); else if (t < 0.62) p.fill(c).to('R', 0.88, 0.9)
      if (r.c(0.6)) p.trace([[x - 0.03, y + 0.05], [x - 0.03 + r.r(-0.01, 0.01), y + r.r(0.12, 0.17)]], q => 0.034 * Math.sin(Math.PI * (0.15 + 0.75 * q))).to('R', 1)
      if (r.c(0.9)) p.trace(c.slice(1, 10), q => 0.012 + 0.016 * Math.sin(Math.PI * q)).to('G', 1)
      if (r.c(0.5)) p.trace([[x + a, y + 0.09], [x + a + r.r(-0.006, 0.006), y + gy * r.r(0.5, 0.95)]], q => 0.016 * (1 - q) + 0.003).to('G', 1)
    }
  },

  /** The cloth in front of a loudspeaker: a calm weave that only shows where the light changes. */
  weave(p, r) {
    ground(p, r, [[10, 6, 1], [30, 18, 0.4]], 0.2, [[24, 16, 1], [128, 128, 1.2]])
    const s = 0.05
    for (let j = 0; j < V / s; j++) for (let i = 0; i < U / s; i++) { const x = i * s + (j % 2) * s * 0.5, y = j * s; p.trace([[x, y], [x + s * 0.62, y + 0.002]], () => s * 0.52).to('R', (i * 7 + j * 3) % 5 === 0 ? 0.72 : 0.58, 0.8) }
    for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const x = (i + (j % 2) * 0.5) * 0.4 + 0.1, y = j * 0.2 + 0.1; if (r.c(0.82)) p.trace([[x, y - 0.026], [x + r.r(-0.004, 0.004), y + 0.026]], t => 0.021 * Math.sin(Math.PI * (0.15 + 0.7 * t))).to('A', 1) }
    for (let i = 0; i < 7; i++) { const x = r() * U, y = r() * V; for (let q = 0, n = r.i(2, 3); q < n; q++) p.trace([[x + q * 0.05, y], [x + q * 0.05 - 0.04, y - r.r(0.08, 0.16)]], t => 0.012 * (1 - 0.5 * t)).to('G', 1) }
  },

  /** Rope: u runs along it, one turn is the height of the sheet. */
  rope(p, r) {
    ground(p, r, [[60, 40, 1]], 0.2, [[60, 40, 1]])
    const n = 8, d = U / n
    for (let i = 0; i < n; i++) {
      const at = (o: number, k = 1): P[] => Array.from({ length: 13 }, (_, j) => { const t = j / 12; return [i * d + o + t * d * k + 0.05 * Math.sin(t * Math.PI * 2), t * V] as P })
      p.trace(at(d * 0.42), () => d * 0.34).to('R', 0.95)
      p.trace(at(d * 0.86), () => d * 0.3).to('R', 0.12)
      p.trace(at(0), t => 0.05 + 0.03 * Math.sin(t * 9 + i)).to('G', 1)
      for (let j = 0; j < 3; j++) { const t = r.r(0.05, 0.75); const q = at(d * r.r(0.25, 0.75)); p.trace(q.slice(Math.floor(t * 12), Math.floor(t * 12) + 3), w => 0.024 * Math.sin(Math.PI * (0.1 + 0.8 * w))).to('G', 1) }
    }
  },

  /** The sawn end of a post or a board, its heart at the middle of each metre. */
  rings(p, r) {
    ground(p, r, [[30, 16, 1]], 0.3, [[40, 24, 1], [110, 80, 0.7]])
    for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) {
      const x = a + 0.5 + r.r(-0.05, 0.05), y = b + 0.5 + r.r(-0.05, 0.05), o = r() * 6.3
      for (const R of [0.06, 0.13, 0.215, 0.31, 0.42]) { const t0 = r() * 6.3, span = r.r(3.4, 5.6); p.trace(Array.from({ length: 22 }, (_, i) => { const t = t0 + (i / 21) * span, f = R * (1 + 0.1 * Math.sin(t * 2 + o) + 0.05 * Math.sin(t * 5 + o)); return [x + Math.cos(t) * f, y + Math.sin(t) * f * 0.92] as P }), press(r, 0.024, 0.2)).to('G', 1) }
      for (let i = 0, n = r.i(2, 4); i < n; i++) { const t = r() * 6.3, L = r.r(0.2, 0.46); p.trace([[x + Math.cos(t) * 0.02, y + Math.sin(t) * 0.02], [x + Math.cos(t + 0.06) * L * 0.5, y + Math.sin(t + 0.06) * L * 0.5], [x + Math.cos(t) * L, y + Math.sin(t) * L]], q => 0.012 + 0.04 * q).to('G', 1) }
      p.fill(patch(r, x - 0.08, y + 0.1, 0.24, 0.16, 0.4)).to('R', 0.85, 0.8)
    }
  },

  /** Rock and the ground under everything: broken lines that lie the way it was laid down. */
  rock(p, r) {
    ground(p, r, [[7, 9, 1], [20, 24, 0.5]], 0.46, [[16, 12, 1], [44, 34, 0.8], [120, 80, 0.5]])
    p.A.set(even(cloud(p, r, [[10, 6, 1], [30, 18, 0.75], [90, 54, 0.4]])))
    for (let i = 0; i < 18; i++) { const x = r() * U, y = r() * V, n = r.i(4, 6), R = r.r(0.16, 0.42), a = r() * 3; p.fill(Array.from({ length: n }, (_, j) => { const t = a + (j / n) * 6.28 + r.r(-0.3, 0.3); return [x + Math.cos(t) * R * 1.7, y + Math.sin(t) * R * 0.6] as P })).to('R', r.c(0.5) ? 0.86 : 0.16, 0.9) }
    for (let i = 0; i < 15; i++) { const x = r() * U, y = r() * V, L = r.r(0.5, 1.5); p.trace(drift(r, x, y, x + L, y + L * r.r(-0.16, 0.1), 0.03), press(r, r.r(0.02, 0.05), 0.1)).to('G', 1) }
    for (let i = 0; i < 5; i++) crack(p, r, r() * U, r() * V, r.r(-2, -1), r.r(0.3, 0.7), 0.03)
  },

  /** A bush: tufts of light on the side the lamp is, curls of ink, darkness between. */
  bush(p, r) {
    ground(p, r, [[24, 14, 1], [60, 34, 0.7]], 0.5, [[50, 30, 1]])
    for (let i = 0; i < 90; i++) { const x = r() * U, y = r() * V, a = r.r(0.03, 0.07), t = r.r(0.2, 1.4); for (const s of [-0.7, 0, 0.7]) p.trace([[x, y], [x + Math.cos(t + s) * a, y + Math.sin(t + s) * a], [x + Math.cos(t + s) * a * 1.9, y + Math.sin(t + s) * a * 1.7]], q => 0.036 * Math.sin(Math.PI * (0.2 + 0.75 * q))).to('R', i % 3 ? 0.95 : 0.1) }
    for (let i = 0; i < 40; i++) { const x = r() * U, y = r() * V, t = r.r(-0.3, 0.8), a = r.r(0.05, 0.09); p.trace(Array.from({ length: 8 }, (_, j) => { const q = t + (j / 7) * 2.6; return [x + Math.cos(q) * a, y + Math.sin(q) * a * 0.8] as P }), q => 0.02 * Math.sin(Math.PI * (0.1 + 0.8 * q))).to('G', 1) }
  },

  /** A wall that really is brick: chimneys and ovens. Most of them drawn, none of them alike. */
  bricks(p, r) {
    ground(p, r, [[16, 12, 1], [50, 30, 0.5]], 0.3, [[30, 22, 1], [90, 70, 0.7]])
    const gx = 0.4, gy = V / 10
    for (let j = 0; j < 10; j++) for (let i = 0; i < U / gx; i++) {
      const x = i * gx + (j % 2) * gx * 0.5, y = j * gy, s = (): number => r.r(-0.012, 0.012), c: P[] = [[x + 0.016 + s(), y + 0.016 + s()], [x + gx - 0.016 + s(), y + 0.016 + s()], [x + gx - 0.016 + s(), y + gy - 0.016 + s()], [x + 0.016 + s(), y + gy - 0.016 + s()]], t = r()
      if (t < 0.2) p.fill(patchy(r, c, 0.01)).to('R', 0.92); else if (t < 0.4) p.fill(patchy(r, c, 0.01)).to('R', 0.1); else if (t < 0.52) p.fill(patchy(r, c, 0.01)).to('A', 1)
      if (r.c(0.86)) p.trace([c[3]!, c[0]!, c[1]!, c[2]!].slice(r.i(0, 1)), press(r, 0.026, 0.3)).to('G', 1)
    }
  },
}
/** A four-cornered shape with a slightly torn outline. */
function patchy(r: Rnd, c: P[], j = 0.014): P[] {
  const out: P[] = []
  for (let i = 0; i < c.length; i++) { const a = c[i]!, b = c[(i + 1) % c.length]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.07)); for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n) + r.r(-j, j), lerp(a[1], b[1], k / n) + r.r(-j, j)]) }
  return out
}

/** Paints the whole sheet. `size` is the width of one painting in pixels; half of it is its height. */
export function paintSheet(size = 1024, only?: LayerName[]): { data: Uint8Array; w: number; h: number; layers: number } {
  const w = size, h = size / 2, data = new Uint8Array(w * h * 4 * LAYERS)
  for (const [name, n] of Object.entries(LAYER) as [LayerName, number][]) {
    if (only && !only.includes(name)) continue
    const p = new Painting(w, h, random(n + 1)); PAINTINGS[name](p, p.rnd)
    const o = n * w * h * 4
    for (let i = 0; i < w * h; i++) { const q = o + i * 4; data[q] = clamp8(p.R[i]!); data[q + 1] = clamp8(p.G[i]!); data[q + 2] = clamp8(p.B[i]!); data[q + 3] = clamp8(p.A[i]!) }
  }
  return { data, w, h, layers: LAYERS }
}
const clamp8 = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + 0.5) | 0)
