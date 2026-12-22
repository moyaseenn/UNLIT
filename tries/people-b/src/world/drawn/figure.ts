/**
 * The body under the clothes, and where every part of it lands on the paper.
 *
 * A body is measured in its own space: x to the person's left, y up, z the way they face.
 * It is made of slices from the neck to the hem (how high, how far forward, how wide, how
 * deep), two arms and two legs. `Figure` bends it, turns it towards the reader and flattens
 * it. The people who draw clothes and faces only ask it questions: where is the third button,
 * how does the coat look away here, which arm is in front.
 */
import { clamp } from './way'

export interface Slice { y: number; z: number; a: number; b: number }
export interface Frame {
  /** neck, shoulders, chest ... down to the hem of whatever is worn */
  slices: Slice[]
  /** height of the hips */
  hip: number
  /** the slice the arms hang on, how far out on it, and how far below it */
  arm: number; armOut: number; armDrop: number
  upper: number; fore: number
  /** legs: how far apart, how long above and below the knee, how thick they are under a coat */
  legX: number; thigh: number; shin: number; leg?: number
  /** length of a shoe */
  shoe: number
}
/** How a body is held right now. Lengths in metres, angles in radians. */
export class Stance {
  /** bending forward, to their left side, and turning the shoulders against the hips */
  fold = 0; side = 0; twist = 0
  hipX = 0; hipY = 0; hipZ = 0
  /** the line of the hips and the line of the shoulders, tipped: positive has their left side lower. They hardly ever tip the same way. */
  hips = 0; chest = 0
  /** the hem trails behind by this much, and stands off all round by this much of its width */
  hemX = 0; hemZ = 0; flare = 0
  /** shoulders pulled up */
  shrug = [0, 0]
  /** hands in body space: right x y z, left x y z. Then which way the elbows point: 0 down and out, 1 straight out, -1 back */
  hand = new Float64Array(6); elbow = [0, 0]
  /** how much of each hand lies beyond the wrist when it touches something: then it's the palm that lands on `hand`, not the wrist */
  tip = [0, 0]
  /** feet: right x y z pitch, left x y z pitch. y is the height of the sole */
  foot = new Float64Array(8)
  headTurn = 0; headNod = 0; headTilt = 0; headX = 0; headY = 0; headZ = 0
}

const MAX = 64
export class Figure {
  /** turn towards the reader's right, its cosine and sine, and how steeply we look down */
  th = 0; c = 1; s = 0; e = 0.2
  frame!: Frame
  // the control slices after bending: middle, fold, turn
  private bx = new Float64Array(12); private by = new Float64Array(12); private bz = new Float64Array(12); private bf = new Float64Array(12); private bt = new Float64Array(12); private bs = new Float64Array(12)
  /** fine slices on the paper: middle, half width, slant, how far the front hangs lower, half sizes, turn, metres from the top */
  rn = 0; per = 3
  rx = new Float64Array(MAX); ry = new Float64Array(MAX); rw = new Float64Array(MAX); ra = new Float64Array(MAX); rd = new Float64Array(MAX); rA = new Float64Array(MAX); rB = new Float64Array(MAX); rt = new Float64Array(MAX); rl = new Float64Array(MAX)
  /** joints on the paper, right then left: shoulder, elbow, wrist, hip, knee, ankle. z is how near. */
  sx = [0, 0]; sy = [0, 0]; sz = [0, 0]; ex = [0, 0]; ey = [0, 0]; ez = [0, 0]; wx = [0, 0]; wy = [0, 0]; wz = [0, 0]
  hx = [0, 0]; hy = [0, 0]; kx = [0, 0]; ky = [0, 0]; ax = [0, 0]; ay = [0, 0]; tx = [0, 0]; ty = [0, 0]; fz = [0, 0]
  /** the neck, and which way it points */
  nx = 0; ny = 0; na = 0
  /** the arm on the reader's side: 0 right, 1 left */
  near = 0

  /** Bend the body and put it on the paper. Hands that rest on it can be asked for after this, and then `limbs`. */
  bend(f: Frame, q: Stance, th: number, e: number, per: number): this {
    this.frame = f; this.th = th; this.e = e; this.per = per; const c = (this.c = Math.cos(th)), s = (this.s = Math.sin(th)); this.near = s >= 0 ? 0 : 1
    const S = f.slices, n = S.length, hip = f.hip - q.hipY, L = Math.max(0.1, S[0]!.y - f.hip)
    for (let j = 0; j < n; j++) {
      const r = S[j]!, h = r.y - f.hip
      if (h >= 0) {
        const t = h / L, A = q.fold, B = q.side, a = A * t, b = B * t
        const up = Math.abs(A) < 0.02 ? h : (L / A) * Math.sin(a), out = Math.abs(A) < 0.02 ? h * a * 0.5 : (L / A) * (1 - Math.cos(a)), over = Math.abs(B) < 0.02 ? h * b * 0.5 : (L / B) * (1 - Math.cos(b))
        this.bx[j] = q.hipX + over; this.by[j] = hip + up - r.z * Math.sin(a) - Math.abs(over) * 0.2; this.bz[j] = q.hipZ + out + r.z * Math.cos(a)
        this.bf[j] = a; this.bs[j] = b + q.hips * (1 - t) + q.chest * t; this.bt[j] = q.twist * t
      } else {
        const t = -h / f.hip, k = t * t
        this.bx[j] = q.hipX * (1 - t * 0.6) + q.hemX * k; this.by[j] = Math.max(0.035 + 0.02 * (n - 1 - j), hip + h); this.bz[j] = q.hipZ * (1 - t * 0.6) + r.z + q.hemZ * k
        this.bf[j] = -q.hemZ * t * 1.6; this.bs[j] = -q.hemX * t * 1.6 + q.hips * (1 - 0.35 * t); this.bt[j] = 0
      }
    }
    // the legs know where they are without the coat, and the coat hangs over their knees
    this.legs(f, q, hip)
    // to the paper, slice by slice, then fine
    const W = TMP
    for (let j = 0; j < n; j++) {
      const r = S[j]!, t = th + this.bt[j]!, cj = Math.cos(t), sj = Math.sin(t), squat = 1 + 0.5 * clamp((q.hipY - 0.03) / 0.3) * (r.y < f.hip ? 1 : 0.35)
      const low = clamp((f.hip - r.y) / f.hip); let a = r.a * squat * (1 + q.flare * low), b = r.b * squat * (1 + q.flare * low)
      if (low > 0) { this.drape(j, a, b); a = this.half[0]!; b = this.half[1]! }
      const depth = this.bz[j]! * c - this.bx[j]! * s
      W[j] = this.bx[j]! * c + this.bz[j]! * s; W[12 + j] = this.by[j]! - depth * e
      W[24 + j] = Math.hypot(a * cj, b * sj); W[36 + j] = -(this.bf[j]! * s + this.bs[j]! * c)
      W[48 + j] = Math.hypot(a * sj, b * cj) * (e + Math.sin(this.bf[j]!) * c); W[60 + j] = a; W[72 + j] = b; W[84 + j] = t
    }
    const to = [this.rx, this.ry, this.rw, this.ra, this.rd, this.rA, this.rB, this.rt]
    let o = 0
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < per; i++, o++) {
      const u = i / per, u2 = u * u, u3 = u2 * u, p0 = 0.5 * (-u + 2 * u2 - u3), p1 = 0.5 * (2 - 5 * u2 + 3 * u3), p2 = 0.5 * (u + 4 * u2 - 3 * u3), p3 = 0.5 * (-u2 + u3)
      for (let q = 0; q < 8; q++) { const g = q * 12, b = W[g + j]!, d = W[g + j + 1]!, a = j ? W[g + j - 1]! : 2 * b - d, z = j + 2 < n ? W[g + j + 2]! : 2 * d - b; to[q]![o] = p0 * a + p1 * b + p2 * d + p3 * z }
    }
    for (let q = 0; q < 8; q++) to[q]![o] = W[q * 12 + n - 1]!
    this.rn = o + 1; this.rl[0] = 0
    for (let i = 1; i <= o; i++) this.rl[i] = this.rl[i - 1]! + Math.hypot(this.rx[i]! - this.rx[i - 1]!, this.ry[i]! - this.ry[i - 1]!)
    this.nx = this.rx[0]!; this.ny = this.ry[0]!; this.na = this.ra[0]!
    this.shoulders(f, q)
    return this
  }
  /** Arms to where the hands are. */
  limbs(q: Stance): void { this.arms(this.frame, q) }
  /** Cloth below the hips: wide enough for both legs at the height of slice j, and moved over when a knee comes forward. */
  private half = new Float64Array(2)
  private drape(j: number, a: number, b: number): void {
    const y = this.by[j]!, r = this.frame.leg ?? 0.06, L = this.leg3; let x0 = this.bx[j]! - a, x1 = x0 + 2 * a, z0 = this.bz[j]! - b, z1 = z0 + 2 * b
    for (let k = 0; k < 2; k++) {
      const o = k * 9, up = y > L[o + 4]!, i = o + (up ? 0 : 3), t = clamp((L[i + 1]! - y) / Math.max(0.02, L[i + 1]! - L[i + 4]!)), x = L[i]! + (L[i + 3]! - L[i]!) * t, z = L[i + 2]! + (L[i + 5]! - L[i + 2]!) * t
      x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); z0 = Math.min(z0, z - r); z1 = Math.max(z1, z + r)
    }
    this.bx[j] = (x0 + x1) / 2; this.bz[j] = (z0 + z1) / 2; this.half[0] = (x1 - x0) / 2; this.half[1] = (z1 - z0) / 2
  }

  /** a point in the body, on the paper */
  px(x: number, z: number): number { return x * this.c + z * this.s }
  pz(x: number, z: number): number { return z * this.c - x * this.s }
  py(x: number, y: number, z: number): number { return y - (z * this.c - x * this.s) * this.e }

  /** A point on the coat: slice j (2.5 is halfway between two), angle from the middle of the front to their left. Gives paper x, y, how squarely it faces us, and how far across it is. */
  readonly on = new Float64Array(5)
  at(j: number, phi: number, lift = 0): Float64Array {
    const g = clamp(j * this.per, 0, this.rn - 1), i = Math.min(this.rn - 2, Math.floor(g)), u = g - i, m = (r: Float64Array): number => r[i]! + (r[i + 1]! - r[i]!) * u
    const a = m(this.rA) + lift, b = m(this.rB) + lift, t = m(this.rt), w = m(this.rw) + lift, sp = Math.sin(phi), cp = Math.cos(phi), ct = Math.cos(t), st = Math.sin(t)
    const across = (a * sp * ct + b * cp * st) / w, near = b * cp * ct - a * sp * st, A = m(this.ra), k = near > 0 ? Math.sqrt(Math.max(0, 1 - across * across)) : -Math.sqrt(Math.max(0, 1 - across * across))
    const o = this.on
    o[0] = m(this.rx) + across * w * Math.cos(A); o[1] = m(this.ry) + across * w * Math.sin(A) - k * m(this.rd); o[2] = k; o[3] = across; o[4] = m(this.rl)
    return o
  }
  /** The same point in body space, for hands that rest on it. */
  skin(j: number, phi: number, lift: number, out: Float64Array, o: number): void {
    const S = this.frame.slices, i = Math.min(S.length - 2, Math.floor(j)), u = j - i, a = S[i]!, b = S[i + 1]!, f = this.bf[i]! + (this.bf[i + 1]! - this.bf[i]!) * u
    const X = (a.a + (b.a - a.a) * u + lift) * Math.sin(phi), Z = (a.b + (b.b - a.b) * u + lift) * Math.cos(phi)
    out[o] = this.bx[i]! + (this.bx[i + 1]! - this.bx[i]!) * u + X; out[o + 1] = this.by[i]! + (this.by[i + 1]! - this.by[i]!) * u - Z * Math.sin(f); out[o + 2] = this.bz[i]! + (this.bz[i + 1]! - this.bz[i]!) * u + Z * Math.cos(f)
  }
  /** How the coat looks away at a point of the paper, and whether the point is on it at all: gives nx, ny, how far across (beyond 1 is outside), the same with its sign, and which bit of the cloth lies there, in metres round and down the body. `hit` is the slice. */
  readonly look = new Float64Array(6); hit = 0
  under(x: number, y: number): Float64Array {
    let best = 0, dist = 1e9
    for (let i = 0; i < this.rn; i++) { const A = this.ra[i]!, d = Math.abs((y - this.ry[i]!) * Math.cos(A) - (x - this.rx[i]!) * Math.sin(A)); if (d < dist) { dist = d; best = i } }
    const A = this.ra[best]!, across = ((x - this.rx[best]!) * Math.cos(A) + (y - this.ry[best]!) * Math.sin(A)) / this.rw[best]!, o = this.look
    this.hit = best; o[0] = clamp(across, -1, 1); o[1] = this.slope(best); o[2] = Math.abs(across) + (dist > 0.05 ? 1 : 0); o[3] = across
    o[4] = Math.asin(o[0]!) * Math.max(this.rA[best]!, this.rB[best]!); o[5] = this.rl[best]! + ((y - this.ry[best]!) * Math.cos(A) - (x - this.rx[best]!) * Math.sin(A)) * -1
    return o
  }
  /** how much the coat looks up at a slice: where it gets wider below, light falls on it from above */
  slope(i: number): number {
    const a = Math.max(0, i - 1), b = Math.min(this.rn - 1, i + 1), dl = this.rl[b]! - this.rl[a]!
    return dl < 1e-5 ? 0 : clamp(((this.rw[b]! + this.rd[b]! - this.rw[a]! - this.rd[a]!) / dl) * 0.8, -0.75, 0.8)
  }

  /** where the arms hang, in body space, right then left */
  readonly root = new Float64Array(6)
  private shoulders(f: Frame, q: Stance): void {
    const j = f.arm, S = f.slices[j]!, fold = this.bf[j]!, tw = this.bt[j]!, c = Math.cos(tw), s = Math.sin(tw), lean = this.bs[j]!
    for (let k = 0; k < 2; k++) {
      const X = (k ? 1 : -1) * S.a * f.armOut, up = q.shrug[k]! - f.armDrop
      this.root[k * 3] = this.bx[j]! + X * c + up * Math.sin(lean); this.root[k * 3 + 1] = this.by[j]! + up * Math.cos(fold) - X * Math.sin(lean); this.root[k * 3 + 2] = this.bz[j]! - X * s + up * Math.sin(fold)
    }
  }
  /** A point of the paper, that far in front of the middle of the body, back in body space: for hands that touch the head. */
  lift(x: number, y: number, depth: number, out: Float64Array, o: number): void { out[o] = x * this.c - depth * this.s; out[o + 1] = y + depth * this.e; out[o + 2] = x * this.s + depth * this.c }
  /** how near the middle of the body is at the height of the arms */
  get mid(): number { const j = this.frame.arm + 1; return this.pz(this.bx[j]!, this.bz[j]!) }

  private arms(f: Frame, q: Stance): void {
    for (let k = 0; k < 2; k++) {
      const d = k ? 1 : -1, x = this.root[k * 3]!, y = this.root[k * 3 + 1]!, z = this.root[k * 3 + 2]!
      const hx = q.hand[k * 3]!, hy = q.hand[k * 3 + 1]!, hz = q.hand[k * 3 + 2]!
      let dx = hx - x, dy = hy - y, dz = hz - z; const far = Math.hypot(dx, dy, dz) || 1e-4, A = f.upper, B = f.fore + q.tip[k]!, l = clamp(far, Math.abs(A - B) + 0.03, (A + B) * 0.995)
      dx /= far; dy /= far; dz /= far
      // the elbow wants to hang down and a little out; `elbow` lifts it to the side or sends it back
      const lift = q.elbow[k]!, wantX = d * (0.55 + 0.9 * Math.max(0, lift)), wantY = -1 + 1.25 * Math.max(0, lift), wantZ = -0.55 + 0.9 * Math.min(0, lift)
      const dot = wantX * dx + wantY * dy + wantZ * dz; let ox = wantX - dot * dx, oy = wantY - dot * dy, oz = wantZ - dot * dz; const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol
      const p = (A * A - B * B + l * l) / (2 * l), h = Math.sqrt(Math.max(0, A * A - p * p))
      const ex = x + dx * p + ox * h, ey = y + dy * p + oy * h, ez = z + dz * p + oz * h, part = f.fore / B, wx = ex + (x + dx * l - ex) * part, wy = ey + (y + dy * l - ey) * part, wz = ez + (z + dz * l - ez) * part
      // a shoulder comes up with a raised arm
      const up = 0.17 * Math.max(0, ey - y)
      this.sx[k] = this.px(x, z); this.sy[k] = this.py(x, y + up, z); this.sz[k] = this.pz(x, z)
      this.ex[k] = this.px(ex, ez); this.ey[k] = this.py(ex, ey, ez); this.ez[k] = this.pz(ex, ez)
      this.wx[k] = this.px(wx, wz); this.wy[k] = this.py(wx, wy, wz); this.wz[k] = this.pz(wx, wz)
    }
  }
  /** hip, knee and ankle of both legs, in body space */
  private readonly leg3 = new Float64Array(18)
  private legs(f: Frame, q: Stance, hip: number): void {
    for (let k = 0; k < 2; k++) {
      const d = k ? 1 : -1, x = q.hipX + d * f.legX, y = hip, z = q.hipZ, fx = q.foot[k * 4]!, fy = q.foot[k * 4 + 1]! + ANKLE + Math.max(0, Math.sin(q.foot[k * 4 + 3]!)) * f.shoe * 0.46, fz = q.foot[k * 4 + 2]!
      let dx = fx - x, dy = fy - y, dz = fz - z; const far = Math.hypot(dx, dy, dz) || 1e-4, A = f.thigh, B = f.shin, l = clamp(far, Math.abs(A - B) + 0.02, (A + B) * 0.998)
      dx /= far; dy /= far; dz /= far
      const p = (A * A - B * B + l * l) / (2 * l), h = Math.sqrt(Math.max(0, A * A - p * p)), dot = dz; let ox = d * 0.25 - dot * dx, oy = -dot * dy, oz = 1 - dot * dz; const ol = Math.hypot(ox, oy, oz) || 1; ox /= ol; oy /= ol; oz /= ol
      const kx = x + dx * p + ox * h, ky = y + dy * p + oy * h, kz = z + dz * p + oz * h
      const L = this.leg3, o = k * 9; L[o] = x; L[o + 1] = y; L[o + 2] = z; L[o + 3] = kx; L[o + 4] = ky; L[o + 5] = kz; L[o + 6] = fx; L[o + 7] = fy; L[o + 8] = fz
      this.hx[k] = this.px(x, z); this.hy[k] = this.py(x, y, z); this.kx[k] = this.px(kx, kz); this.ky[k] = this.py(kx, ky, kz)
      this.ax[k] = this.px(fx, fz); this.ay[k] = this.py(fx, fy, fz); this.fz[k] = this.pz(fx, fz)
    }
  }
}
/** the ankle sits this high above the sole */
export const ANKLE = 0.075
const TMP = new Float64Array(96)
