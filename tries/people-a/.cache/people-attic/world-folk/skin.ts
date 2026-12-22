/**
 * One person's skin while it is being made.
 *
 * Everything on a person is a sweep: a row of hoops (how wide, how deep in front and
 * behind, how tilted) with a smooth curve through them, the way you would sculpt a coat
 * by drawing its outline. What grows out of something else (a sleeve out of a coat, a nose
 * out of a face, a thumb out of a palm) is sewn on: its first row lies exactly on the other
 * surface, held by the same bones and facing the same way, and the next rows run smoothly
 * into the new shape. So there is no seam to see and none can open, whatever the pose.
 *
 * All points are kept in the bind pose, in metres, the person facing +z with their left at +x.
 */
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three'
import { MAT } from '../palette'

export type V3 = [number, number, number]
/** Which bones hold a point, and how strongly: bone, weight, bone, weight… */
export type Hold = number[]

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2])
export const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t
export const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
export const clamp = (x: number, lo = 0, hi = 1): number => (x < lo ? lo : x > hi ? hi : x)
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Turn v round the unit axis k. */
export const turn = (v: V3, k: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d] }

/** Where a sweep stands: x to the person's left of it, y along it, z to its front. */
export interface Frame { o: V3; x: V3; y: V3; z: V3 }
export const UP: Frame = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }
/** A frame at o whose y runs along `along` and whose z leans towards `front`. */
export function frame(o: V3, along: V3, front: V3): Frame {
  const y = unit(along); let z = add(front, y, -dot(front, y)); if (len(z) < 1e-4) z = Math.abs(y[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]
  z = unit(add(z, y, -dot(z, y))); return { o, x: cross(y, z), y, z }
}
export const place = (f: Frame, p: V3): V3 => [f.o[0] + f.x[0] * p[0] + f.y[0] * p[1] + f.z[0] * p[2], f.o[1] + f.x[1] * p[0] + f.y[1] * p[1] + f.z[1] * p[2], f.o[2] + f.x[2] * p[0] + f.y[2] * p[1] + f.z[2] * p[2]]

/** One hoop of a sweep, in the sweep's own frame. */
export interface Hoop {
  y: number
  /** half as wide as it is */
  a: number
  /** how deep to the front, and behind (as deep as in front when left out) */
  f: number; b?: number
  x?: number; z?: number
  /** leaning to the front, in radians */
  t?: number
  /** 2 is an ellipse, 3 and more has corners */
  n?: number
  /** the outline has a corner here */
  sharp?: boolean
  /** rows between this hoop and the next at the coarse size, 1 when left out */
  k?: number
}
/** One finished row: middle, axes and size. */
export interface Row { c: V3; X: V3; Y: V3; Z: V3; a: number; f: number; b: number; n: number; /** metres from the first row */ s: number; /** 0 to 1 */ v: number }

/** A smooth curve through every number of a list of rows, broken at the marked ones. */
function through(list: number[][], sharp: boolean[], steps: number[], dist: number[]): { at: number[]; s: number }[] {
  const n = list.length, w = list[0]!.length, out: { at: number[]; s: number }[] = []
  // slopes on either side of each knot, weighted by how far the neighbours are
  const slope = (i: number, q: number, side: -1 | 1): number => {
    const a = i > 0 ? (list[i]![q]! - list[i - 1]![q]!) / Math.max(1e-5, dist[i]! - dist[i - 1]!) : null, b = i < n - 1 ? (list[i + 1]![q]! - list[i]![q]!) / Math.max(1e-5, dist[i + 1]! - dist[i]!) : null
    if (a === null) return b!; if (b === null) return a; if (sharp[i]) return side < 0 ? a : b
    const da = dist[i]! - dist[i - 1]!, db = dist[i + 1]! - dist[i]!
    return (a * db + b * da) / (da + db)
  }
  for (let i = 0; i < n - 1; i++) {
    const h = dist[i + 1]! - dist[i]!, k = Math.max(1, steps[i]!), m0 = list[0]!.map((_, q) => slope(i, q, 1) * h), m1 = list[0]!.map((_, q) => slope(i + 1, q, -1) * h)
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, at = new Array<number>(w)
      for (let q = 0; q < w; q++) at[q] = (2 * t3 - 3 * t2 + 1) * list[i]![q]! + (t3 - 2 * t2 + t) * m0[q]! + (-2 * t3 + 3 * t2) * list[i + 1]![q]! + (t3 - t2) * m1[q]!
      out.push({ at, s: dist[i]! + h * t })
    }
  }
  out.push({ at: [...list[n - 1]!], s: dist[n - 1]! })
  return out
}
const finish = (rows: Row[]): Row[] => { const L = rows[rows.length - 1]!.s || 1; for (const r of rows) r.v = r.s / L; return rows }

/** Rows through hoops. `fine` puts that many rows where the coarse size has one. */
export function hoops(base: Frame, list: Hoop[], fine = 1): Row[] {
  const nums = list.map(h => [h.x ?? 0, h.y, h.z ?? 0, h.a, h.f, h.b ?? h.f, h.t ?? 0, h.n ?? 2])
  const dist = [0]; for (let i = 1; i < list.length; i++) { const p = nums[i - 1]!, q = nums[i]!; dist.push(dist[i - 1]! + Math.max(1e-4, Math.hypot(q[1]! - p[1]!, (q[2]! - p[2]!), (q[3]! - p[3]!) * 0.7, (q[0]! - p[0]!)))) }
  const rows = through(nums, list.map(h => !!h.sharp), list.map(h => Math.max(1, Math.round((h.k ?? 1) * fine))), dist)
  return finish(rows.map(({ at, s }) => {
    const [x, y, z, a, f, b, t, n] = at as [number, number, number, number, number, number, number, number], c = Math.cos(t), q = Math.sin(t)
    const Z: V3 = [base.z[0] * c - base.y[0] * q, base.z[1] * c - base.y[1] * q, base.z[2] * c - base.y[2] * q], Y: V3 = [base.y[0] * c + base.z[0] * q, base.y[1] * c + base.z[1] * q, base.y[2] * c + base.z[2] * q]
    return { c: place(base, [x, y, z]), X: base.x, Y, Z, a: Math.max(1e-4, a), f: Math.max(1e-4, f), b: Math.max(1e-4, b), n: Math.max(1.2, n), s, v: 0 }
  }))
}

/** The outside of a sweep as a feeling: how far a point is from it (below zero inside) and which way is out. */
export function feel(rows: Row[], p: V3): { d: number; n: V3 } {
  for (let i = 0; i < rows.length - 1; i++) {
    const A = rows[i]!, C = rows[i + 1]!, h0 = dot(sub(p, A.c), A.Y), h1 = dot(sub(p, C.c), C.Y); if (h0 < 0 || h1 >= 0) continue
    const t = h0 / (h0 - h1), D = sub(p, mix(A.c, C.c, t)), x = dot(D, A.X), Z = mix(A.Z, C.Z, t), z = dot(D, Z), a = lerp(A.a, C.a, t), b = z > 0 ? lerp(A.f, C.f, t) : lerp(A.b, C.b, t), q = Math.hypot(x / a, z / b) || 1e-6
    return { d: Math.hypot(x, z) * (1 - 1 / q), n: unit(add(mul(A.X, x / a / a), Z, z / b / b)) }
  }
  return { d: 1, n: [0, 0, 1] }
}
/** The point of a sweep at an angle (0 in front, a quarter turn to the left) and a height. */
export function touch(rows: Row[], th: number, y: number): { p: V3; n: V3 } {
  const at = (r: Row): V3 => { const s = Math.sin(th), c = Math.cos(th); return add(add(r.c, r.X, r.a * s), r.Z, (c > 0 ? r.f : r.b) * c) }
  let i = 0; while (i < rows.length - 2 && at(rows[i + 1]!)[1] < y) i++
  const p = at(rows[i]!), q = at(rows[i + 1]!), t = clamp((y - p[1]) / ((q[1] - p[1]) || 1)), o = mix(p, q, t), r = rows[i]!, s = Math.sin(th), c = Math.cos(th), b = c > 0 ? r.f : r.b, along = unit(sub(q, p)), flat = add(mul(r.X, s / r.a), r.Z, c / b)
  return { p: o, n: unit(add(flat, along, -dot(flat, along))) }
}

export interface Bead { p: V3; a: number; f?: number; b?: number; n?: number; sharp?: boolean; k?: number }
/** Rows along a line in space: fingers, braids, scarf ends, tufts of hair. `front` says which way their front faces at the start. */
export function strand(list: Bead[], front: V3, fine = 1): Row[] {
  const nums = list.map(b => [b.p[0], b.p[1], b.p[2], b.a, b.f ?? b.a, b.b ?? b.f ?? b.a, b.n ?? 2]), dist = [0]
  for (let i = 1; i < list.length; i++) dist.push(dist[i - 1]! + Math.max(1e-4, len(sub(list[i]!.p, list[i - 1]!.p))))
  const rows = through(nums, list.map(b => !!b.sharp), list.map(b => Math.max(1, Math.round((b.k ?? 1) * fine))), dist), P = rows.map(r => [r.at[0]!, r.at[1]!, r.at[2]!] as V3)
  let Z = unit(front)
  return finish(rows.map(({ at, s }, i) => {
    const Y = unit(sub(P[Math.min(P.length - 1, i + 1)]!, P[Math.max(0, i - 1)]!))
    Z = unit(add(Z, Y, -dot(Z, Y))) // carried along without twisting
    return { c: P[i]!, X: cross(Y, Z), Y, Z, a: Math.max(1e-4, at[3]!), f: Math.max(1e-4, at[4]!), b: Math.max(1e-4, at[5]!), n: Math.max(1.2, at[6]!), s, v: 0 }
  }))
}

/** A finished piece of surface you can sew to, or lay something on. */
export interface Grid { v0: number; rows: number; cols: number; closed: boolean; i0: number; i1: number }
export interface Spot { p: V3; n: V3; hold: Hold }

export interface Sweep {
  /** points round, at this size */
  cols: number
  /** open sheets: from this angle to that one. 0 is the front, a quarter turn is the person's left */
  from?: number; to?: number
  hold: Hold | ((p: V3, v: number, th: number) => Hold)
  /** metres to push the surface out, for folds and quilting */
  fold?: (th: number, v: number, s: number) => number
  /** move a finished point: hairlines, dents, curls */
  shape?: (p: V3, v: number, th: number) => V3
  /** grow out of something that is already there */
  root?: { on: Grid[]; to: V3; rows?: number; pull?: number; /** how far the bones of the new part reach back */ hold?: number; /** how many metres of the new part may be let out to come free */ until?: number }
  /** where on the sheet of drawings: u at the start, u at the end, v at the start, v at the end */
  uv?: [number, number, number, number]
  /** dark in the creases: 0 is always in shade, 1 never */
  dim?: (v: number, th: number) => number
  /** both ends closed with a flat lid */
  lid?: boolean
}

const power = (t: number, n: number): number => (n === 2 ? t : Math.sign(t) * Math.pow(Math.abs(t), 2 / n))

export class Skin {
  n = 0; tri = 0
  private cap = 4096; private most = 8192
  p: Float32Array = new Float32Array(this.cap * 3); q: Float32Array = new Float32Array(this.cap * 3); uv: Float32Array = new Float32Array(this.cap * 2)
  j: Uint8Array = new Uint8Array(this.cap * 4); k: Float32Array = new Float32Array(this.cap * 4); a: Uint8Array = new Uint8Array(this.cap * 4); b: Uint8Array = new Uint8Array(this.cap * 4)
  i: Uint32Array = new Uint32Array(this.most * 3)
  /** the brush: material, second material, which outline group and which part of it, what is drawn on it */
  mat = 0; mat2 = 0; group = 1; part = 0; pat = 0; sheet = 255
  /** what the drawings on it measure, so a stripe is as wide on a sleeve as on a coat */
  size: [number, number] = [1, 1]

  /** Pick the paint. */
  ink(mat: string, pat = 0, mat2 = mat): this {
    const m = MAT[mat], m2 = MAT[mat2]; if (m === undefined || m2 === undefined) throw new Error(`no such ink: ${mat} ${mat2}`)
    this.mat = m; this.mat2 = m2; this.pat = pat; this.sheet = 255; return this
  }
  /** A line is always drawn between two groups, and between parts of one group only where they really overlap. */
  as(group: number, part = 0): this { this.group = group; this.part = part; return this }

  private room(v: number, t: number): void {
    if (this.n + v > this.cap) {
      while (this.n + v > this.cap) this.cap *= 2
      const f = (o: Float32Array, w: number): Float32Array => { const a = new Float32Array(this.cap * w); a.set(o); return a }, u = (o: Uint8Array, w: number): Uint8Array => { const a = new Uint8Array(this.cap * w); a.set(o); return a }
      this.p = f(this.p, 3); this.q = f(this.q, 3); this.uv = f(this.uv, 2); this.j = u(this.j, 4); this.k = f(this.k, 4); this.a = u(this.a, 4); this.b = u(this.b, 4)
    }
    if (this.tri + t > this.most) { while (this.tri + t > this.most) this.most *= 2; const a = new Uint32Array(this.most * 3); a.set(this.i); this.i = a }
  }
  vert(p: V3, n: V3, u: number, v: number, hold: Hold, dim = 1): number {
    this.room(1, 0); const o = this.n++
    this.p[o * 3] = p[0]; this.p[o * 3 + 1] = p[1]; this.p[o * 3 + 2] = p[2]; this.q[o * 3] = n[0]; this.q[o * 3 + 1] = n[1]; this.q[o * 3 + 2] = n[2]
    this.uv[o * 2] = u; this.uv[o * 2 + 1] = v
    for (let i = 0; i < 4; i++) { this.j[o * 4 + i] = hold[i * 2] ?? 0; this.k[o * 4 + i] = hold[i * 2 + 1] ?? 0 }
    this.a[o * 4] = this.mat; this.a[o * 4 + 1] = this.group * 8 + this.part; this.a[o * 4 + 2] = this.pat; this.a[o * 4 + 3] = this.mat2
    this.b[o * 4] = this.sheet; this.b[o * 4 + 1] = clamp(dim) * 255; this.b[o * 4 + 2] = clamp(this.size[0] / 4) * 255; this.b[o * 4 + 3] = clamp(this.size[1] / 4) * 255
    return o
  }
  face(a: number, b: number, c: number): void { this.room(0, 1); const o = this.tri++ * 3; this.i[o] = a; this.i[o + 1] = b; this.i[o + 2] = c }

  /** Lay a skin over a row of hoops. */
  sweep(rows: Row[], o: Sweep): Grid {
    const closed = o.from === undefined, a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, C = o.cols + 1, extra = o.root ? (o.root.rows ?? 2) + 1 : 0, R = rows.length + extra
    const P = new Float32Array(R * C * 3), N = new Float32Array(R * C * 3), holds: Hold[] = new Array(R * C), sn = new Float32Array(C), cs = new Float32Array(C), th = new Float32Array(C)
    for (let c = 0; c < C; c++) { th[c] = a0 + ((a1 - a0) * c) / o.cols; sn[c] = Math.sin(th[c]!); cs[c] = Math.cos(th[c]!) }
    for (let r = 0; r < rows.length; r++) {
      const q = rows[r]!, base = (r + extra) * C, tip = q.a < 2.1e-3 && q.f < 4.1e-3 // a tip closes to one point
      for (let c = 0; c < C; c++) {
        if (closed && c === C - 1) { for (let i = 0; i < 3; i++) P[(base + c) * 3 + i] = P[base * 3 + i]!; holds[base + c] = holds[base]!; continue }
        let x = q.a * power(sn[c]!, q.n), z = (cs[c]! >= 0 ? q.f : q.b) * power(cs[c]!, q.n)
        if (o.fold) { const d = o.fold(th[c]!, q.v, q.s), l = Math.hypot(x / q.a / q.a, z / (cs[c]! >= 0 ? q.f * q.f : q.b * q.b)) || 1; x += (d * x) / q.a / q.a / l; z += (d * z) / (cs[c]! >= 0 ? q.f * q.f : q.b * q.b) / l }
        if (tip) x = z = 0
        let p: V3 = [q.c[0] + q.X[0] * x + q.Z[0] * z, q.c[1] + q.X[1] * x + q.Z[1] * z, q.c[2] + q.X[2] * x + q.Z[2] * z]
        if (o.shape) p = o.shape(p, q.v, th[c]!)
        P.set(p, (base + c) * 3); holds[base + c] = typeof o.hold === 'function' ? o.hold(p, q.v, th[c]!) : o.hold
      }
    }
    const fixed: V3[] = []
    if (o.root) this.graft(P, holds, rows, o, C, extra, fixed, closed)
    this.normals(P, N, R, C, closed, rows, extra)
    fixed.forEach((n, c) => { N[c * 3] = n[0]; N[c * 3 + 1] = n[1]; N[c * 3 + 2] = n[2] })
    // the points
    const v0 = this.n, i0 = this.tri, [u0, u1, w0, w1] = o.uv ?? [0, 1, 0, 1]
    this.room(R * C, (R - 1) * o.cols * 2)
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, v = r < extra ? 0 : rows[r - extra]!.v
      this.vert([P[i * 3]!, P[i * 3 + 1]!, P[i * 3 + 2]!], [N[i * 3]!, N[i * 3 + 1]!, N[i * 3 + 2]!], lerp(u0, u1, c / o.cols), lerp(w0, w1, v), holds[i]!, o.dim ? o.dim(v, th[c]!) : 1)
    }
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < o.cols; c++) {
      const a = v0 + r * C + c, b = a + 1, d = a + C, e = d + 1
      this.wind(a, b, e); this.wind(a, e, d)
    }
    return { v0, rows: R, cols: C, closed, i0, i1: this.tri }
  }
  /** A face that looks the way its points say it should, unless it has no size at all. */
  private wind(a: number, b: number, c: number): void {
    const P = this.p, N = this.q, ux = P[b * 3]! - P[a * 3]!, uy = P[b * 3 + 1]! - P[a * 3 + 1]!, uz = P[b * 3 + 2]! - P[a * 3 + 2]!, vx = P[c * 3]! - P[a * 3]!, vy = P[c * 3 + 1]! - P[a * 3 + 1]!, vz = P[c * 3 + 2]! - P[a * 3 + 2]!
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    if (nx * nx + ny * ny + nz * nz < 1e-14) return
    const s = nx * (N[a * 3]! + N[b * 3]! + N[c * 3]!) + ny * (N[a * 3 + 1]! + N[b * 3 + 1]! + N[c * 3 + 1]!) + nz * (N[a * 3 + 2]! + N[b * 3 + 2]! + N[c * 3 + 2]!)
    if (s >= 0) this.face(a, b, c); else this.face(a, c, b)
  }
  /** Which way every point of a grid faces, from its neighbours. */
  private normals(P: Float32Array, N: Float32Array, R: number, C: number, closed: boolean, rows: Row[], extra: number): void {
    let out = 0
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, l = closed ? r * C + ((c - 1 + C - 1) % (C - 1)) : r * C + Math.max(0, c - 1), m = closed ? r * C + ((c + 1) % (C - 1)) : r * C + Math.min(C - 1, c + 1)
      const d = Math.max(0, r - 1) * C + c, u = Math.min(R - 1, r + 1) * C + c
      const ax = P[m * 3]! - P[l * 3]!, ay = P[m * 3 + 1]! - P[l * 3 + 1]!, az = P[m * 3 + 2]! - P[l * 3 + 2]!, bx = P[u * 3]! - P[d * 3]!, by = P[u * 3 + 1]! - P[d * 3 + 1]!, bz = P[u * 3 + 2]! - P[d * 3 + 2]!
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
      const L = Math.hypot(nx, ny, nz), q = rows[Math.max(0, r - extra)]!
      if (L < 1e-9) { const s = r - extra <= 0 ? -1 : 1; nx = q.Y[0] * s; ny = q.Y[1] * s; nz = q.Y[2] * s; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz; continue }
      N[i * 3] = nx / L; N[i * 3 + 1] = ny / L; N[i * 3 + 2] = nz / L
      if (r >= extra) out += (nx * (P[i * 3]! - q.c[0]) + ny * (P[i * 3 + 1]! - q.c[1]) + nz * (P[i * 3 + 2]! - q.c[2])) / L
    }
    if (out < 0) for (let i = 0; i < R * C; i++) {
      const r = Math.floor(i / C), q = rows[Math.max(0, r - extra)]!
      // the tips of a sweep already point the right way
      if ((r === extra || r === R - 1) && q.a < 2e-3) continue
      N[i * 3] = -N[i * 3]!; N[i * 3 + 1] = -N[i * 3 + 1]!; N[i * 3 + 2] = -N[i * 3 + 2]!
    }
  }
  /**
   * The first rows of something that grows out of something else. Where the new part starts inside
   * the old one (the underside of an arm that hangs down) it is let out further along, so what you
   * see is a round armhole from the shoulder down to the armpit.
   */
  private graft(P: Float32Array, holds: Hold[], rows: Row[], o: Sweep, C: number, extra: number, fixed: V3[], closed: boolean): void {
    const root = o.root!, pull = root.pull ?? 1, back = root.hold ?? 1, Y = rows[0]!.Y, far = root.until ?? 0.12, at = (i: number): V3 => [P[i * 3]!, P[i * 3 + 1]!, P[i * 3 + 2]!]
    for (let c = 0; c < C; c++) {
      if (closed && c === C - 1) { for (let r = 0; r < extra + rows.length; r++) { for (let i = 0; i < 3; i++) P[(r * C + c) * 3 + i] = P[r * C * 3 + i]!; holds[r * C + c] = holds[r * C]! } fixed.push(fixed[0]!); continue }
      let A = at(extra * C + c), h: Spot | null = null
      const exit = this.hit(root.on, A, Y, true)
      if (exit && exit.t < far) { // still inside: start again a little beyond where it comes out
        h = exit; const from = exit.t + 0.022, end = Math.max(far, from * 1.5)
        for (let r = 0; r < rows.length; r++) {
          const y = dot(sub(rows[r]!.c, rows[0]!.c), Y); if (y >= end) break
          const i = (extra + r) * C + c, p = add(at(i), Y, from + (y * (end - from)) / end - y); P.set(p, i * 3); holds[i] = typeof o.hold === 'function' ? o.hold(p, rows[r]!.v, 0) : o.hold
        }
        A = at(extra * C + c)
      }
      h ??= this.hit(root.on, A, unit(sub(root.to, A))) ?? this.nearest(root.on, A)
      const mine = holds[extra * C + c]!, D = sub(A, h.p), L = len(D) || 1e-4, along = unit(sub(at((extra + 1) * C + c), A)); let T0 = add(D, h.n, -dot(D, h.n)); T0 = mul(unit(len(T0) < 1e-4 ? along : T0), L * pull); const T1 = mul(along, L * pull)
      for (let r = 0; r < extra; r++) {
        const t = r / extra, t2 = t * t, t3 = t2 * t, i = r * C + c, w = smooth(1 - back, 1, t)
        for (let q = 0; q < 3; q++) P[i * 3 + q] = (2 * t3 - 3 * t2 + 1) * h.p[q]! + (t3 - 2 * t2 + t) * T0[q]! + (-2 * t3 + 3 * t2) * A[q]! + (t3 - t2) * T1[q]!
        holds[i] = blend(h.hold, mine, w)
      }
      fixed.push(h.n)
    }
  }

  // ---------------------------------------------------------------- finding places on what is there
  /** Where a line first meets a surface, or with `out` where it leaves it again. */
  hit(on: Grid[], o: V3, d: V3, out = false): (Spot & { t: number }) | null {
    let best = 1e9, bu = 0, bv = 0, bi = -1
    const P = this.p, I = this.i
    for (const g of on) for (let f = g.i0; f < g.i1; f++) {
      const a = I[f * 3]! * 3, b = I[f * 3 + 1]! * 3, c = I[f * 3 + 2]! * 3
      const e1x = P[b]! - P[a]!, e1y = P[b + 1]! - P[a + 1]!, e1z = P[b + 2]! - P[a + 2]!, e2x = P[c]! - P[a]!, e2y = P[c + 1]! - P[a + 1]!, e2z = P[c + 2]! - P[a + 2]!
      const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz
      if (Math.abs(det) < 1e-12 || (out && det > 0)) continue
      const inv = 1 / det, sx = o[0] - P[a]!, sy = o[1] - P[a + 1]!, sz = o[2] - P[a + 2]!, u = (sx * hx + sy * hy + sz * hz) * inv
      if (u < -1e-4 || u > 1.0001) continue
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv
      if (v < -1e-4 || u + v > 1.0002) continue
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv
      if (t > (out ? 1e-4 : -0.02) && t < best) { best = t; bu = u; bv = v; bi = f }
    }
    if (bi < 0) return null
    return { ...this.within(I[bi * 3]!, I[bi * 3 + 1]!, I[bi * 3 + 2]!, 1 - bu - bv, bu, bv), t: best }
  }
  private within(a: number, b: number, c: number, wa: number, wb: number, wc: number): Spot {
    const P = this.p, N = this.q, f = (A: Float32Array): V3 => [0, 1, 2].map(q => A[a * 3 + q]! * wa + A[b * 3 + q]! * wb + A[c * 3 + q]! * wc) as V3
    return { p: f(P), n: unit(f(N)), hold: blend(blend(this.holdOf(a), this.holdOf(b), wb / Math.max(1e-6, wa + wb)), this.holdOf(c), wc) }
  }
  holdOf(v: number): Hold { const o: Hold = []; for (let i = 0; i < 4; i++) if (this.k[v * 4 + i]! > 0) o.push(this.j[v * 4 + i]!, this.k[v * 4 + i]!); return o }
  private nearest(on: Grid[], p: V3): Spot {
    let best = 1e9, at = on[0]!.v0
    for (const g of on) for (let v = g.v0; v < g.v0 + g.rows * g.cols; v++) { const d = (this.p[v * 3]! - p[0]) ** 2 + (this.p[v * 3 + 1]! - p[1]) ** 2 + (this.p[v * 3 + 2]! - p[2]) ** 2; if (d < best) { best = d; at = v } }
    return { p: [this.p[at * 3]!, this.p[at * 3 + 1]!, this.p[at * 3 + 2]!], n: [this.q[at * 3]!, this.q[at * 3 + 1]!, this.q[at * 3 + 2]!], hold: this.holdOf(at) }
  }
  /** A place on a finished sweep: u round it from 0 to 1, v along it, and how far off the surface. */
  on(g: Grid, u: number, v: number, off = 0): Spot {
    if (g.closed) u -= Math.floor(u)
    const x = clamp(u) * (g.cols - 1), y = clamp(v) * (g.rows - 1), c = Math.min(g.cols - 2, Math.floor(x)), r = Math.min(g.rows - 2, Math.floor(y)), s = x - c, t = y - r, a = g.v0 + r * g.cols + c, b = a + 1, d = a + g.cols, e = d + 1
    const w = [(1 - s) * (1 - t), s * (1 - t), (1 - s) * t, s * t], at = [a, b, d, e], f = (A: Float32Array): V3 => [0, 1, 2].map(q => at.reduce((k, i, n) => k + A[i * 3 + q]! * w[n]!, 0)) as V3
    const n = unit(f(this.q)); return { p: add(f(this.p), n, off), n, hold: blend(blend(this.holdOf(a), this.holdOf(b), s), blend(this.holdOf(d), this.holdOf(e), s), t) }
  }

  /**
   * Something flat laid on a sweep: an apron, a pocket, a lapel, a patch. `at` says where a point of the
   * unit square lies on the sweep (u round, v along); the edges are rolled over, so it has a thickness.
   * Instead of how many lines there are you can say where they go, so they fall on the lines underneath.
   */
  lay(g: Grid, at: (a: number, b: number) => [number, number], cols: number | number[], rows: number | number[], off: number | ((a: number, b: number) => number), o: { uv?: [number, number, number, number]; hold?: (s: Spot, a: number, b: number) => Hold; shape?: (p: V3, a: number, b: number) => V3; rim?: number; sink?: number } = {}): Grid {
    const rim = o.rim ?? 0.12, even = (n: number | number[]): number[] => (typeof n === 'number' ? Array.from({ length: n + 1 }, (_, c) => c / n) : n), A = [0, ...even(cols), 1], B = [0, ...even(rows), 1], C = A.length, R = B.length, P = new Float32Array(R * C * 3), N = new Float32Array(R * C * 3), H: Hold[] = []
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const edge = r === 0 || c === 0 || r === R - 1 || c === C - 1, a = A[c]!, b = B[r]!, [u, v] = at(a, b), lift = typeof off === 'number' ? off : off(a, b), s = this.on(g, u, v, edge ? -(o.sink ?? 0.006) : lift)
      let p = s.p; if (o.shape) p = o.shape(p, a, b)
      P.set(p, (r * C + c) * 3); H.push(o.hold ? o.hold(s, a, b) : s.hold); N.set(s.n, (r * C + c) * 3)
    }
    // the inside keeps the direction of what lies under it, bent a little outward at the edges
    const v0 = this.n, i0 = this.tri, [u0, u1, w0, w1] = o.uv ?? [0, 1, 0, 1]; void rim
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, i2 = clamp(r, 1, R - 2) * C + clamp(c, 1, C - 2)
      const e = (q: number): V3 => [P[q * 3]!, P[q * 3 + 1]!, P[q * 3 + 2]!], l = e(clamp(r, 1, R - 2) * C + Math.max(1, clamp(c, 1, C - 2) - 1)), m = e(clamp(r, 1, R - 2) * C + Math.min(C - 2, clamp(c, 1, C - 2) + 1)), d = e(Math.max(1, clamp(r, 1, R - 2) - 1) * C + clamp(c, 1, C - 2)), t = e(Math.min(R - 2, clamp(r, 1, R - 2) + 1) * C + clamp(c, 1, C - 2))
      let n = cross(sub(m, l), sub(t, d)); const base: V3 = [N[i2 * 3]!, N[i2 * 3 + 1]!, N[i2 * 3 + 2]!]
      n = len(n) < 1e-10 ? base : unit(n); if (dot(n, base) < 0) n = mul(n, -1)
      this.vert(e(i), n, lerp(u0, u1, A[c]!), lerp(w0, w1, B[r]!), H[i]!)
    }
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < C - 1; c++) { const a = v0 + r * C + c, b = a + 1, d = a + C, e = d + 1; this.wind(a, b, e); this.wind(a, e, d) }
    return { v0, rows: R, cols: C, closed: false, i0, i1: this.tri }
  }

  /** Any surface at all: a net of points, `out` says roughly which way its outside faces. */
  net(rows: number, cols: number, at: (r: number, c: number) => V3, out: (p: V3, r: number, c: number) => V3, hold: Hold | ((p: V3) => Hold), o: { closed?: boolean; uv?: [number, number, number, number]; dim?: number } = {}): Grid {
    const R = rows + 1, C = cols + 1, P: V3[] = [], [u0, u1, w0, w1] = o.uv ?? [0, 1, 0, 1], v0 = this.n, i0 = this.tri
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) P.push(at(r, o.closed && c === cols ? 0 : c))
    const p = (r: number, c: number): V3 => P[clamp(r, 0, rows) * C + (o.closed ? (c + cols) % cols : clamp(c, 0, cols))]!
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const q = p(r, c), o2 = out(q, r, c); let n = cross(sub(p(r, c + 1), p(r, c - 1)), sub(p(r + 1, c), p(r - 1, c))); n = len(n) < 1e-10 ? unit(o2) : unit(n); if (dot(n, o2) < 0) n = mul(n, -1)
      this.vert(q, n, lerp(u0, u1, c / cols), lerp(w0, w1, r / rows), typeof hold === 'function' ? hold(q) : hold, o.dim ?? 1)
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = v0 + r * C + c, b = a + 1, d = a + C, e = d + 1; this.wind(a, b, e); this.wind(a, e, d) }
    return { v0, rows: R, cols: C, closed: !!o.closed, i0, i1: this.tri }
  }

  /** Everything as one mesh. */
  build(): BufferGeometry {
    const g = new BufferGeometry(), n = this.n, N = new Int8Array(n * 4), K = new Uint8Array(n * 4)
    for (let v = 0; v < n; v++) {
      for (let q = 0; q < 3; q++) N[v * 4 + q] = Math.round(clamp(this.q[v * 3 + q]!, -1, 1) * 127)
      let sum = 0; for (let q = 0; q < 4; q++) sum += this.k[v * 4 + q]!
      let left = 255; for (let q = 3; q > 0; q--) { const w = Math.floor((this.k[v * 4 + q]! / (sum || 1)) * 255); K[v * 4 + q] = w; left -= w } K[v * 4] = left
    }
    g.setAttribute('position', new BufferAttribute(this.p.slice(0, n * 3), 3)); g.setAttribute('normal', new BufferAttribute(N, 4, true))
    g.setAttribute('aA', new BufferAttribute(this.a.slice(0, n * 4), 4)); g.setAttribute('aB', new BufferAttribute(this.b.slice(0, n * 4), 4)); g.setAttribute('aUV', new BufferAttribute(this.uv.slice(0, n * 2), 2))
    g.setAttribute('aJ', new BufferAttribute(this.j.slice(0, n * 4), 4)); g.setAttribute('aK', new BufferAttribute(K, 4, true))
    const I = this.i.subarray(0, this.tri * 3); g.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1))
    g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 2)
    return g
  }
}

/** Two ways of being held, mixed. Only the four strongest bones stay. */
export function blend(a: Hold, b: Hold, t: number): Hold {
  if (t <= 0) return a; if (t >= 1) return b
  const o: [number, number][] = []
  for (let i = 0; i < a.length; i += 2) o.push([a[i]!, a[i + 1]! * (1 - t)])
  for (let i = 0; i < b.length; i += 2) { const q = o.find(x => x[0] === b[i]); if (q) q[1] += b[i + 1]! * t; else o.push([b[i]!, b[i + 1]! * t]) }
  if (o.length > 4) { o.sort((x, y) => y[1] - x[1]); o.length = 4 }
  return o.flat()
}
