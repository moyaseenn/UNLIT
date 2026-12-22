/**
 * The sheet one person is drawn on. It always faces the reader, and it is drawn
 * again from nothing whenever the person moves, the way an animator does it: a few
 * filled shapes, one on top of the other, and the ink lines somebody wanted there.
 *
 * Every shape says how it bulges (a normal that looks away at its rim), so the lamps
 * in the street treat a flat drawing like a round body, in hard steps or in soft ones.
 *
 * Lines come in two kinds. An outline lies BEHIND all fills of its group, so shapes that
 * grow out of each other (a coat and its sleeve) share one outline and nothing is drawn
 * between them. A stroke lies on top, with a pressure of its own at every point.
 */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, InterleavedBuffer, InterleavedBufferAttribute, Mesh, Vector4, type RawShaderMaterial } from 'three'
import { CASTS } from '../../render/shaders'
import { MAT } from '../palette'
import { curve, Way } from './way'

/** right, up, coats of paint below it / bulge / cloth / which paint / whose light */
const STRIDE = 9
/** how much nearer one coat of paint is than the one before, in metres. Only the depth test ever sees it. */
const COAT = 0.0011
/** where lines get heavier: under things and on the side away from the light */
const HEAVY_X = 0.42, HEAVY_Y = -0.62

const POOL = Array.from({ length: 160 }, () => new Way())
let next = 0
/** An empty line to draw with. It is yours until 160 others have been asked for. */
export const way = (): Way => { next = (next + 1) % POOL.length; return POOL[next]!.clear() }

/** a hand is never quite even: the same small unevenness for everybody, read from different places */
const SHAKE = Float32Array.from({ length: 256 }, (_, i) => { let s = 0; for (let k = 1; k < 5; k++) s += Math.sin(((i * Math.PI * 2) / 256) * [0, 3, 7, 13, 29][k]! + k * 1.9) / k; return s / 2.1 })

/** Lit by the lamps, or painted that way on purpose. */
export const LAMPS = 0, SHADE = 1, LIGHT = 2, DEEP = 3
/** The pile a person is drawn in, from the back to the front. What lies between two of these may use the room up to the next. */
export const LEVEL = { back: 0, legs: 0.03, behind: 0.07, trunk: 0.1, arms: 0.152, head: 0.215, front: 0.285 } as const

export class Paper {
  readonly mesh: Mesh
  /** how wide an outline is at this distance, in metres */
  line = 0.034
  /** steps from one point of a curve to the next */
  per = 3
  /** how close we are: 0 in the street, 1 while talking, 2 face to face */
  fine = 0
  /** changes twice a second: the lines are drawn again */
  boil = 0
  /** how far the rim of the next shape looks away, 0 flat to 1 round */
  round = 0.9
  /** which way the whole of the next shape leans, as if it were a slope */
  tiltX = 0; tiltY = 0
  n = 0; k = 0
  /** where the light on this person comes from, on the paper: right, up, towards us, and how strong it is where they stand */
  readonly key = new Vector4(-0.5, 0.7, 0.5, 0.4)
  /** what stands in that light, see `shade` */
  private readonly casts = new Float32Array(CASTS * 8); private castN = 0
  private f: Float32Array; private ix: Uint16Array
  private vb!: InterleavedBuffer; private ib!: BufferAttribute
  private z = 0; private back = 0
  private zone = 0; private paint = 0; private light = 0; private mat = 0
  private nx = new Float64Array(512); private ny = new Float64Array(512)

  constructor(material: RawShaderMaterial, private room = 2400) {
    this.f = new Float32Array(room * STRIDE); this.ix = new Uint16Array(room * 5)
    this.mesh = new Mesh(new BufferGeometry(), material)
    this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false
    // everybody shares one material, so it is told whose light and whose shades these are just before the sheet is printed
    this.mesh.onBeforeRender = () => { const u = material.uniforms; u.uKey!.value = this.key; u.uCast!.value = this.casts; u.uCastN!.value = this.castN; material.uniformsNeedUpdate = true }
    this.bind()
  }
  private bind(): void {
    const g = this.mesh.geometry
    this.vb = new InterleavedBuffer(this.f, STRIDE); this.vb.setUsage(DynamicDrawUsage)
    this.ib = new BufferAttribute(this.ix, 1); this.ib.setUsage(DynamicDrawUsage)
    g.setAttribute('position', new InterleavedBufferAttribute(this.vb, 3, 0)); g.setAttribute('aN', new InterleavedBufferAttribute(this.vb, 2, 3))
    g.setAttribute('aUV', new InterleavedBufferAttribute(this.vb, 2, 5)); g.setAttribute('aC', new InterleavedBufferAttribute(this.vb, 2, 7)); g.setIndex(this.ib)
  }
  /** a bigger sheet, for when somebody is looked at closely */
  private grow(): void {
    this.room = Math.min(60000, Math.ceil(this.room * 1.7))
    const f = new Float32Array(this.room * STRIDE), ix = new Uint16Array(this.room * 5)
    f.set(this.f); ix.set(this.ix); this.f = f; this.ix = ix
    this.mesh.geometry.dispose(); this.mesh.geometry = new BufferGeometry(); this.bind()
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.removeFromParent() }

  // ---------------------------------------------------------------- a drawing
  begin(zone: number, line: number, per: number, fine: number, boil: number): this {
    this.n = this.k = this.castN = 0; this.z = this.back = 0; this.zone = zone; this.line = line; this.per = per; this.fine = fine; this.boil = boil
    return this
  }
  end(): void {
    const v = this.vb, i = this.ib
    v.clearUpdateRanges(); v.addUpdateRange(0, this.n * STRIDE); v.needsUpdate = true
    i.clearUpdateRanges(); i.addUpdateRange(0, this.k); i.needsUpdate = true
    this.mesh.geometry.setDrawRange(0, this.k)
  }
  /** Shapes from here on share one outline. */
  group(): this { this.z += COAT; this.back = this.z; return this }
  /** What follows is laid at this height of the pile, whatever was drawn before. See LEVEL. */
  level(z: number): this { this.z = this.back = z; this.za = 0; this.zt = -1; return this }
  /** What follows starts at this height and, from `a` to `b` of its length (0 to 1), climbs or sinks by `by`: an arm that goes behind the back, a scarf that comes over a shoulder. */
  slope(by: number, a = 0, b = 1): this { this.za = by; this.ta = a; this.tb = Math.max(a + 1e-3, b); this.zt = -1; return this }
  /** Lines drawn onto something with a slope lie as high as the thing does at `t`, from one end to the other. */
  pinned(t: number): this { this.zt = t; return this }
  private za = 0; private ta = 0; private tb = 1; private zt = -1
  /** Patterns on what follows stick to this place, turned by an angle and mirrored if need be, instead of swimming on the paper. */
  pin(x: number, y: number, a = 0, m = 1): this { this.ox = x; this.oy = y; this.oc = Math.cos(a); this.os = Math.sin(a); this.om = m; return this }
  private ox = 0; private oy = 0; private oc = 1; private os = 0; private om = 1

  /** Take a paint: a material from the palette, a pattern on it, the pattern's second material. */
  dip(mat: string, pat = 0, mat2 = mat): this {
    this.mat = MAT[mat]!; this.paint = this.mat + 128 * MAT[mat2]! + 16384 * pat
    this.round = 0.9; this.tiltX = this.tiltY = 0; this.light = this.zone; this.under = null
    return this
  }
  /** What follows lies flat on a body (a lapel, a shadow) and takes the light and the pattern from there: `f` is Figure.under. */
  laid(f: ((x: number, y: number) => ArrayLike<number>) | null): this { this.under = f; return this }
  private under: ((x: number, y: number) => ArrayLike<number>) | null = null
  /** How the next shapes are lit: LAMPS decides by itself, the others were painted that way on purpose (the shadow under a brim, a light stroke on an edge, a dark corner). */
  tone(t: number): this { this.light = this.zone + 1024 * t; return this }
  bulge(r: number, tx = 0, ty = 0): this { this.round = r; this.tiltX = tx; this.tiltY = ty; return this }

  private dz = 0; private inking = false
  /** how high the pile is at this point of something with a slope */
  private climb(t: number): void { if (!this.za) { this.dz = 0; return } const u = Math.max(0, Math.min(1, ((this.zt < 0 ? t : this.zt) - this.ta) / (this.tb - this.ta))); this.dz = this.za * u }
  private v(x: number, y: number, nx: number, ny: number, u: number, w: number): number {
    const i = this.n++, o = i * STRIDE, f = this.f; if (this.under && !this.inking) { const q = this.under(x, y); nx = q[0]! * 0.92; ny = q[1]!; u = q[4]!; w = q[5]! }
    f[o] = x; f[o + 1] = y; f[o + 2] = this.z + this.dz; f[o + 3] = nx; f[o + 4] = ny; f[o + 5] = u; f[o + 6] = w; f[o + 7] = this.paint; f[o + 8] = this.light
    return i
  }
  private u(x: number, y: number): number { return ((x - this.ox) * this.oc + (y - this.oy) * this.os) * this.om }
  private w(x: number, y: number): number { return (y - this.oy) * this.oc - (x - this.ox) * this.os }
  private room4(v: number, i: number): void { while (this.n + v >= this.room || this.k + i >= this.room * 5) this.grow() }
  private tri(a: number, b: number, c: number): void { const k = this.k; this.ix[k] = a; this.ix[k + 1] = b; this.ix[k + 2] = c; this.k = k + 3 }

  /**
   * Something stands in the light: a brim over a face, a head over a chest, an arm over a coat. All that lies
   * deeper in the pile than it does right now and close to the stick from a to b (as thick as ra there and rb
   * here) is in its shade, whatever pattern it has. `off` is how far the shade slips away from the lamp.
   */
  shade(ax: number, ay: number, bx: number, by: number, ra: number, rb = ra, off = 0.04, high = this.z): this {
    if (this.castN >= CASTS) return this
    const c = this.casts, i = this.castN++ * 8, k = this.key, dx = -k.x * off, dy = -Math.max(0.45, k.y) * off
    c[i] = ax + dx; c[i + 1] = ay + dy; c[i + 2] = bx + dx; c[i + 3] = by + dy; c[i + 4] = ra; c[i + 5] = rb; c[i + 6] = high
    return this
  }

  /** The curve through a few points, as fine as this picture needs it. */
  curve(c: Way, closed = false, per = this.per): Way { return curve(c, way(), per, closed) }

  /** which way is out, at every point of a line. `side` 1: to the right of where the line is going */
  private outward(w: Way, closed: boolean, side: number): void {
    const n = w.n, X = w.x, Y = w.y
    for (let i = 0; i < n; i++) {
      const a = i ? i - 1 : closed ? n - 1 : 0, b = i < n - 1 ? i + 1 : closed ? 0 : n - 1
      const dx = X[b]! - X[a]!, dy = Y[b]! - Y[a]!, l = Math.sqrt(dx * dx + dy * dy) || 1
      this.nx[i] = (dy / l) * side; this.ny[i] = (-dx / l) * side
    }
  }
  /** how much further out the line has to go at a corner, so that the brush leaves a point there and not a flat end */
  private point(w: Way, i: number, closed: boolean): number {
    const n = w.n, b = i < n - 1 ? i + 1 : closed ? 0 : -1; if (b < 0) return 1
    const dx = w.x[b]! - w.x[i]!, dy = w.y[b]! - w.y[i]!, l = Math.sqrt(dx * dx + dy * dy); if (l < 1e-6) return 1
    const c = Math.abs((dy * this.nx[i]! - dx * this.ny[i]!) / l)
    return c > 0.96 ? 1 : 1 / Math.max(0.5, c)
  }
  private static area(w: Way): number { let a = 0; for (let i = 0, j = w.n - 1; i < w.n; j = i++) a += w.x[j]! * w.y[i]! - w.x[i]! * w.y[j]!; return a }

  // ---------------------------------------------------------------- fills
  /** A closed shape. Its middle looks at the reader and its rim looks away. The middle has to see every point of the rim. */
  blob(w: Way, cx = NaN, cy = NaN): this {
    const n = w.n; if (n < 3) return this
    this.room4(n + 1, n * 3); this.z += COAT
    if (cx !== cx) { cx = cy = 0; for (let i = 0; i < n; i++) { cx += w.x[i]!; cy += w.y[i]! } cx /= n; cy /= n }
    this.outward(w, true, Paper.area(w) > 0 ? 1 : -1)
    this.dz = 0
    const r = this.round, tx = this.tiltX, ty = this.tiltY, m = this.v(cx, cy, tx, ty, this.u(cx, cy), this.w(cx, cy)), o = this.n
    for (let i = 0; i < n; i++) { const x = w.x[i]!, y = w.y[i]!; this.v(x, y, this.nx[i]! * r + tx, this.ny[i]! * r + ty, this.u(x, y), this.w(x, y)) }
    for (let i = 0; i < n; i++) this.tri(m, o + i, o + ((i + 1) % n))
    return this
  }
  /** What lies between two lines that run side by side, the first one on the left. The cloth on it is measured across and along. */
  band(a: Way, b: Way, from?: (x: number, y: number, out: Float64Array, t: number) => void): this {
    const n = Math.min(a.n, b.n); if (n < 2) return this
    this.room4(n * 2, n * 6); this.z += COAT
    const r = this.round, tx = this.tiltX, ty = this.tiltY, o = this.n
    // both edges look away from each other
    const side = (a.x[1]! - a.x[0]!) * (b.y[0]! - a.y[0]!) - (a.y[1]! - a.y[0]!) * (b.x[0]! - a.x[0]!) > 0 ? 1 : -1
    this.outward(a, false, side)
    let along = 0
    for (let i = 0; i < n; i++) {
      if (i) along += Math.hypot((a.x[i]! + b.x[i]! - a.x[i - 1]! - b.x[i - 1]!) / 2, (a.y[i]! + b.y[i]! - a.y[i - 1]! - b.y[i - 1]!) / 2)
      const half = Math.hypot(b.x[i]! - a.x[i]!, b.y[i]! - a.y[i]!) / 2
      let nx = this.nx[i]! * r + tx, ny = this.ny[i]! * r + ty
      if (from) { N[0] = nx; N[1] = ny; from(a.x[i]!, a.y[i]!, N, i / (n - 1)); nx = N[0]!; ny = N[1]! }
      this.climb(i / (n - 1)); this.v(a.x[i]!, a.y[i]!, nx, ny, -half, along); this.n++
    }
    this.outward(b, false, -side); this.n = o; along = 0
    for (let i = 0; i < n; i++) {
      if (i) along += Math.hypot((a.x[i]! + b.x[i]! - a.x[i - 1]! - b.x[i - 1]!) / 2, (a.y[i]! + b.y[i]! - a.y[i - 1]! - b.y[i - 1]!) / 2)
      const half = Math.hypot(b.x[i]! - a.x[i]!, b.y[i]! - a.y[i]!) / 2
      let nx = this.nx[i]! * r + tx, ny = this.ny[i]! * r + ty
      if (from) { N[0] = nx; N[1] = ny; from(b.x[i]!, b.y[i]!, N, i / (n - 1)); nx = N[0]!; ny = N[1]! }
      this.n++; this.climb(i / (n - 1)); this.v(b.x[i]!, b.y[i]!, nx, ny, half, along)
    }
    for (let i = 0; i < n - 1; i++) { const q = o + i * 2; this.tri(q, q + 1, q + 3); this.tri(q, q + 3, q + 2) }
    return this
  }
  /**
   * Any closed shape at all, cut into triangles. Finding the cuts is slow, so a drawing that only
   * gets turned and moved (a hand) gives a key, and is cut once.
   */
  cut(w: Way, key = ''): this {
    const n = w.n; if (n < 3) return this
    this.room4(n, n * 3); this.z += COAT
    const s = Paper.area(w) > 0 ? 1 : -1, r = this.round, o = this.n
    this.outward(w, true, s); this.dz = 0
    for (let i = 0; i < n; i++) { const x = w.x[i]!, y = w.y[i]!; this.v(x, y, this.nx[i]! * r + this.tiltX, this.ny[i]! * r + this.tiltY, this.u(x, y), this.w(x, y)) }
    if (key) {
      const id = key + n; let known = CUTS.get(id)
      if (!known) { const k = this.k; this.ears(w, n, s, 0); known = this.ix.slice(k, this.k); this.k = k; CUTS.set(id, known) }
      for (let i = 0; i < known.length; i++) this.ix[this.k++] = known[i]! + o
      return this
    }
    this.ears(w, n, s, o)
    return this
  }
  private ears(w: Way, n: number, s: number, o: number): void {
    const L = LIST; for (let i = 0; i < n; i++) L[i] = i
    let left = n, i = 0, miss = 0
    while (left > 3 && miss <= left) {
      const a = L[(i + left - 1) % left]!, b = L[i % left]!, c = L[(i + 1) % left]!
      const ax = w.x[a]!, ay = w.y[a]!, bx = w.x[b]!, by = w.y[b]!, cx = w.x[c]!, cy = w.y[c]!
      let ear = ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) * s > 1e-12
      for (let q = 0; ear && q < left; q++) {
        const p = L[q]!; if (p === a || p === b || p === c) continue
        const x = w.x[p]!, y = w.y[p]!
        if (((bx - ax) * (y - ay) - (by - ay) * (x - ax)) * s >= 0 && ((cx - bx) * (y - by) - (cy - by) * (x - bx)) * s >= 0 && ((ax - cx) * (y - cy) - (ay - cy) * (x - cx)) * s >= 0) ear = false
      }
      if (ear) { this.tri(o + a, o + b, o + c); for (let q = i % left; q < left - 1; q++) L[q] = L[q + 1]!; left--; miss = 0; i = i % left } else { i = (i + 1) % left; miss++ }
    }
    if (left >= 3) for (let q = 1; q < left - 1; q++) this.tri(o + L[0]!, o + L[q]!, o + L[q + 1]!)
  }
  /** Cloth with rows and columns. `f` says for each crossing where it is, how it looks away, and which bit of the cloth it is. With `climbs`, the rows follow the slope that is set (see `slope`). */
  cloth(rows: number, cols: number, f: (row: number, col: number, out: Float64Array) => void, climbs = 0): this {
    this.room4(rows * cols, rows * cols * 6); this.z += COAT
    const o = this.n
    this.dz = 0
    for (let i = 0; i < rows; i++) for (let m = 0; m < cols; m++) { if (climbs) this.climb(i / climbs); f(i, m, V6); this.v(V6[0]!, V6[1]!, V6[2]!, V6[3]!, V6[4]!, V6[5]!) }
    for (let i = 0; i < rows - 1; i++) for (let m = 0; m < cols - 1; m++) { const q = o + i * cols + m; this.tri(q, q + 1, q + cols + 1); this.tri(q, q + cols + 1, q + cols) }
    return this
  }

  // ---------------------------------------------------------------- ink
  /** The line around something. It lies behind the fills of its group, and leans harder where an inked line would. `there` and back: it starts and ends at the far end of something with a slope. */
  outline(w: Way, closed = true, side = 0, width = 1, there = false): this {
    const n = w.n; if (n < 2) return this
    this.room4(n * 2 + 2, n * 6)
    if (!side) side = Paper.area(w) > 0 ? 1 : -1
    this.outward(w, closed, side)
    const z = this.z, light = this.light, lw = this.line * width, o = this.n, shake = (this.boil * 53 + this.mat * 17) & 255
    this.z = this.back; this.light = this.zone + 64; this.inking = true
    let run = this.k * 1.7
    for (let i = 0; i < n; i++) {
      const nx = this.nx[i]!, ny = this.ny[i]!, p = Math.abs(w.w[i]!)
      if (i) run += Math.hypot(w.x[i]! - w.x[i - 1]!, w.y[i]! - w.y[i - 1]!) / this.line
      this.climb(there ? Math.abs((2 * i) / (n - 1) - 1) : i / (n - 1))
      const h = lw * p * (1 + nx * HEAVY_X * 0.5 + ny * HEAVY_Y * 0.5 + 0.13 * SHAKE[(shake + i * 9) & 255]!) * this.point(w, i, closed)
      this.v(w.x[i]! - nx * lw * 0.45, w.y[i]! - ny * lw * 0.45, 0, 0, 0, run); this.v(w.x[i]! + nx * h, w.y[i]! + ny * h, 0, 0, 1, run)
    }
    this.strip(o, n, closed); this.z = z; this.light = light
    return this
  }
  /** A stroke of the brush on top of what is there. `soft` 1 thins out at both ends, 0.5 only at the end, 0 not at all. */
  stroke(w: Way, width = 0.55, soft = 1, heavy = false): this {
    const n = w.n; if (n < 2) return this
    this.room4(n * 2, n * 6); this.z += COAT
    this.outward(w, false, 1)
    const light = this.light, lw = this.line * width * 0.5, o = this.n, shake = (this.boil * 53 + this.k) & 255
    this.light = this.zone + (heavy ? 64 : 128); this.inking = true
    let run = this.k * 1.7
    for (let i = 0; i < n; i++) {
      if (i) run += Math.hypot(w.x[i]! - w.x[i - 1]!, w.y[i]! - w.y[i - 1]!) / this.line
      const t = i / (n - 1); this.climb(t)
      const a = soft === 1 ? Math.min(1, 0.12 + 3.4 * t) : 1, b = soft > 0 ? Math.min(1, 0.12 + 3.4 * (1 - t)) : 1
      const h = lw * Math.abs(w.w[i]!) * Math.min(a, b) * (1 + 0.16 * SHAKE[(shake + i * 11) & 255]!), nx = this.nx[i]! * h, ny = this.ny[i]! * h
      this.v(w.x[i]! - nx, w.y[i]! - ny, 0, 0, 0, run); this.v(w.x[i]! + nx, w.y[i]! + ny, 0, 0, 1, run)
    }
    this.strip(o, n, false); this.light = light
    return this
  }
  private strip(o: number, n: number, closed: boolean): void {
    this.inking = false
    for (let i = 0; i < (closed ? n : n - 1); i++) { const q = o + i * 2, p = o + ((i + 1) % n) * 2; this.tri(q, q + 1, p + 1); this.tri(q, p + 1, p) }
  }
  /** A round dab, for buttons, pupils and freckles. */
  dot(x: number, y: number, rx: number, ry = rx, tilt = 0, n = this.fine ? 14 : 8): this { return this.blob(way().round(x, y, rx, ry, n, tilt), x, y) }
}
const N = new Float64Array(2)
const V6 = new Float64Array(6)
const LIST = new Int32Array(1024)
const CUTS = new Map<string, Uint16Array>()
