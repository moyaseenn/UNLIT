/**
 * Modelling with few points. A cage is a handful of points set by hand, joined into
 * four-sided faces. Rounding it (Catmull and Clark's rule) gives the finished surface:
 * smooth where nothing was said, sharp along the edges that were creased, open where
 * cloth ends. Every point also knows which bones it follows and how much shade it
 * keeps to itself, and both are rounded along with the shape, so a sleeve that grows
 * out of a coat bends the way it was drawn.
 */
import { BufferAttribute, BufferGeometry, Sphere, Vector3 } from 'three'
import { Pen, Sink } from '../pen'

/** bone, weight, bone, weight, and so on */
export type Wt = readonly number[]
export type P3 = readonly [number, number, number]
/** What a face is made of. Two faces with the same id and a smooth join get no pen line between them.
 * `seen` is 1 for what an artist picks out in the dark: faces, hands and the things they hold. */
export interface Look { mat: number; mat2: number; pat: number; id: number; seen: number }

/** never rounded off */
export const HARD = 9

/** Weight lists added up: how a point halfway between two others follows both their bones. */
export function blend(...of: (readonly [Wt, number])[]): number[] {
  const sum = new Map<number, number>()
  for (const [w, k] of of) if (k) for (let i = 0; i < w.length; i += 2) sum.set(w[i]!, (sum.get(w[i]!) ?? 0) + w[i + 1]! * k)
  const out: number[] = []; for (const [b, w] of sum) out.push(b, w)
  return out
}

/** how many bones a point may follow */
export const MANY = 8
/** The bones that matter most, heaviest first, their weights made whole. */
export function heaviest(w: Wt): [number[], number[]] {
  const q: [number, number][] = []; for (let i = 0; i < w.length; i += 2) if (w[i + 1]! > 0.004) q.push([w[i]!, w[i + 1]!])
  q.sort((a, b) => b[1] - a[1]); if (q.length > MANY) q.length = MANY
  const sum = q.reduce((n, x) => n + x[1], 0) || 1
  return [q.map(x => x[0]), q.map(x => x[1] / sum)]
}

/** The finished mesh of one person: everything in one draw. */
export class Skin {
  readonly sink = new Sink()
  readonly pen = new Pen(this.sink)
  bone: number[] = []
  weight: number[] = []
  /** shade a point keeps to itself: 0 none, above zero darker, below zero lighter */
  tone: number[] = []
  /** how long one piece of a drawn line is, in metres */
  step = 0.03
  get tris(): number { return this.sink.tris }

  /** What cloth below the waist follows, asked for by place: so a pocket and the coat below it always agree. */
  hang: { from: number; to: number; /** below this height */ y: number; w: (x: number, y: number, z: number) => Wt } | null = null

  /** Solid things drawn with the pen and hung on one bone. */
  on(bone: number, draw: (p: Pen) => void, tone = 0): void {
    this.catchUp(0, 0); this.pen.free(0, 0, 0); draw(this.pen); this.catchUp(bone, tone)
  }
  private catchUp(bone: number, tone: number): void {
    while (this.tone.length < this.sink.count) { this.bone.push(bone, 0, 0, 0, 0, 0, 0, 0); this.weight.push(1, 0, 0, 0, 0, 0, 0, 0); this.tone.push(tone) }
  }
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, l: Look, tone: number, b: readonly number[], w: readonly number[]): number {
    const k = this.sink
    k.p.push(x, y, z); k.n.push(Math.round(nx * 127), Math.round(ny * 127), Math.round(nz * 127), 0)
    k.a.push(l.mat, 0, l.id, l.pat); k.b.push(l.mat2, 0, l.seen, 0); k.t.push(u, v); k.q.push(0, 0, 0)
    const h = this.hang
    if (h && b.some((i, q) => w[q]! > 0 && i >= h.from && i < h.to)) {
      if (y < h.y) [b, w] = heaviest(h.w(x, y, z)); else [b, w] = heaviest(b.flatMap((i, q) => (i >= h.from && i < h.to ? [] : [i, w[q]!])))
    }
    for (let q = 0; q < MANY; q++) { this.bone.push(b[q] ?? 0); this.weight.push(w[q] ?? 0) } this.tone.push(tone)
    return k.count - 1
  }
  geometry(): BufferGeometry {
    this.catchUp(0, 0)
    const k = this.sink, n = k.count, g = new BufferGeometry(), b = new Uint8Array(k.b), I = [new Uint8Array(n * 4), new Uint8Array(n * 4)], W = [new Uint8Array(n * 4), new Uint8Array(n * 4)]
    for (let i = 0; i < n; i++) {
      b[i * 4 + 1] = Math.max(0, Math.min(255, Math.round(128 + this.tone[i]! * 127)))
      let left = 255
      for (let q = 0; q < MANY; q++) { const v = Math.round(this.weight[i * MANY + q]! * 255), h = q >> 2, a = i * 4 + (q & 3); I[h]![a] = this.bone[i * MANY + q]!; W[h]![a] = v; left -= v }
      W[0]![i * 4]! += left // what rounding lost goes to the heaviest
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(k.p), 3))
    g.setAttribute('normal', new BufferAttribute(new Int8Array(k.n), 4, true))
    g.setAttribute('aA', new BufferAttribute(new Uint8Array(k.a), 4))
    g.setAttribute('aB', new BufferAttribute(b, 4))
    g.setAttribute('aUV', new BufferAttribute(new Float32Array(k.t), 2))
    g.setAttribute('aI', new BufferAttribute(I[0]!, 4)); g.setAttribute('aJ', new BufferAttribute(I[1]!, 4))
    g.setAttribute('aW', new BufferAttribute(W[0]!, 4, true)); g.setAttribute('aX', new BufferAttribute(W[1]!, 4, true))
    g.setIndex(new BufferAttribute(n > 65535 ? new Uint32Array(k.i) : new Uint16Array(k.i), 1))
    g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 3)
    return g
  }
}

interface Grid {
  n: number
  /** numbers per point: x y z tone, then a weight for each bone in use */
  D: number
  d: Float32Array
  /** four corners a face, the last one -1 for a triangle */
  f: Int32Array
  look: Int32Array
  uv: Float32Array
  sharp: Map<number, number>
}
const key = (a: number, b: number): number => (a < b ? a * 65536 + b : b * 65536 + a)

export interface Loft {
  /** what the faces are made of, the same everywhere or by row and column. null leaves a hole */
  look: Look | ((row: number, col: number) => Look | null)
  /** an open sheet instead of a tube */
  open?: boolean
  /** turn the faces over */
  flip?: boolean
  /** pattern coordinates in metres: along the ring, along the tube */
  uv?: (row: number, col: number) => readonly [number, number]
}

/** The last touch when a cage is written out: turn the way a point looks, or measure its pattern from where it is. */
export interface Finish { normal?: (p: Vector3, n: Vector3) => void; uv?: (p: Vector3) => readonly [number, number] }

export class Cage {
  private p: number[] = []
  private tone: number[] = []
  private w: Wt[] = []
  private f: number[] = []
  private looks: Look[] = []
  private t: number[] = []
  private sharp = new Map<number, number>()
  get points(): number { return this.w.length }
  get faces(): number { return this.looks.length }

  v(x: number, y: number, z: number, w: Wt, tone = 0): number { this.p.push(x, y, z); this.w.push(w); this.tone.push(tone); return this.w.length - 1 }
  at(i: number): P3 { return [this.p[i * 3]!, this.p[i * 3 + 1]!, this.p[i * 3 + 2]!] }
  put(i: number, x: number, y: number, z: number): void { this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z }
  weights(i: number): Wt { return this.w[i]! }
  follow(i: number, w: Wt): void { this.w[i] = w }
  shade(i: number | readonly number[], tone: number): void { for (const k of typeof i === 'number' ? [i] : i) this.tone[k] = tone }

  face(a: number, b: number, c: number, d: number, look: Look, uv: readonly number[] = NOUV): void { this.f.push(a, b, c, d); this.looks.push(look); for (let k = 0; k < 8; k++) this.t.push(uv[k] ?? 0) }
  /** Faces between rings of the same length, ring after ring. Going up, rings run anticlockwise seen from above. */
  loft(rings: readonly (readonly number[])[], o: Loft): this {
    const n = rings[0]!.length, cols = o.open ? n - 1 : n
    for (let r = 0; r + 1 < rings.length; r++) for (let c = 0; c < cols; c++) {
      const l = typeof o.look === 'function' ? o.look(r, c) : o.look; if (!l) continue
      const e = (c + 1) % n, A = rings[r]![c]!, B = rings[r]![e]!, C = rings[r + 1]![e]!, D = rings[r + 1]![c]!
      const q = o.uv ?? ((i: number, j: number) => [j, i] as const), a = q(r, c), b = q(r, c + 1), x = q(r + 1, c + 1), d = q(r + 1, c)
      if (o.flip) this.face(D, C, B, A, l, [...d, ...x, ...b, ...a]); else this.face(A, B, C, D, l, [...a, ...b, ...x, ...d])
    }
    return this
  }
  /**
   * Closes the end of a tube with a small patch of squares, so it rounds off without a pucker.
   * The ring's length decides the patch: 4, 6 (2 by 1), 8 (2 by 2), 10 (3 by 2), 12 (3 by 3).
   * `lift` pushes the middle out along the direction given.
   */
  cap(ring: readonly number[], look: Look, o: { flip?: boolean; from?: number; dir?: P3; lift?: number; w?: Wt; tone?: number } = {}): number[] {
    const n = ring.length, r = Array.from({ length: n }, (_, k) => ring[(k + (o.from ?? 0)) % n]!)
    const F = (a: number, b: number, c: number, d: number): void => { if (o.flip) this.face(d, c, b, a, look); else this.face(a, b, c, d, look) }
    const nx = n >= 10 ? 3 : n >= 6 ? 2 : 1, ny = n / 2 - nx
    // the ring runs along the bottom, up the right, back along the top and down the left
    const G: number[][] = Array.from({ length: ny + 1 }, () => new Array<number>(nx + 1).fill(-1))
    let k = 0
    for (let x = 0; x < nx; x++) G[0]![x] = r[k++]!
    for (let y = 0; y < ny; y++) G[y]![nx] = r[k++]!
    for (let x = nx; x > 0; x--) G[ny]![x] = r[k++]!
    for (let y = ny; y > 0; y--) G[y]![0] = r[k++]!
    const inner: number[] = []
    for (let y = 1; y < ny; y++) for (let x = 1; x < nx; x++) {
      const u = x / nx, v = y / ny, L = this.at(G[y]![0]!), R = this.at(G[y]![nx]!), B = this.at(G[0]![x]!), T = this.at(G[ny]![x]!), d = o.dir ?? [0, 0, 0], h = o.lift ?? 0
      const q = [0, 1, 2].map(i => ((L[i]! * (1 - u) + R[i]! * u) + (B[i]! * (1 - v) + T[i]! * v)) / 2 + d[i]! * h) as unknown as P3
      const w = o.w ?? blend([this.w[G[y]![0]!]!, (1 - u) / 2], [this.w[G[y]![nx]!]!, u / 2], [this.w[G[0]![x]!]!, (1 - v) / 2], [this.w[G[ny]![x]!]!, v / 2])
      G[y]![x] = this.v(q[0], q[1], q[2], w, o.tone ?? 0); inner.push(G[y]![x]!)
    }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F(G[y]![x]!, G[y]![x + 1]!, G[y + 1]![x + 1]!, G[y + 1]![x]!)
    return inner
  }
  /** Keeps an edge crisp: 1 a little, 2 more, HARD for good. A whole ring, or an open line. */
  crease(line: readonly number[], k = HARD, open = false): this { for (let i = 0; i + (open ? 1 : 0) < line.length; i++) this.sharp.set(key(line[i]!, line[(i + 1) % line.length]!), k); return this }
  /** Moves every point: bends, tapers, leans. */
  warp(f: (x: number, y: number, z: number) => P3): this { for (let i = 0; i < this.points; i++) { const q = f(this.p[i * 3]!, this.p[i * 3 + 1]!, this.p[i * 3 + 2]!); this.put(i, q[0], q[1], q[2]) } return this }

  /** Rounds the cage and writes it into a person's skin. `level` 0 keeps the few faces but puts them on the finished surface. */
  into(s: Skin, level: number, o: Finish = {}): this {
    s.on(0, () => undefined)
    const bones: number[] = [], at = new Map<number, number>()
    for (const w of this.w) for (let i = 0; i < w.length; i += 2) if (!at.has(w[i]!)) { at.set(w[i]!, bones.length); bones.push(w[i]!) }
    const n = this.points, D = 4 + bones.length, d = new Float32Array(n * D)
    for (let i = 0; i < n; i++) {
      d[i * D] = this.p[i * 3]!; d[i * D + 1] = this.p[i * 3 + 1]!; d[i * D + 2] = this.p[i * 3 + 2]!; d[i * D + 3] = this.tone[i]!
      const w = this.w[i]!; for (let k = 0; k < w.length; k += 2) d[i * D + 4 + at.get(w[k]!)!]! += w[k + 1]!
    }
    let g: Grid = { n, D, d, f: Int32Array.from(this.f), look: Int32Array.from(this.looks.keys()), uv: Float32Array.from(this.t), sharp: this.sharp }
    for (let l = 0; l < level; l++) g = refine(g)
    write(s, g, this.looks, bones, o)
    return this
  }
}
const NOUV = [0, 0, 0, 0, 0, 0, 0, 0]

/** One round of rounding. */
function refine(g: Grid): Grid {
  const { n, D, d, f, look, uv, sharp } = g, m = look.length
  const edge = new Map<number, number>(), ea: number[] = [], eb: number[] = [], e0: number[] = [], e1: number[] = [], es: number[] = [], fe = new Int32Array(m * 4).fill(-1)
  for (let q = 0; q < m; q++) {
    const c = f[q * 4 + 3]! < 0 ? 3 : 4
    for (let k = 0; k < c; k++) {
      const a = f[q * 4 + k]!, b = f[q * 4 + ((k + 1) % c)]!, id = key(a, b)
      let e = edge.get(id)
      if (e === undefined) { e = ea.length; edge.set(id, e); ea.push(a); eb.push(b); e0.push(q); e1.push(-1); es.push(sharp.get(id) ?? 0) } else e1[e] = q
      fe[q * 4 + k] = e
    }
  }
  const E = ea.length, N = n + E + m, out = new Float32Array(N * D), F = (n + E) * D
  // the middle of every face
  let quads = 0
  for (let q = 0; q < m; q++) {
    const c = f[q * 4 + 3]! < 0 ? 3 : 4, o = F + q * D
    quads += c
    for (let k = 0; k < c; k++) { const a = f[q * 4 + k]! * D; for (let j = 0; j < D; j++) out[o + j]! += d[a + j]! / c }
  }
  // a point on every edge
  const vf = new Uint8Array(n), ve = new Uint8Array(n), vs = new Uint8Array(n), vk = new Float32Array(n), sf = new Float32Array(n * D), se = new Float32Array(n * D), sc = new Float32Array(n * D)
  for (let e = 0; e < E; e++) {
    const a = ea[e]! * D, b = eb[e]! * D, p = (n + e) * D, k = e1[e]! < 0 ? HARD : es[e]!, t = Math.min(1, k), x = F + e0[e]! * D, y = F + Math.max(0, e1[e]!) * D
    for (let j = 0; j < D; j++) { const mid = (d[a + j]! + d[b + j]!) / 2; out[p + j] = t >= 1 ? mid : mid * t + (1 - t) * (mid / 2 + (out[x + j]! + out[y + j]!) / 4) }
    for (let side = 0; side < 2; side++) {
      const v = side ? eb[e]! : ea[e]!, s = v * D, w = side ? a : b
      ve[v]!++
      for (let j = 0; j < D; j++) se[s + j]! += (d[s + j]! + d[w + j]!) / 2
      if (k > 0) { vs[v]!++; vk[v]! += k; for (let j = 0; j < D; j++) sc[s + j]! += d[w + j]! }
    }
  }
  for (let q = 0; q < m; q++) for (let k = 0; k < 4; k++) { const v = f[q * 4 + k]!; if (v < 0) continue; vf[v]!++; for (let j = 0; j < D; j++) sf[v * D + j]! += out[F + q * D + j]! }
  // and every point settles between its neighbours
  for (let v = 0; v < n; v++) {
    const s = v * D, c = vf[v]!, h = ve[v]!, hard = vs[v]!
    const t = hard < 2 ? 0 : Math.min(1, vk[v]! / hard)
    for (let j = 0; j < D; j++) {
      const p = d[s + j]!, soft = c && c === h ? (sf[s + j]! / c + (2 * se[s + j]!) / h + (c - 3) * p) / c : p
      const kept = hard === 2 ? (6 * p + sc[s + j]!) / 8 : p
      out[s + j] = t >= 1 ? kept : soft + (kept - soft) * t
    }
  }
  const nf = new Int32Array(quads * 4), nl = new Int32Array(quads), nt = new Float32Array(quads * 8), ns = new Map<number, number>()
  for (let e = 0; e < E; e++) { const k = es[e]!, left = k >= HARD ? HARD : k - 1; if (left > 0) { ns.set(key(ea[e]!, n + e), left); ns.set(key(eb[e]!, n + e), left) } }
  let o = 0
  for (let q = 0; q < m; q++) {
    const c = f[q * 4 + 3]! < 0 ? 3 : 4, mid = n + E + q
    let mu = 0, mv = 0; for (let k = 0; k < c; k++) { mu += uv[q * 8 + k * 2]! / c; mv += uv[q * 8 + k * 2 + 1]! / c }
    for (let k = 0; k < c; k++, o++) {
      const p = (k + c - 1) % c, x = (k + 1) % c, u = uv[q * 8 + k * 2]!, w = uv[q * 8 + k * 2 + 1]!
      nf[o * 4] = f[q * 4 + k]!; nf[o * 4 + 1] = n + fe[q * 4 + k]!; nf[o * 4 + 2] = mid; nf[o * 4 + 3] = n + fe[q * 4 + p]!; nl[o] = look[q]!
      nt[o * 8] = u; nt[o * 8 + 1] = w; nt[o * 8 + 2] = (u + uv[q * 8 + x * 2]!) / 2; nt[o * 8 + 3] = (w + uv[q * 8 + x * 2 + 1]!) / 2
      nt[o * 8 + 4] = mu; nt[o * 8 + 5] = mv; nt[o * 8 + 6] = (u + uv[q * 8 + p * 2]!) / 2; nt[o * 8 + 7] = (w + uv[q * 8 + p * 2 + 1]!) / 2
    }
  }
  return { n: N, D, d: out, f: nf, look: nl, uv: nt, sharp: ns }
}

/** Where every point ends up if one went on rounding for ever. */
function settle(g: Grid): Float32Array {
  const { n, D, d, f, look, sharp } = g, m = look.length, out = new Float32Array(n * 3)
  const seen = new Map<number, number>(), cnt = new Uint8Array(n), hard = new Uint8Array(n), E = new Float32Array(n * 3), F = new Float32Array(n * 3), C = new Float32Array(n * 3)
  for (let q = 0; q < m; q++) for (let k = 0, c = f[q * 4 + 3]! < 0 ? 3 : 4; k < c; k++) {
    const a = f[q * 4 + k]!, b = f[q * 4 + ((k + 1) % c)]!, x = f[q * 4 + ((k + 2) % c)]!, id = key(a, b)
    seen.set(id, (seen.get(id) ?? 0) + 1); cnt[a]!++
    for (let j = 0; j < 3; j++) F[a * 3 + j]! += d[x * D + j]!
  }
  for (const [id, c] of seen) {
    const a = Math.floor(id / 65536), b = id % 65536, crisp = c === 1 || (sharp.get(id) ?? 0) >= 1
    if (crisp) { hard[a]!++; hard[b]!++ }
    for (let j = 0; j < 3; j++) { const A = d[a * D + j]!, B = d[b * D + j]!; E[a * 3 + j]! += B; E[b * 3 + j]! += A; if (crisp) { C[a * 3 + j]! += B; C[b * 3 + j]! += A } }
  }
  for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) {
    const p = d[v * D + j]!, c = cnt[v]!
    out[v * 3 + j] = hard[v] === 2 ? (4 * p + C[v * 3 + j]!) / 6 : hard[v]! > 2 || !c ? p : (c * c * p + 4 * E[v * 3 + j]! + F[v * 3 + j]!) / (c * (c + 5))
  }
  return out
}

const NN = new Vector3(), PP = new Vector3()
/** A point that was already written: with this side of an edge, this ink and this place in the pattern. */
interface Made { side: number; look: number; u: number; w: number; i: number }
function write(s: Skin, g: Grid, looks: Look[], bones: number[], o: Finish): void {
  const P = settle(g), { f, look, uv, D, n, sharp } = g, m = look.length, fn = new Float32Array(m * 3)
  // the faces round every point, one after the other in one list
  const from = new Int32Array(n + 1); for (let q = 0; q < m * 4; q++) if (f[q]! >= 0) from[f[q]! + 1]!++
  for (let v = 0; v < n; v++) from[v + 1]! += from[v]!
  const list = new Int32Array(from[n]!), put = from.slice(0, n)
  for (let q = 0; q < m; q++) {
    const c = f[q * 4 + 3]! < 0 ? 3 : 4, a = f[q * 4]! * 3, b = f[q * 4 + 1]! * 3, e = f[q * 4 + 2]! * 3, h = f[q * 4 + c - 1]! * 3
    const ux = P[e]! - P[a]!, uy = P[e + 1]! - P[a + 1]!, uz = P[e + 2]! - P[a + 2]!, vx = P[h]! - P[b]!, vy = P[h + 1]! - P[b + 1]!, vz = P[h + 2]! - P[b + 2]!
    // a small face close by says more about the direction here than a big one
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 1 / Math.sqrt(Math.sqrt(x * x + y * y + z * z) + 1e-12)
    fn[q * 3] = x * l; fn[q * 3 + 1] = y * l; fn[q * 3 + 2] = z * l
    for (let k = 0; k < c; k++) list[put[f[q * 4 + k]!]!++] = q
  }
  const hardAt = new Uint8Array(n); for (const [id, k] of sharp) if (k >= HARD) { hardAt[Math.floor(id / 65536)] = 1; hardAt[id % 65536] = 1 }
  /** the faces round a point that belong together, without crossing a hard edge */
  const together = (v: number, q0: number): number[] => {
    const inn = [q0], todo = [q0], ends = (q: number): [number, number] => { let k = 0; while (f[q * 4 + k] !== v) k++; const c = f[q * 4 + 3]! < 0 ? 3 : 4; return [f[q * 4 + ((k + 1) % c)]!, f[q * 4 + ((k + c - 1) % c)]!] }
    while (todo.length) {
      const a = ends(todo.pop()!)
      for (let i = from[v]!; i < from[v + 1]!; i++) { const r = list[i]!; if (inn.includes(r)) continue; const b = ends(r); for (const x of a) if ((x === b[0] || x === b[1]) && (sharp.get(key(v, x)) ?? 0) < HARD) { inn.push(r); todo.push(r); break } }
    }
    return inn
  }
  // two parts made of the same thing may share their points
  const same = looks.map((l, i) => { const j = looks.findIndex(k => k === l || (k.mat === l.mat && k.mat2 === l.mat2 && k.id === l.id && k.pat === l.pat && k.seen === l.seen)); return j < 0 ? i : j })
  const made: (Made[] | undefined)[] = new Array(n), top = new Array<number>(MANY), wt = new Array<number>(MANY), ids = [0, 0, 0, 0], I = s.sink.i, X = s.sink.p
  for (let q = 0; q < m; q++) {
    const c = f[q * 4 + 3]! < 0 ? 3 : 4, li = same[look[q]!]!
    for (let k = 0; k < c; k++) {
      const v = f[q * 4 + k]!, hard = hardAt[v], group = hard ? together(v, q) : null, side = group ? Math.min(...group) : 0, u = uv[q * 8 + k * 2]!, w = uv[q * 8 + k * 2 + 1]!, have = (made[v] ??= [])
      let i = -1; for (const e of have) if (e.side === side && e.look === li && Math.abs(e.u - u) < 0.001 && Math.abs(e.w - w) < 0.001) { i = e.i; break }
      if (i < 0) {
        NN.set(0, 0, 0)
        if (group) for (const r of group) { NN.x += fn[r * 3]!; NN.y += fn[r * 3 + 1]!; NN.z += fn[r * 3 + 2]! } else for (let j = from[v]!; j < from[v + 1]!; j++) { const r = list[j]! * 3; NN.x += fn[r]!; NN.y += fn[r + 1]!; NN.z += fn[r + 2]! }
        NN.normalize(); PP.set(P[v * 3]!, P[v * 3 + 1]!, P[v * 3 + 2]!); o.normal?.(PP, NN)
        const at = o.uv?.(PP)
        // the bones that matter most, heaviest first
        let used = 0, sum = 0; const row = v * D + 4
        for (let b = 0; b < bones.length; b++) {
          const x = g.d[row + b]!; if (x < 0.004 || (used === MANY && x <= wt[MANY - 1]!)) continue
          let j = used < MANY ? used++ : MANY - 1; while (j > 0 && wt[j - 1]! < x) { wt[j] = wt[j - 1]!; top[j] = top[j - 1]!; j-- }
          wt[j] = x; top[j] = bones[b]!
        }
        for (let b = 0; b < used; b++) sum += wt[b]!; for (let b = 0; b < MANY; b++) if (b < used) wt[b]! /= sum; else { wt[b] = 0; top[b] = 0 }
        i = s.vert(PP.x, PP.y, PP.z, NN.x, NN.y, NN.z, at ? at[0] : u, at ? at[1] : w, looks[li]!, g.d[v * D + 3]!, top, wt); have.push({ side, look: li, u, w, i })
      }
      ids[k] = i
    }
    const a = ids[0]!, b = ids[1]!, d = ids[2]!, e = ids[3]!
    if (c === 3) { I.push(a, b, d); continue }
    // cut along the shorter way across
    const far = (i: number, j: number): number => (X[i * 3]! - X[j * 3]!) ** 2 + (X[i * 3 + 1]! - X[j * 3 + 1]!) ** 2 + (X[i * 3 + 2]! - X[j * 3 + 2]!) ** 2
    if (far(a, d) <= far(b, e)) I.push(a, b, d, a, d, e); else I.push(b, d, e, b, e, a)
  }
}
