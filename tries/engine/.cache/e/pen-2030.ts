// The pen draws solid shapes in a building's own flat coordinates (x along the street, y up,
// z out towards the sea) and writes them into one big merged mesh, already placed on the hill.
import { Box3, BufferAttribute, BufferGeometry, Matrix4, ShapeUtils, Sphere, Vector2, Vector3 } from 'three'
import { ground, smoothY, strip, TAU, type Frame } from './strip'
import { MAT } from './palette'
import { paint } from '../render/paint/colours'
import { PAINT } from '../render/paint/names'

export type V2 = [number, number]
export type V3 = [number, number, number]

export function rng(seed: number) {
  let a = seed >>> 0
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Object.assign(f, {
    range: (lo: number, hi: number) => lo + (hi - lo) * f(),
    int: (lo: number, hi: number) => Math.floor(lo + (hi - lo + 1) * f()),
    pick: <T>(list: readonly T[]): T => list[Math.floor(f() * list.length)]!,
    chance: (p: number) => f() < p,
  })
}
export type Rng = ReturnType<typeof rng>

/** One merged mesh being written. */
export class Sink {
  p: number[] = []; n: number[] = []; a: number[] = []; b: number[] = []; t: number[] = []; q: number[] = []; e: number[] = []; i: number[] = []
  /** Painted things have one more number for each corner: how far it is to the ends and to the edges. */
  constructor(readonly painted = false) {}
  /** Faces that are thin sheets and must be drawn from behind as well. */
  two = new Set<number>()
  get count() { return this.p.length / 3 }
  get tris() { return this.i.length / 3 }
  build(): BufferGeometry {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3))
    g.setAttribute('normal', new BufferAttribute(new Int8Array(this.n), 4, true))
    g.setAttribute('aA', new BufferAttribute(new Uint8Array(this.a), 4))
    g.setAttribute('aB', new BufferAttribute(new Uint8Array(this.b), 4))
    g.setAttribute('aUV', new BufferAttribute(new Float32Array(this.t), 2))
    g.setAttribute('aS', new BufferAttribute(new Float32Array(this.q), 3))
    if (this.painted) g.setAttribute('aE', new BufferAttribute(new Uint16Array(this.e), 4))
    g.setIndex(new BufferAttribute(this.count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1))
    const s = new Sphere()
    const c = new Vector3()
    let n = 0
    for (let k = 0; k < this.p.length; k += 3) { c.x += this.p[k]!; c.y += this.p[k + 1]!; c.z += this.p[k + 2]!; n++ }
    c.multiplyScalar(1 / Math.max(1, n))
    let r = 0
    for (let k = 0; k < this.p.length; k += 3) r = Math.max(r, Math.hypot(this.p[k]! - c.x, this.p[k + 1]! - c.y, this.p[k + 2]! - c.z))
    s.set(c, r + 0.5)
    g.boundingSphere = s
    return g
  }
}

/** Face sizes in square metres. Within a mesh the big faces come first, so distance can leave out the crumbs. */
export const SIZES = [0.03, 0.012, 0.005, 0.002, 0.0008]
/** The same points cut into wedges round the hill, each with its faces sorted by size. */
export function wedges(k: Sink, n = 1): BufferGeometry[] {
  const whole = k.build(), P = k.p, I = k.i
  const bins: number[][][] = Array.from({ length: n }, () => Array.from({ length: SIZES.length + 1 }, () => []))
  for (let f = 0; f < I.length; f += 3) {
    const a = I[f]! * 3, b = I[f + 1]! * 3, c = I[f + 2]! * 3
    const ux = P[b]! - P[a]!, uy = P[b + 1]! - P[a + 1]!, uz = P[b + 2]! - P[a + 2]!, vx = P[c]! - P[a]!, vy = P[c + 1]! - P[a + 1]!, vz = P[c + 2]! - P[a + 2]!
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, area = Math.hypot(nx, ny, nz) / 2
    if (area < 1e-7) continue
    // every face winds the way its normals point, so the backs of solid things can be skipped
    const N = k.n, i = I[f]! * 4, j = I[f + 1]! * 4, l = I[f + 2]! * 4
    const flip = nx * (N[i]! + N[j]! + N[l]!) + ny * (N[i + 1]! + N[j + 1]! + N[l + 1]!) + nz * (N[i + 2]! + N[j + 2]! + N[l + 2]!) < 0
    const w = n === 1 ? 0 : Math.floor((((Math.atan2(P[a + 2]!, P[a]!) / TAU) % 1) + 1) % 1 * n)
    let s = 0; while (s < SIZES.length && area < SIZES[s]!) s++
    bins[w]![s]!.push(I[f]!, I[f + (flip ? 2 : 1)]!, I[f + (flip ? 1 : 2)]!)
    if (k.two.has(f)) bins[w]![s]!.push(I[f]!, I[f + (flip ? 1 : 2)]!, I[f + (flip ? 2 : 1)]!)
  }
  const out: BufferGeometry[] = []
  for (const sizes of bins) {
    const idx: number[] = [], cuts: number[] = []
    for (const s of sizes) { for (const v of s) idx.push(v); cuts.push(idx.length) }
    if (!idx.length) continue
    const g = new BufferGeometry()
    for (const [name, data] of Object.entries(whole.attributes)) g.setAttribute(name, data)
    g.setIndex(new BufferAttribute(k.count > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1))
    const c = new Vector3(), box = new Box3(), at = new Vector3(); let r = 0
    for (const v of idx) box.expandByPoint(at.set(P[v * 3]!, P[v * 3 + 1]!, P[v * 3 + 2]!))
    for (const v of idx) c.set(c.x + P[v * 3]!, c.y + P[v * 3 + 1]!, c.z + P[v * 3 + 2]!)
    c.multiplyScalar(1 / idx.length)
    for (const v of idx) r = Math.max(r, Math.hypot(P[v * 3]! - c.x, P[v * 3 + 1]! - c.y, P[v * 3 + 2]! - c.z))
    g.boundingSphere = new Sphere(c, r + 0.5); g.boundingBox = box.expandByScalar(0.5); g.userData.cuts = cuts
    out.push(g)
  }
  return out
}

let ids = 7
const nextId = () => { ids = (ids * 73 + 41) % 241; return ids + 6 }

type Mode = 'rigid' | 'bent' | 'world'
const F: Frame = { x: 0, z: 0, tx: 1, tz: 0 }

/** Strips count from here on (render/paint/names.ts); 63 is one plain colour. */
const PAINTED = 63
const mm = (x: number) => (x >= 65 ? 65535 : Math.max(0, Math.round(x * 1000)))

export class Pen {
  sink: Sink
  /** where painted things go; without it they land in `sink`, which must then be a painted one */
  paint: Sink | null = null
  /** where the see-through marks go (rust, cracks, moss), they are drawn on top of the painted things */
  marks: Sink | null = null
  /** things placed freely throw no shadow, unless this is on */
  casts = false
  mat = 0; mat2 = 0; pat = 0; id = 20; zone = 0; sway = 0; flag = 0; shared = 0
  mode: Mode = 'world'
  s0 = 0; r0 = 0; y0 = 0
  bentOn: (s: number) => number = ground
  private ox = 0; private oy = 0; private oz = 0
  private tx = 1; private tz = 0
  l = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
  private stack: number[][] = []
  /** Optional bend of the local shape before it is placed: leaning towers, sagging roofs. */
  warp: ((p: V3) => V3) | null = null

  /** On for flags, sails and glass: things without an inside. */
  both = false
  /** Painted things. seed: which of its many looks a strip has. long: how long the piece is, when it has ends. top, bot: metres to its upper and to its lower edge. */
  seed = 0; long = 0; top = 99; bot = 99
  /** Painted things: metres to the edge that carries you (only when `holds` is set). */
  hold = 99
  /** Painted things. wear 0 to 2, lines 0 to 2 (how many of them are drawn), weight of the outline 0 to 7 (4 is normal), holds: 1 an edge you can always stand on, 2 only when it is lit. */
  wear = 1; lines = 1; weight = 4; holds = 0

  constructor(sink: Sink) { this.sink = sink }
  private get out() { return this.pat < PAINTED ? this.sink : this.pat === PAINT.marks || this.pat === PAINT.foot || this.pat === PAINT.clear || this.pat === PAINT.own ? (this.marks ?? this.paint ?? this.sink) : (this.paint ?? this.sink) }

  // ---- where
  /** Stand a building on the street at s, its front on the line r. */
  at(s: number, r: number, y = ground(s)): this {
    const f = strip().frame(s, F)
    this.mode = 'rigid'; this.s0 = s; this.r0 = r; this.y0 = y
    this.ox = f.x + f.tz * r; this.oy = y; this.oz = f.z - f.tx * r
    this.tx = f.tx; this.tz = f.tz
    this.reset()
    return this
  }
  /** Follow the street: x becomes metres along it, and the shape bends with the hill. */
  along(s: number, r = 0, on: (s: number) => number = ground): this {
    this.mode = 'bent'; this.s0 = s; this.r0 = r; this.bentOn = on
    this.reset()
    return this
  }
  /** Free placement, for the summit, the sea and the sky. yaw 0 faces +z. */
  free(x: number, y: number, z: number, yaw = 0): this {
    this.mode = 'world'; this.ox = x; this.oy = y; this.oz = z
    this.tx = Math.cos(yaw); this.tz = -Math.sin(yaw)
    this.reset()
    return this
  }
  private reset() { this.l = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.stack.length = 0; this.warp = null }

  push() { this.stack.push(this.l.slice()); return this }
  pop() { this.l = this.stack.pop()!; return this }
  group(fn: () => void) { this.push(); fn(); this.pop(); return this }
  private mul(b: number[]) {
    const a = this.l, o = new Array(12)
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++)
      o[r * 4 + c] = a[r * 4]! * b[c]! + a[r * 4 + 1]! * b[4 + c]! + a[r * 4 + 2]! * b[8 + c]! + (c === 3 ? a[r * 4 + 3]! : 0)
    this.l = o
    return this
  }
  move(x: number, y: number, z = 0) { return this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]) }
  rx(a: number) { const c = Math.cos(a), s = Math.sin(a); return this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]) }
  ry(a: number) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]) }
  rz(a: number) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]) }
  scale(x: number, y = x, z = x) { return this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]) }

  /** True when the shape is being drawn left for right. */
  get mirrored() { const l = this.l; return l[0]! * (l[5]! * l[10]! - l[6]! * l[9]!) - l[1]! * (l[4]! * l[10]! - l[6]! * l[8]!) + l[2]! * (l[4]! * l[9]! - l[5]! * l[8]!) < 0 }
  /** Local point to world, for lamps, doors and platforms. */
  world(x: number, y: number, z: number): V3 {
    const [a, b, c] = this.local(x, y, z)
    if (this.mode === 'bent') {
      const s = this.s0 + a, r = this.r0 - c, f = strip().frame(s, F)
      return [f.x + f.tz * r, this.bentOn(s) + b, f.z - f.tx * r]
    }
    return [this.ox + this.tx * a - this.tz * c, this.oy + b, this.oz + this.tz * a + this.tx * c]
  }
  /** The other way round: a point in the world, in the metres the pen draws in right now. For tying a rope to something the neighbour owns. */
  here(q: V3): V3 {
    const dx = q[0] - this.ox, dz = q[2] - this.oz, l = this.l as Parameters<Matrix4['set']>
    const v = new Vector3(this.tx * dx + this.tz * dz, q[1] - this.oy, this.tx * dz - this.tz * dx)
    v.applyMatrix4(new Matrix4().set(l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8], l[9], l[10], l[11], 0, 0, 0, 1).invert())
    return [v.x, v.y, v.z]
  }
  local(x: number, y: number, z: number): V3 {
    if (this.warp) [x, y, z] = this.warp([x, y, z])
    const l = this.l
    return [l[0]! * x + l[1]! * y + l[2]! * z + l[3]!, l[4]! * x + l[5]! * y + l[6]! * z + l[7]!, l[8]! * x + l[9]! * y + l[10]! * z + l[11]!]
  }

  // ---- with what
  ink(mat: string, pat = 0, mat2 = mat): this {
    if (pat >= PAINTED) { this.mat = this.mat2 = paint(mat); this.pat = pat; this.id = nextId(); this.wear = this.lines = 1; this.weight = 4; this.seed = this.long = this.holds = 0; this.top = this.bot = this.hold = 99; return this }
    this.mat = MAT[mat]!; this.pat = pat; this.mat2 = MAT[mat2]!
    if (this.mat === undefined || this.mat2 === undefined) throw new Error('no such material: ' + mat + ' ' + mat2)
    this.id = nextId()
    return this
  }
  part(): this { this.id = nextId(); return this }

  // ---- vertices
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, sway = this.sway): number {
    const k = this.out, l = this.l
    const [a, b, c] = this.local(x, y, z)
    let mx = l[0]! * nx + l[1]! * ny + l[2]! * nz, my = l[4]! * nx + l[5]! * ny + l[6]! * nz, mz = l[8]! * nx + l[9]! * ny + l[10]! * nz
    const ln = Math.hypot(mx, my, mz) || 1
    mx /= ln; my /= ln; mz /= ln
    let wx, wy, wz, tx = this.tx, tz = this.tz, qs, qy, qr
    if (this.mode === 'bent') {
      const s = this.s0 + a, r = this.r0 - c, f = strip().frame(s, F)
      tx = f.tx; tz = f.tz
      wx = f.x + f.tz * r; wy = this.bentOn(s) + b; wz = f.z - f.tx * r
      qs = s; qy = wy - smoothY(s); qr = r
    } else {
      wx = this.ox + tx * a - tz * c; wy = this.oy + b; wz = this.oz + tz * a + tx * c
      if (this.mode === 'rigid') { qs = this.s0 + a; qy = wy - smoothY(qs); qr = this.r0 - c } else { qs = this.casts ? a : -999; qy = b; qr = this.casts ? -c : 0 }
    }
    k.p.push(wx, wy, wz)
    k.n.push(Math.round((tx * mx - tz * mz) * 127), Math.round(my * 127), Math.round((tz * mx + tx * mz) * 127), k.painted ? this.seed : 0)
    k.a.push(this.mat, this.zone, this.id, this.pat)
    const sw = Math.round(Math.min(1, Math.max(0, sway)) * 255)
    if (k.painted) { k.b.push(Math.round(this.wear * 100), sw, Math.round(this.lines * 100), this.weight + this.holds * 8); k.e.push(this.long ? mm(1 + Math.max(0, this.long - u)) : 0, mm(this.top), mm(this.bot), mm(this.hold)) } else k.b.push(this.mat2, sw, this.flag, this.shared)
    k.t.push(u, v)
    k.q.push(qs, qy, qr)
    return k.count - 1
  }
  face(...i: number[]) { for (let k = 1; k + 1 < i.length; k++) { if (this.both) this.out.two.add(this.out.i.length); this.out.i.push(i[0]!, i[k]!, i[k + 1]!) } }

  // ---- flat shapes
  /** A flat four-cornered face. Pattern coordinates are metres unless given. */
  quad(a: V3, b: V3, c: V3, d: V3, uv?: [V2, V2, V2, V2], sw?: [number, number, number, number]) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]
    let g = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    if (Math.hypot(...(f as V3)) < 1e-6) { f[0] = g[0]!; f[1] = g[1]!; f[2] = g[2]! }
    let nx = e[1]! * f[2]! - e[2]! * f[1]!, ny = e[2]! * f[0]! - e[0]! * f[2]!, nz = e[0]! * f[1]! - e[1]! * f[0]!
    const n = Math.hypot(nx, ny, nz) || 1
    nx /= n; ny /= n; nz /= n
    const pts = [a, b, c, d]
    const auto = (p: V3): V2 => Math.abs(nz) > 0.7 ? [p[0], p[1]] : Math.abs(ny) > 0.7 ? [p[0], -p[2]] : Math.abs(nx) > 0.7 ? [p[2], p[1]] : [p[0], Math.hypot(p[1], p[2])]
    const i = pts.map((p, k) => { const t = uv ? uv[k]! : auto(p); return this.vert(p[0], p[1], p[2], nx, ny, nz, t[0], t[1], sw ? sw[k] : this.sway) })
    this.face(i[0]!, i[1]!, i[2]!, i[3]!)
  }
  tri(a: V3, b: V3, c: V3) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    this.face(...[a, b, c].map((p) => this.vert(p[0], p[1], p[2], nx, ny, nz, p[0] + (Math.abs(nx) > Math.abs(nz) ? p[2] : 0), p[1])))
  }
  /** A flat drawn shape facing the sea. */
  poly(pts: V2[], z = 0, holes: V2[][] = [], uv: (x: number, y: number) => V2 = (x, y) => [x, y], sway?: (x: number, y: number) => number) {
    const cw = ShapeUtils.isClockWise(pts.map((p) => new Vector2(...p)))
    const C = (cw ? pts.slice().reverse() : pts).map((p) => new Vector2(...p))
    const H = holes.map((h) => { const v = h.map((p) => new Vector2(...p)); return ShapeUtils.isClockWise(v) ? v : v.reverse() })
    const all = [...C, ...H.flat()]
    const tris = ShapeUtils.triangulateShape(C, H)
    const i = all.map((p) => { const t = uv(p.x, p.y); return this.vert(p.x, p.y, z, 0, 0, 1, t[0], t[1], sway ? sway(p.x, p.y) : this.sway) })
    for (const t of tris) { if (this.both) this.out.two.add(this.out.i.length); this.out.i.push(i[t[0]!]!, i[t[1]!]!, i[t[2]!]!) }
  }
  /** The same shape with thickness from z0 to z1. Curves stay smooth, corners stay sharp. */
  slab(pts: V2[], z0: number, z1: number, o: { holes?: V2[][]; back?: boolean; side?: [string, number?]; uv?: (x: number, y: number) => V2; smooth?: number } = {}) {
    this.poly(pts, z1, o.holes, o.uv)
    if (o.back) this.poly(pts, z0, o.holes, o.uv)
    const keep = [this.mat, this.pat, this.mat2] as const
    if (o.side) { this.mat = MAT[o.side[0]]!; this.mat2 = this.mat; this.pat = o.side[1] ?? 0 }
    const ring = (list: V2[], out: number) => {
      const n = list.length
      const cw = ShapeUtils.isClockWise(list.map((p) => new Vector2(...p)))
      const q = cw === out > 0 ? list.slice().reverse() : list
      const nm = q.map((p, k) => { const r = q[(k + 1) % n]!; const dx = r[0] - p[0], dy = r[1] - p[1], m = Math.hypot(dx, dy) || 1; return [dy / m, -dx / m] as V2 })
      let run = 0
      for (let k = 0; k < n; k++) {
        const p = q[k]!, r = q[(k + 1) % n]!, m = nm[k]!, before = nm[(k + n - 1) % n]!, after = nm[(k + 1) % n]!
        const len = Math.hypot(r[0] - p[0], r[1] - p[1])
        if (len < 1e-6) continue
        const soft = o.smooth ?? 0.86
        const na = before[0] * m[0] + before[1] * m[1] > soft ? [before[0] + m[0], before[1] + m[1]] : m
        const nb = after[0] * m[0] + after[1] * m[1] > soft ? [after[0] + m[0], after[1] + m[1]] : m
        const i = [
          this.vert(p[0], p[1], z0, na[0]!, na[1]!, 0, run, z0), this.vert(r[0], r[1], z0, nb[0]!, nb[1]!, 0, run + len, z0),
          this.vert(r[0], r[1], z1, nb[0]!, nb[1]!, 0, run + len, z1), this.vert(p[0], p[1], z1, na[0]!, na[1]!, 0, run, z1),
        ]
        this.face(...i)
        run += len
      }
    }
    ring(pts, 1)
    for (const h of o.holes ?? []) ring(h, -1)
    ;[this.mat, this.pat, this.mat2] = keep
  }

  // ---- solids
  /** A box from corner to corner. tx and tz pull the top in, n cuts it along x so it can bend. */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: { tx?: number; tz?: number; n?: number; skip?: string } = {}) {
    const tx = o.tx ?? 0, tz = o.tz ?? 0, n = o.n ?? 1, skip = o.skip ?? 'b'
    for (let k = 0; k < n; k++) {
      const u0 = k / n, u1 = (k + 1) / n
      const a = x0 + (x1 - x0) * u0, b = x0 + (x1 - x0) * u1
      const ta = x0 + tx + (x1 - x0 - 2 * tx) * u0, tb = x0 + tx + (x1 - x0 - 2 * tx) * u1
      if (!skip.includes('f')) this.quad([a, y0, z1], [b, y0, z1], [tb, y1, z1 - tz], [ta, y1, z1 - tz])
      if (!skip.includes('t')) this.quad([ta, y1, z1 - tz], [tb, y1, z1 - tz], [tb, y1, z0 + tz], [ta, y1, z0 + tz])
      if (!skip.includes('u')) this.quad([a, y0, z0], [b, y0, z0], [b, y0, z1], [a, y0, z1])
      if (!skip.includes('b')) this.quad([b, y0, z0], [a, y0, z0], [ta, y1, z0 + tz], [tb, y1, z0 + tz])
    }
    if (!skip.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0 + tx, y1, z1 - tz], [x0 + tx, y1, z0 + tz])
    if (!skip.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1 - tx, y1, z0 + tz], [x1 - tx, y1, z1 - tz])
  }
  /** Turned on a lathe: profile is [radius, height]. Sharp corners in the profile stay sharp. */
  lathe(prof: V2[], seg = 20, o: { a0?: number; a1?: number; soft?: number; mod?: (a: number, y: number) => number; sway?: (y: number) => number; u?: number; inside?: boolean } = {}) {
    // a profile can be listed from either end; `inside` is for the things one looks down into
    let turn = 0; for (let k = 0; k + 1 < prof.length; k++) turn += (prof[k + 1]![1] - prof[k]![1]) * (prof[k]![0] + prof[k + 1]![0])
    if (turn < 0 && !o.inside) prof = prof.slice().reverse()
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, soft = o.soft ?? 0.8
    const nm: V2[] = []
    for (let k = 0; k + 1 < prof.length; k++) {
      const dr = prof[k + 1]![0] - prof[k]![0], dy = prof[k + 1]![1] - prof[k]![1], m = Math.hypot(dr, dy) || 1
      nm.push([dy / m, -dr / m])
    }
    let run = 0
    const blend = (p: V2, q: V2): V2 => p[0] * q[0] + p[1] * q[1] > soft ? [p[0] + q[0], p[1] + q[1]] : p
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, y0] = prof[k]!, [r1, y1] = prof[k + 1]!
      const m = nm[k]!, na = k > 0 ? blend(m, nm[k - 1]!) : m, nb = k + 2 < prof.length ? blend(m, nm[k + 1]!) : m
      const len = Math.hypot(r1 - r0, y1 - y0)
      if (len < 1e-6) continue
      const lo: number[] = [], hi: number[] = []
      for (let j = 0; j <= seg; j++) {
        const a = a0 + ((a1 - a0) * j) / seg, sn = Math.sin(a), cs = Math.cos(a)
        const f0 = o.mod ? o.mod(a, y0) : 1, f1 = o.mod ? o.mod(a, y1) : 1
        const u = (a - a0) * (o.u ?? Math.max(r0, r1))
        lo.push(this.vert(sn * r0 * f0, y0, cs * r0 * f0, sn * na[0], na[1], cs * na[0], u, run, o.sway?.(y0)))
        hi.push(this.vert(sn * r1 * f1, y1, cs * r1 * f1, sn * nb[0], nb[1], cs * nb[0], u, run + len, o.sway?.(y1)))
      }
      for (let j = 0; j < seg; j++) this.face(lo[j]!, lo[j + 1]!, hi[j + 1]!, hi[j]!)
      run += len
    }
  }
  /** A pipe, a cable, a branch. */
  tube(path: V3[], rad: number | ((t: number) => number), sides = 6, o: { caps?: boolean; sway?: (t: number) => number } = {}) {
    const n = path.length
    let px = 0, py = 0, pz = 1
    let prev: number[] = []
    let run = 0
    for (let k = 0; k < n; k++) {
      const a = path[Math.max(0, k - 1)]!, b = path[Math.min(n - 1, k + 1)]!, c = path[k]!
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
      const m = Math.hypot(dx, dy, dz) || 1
      dx /= m; dy /= m; dz /= m
      // carry the frame along so the pipe never twists
      let d = px * dx + py * dy + pz * dz
      if (Math.abs(d) > 0.95) { px = 0; py = Math.abs(dy) > 0.9 ? 0 : 1; pz = Math.abs(dy) > 0.9 ? 1 : 0; d = px * dx + py * dy + pz * dz }
      px -= d * dx; py -= d * dy; pz -= d * dz
      const pm = Math.hypot(px, py, pz) || 1
      px /= pm; py /= pm; pz /= pm
      const bx = dy * pz - dz * py, by = dz * px - dx * pz, bz = dx * py - dy * px
      const t = k / (n - 1), R = typeof rad === 'number' ? rad : rad(t)
      if (k) run += Math.hypot(c[0] - path[k - 1]![0], c[1] - path[k - 1]![1], c[2] - path[k - 1]![2])
      const ring: number[] = []
      for (let j = 0; j <= sides; j++) {
        const an = (j / sides) * TAU, cs = Math.cos(an), sn = Math.sin(an)
        const nx = px * cs + bx * sn, ny = py * cs + by * sn, nz = pz * cs + bz * sn
        ring.push(this.vert(c[0] + nx * R, c[1] + ny * R, c[2] + nz * R, nx, ny, nz, j / sides, run, o.sway?.(t)))
      }
      if (k) for (let j = 0; j < sides; j++) this.face(prev[j]!, prev[j + 1]!, ring[j + 1]!, ring[j]!)
      prev = ring
    }
  }
  ball(x: number, y: number, z: number, r: number, o: { seg?: number; rings?: number; sy?: number; sz?: number; mod?: (a: number, y: number) => number } = {}) {
    const rings = o.rings ?? 7
    const prof: V2[] = []
    for (let k = 0; k <= rings; k++) { const a = -Math.PI / 2 + (k / rings) * Math.PI; prof.push([Math.cos(a) * r, Math.sin(a) * r * (o.sy ?? 1)]) }
    this.group(() => { this.move(x, y, z); if (o.sz) this.scale(1, 1, o.sz); this.lathe(prof, o.seg ?? 12, { soft: -1, mod: o.mod, u: r }) })
  }
  ring(R: number, r: number, seg = 24, sides = 6) {
    const path: V3[] = []
    for (let k = 0; k <= seg; k++) path.push([Math.cos((k / seg) * TAU) * R, 0, Math.sin((k / seg) * TAU) * R])
    this.tube(path, r, sides)
  }
  /** A brush stroke of pure ink lying on a wall: fat in the middle, thin at the ends. */
  stroke(pts: V2[], w: number, z = 0.012, o: { taper?: 'both' | 'end' | 'none' } = {}) {
    const n = pts.length
    let a0 = -1, b0 = -1
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)]!, b = pts[Math.min(n - 1, k + 1)]!, c = pts[k]!
      const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, t = k / (n - 1)
      const f = o.taper === 'none' ? 1 : o.taper === 'end' ? 1 - t * 0.92 : Math.sin(Math.PI * (0.06 + 0.88 * t))
      const h = (w * f) / 2
      const i = this.vert(c[0] - (dy / m) * h, c[1] + (dx / m) * h, z, 0, 0, 1, c[0], c[1])
      const j = this.vert(c[0] + (dy / m) * h, c[1] - (dx / m) * h, z, 0, 0, 1, c[0], c[1])
      if (k) this.face(a0, b0, j, i)
      a0 = i; b0 = j
    }
  }
}

// ---- drawing paths
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n = 12, ry = r): V2[] =>
  Array.from({ length: n + 1 }, (_, k) => { const a = a0 + ((a1 - a0) * k) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry] as V2 })
export const bez = (a: V2, b: V2, c: V2, d: V2, n = 10): V2[] =>
  Array.from({ length: n + 1 }, (_, k) => {
    const t = k / n, u = 1 - t
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]] as V2
  })
export const qbez = (a: V2, b: V2, c: V2, n = 8): V2[] =>
  Array.from({ length: n + 1 }, (_, k) => { const t = k / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]] as V2 })
export const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
export const blobby = (r: Rng, cx: number, cy: number, rx: number, ry: number, n = 14, rough = 0.12): V2[] =>
  Array.from({ length: n }, (_, k) => { const a = (k / n) * TAU, f = 1 + r.range(-rough, rough); return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f] as V2 })
/** Joins pieces and drops doubled points. */
export function join(...parts: V2[][]): V2[] {
  const out: V2[] = []
  for (const p of parts.flat()) { const q = out[out.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) out.push(p) }
  const a = out[0], z = out[out.length - 1]
  if (a && z && out.length > 2 && Math.hypot(a[0] - z[0], a[1] - z[1]) < 1e-4) out.pop()
  return out
}

export type ArchKind = 'flat' | 'round' | 'point' | 'key'
/** The outline of an opening, standing on y = 0, centred on x = 0. */
export function opening(w: number, h: number, kind: ArchKind, n = 7): V2[] {
  const a = w / 2
  if (kind === 'flat') return rect(-a, 0, a, h)
  if (kind === 'round') { const s = Math.max(0.02, h - a); return join([[-a, 0], [a, 0]], arc(0, s, a, 0, Math.PI, n * 2)) }
  if (kind === 'point') {
    const s = Math.max(0.02, h - a * 1.25)
    return join([[-a, 0], [a, 0]], bez([a, s], [a, s + a * 0.75], [a * 0.42, h - a * 0.22], [0, h], n), bez([0, h], [-a * 0.42, h - a * 0.22], [-a, s + a * 0.75], [-a, s], n))
  }
  const R = a * 1.16, cy = h - R, lo = -Math.acos(a / R) * 1
  return join([[-a, 0], [a, 0]], arc(0, cy, R, lo, Math.PI - lo, n * 2 + 2))
}
