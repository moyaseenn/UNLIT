/**
 * A piece of cloth or skin as a grid of points: rows from the bottom up, columns round
 * the body from the front towards the reader's right. The finished surface is smooth and can be
 * asked for any place on it, so an apron, a pocket, a button or a pen stroke is laid exactly
 * on the coat it belongs to, follows the same bones and never sinks in.
 */
import { Vector3 } from 'three'
import { blend, Cage, HARD, heaviest, type Loft, type Look, type P3, type Skin, type Wt } from './cage'

/** A place on a sheet: where it is, which way it looks, along the columns, along the rows, and the bones it follows. */
export class Spot {
  readonly p = new Vector3(); readonly n = new Vector3(); readonly u = new Vector3(); readonly v = new Vector3()
  constructor(private on: Sheet, private r: number, private c: number) {}
  private got: number[] | null = null
  get w(): number[] { return (this.got ??= this.on.weightsAt(this.r, this.c)) }
}
/** One row of a body: a ring that may be wide, deep in front, flat behind, leaning, square or lopsided. */
export interface Ring {
  y: number; z?: number; x?: number
  /** half width, how far it comes forward, how far it goes back */
  w: number; f: number; b: number
  /** leans forward by this much, and to the side */
  tilt?: number; roll?: number
  /** 0 an ellipse, 1 nearly a box */
  sq?: number
  /** the same place seen by angle (0 front, positive to the reader's right): pushed out this much more, and up */
  out?: (a: number) => number; up?: (a: number) => number
}

export const wrap = (a: number): number => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a }
/** a soft hill: 1 in the middle, 0 at the distance given */
export const hill = (x: number, at: number, wide: number): number => { const t = Math.min(1, Math.abs(x - at) / wide); return (1 - t * t) * (1 - t * t) }
/** the same going round a body */
export const bump = (a: number, at: number, wide: number): number => hill(wrap(a - at), 0, wide)
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x))
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

/** Rounding pulls a ring of few points inwards by this much; whoever sets the points asks for it back. */
export const SHRINK = (n: number): number => (4 + 2 * Math.cos((Math.PI * 2) / n)) / 6

export function ringPoint(r: Ring, a: number, grow = 1): P3 {
  let sx = Math.sin(a), cz = Math.cos(a); const q = r.sq ?? 0
  if (q) { const m = Math.max(Math.abs(sx), Math.abs(cz)), k = 1 + (1 / m - 1) * q * 0.62; sx *= k; cz *= k }
  const o = r.out ? r.out(a) : 0
  let x = sx * (r.w * grow + o), z = cz * ((cz > 0 ? r.f : r.b) * grow + o), y = r.up ? r.up(a) : 0
  const t = r.tilt ?? 0, l = r.roll ?? 0
  if (t) { const c = Math.cos(t), s = Math.sin(t); [y, z] = [y * c - z * s, y * s + z * c] }
  if (l) { const c = Math.cos(l), s = Math.sin(l); [x, y] = [x * c - y * s, x * s + y * c] }
  return [x + (r.x ?? 0), y + r.y, z + (r.z ?? 0)]
}

const B0 = [0, 0, 0, 0], D0 = [0, 0, 0, 0], B1 = [0, 0, 0, 0], D1 = [0, 0, 0, 0]
const basis = (t: number, b: number[], d: number[]): void => { const s = 1 - t, q = t * t; b[0] = (s * s * s) / 6; b[1] = (3 * q * t - 6 * q + 4) / 6; b[2] = (-3 * q * t + 3 * q + 3 * t + 1) / 6; b[3] = (q * t) / 6; d[0] = (-s * s) / 2; d[1] = (3 * q - 4 * t) / 2; d[2] = (-3 * q + 2 * t + 1) / 2; d[3] = q / 2 }

/** Turns places a soft line should go through into the points that make it do so: `n` of them from `at`, `step` numbers apart. */
function unround(p: Float64Array, at: number, step: number, n: number, closed: boolean): void {
  if (n < 3) return
  for (let k = 0; k < 3; k++) {
    const want = Array.from({ length: n }, (_, i) => p[at + i * step + k]!), x = [...want]
    for (let go = 0; go < 7; go++) for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) x[i] = (6 * want[i]! - x[(i + n - 1) % n]! - x[(i + 1) % n]!) / 4
    for (let i = 0; i < n; i++) p[at + i * step + k] = x[i]!
  }
}

export class Sheet {
  readonly p: Float64Array; readonly w: Wt[]; readonly tone: Float64Array
  constructor(readonly rows: number, readonly cols: number, readonly closed: boolean, f: (r: number, c: number) => { p: P3; w: Wt; tone?: number }) {
    this.p = new Float64Array(rows * cols * 3); this.w = new Array<Wt>(rows * cols); this.tone = new Float64Array(rows * cols)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const q = f(r, c), i = r * cols + c; this.p.set(q.p, i * 3); this.w[i] = q.w; this.tone[i] = q.tone ?? 0 }
  }
  /** Rings going up, twelve columns unless told otherwise; the numbers are where the finished surface should be. */
  static rings(rings: readonly Ring[], cols: number, w: (r: number, a: number) => Wt, tone?: (r: number, a: number) => number, from = 0): Sheet {
    const g = 1 / SHRINK(cols)
    return new Sheet(rings.length, cols, true, (r, c) => { const a = from + (c / cols) * Math.PI * 2; return { p: ringPoint(rings[r]!, a, g), w: w(r, a), tone: tone?.(r, a) } })
  }
  /** The points with one more row and column all round, so any place can be worked out without asking where the edge is. */
  private net: Float64Array | null = null
  private pad(): Float64Array {
    const { rows, cols, p, closed } = this, W = cols + 3, n = new Float64Array((rows + 2) * W * 3)
    for (let r = 0; r < rows; r++) for (let k = 0; k < 3; k++) {
      const q = (r + 1) * W, i = r * cols, g = (c: number): number => p[(i + c) * 3 + k]!
      for (let c = 0; c < cols; c++) n[(q + c + 1) * 3 + k] = g(c)
      n[q * 3 + k] = closed ? g(cols - 1) : 2 * g(0) - g(1); n[(q + cols + 1) * 3 + k] = closed ? g(0) : 2 * g(cols - 1) - g(cols - 2); n[(q + cols + 2) * 3 + k] = closed ? g(1) : 3 * g(cols - 1) - 2 * g(cols - 2)
    }
    for (let i = 0; i < W * 3; i++) { n[i] = 2 * n[W * 3 + i]! - n[2 * W * 3 + i]!; n[(rows + 1) * W * 3 + i] = 2 * n[rows * W * 3 + i]! - n[(rows - 1) * W * 3 + i]! }
    return n
  }
  /** Any place on the finished surface; r and c may lie between the points. `off` lifts it off the surface. */
  at(r: number, c: number, off = 0): Spot {
    const { rows, cols } = this, N = (this.net ??= this.pad()), W = cols + 3, o = new Spot(this, r, c)
    r = Math.min(rows - 1, Math.max(0, r)); if (this.closed) c = ((c % cols) + cols) % cols; else c = Math.min(cols - 1, Math.max(0, c))
    const ir = Math.min(rows - 2, Math.floor(r)), ic = Math.min(this.closed ? cols - 1 : cols - 2, Math.floor(c))
    basis(r - ir, B0, D0); basis(c - ic, B1, D1)
    let px = 0, py = 0, pz = 0, ux = 0, uy = 0, uz = 0, vx = 0, vy = 0, vz = 0
    for (let i = 0; i < 4; i++) {
      let q = ((ir + i) * W + ic) * 3, x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0
      for (let j = 0; j < 4; j++, q += 3) { const b = B1[j]!, d = D1[j]!, X = N[q]!, Y = N[q + 1]!, Z = N[q + 2]!; x += X * b; y += Y * b; z += Z * b; dx += X * d; dy += Y * d; dz += Z * d }
      const b = B0[i]!, d = D0[i]!; px += x * b; py += y * b; pz += z * b; ux += dx * b; uy += dy * b; uz += dz * b; vx += x * d; vy += y * d; vz += z * d
    }
    o.u.set(ux, uy, uz); o.v.set(vx, vy, vz); o.n.crossVectors(o.u, o.v).normalize(); o.u.normalize(); o.v.normalize(); o.p.set(px, py, pz).addScaledVector(o.n, off)
    return o
  }
  weightsAt(r: number, c: number): number[] {
    const { rows, cols } = this; r = Math.min(rows - 1, Math.max(0, r)); if (!this.closed) c = Math.min(cols - 1, Math.max(0, c))
    const ir = Math.min(rows - 2, Math.floor(r)), ic = this.closed ? Math.floor(c) : Math.min(cols - 2, Math.floor(c)), tr = r - ir, tc = c - ic, g = (a: number, b: number): Wt => this.w[Math.min(rows - 1, a) * cols + (((b % cols) + cols) % cols)]!
    return blend([g(ir, ic), (1 - tr) * (1 - tc)], [g(ir, ic + 1), (1 - tr) * tc], [g(ir + 1, ic), tr * (1 - tc)], [g(ir + 1, ic + 1), tr * tc])
  }
  /** The row at which the front of the sheet has this height. */
  private high: Float64Array | null = null
  rowOf(y: number): number {
    const K = 4, n = (this.rows - 1) * K, h = (this.high ??= Float64Array.from({ length: n + 1 }, (_, i) => this.at(i / K, 0).p.y)); let a = 0, b = n
    while (b - a > 1) { const m = (a + b) >> 1; if (h[m]! < y) a = m; else b = m }
    return clamp((a + (y - h[a]!) / (h[b]! - h[a]! || 1)) / K, 0, this.rows - 1)
  }
  /** Another piece of cloth laid on this one. `f` says for every point where it lies: row, column, how far off, and may push it on from there. */
  over(rows: number, cols: number, f: (i: number, j: number) => { r: number; c: number; off: number; add?: P3; tone?: number; w?: Wt }, closed = false): Sheet {
    const at = Array.from({ length: rows * cols }, (_, i) => { const q = f(Math.floor(i / cols), i % cols); return { q, s: this.at(q.r, q.c) } })
    // rounding would pull the new cloth in under the old one, so its points stand off by just that much
    const p = new Float64Array(rows * cols * 3); at.forEach((a, i) => p.set([a.s.p.x, a.s.p.y, a.s.p.z], i * 3))
    for (let r = 0; r < rows; r++) unround(p, r * cols * 3, 3, cols, closed)
    for (let c = 0; c < cols; c++) unround(p, c * 3, cols * 3, rows, false)
    return new Sheet(rows, cols, closed, (i, j) => { const k = i * cols + j, { q, s } = at[k]!, a = q.add; return { p: [p[k * 3]! + s.n.x * q.off + (a?.[0] ?? 0), p[k * 3 + 1]! + s.n.y * q.off + (a?.[1] ?? 0), p[k * 3 + 2]! + s.n.z * q.off + (a?.[2] ?? 0)], w: q.w ?? s.w, tone: q.tone } })
  }
  /** Puts the grid into a cage and joins it up. Gives back the numbers of its points, row by row. */
  into(c: Cage, o: Loft & { crease?: readonly number[] }): number[][] {
    const at = Array.from({ length: this.rows }, (_, r) => Array.from({ length: this.cols }, (_, k) => { const i = r * this.cols + k; return c.v(this.p[i * 3]!, this.p[i * 3 + 1]!, this.p[i * 3 + 2]!, this.w[i]!, this.tone[i]!) }))
    c.loft(at, { ...o, open: !this.closed })
    for (const r of o.crease ?? []) c.crease(at[r < 0 ? this.rows + r : r]!, HARD, !this.closed)
    return at
  }
}

/** A soft line through a few places on a sheet, as [row, column]. */
export function along(path: readonly (readonly [number, number])[]): (t: number) => readonly [number, number] {
  return t => {
    const k = clamp(t) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)), f = k - i, q = (j: number): readonly [number, number] => path[Math.min(path.length - 1, Math.max(0, j))]!
    const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), h = (e: 0 | 1): number => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f)
    return [h(0), h(1)]
  }
}
/**
 * A pen stroke lying on a surface: it swells a third of the way in and runs out to nothing, like a
 * brush leaves it. It belongs to the cloth it lies on, so it is drawn in a darker tone of the same colour.
 * Columns may run on past the last one, to go round the back of the count.
 */
export function stroke(s: Skin, on: Sheet, path: readonly (readonly [number, number])[], wide: number, look: Look, o: { off?: number; step?: number; blunt?: boolean } = {}): void {
  const pt = along(path)
  let long = 0, was: Vector3 | null = null; for (let i = 0; i <= 3; i++) { const p = on.at(...pt(i / 3)).p; if (was) long += p.distanceTo(was); was = p }
  const m = Math.max(3, Math.min(40, Math.round(long / (o.step ?? s.step)))), spots: Spot[] = []
  for (let i = 0; i <= m; i++) spots.push(on.at(...pt(i / m), o.off ?? 0.0035))
  let l = -1, r = -1; const d = new Vector3(), side = new Vector3()
  for (let i = 0; i <= m; i++) {
    const a = spots[i]!, t = i / m, w = wide * 0.5 * (o.blunt ? 1 : Math.min(1, t / 0.3 + 0.12) * Math.min(1, ((1 - t) / 0.7) ** 0.8 + 0.04))
    d.subVectors(spots[Math.min(m, i + 1)]!.p, spots[Math.max(0, i - 1)]!.p).normalize(); side.crossVectors(a.n, d).normalize()
    const b = heaviest(a.w), P = a.p, N = a.n
    const L = s.vert(P.x + side.x * w, P.y + side.y * w, P.z + side.z * w, N.x, N.y, N.z, 0, t, look, 0, b[0], b[1]), R = s.vert(P.x - side.x * w, P.y - side.y * w, P.z - side.z * w, N.x, N.y, N.z, 1, t, look, 0, b[0], b[1])
    if (l >= 0) s.sink.i.push(r, R, l, l, R, L)
    l = L; r = R
  }
}
