/**
 * The pieces a person is modelled from: a coat with the sleeves growing out of it, trousers with
 * hips and knees, boots, hands with three fingers and a thumb, a head with a nose that belongs to it.
 * Every piece takes numbers, so the same good piece can be an old woman's coat or a child's.
 */
import { Vector3 } from 'three'
import { MAT, PAT } from '../palette'
import { blend, Cage, HARD, type Look, type P3, Skin, type Wt } from './cage'
import { arm, BELLY, CHEST, CLAV, ELB, FIN1, FIN2, FOOT, FORE, FORT, HAND, HEAD, HIPH, HIPS, IDX1, IDX2, JAW, KNEE, leg, NECK, Rig, SHIN, SHO, strip, STRIPS, THIGH, THU1, THU2, TOE, UP, UPT, type Joints, type Side } from './rig'
import { clamp, hill, lerp, ringPoint, Sheet, SHRINK, smooth, stroke, type Ring, type Spot } from './sheet'

const TAU = Math.PI * 2

/** How finely each kind of thing is rounded. */
export interface Fine { body: number; limb: number; hand: number; head: number; hair: number; strokes: boolean; seg: number }
export const STREET: Fine = { body: 0, limb: 0, hand: 0, head: 0, hair: 0, strokes: true, seg: 6 }
export const CLOSE: Fine = { body: 1, limb: 1, hand: 1, head: 1, hair: 1, strokes: true, seg: 12 }

export class Maker {
  readonly skin = new Skin()
  readonly rig: Rig
  private id = 3
  constructor(readonly j: Joints, readonly fine: Fine) {
    this.rig = new Rig(j); const k = j.skirt; this.skin.step = fine.seg > 8 ? 0.03 : 0.055
    this.skin.hang = { from: strip(0, 0), to: strip(STRIPS, 0), y: k.y, w: (x, y, z) => skirtW(Math.atan2(x / k.w, (z - k.z) / (z > k.z ? k.f : k.b)), y >= k.y ? 0 : y > k.mid ? (k.y - y) / (k.y - k.mid) : Math.min(2, 1 + (k.mid - y) / (k.mid - k.hem))) }
  }
  /** A material for one part. Every call is a new part: the pen draws a line where two of them meet. */
  ink(mat: string, pat = 0, mat2 = mat, id = 0): Look { const m = MAT[mat], n = MAT[mat2]; if (m === undefined || n === undefined) throw new Error(`no ink called ${mat} or ${mat2}`); return { mat: m, mat2: n, pat, id: id || (this.id = (this.id % 250) + 1), seen: mat.startsWith('skin') ? 1 : 0 } }
  /** the ink of a thing somebody holds */
  thing(mat: string, pat = 0, mat2 = mat): Look { return { ...this.ink(mat, pat, mat2), seen: 1 } }
  /** the same cloth again, as another part */
  again(l: Look, pat = l.pat): Look { return { ...l, pat, id: (this.id = (this.id % 250) + 1) } }
  /** a drawn line on that cloth */
  line(l: Look): Look { return { ...l, pat: PAT.ink } }
  free(): number { return this.rig.n++ }
}

// ---------------------------------------------------------------- weights

/** The strips of a skirt a column follows, by angle. */
export function stripAt(a: number, k: number): number[] { const t = ((((a / TAU) % 1) + 1) % 1) * (STRIPS - 1), i = Math.floor(t), f = t - i, w: number[] = []; w.push(strip(i, k), 1 - f, strip(i + 1, k), f); return w }
/** How cloth below the waist follows hips and strips: `t` 0 at the hang point, 1 at the knee, 2 at the hem. */
export function skirtW(a: number, t: number): number[] {
  if (t <= 0) return [HIPS, 1]
  const top = smooth(0, 0.35, t), low = smooth(0.7, 1.3, t)
  return blend([[HIPS, 1], 1 - top], [stripAt(a, 0), top * (1 - low)], [stripAt(a, 1), top * low])
}

// ---------------------------------------------------------------- coat, shirt, dress, jacket

export interface TorsoSpec {
  rings: Ring[]
  /** row where the lower edge of the armhole is; it is two rows high and two columns wide */
  hole: number
  /** what a row follows */
  w: (r: number, a: number) => Wt
  look: Look
  /** another cloth for some rows, a shirt above dungarees */
  looks?: (r: number, c: number) => Look
  tone?: (r: number, a: number) => number
  uv?: (r: number, c: number) => readonly [number, number]
  /** rows with a hard edge */
  crease?: number[]
}
export interface Torso { cage: Cage; sheet: Sheet; at: number[][]; look: Look; hole: number }
export const COLS = 12

export function torso(t: TorsoSpec, rig?: Rig): Torso {
  const cage = new Cage(), sheet = Sheet.rings(t.rings, COLS, t.w, t.tone)
  const H = t.hole
  const at = sheet.into(cage, { look: (r, c) => ((r === H || r === H + 1) && (c === 2 || c === 3 || c === 8 || c === 9) ? null : t.looks?.(r, c) ?? t.look), uv: t.uv, crease: t.crease })
  rig?.drape(sheet)
  return { cage, sheet, at, look: t.look, hole: H }
}
export interface SleeveSpec {
  /** along the arm: 0 shoulder, 1 elbow, 2 wrist; half width there, and half depth */
  rings: { t: number; w: number; d?: number; /** pushed out of line: across, up */ x?: number; y?: number; tone?: number }[]
  look?: Look
  /** what comes out of the sleeve: from this ring on it is skin */
  bare?: { from: number; look: Look }
  uv?: (r: number, c: number) => readonly [number, number]
  crease?: number[]
  /** points round a ring get pushed: angle 0 is the front, positive goes up */
  out?: (t: number, a: number) => number
}
export interface Limb { sheet: Sheet; at: number[][] }

/** A sleeve that grows out of the armhole: its first ring is the hole itself. */
export function sleeve(m: Maker, T: Torso, s: Side, o: SleeveSpec): Limb {
  const { rig } = m, S = rig.rest[arm(s, UP)]!, E = rig.rest[arm(s, ELB)]!, W = rig.rest[arm(s, HAND)]!, H = T.hole, g = T.at, sg = s ? 1 : -1
  // the hole, starting low in front and going up the front, over the top and down the back
  const f = s ? 2 : 10, k = s ? 3 : 9, b = s ? 4 : 8
  const hole = [g[H]![f]!, g[H + 1]![f]!, g[H + 2]![f]!, g[H + 2]![k]!, g[H + 2]![b]!, g[H + 1]![b]!, g[H]![b]!, g[H]![k]!]
  const cage = T.cage, d1 = new Vector3().subVectors(E, S).normalize(), d2 = new Vector3().subVectors(W, E).normalize()
  for (let q = 0; q < 8; q++) { const i = hole[q]!, w = cage.weights(i), y = cage.at(i)[1], up = clamp((y - (S.y - 0.10)) / 0.2), to = blend([w, 0.62 - up * 0.12], [[arm(s, CLAV), 1], 0.16 + up * 0.12], [[arm(s, SHO), 1], 0.22]); cage.follow(i, to); T.sheet.w[g.findIndex(r => r.includes(i)) * COLS + g.find(r => r.includes(i))!.indexOf(i)] = to }
  const grow = 1 / SHRINK(8), rings: number[][] = [hole], pts: P3[][] = [hole.map(i => cage.at(i))], ws: Wt[][] = [hole.map(i => cage.weights(i))], tones: number[][] = [hole.map(() => 0)]
  // the corners of the hole, seen from the arm, tell where round the arm a point belongs
  const ang = [-2.28, Math.PI, 2.28, Math.PI / 2, 0.86, 0, -0.86, -Math.PI / 2] // 0 is the back, up is a quarter turn
  for (const q of o.rings) {
    const up = q.t <= 1, dir = new Vector3().copy(up ? d1 : d2); if (Math.abs(q.t - 1) < 0.35) dir.copy(d1).lerp(d2, clamp(0.5 + (q.t - 1) / 0.7)).normalize()
    const c = up ? new Vector3().lerpVectors(S, E, q.t) : new Vector3().lerpVectors(E, W, q.t - 1), back = new Vector3(0, 0, -1), top = new Vector3().crossVectors(back, dir).multiplyScalar(-sg).normalize(); back.crossVectors(dir, top).multiplyScalar(-sg).normalize()
    if (top.y < 0 && Math.abs(dir.y) < 0.95) { top.negate() } if (back.z > 0) back.negate()
    c.addScaledVector(top, q.y ?? 0).addScaledVector(back, -(q.x ?? 0))
    const w = armW(s, q.t), ring: number[] = [], pr: P3[] = []
    for (const a of ang) {
      const o2 = o.out?.(q.t, a) ?? 0, v = new Vector3().copy(c).addScaledVector(back, Math.cos(a) * ((q.d ?? q.w) + o2) * grow).addScaledVector(top, Math.sin(a) * (q.w + o2) * grow)
      pr.push([v.x, v.y, v.z]); ring.push(cage.v(v.x, v.y, v.z, w, q.tone ?? 0))
    }
    rings.push(ring); pts.push(pr); ws.push(ring.map(() => w)); tones.push(ring.map(() => q.tone ?? 0))
  }
  const look = o.look ?? T.look
  cage.loft(rings, { look: (r) => (o.bare && r > o.bare.from ? o.bare.look : r === 0 ? T.look : look), flip: s === 1, uv: o.uv })
  for (const r of o.crease ?? []) cage.crease(rings[r < 0 ? rings.length + r : r]!)
  // the same as a sheet, for whatever is laid on it. Its first row is the armhole.
  const n = rings.length, order = s ? [0, 7, 6, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5, 6, 7]
  const sheet = new Sheet(n, 8, true, (r, c) => ({ p: pts[r]![order[c]!]!, w: ws[r]![order[c]!]!, tone: 0 }))
  return { sheet, at: rings }
}
/** What a point on an arm follows, by how far down it is: 0 shoulder, 1 elbow, 2 wrist. */
export function armW(s: Side, t: number): number[] {
  const A = (k: number): Wt => [arm(s, k), 1]
  if (t < 0.18) return blend([A(SHO), 0.75], [A(UP), 0.25])
  if (t < 0.45) { const f = (t - 0.18) / 0.27; return blend([A(SHO), 0.5 * (1 - f)], [A(UP), 0.5 + 0.2 * f], [A(UPT), 0.3 * f]) }
  if (t < 0.8) { const f = (t - 0.45) / 0.35; return blend([A(UP), 0.7 * (1 - f)], [A(UPT), 0.3 + 0.7 * f]) }
  if (t < 1) { const f = (t - 0.8) / 0.2; return blend([A(UPT), 1 - f], [A(ELB), f]) }
  if (t < 1.2) { const f = (t - 1) / 0.2; return blend([A(ELB), 1 - f], [A(FORE), f]) }
  const f = clamp((t - 1.2) / 0.7); return blend([A(FORE), 1 - f], [A(FORT), f])
}
export function legW(s: Side, t: number): number[] {
  const A = (k: number): Wt => [leg(s, k), 1]
  if (t < 0.16) return blend([A(HIPH), 0.8], [A(THIGH), 0.2])
  if (t < 0.4) { const f = (t - 0.16) / 0.24; return blend([A(HIPH), 0.7 * (1 - f)], [A(THIGH), 0.3 + 0.7 * f]) }
  if (t < 0.8) return [leg(s, THIGH), 1]
  if (t < 1) { const f = (t - 0.8) / 0.2; return blend([A(THIGH), 1 - f], [A(KNEE), f]) }
  if (t < 1.2) { const f = (t - 1) / 0.2; return blend([A(KNEE), 1 - f], [A(SHIN), f]) }
  return [leg(s, SHIN), 1]
}

/** A ring at the end of a sleeve or a collar: its own thickness, standing off a little. */
export function cuff(m: Maker, on: Sheet, r0: number, r1: number, thick: number, look: Look, o: { rows?: number; flare?: number; level?: number; puff?: number; /** what one sees looking into it */ inside?: Look } = {}): Sheet {
  const n = o.rows ?? 2, c = new Cage(), col = on.cols
  const sh = on.over(n + 3, col, (i, j) => { const t = clamp((i - 1) / n), edge = i === 0 || i === n + 2; return { r: lerp(r0, r1, t), c: j, off: edge ? -0.004 : thick * (1 + (o.puff ?? 0) * hill(t, 0.5, 0.7)) + (o.flare ?? 0) * t } }, true)
  // both ends turn in, so the cuff has an edge
  const at = sh.into(c, { look, uv: (r, k) => [k * 0.05, r * 0.05] }); if (o.inside) c.cap(at[at.length - 1]!, o.inside)
  c.into(m.skin, o.level ?? m.fine.limb)
  return sh
}

/** The few lines an illustrator puts where a sleeve bends: `elbow` is the row it bends at. */
export function folds(m: Maker, on: Sheet, s: Side, elbow: number, look: Look, wide = 0.009): void {
  const f = s ? 7 : 9, g = s ? 1 : -1 // the front of the arm
  stroke(m.skin, on, [[elbow - 0.05, f - g * 0.2], [elbow - 0.35, f + g * 0.7], [elbow - 0.85, f + g * 1.5]], wide, m.line(look)); stroke(m.skin, on, [[elbow + 0.12, f], [elbow + 0.30, f + g * 0.8], [elbow + 0.75, f + g * 1.7]], wide * 0.9, m.line(look)); stroke(m.skin, on, [[1.0, f - g * 0.6], [1.5, f + g * 0.3], [2.1, f + g * 0.6]], wide * 0.9, m.line(look))
}
/** A patch of cloth sewn on: pocket, flap, patch. */
export function patch(m: Maker, on: Sheet, r0: number, r1: number, c0: number, c1: number, thick: number, look: Look, o: { round?: number; level?: number; bag?: number; lean?: number } = {}): Sheet {
  // the rim goes straight down, so the edge is one clean line
  const c = new Cage(), R = 5, C = 5, at5 = [0, 0.035, 0.5, 0.965, 1]
  const sh = on.over(R, C, (i, j) => { const u = at5[j]!, v = at5[i]!, e = i === 0 || j === 0 || i === R - 1 || j === C - 1, k = (o.round ?? 0.12) * hill(v, 0, 0.5) * (1 - Math.min(1, Math.min(u, 1 - u) * 4)); return { r: lerp(r0, r1, v) + (o.lean ?? 0) * (u - 0.5), c: lerp(c0, c1, u) + (u < 0.5 ? k : -k), off: e ? -0.006 : thick + (i === 2 || j === 2 ? (o.bag ?? 0) * (i === 2 && j === 2 ? 1 : 0.55) : 0) } })
  const at = sh.into(c, { look, uv: (r, k) => [k * 0.05, r * 0.05] })
  c.crease(at[1]!.slice(1, -1), 2, true); c.crease(at[R - 2]!.slice(1, -1), 2, true); c.crease(at.slice(1, -1).map(r => r[1]!), 2, true); c.crease(at.slice(1, -1).map(r => r[C - 2]!), 2, true)
  c.into(m.skin, o.level ?? m.fine.limb)
  return sh
}

/** Keeps things out of a coat: tells how wide the body is at every height and pushes a point that got inside out to the skin. */
export function keepOut(T: Torso): (p: Vector3, far: number) => void {
  const n = 22, lo = T.sheet.at(0, 0).p.y, hi = T.sheet.at(T.sheet.rows - 1, 0).p.y, tab = Array.from({ length: n + 1 }, () => ({ w: 0, f: -9, b: 9 }))
  for (let r = 0; r <= 24; r++) for (let c = 0; c < 12; c++) {
    const q = T.sheet.at((r / 24) * (T.sheet.rows - 1), c).p, i = Math.round(((q.y - lo) / (hi - lo)) * n)
    for (const k of [i - 1, i, i + 1]) { const e = tab[k]; if (!e) continue; e.w = Math.max(e.w, Math.abs(q.x)); e.f = Math.max(e.f, q.z); e.b = Math.min(e.b, q.z) }
  }
  return (p, far) => {
    const t = ((p.y - lo) / (hi - lo)) * n; if (t < 0 || t > n) return
    const i = Math.min(n - 1, Math.floor(t)), k = t - i, a = tab[i]!, b = tab[i + 1]!; if (!a.w || !b.w) return
    const w = lerp(a.w, b.w, k) + far, f = lerp(a.f, b.f, k) + far, g = lerp(a.b, b.b, k) - far, m = (f + g) / 2, d = (f - g) / 2, e = Math.hypot(p.x / w, (p.z - m) / d)
    if (e < 1 && e > 1e-4) { p.x /= e; p.z = m + (p.z - m) / e }
  }
}

// ---------------------------------------------------------------- a hand

/** Three fingers and a thumb from one glove: the palm is a flat box, the fingers grow out of its end, the thumb out of its side. */
export function hand(m: Maker, s: Side, look: Look, o: { fat?: number; long?: number; level?: number } = {}): void {
  const { rig, j } = m, L = j.hand, W = rig.rest[arm(s, HAND)]!, fd = rig.fingerDir(s), pn = rig.palmDir(s), th = rig.thumbSide(s), F = o.fat ?? 1, G = o.long ?? 1
  const c = new Cage(), wr: Wt = [arm(s, HAND), 0.55, arm(s, FORT), 0.45], hw: Wt = [arm(s, HAND), 1]
  // x towards the thumb, y along the fingers, z out of the palm, in hand lengths
  const v = (x: number, y: number, z: number, w: Wt): number => { const p = new Vector3().copy(W).addScaledVector(th, x * L).addScaledVector(fd, y * L).addScaledVector(pn, z * L); return c.v(p.x, p.y, p.z, w) }
  // rings run: back of the hand from the little finger to the thumb, then the palm back again
  const ring = (y: number, a: number, b: number, t: number, w: Wt, bow = 0): number[] => { const x = [a, lerp(a, b, 0.34), lerp(a, b, 0.68), b]; return [...x.map((q, i) => v(q, y, -t - (i === 1 || i === 2 ? bow : 0), w)), ...x.map((_, i) => v(x[3 - i]!, y, t * 0.9 + (i === 0 || i === 3 ? 0 : -bow * 0.3), w))] }
  const R = [ring(-0.16, -0.155 * F, 0.155 * F, 0.12 * F, [arm(s, FORT), 1]), ring(0.02, -0.17 * F, 0.17 * F, 0.125 * F, wr), ring(0.20, -0.235 * F, 0.225 * F, 0.135 * F, hw, 0.02), ring(0.36, -0.265 * F, 0.24 * F, 0.13 * F, hw, 0.025), ring(0.52, -0.255 * F, 0.245 * F, 0.105 * F, hw, 0.02)]
  const flip = s === 0
  c.loft(R, { look: (r, k) => (r === 2 && k === 3 ? null : look), flip: !flip })
  const quad = (a: number, b: number, d: number, e: number): void => { if (flip) c.face(a, b, d, e, look); else c.face(e, d, b, a, look) }
  const tube = (base: number[], rings: { p: P3; x: number; z: number; w: Wt }[], ax: P3, up: P3): void => {
    // four corners each: little-finger side back, thumb side back, thumb side palm, little-finger side palm
    let last = base
    for (const q of rings) { const n = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v(q.p[0] + ax[0] * q.x * a! + up[0] * q.z * b!, q.p[1] + ax[1] * q.x * a! + up[1] * q.z * b!, q.p[2] + ax[2] * q.x * a! + up[2] * q.z * b!, q.w)); for (let k = 0; k < 4; k++) { const e = (k + 1) % 4; if (flip) c.face(last[k]!, n[k]!, n[e]!, last[e]!, look); else c.face(last[e]!, n[e]!, n[k]!, last[k]!, look) } last = n }
    quad(last[0]!, last[1]!, last[2]!, last[3]!)
  }
  const K = R[4]!
  // little, middle, first. A finger is a little fatter at its tip than one would think
  const finger = (i: number, x: number, len: number, spread: number, thick: number, b1: number, b2: number): void => {
    const base = [K[i]!, K[i + 1]!, K[6 - i]!, K[7 - i]!], at = (t: number): P3 => [x + spread * t, 0.5 + len * t * G, 0.01 * t], A: Wt = [b1, 1], B: Wt = [b2, 1], M: Wt = [b1, 0.5, b2, 0.5], w = thick * F
    tube(base, [{ p: at(0.16), x: w * 1.12, z: w * 1.05, w: blend([A, 0.7], [hw, 0.3]) }, { p: at(0.46), x: w * 1.08, z: w * 1.06, w: M }, { p: at(0.62), x: w * 1.08, z: w * 1.04, w: B }, { p: at(0.98), x: w * 0.92, z: w * 0.88, w: B }], [1, 0, 0], [0, 0, 1])
  }
  finger(0, -0.175 * F, 0.40, -0.05, 0.104, arm(s, FIN1), arm(s, FIN2)); finger(1, -0.005, 0.50, -0.005, 0.112, arm(s, FIN1), arm(s, FIN2)); finger(2, 0.165 * F, 0.46, 0.045, 0.112, arm(s, IDX1), arm(s, IDX2))
  // the thumb: out of the side between the second and the third ring
  const a = R[2]!, b = R[3]!, T1: Wt = [arm(s, THU1), 1], T2: Wt = [arm(s, THU2), 1], dir: P3 = [0.72, 0.66, 0.22], ax: P3 = [0.66, -0.72, 0.0], p = (t: number): P3 => [0.20 * F + dir[0] * t, 0.24 + dir[1] * t, 0.02 + dir[2] * t], w = 0.125 * F
  tube([b[3]!, a[3]!, a[4]!, b[4]!], [{ p: p(0.10), x: w * 1.28, z: w * 1.05, w: blend([T1, 0.6], [hw, 0.4]) }, { p: p(0.26), x: w * 1.1, z: w * 1.05, w: blend([T1, 0.6], [T2, 0.4]) }, { p: p(0.43), x: w * 1.02, z: w * 0.95, w: T2 }], ax, [0, 0, 1])
  c.into(m.skin, o.level ?? m.fine.hand)
}

// ---------------------------------------------------------------- feet

export interface ShoeSpec {
  long: number; wide: number
  /** height of the toe, thickness of the sole */
  high?: number; sole?: number
  /** how much the toe turns up, and how full it is: 1 a round boot, 0 a pointed shoe */
  curl?: number; full?: number
  look: Look; under: Look
  /** where the foot goes in: height, half width */
  neck?: { y: number; w: number; d?: number }
  /** a boot goes on up the shin */
  shaft?: { top: number; w: number; d?: number; look?: Look; out?: number; sag?: number }
  level?: number
}
/** A shoe or a boot, stacked up from outlines the way a shoemaker would. */
export function shoe(m: Maker, s: Side, o: ShoeSpec): Sheet {
  const A = m.rig.rest[leg(s, FOOT)]!, c = new Cage(), sg = s ? 1 : -1, n = 10, L = o.long, B = o.wide, g = 1 / SHRINK(n), sole = o.sole ?? 0.024, hi = o.high ?? 0.075, full = o.full ?? 1, curl = o.curl ?? 0.012
  const F: Wt = [leg(s, FOOT), 1], T: Wt = [leg(s, TOE), 1], ball = m.j.ball[2] - m.j.ankle[2]
  const by = (z: number): Wt => { const t = smooth(ball - 0.035, ball + 0.045, z); return blend([F, 1 - t], [T, t]) }
  // an outline from above: widest at the ball of the foot, the big toe inside, a narrow heel
  const row = (y: number, fat: number, front: number, back: number, w: (z: number) => Wt, up = 0, lift = 0): number[] => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * TAU, x = Math.sin(a), z = Math.cos(a), len = (front - back) / 2, zz = (front + back) / 2 + z * len * g, wide = B * 0.5 * fat * lerp(0.74, 1.06, smooth(-0.7, 0.45, z)) * g
    return c.v(A.x + sg * (x * wide - 0.13 * B * smooth(0.1, 1, z)), y + up * smooth(0.35, 1, z) + lift * smooth(0.2, -0.9, z), A.z + zz, w(zz))
  })
  const f = 0.68 * L, b = -0.32 * L, ny = o.neck?.y ?? hi + sole + 0.022, nw = o.neck?.w ?? 0.04, nd = o.neck?.d ?? nw * 1.15, own: (z: number) => Wt = () => F
  const S0 = row(0.003, 0.92, f * 0.95, b * 0.92, by, curl), S1 = row(sole, 1.05, f * 1.03, b * 1.04, by, curl * 0.7), U0 = row(sole + 0.002, 0.97, f * 0.97, b * 0.97, by, curl * 0.6)
  const U1 = row(sole + 0.42 * hi, lerp(0.92, 1.03, full), f * lerp(0.92, 1.01, full), b * 1.0, by, curl), U2 = row(sole + 0.86 * hi, lerp(0.74, 0.90, full), f * lerp(0.62, 0.80, full), b * 0.96, by, curl * 0.6, 0.006), U3 = row(ny - 0.012, (nw * 2 / B) * 1.12, nd * 1.75, -nd * 1.12, own, 0, 0.004), up = [U0, U1, U2, U3]
  const sh = o.shaft, flip = s === 0
  if (sh) { const d = sh.d ?? sh.w, sag = sh.sag ?? 0, W2 = (sh.w * 2) / B, shin: (z: number) => Wt = () => [leg(s, SHIN), 1], half: (z: number) => Wt = () => blend([F, 0.4], [[leg(s, SHIN), 1], 0.6]); up.push(row(lerp(ny, sh.top, 0.34), W2 * (1.08 + sag), d * (1.12 + sag), -d * (1.05 + sag), half), row(lerp(ny, sh.top, 0.66), W2 * 1.0, d, -d, shin), row(sh.top, W2 * (1.08 + (sh.out ?? 0)), d * (1.08 + (sh.out ?? 0)), -d * (1.08 + (sh.out ?? 0)), shin)); up.push(row(sh.top - 0.02, W2 * 0.86, d * 0.86, -d * 0.86, shin)) }
  else up.push(row(ny, (nw * 2 / B) * 1.02, nd * 1.25, -nd * 1.02, own), row(ny - 0.014, (nw * 2 / B) * 0.8, nd * 0.95, -nd * 0.85, own))
  c.loft([S0, S1, U0], { look: o.under, flip }); c.loft(up, { look: q => (sh?.look && q > 2 ? sh.look : o.look), flip })
  c.crease(S0); c.crease(S1); c.crease(U0); c.crease(up[up.length - 2]!, 2); c.cap(S0, o.under, { flip: !flip, from: 9 }); c.cap(up[up.length - 1]!, o.under, { flip, from: 9 })
  c.into(m.skin, o.level ?? m.fine.limb)
  return new Sheet(up.length, n, true, (i, k) => { const q = up[i]![s ? k : (n - k) % n]!; return { p: c.at(q), w: c.weights(q) } })
}

/** A bare or stockinged leg, or the leg of a boot: a tube down the bones. */
export function legTube(m: Maker, s: Side, rings: { t: number; w: number; d?: number; z?: number }[], look: Look, o: { level?: number; uv?: (r: number, c: number) => readonly [number, number] } = {}): Limb {
  const { rig } = m, H = rig.rest[leg(s, THIGH)]!, K = rig.rest[leg(s, SHIN)]!, A = rig.rest[leg(s, FOOT)]!, c = new Cage()
  // rings run upwards for the faces, so take them from the bottom
  const R = [...rings].reverse()
  const sh = new Sheet(R.length, 8, true, (r, k) => { const q = R[r]!, a = (k / 8) * TAU, p = q.t <= 1 ? new Vector3().lerpVectors(H, K, q.t) : new Vector3().lerpVectors(K, A, q.t - 1), g = 1 / SHRINK(8); return { p: [p.x + Math.sin(a) * q.w * g, p.y, p.z + (q.z ?? 0) + Math.cos(a) * (q.d ?? q.w) * g], w: legW(s, q.t) } })
  const at = sh.into(c, { look, uv: o.uv }); c.into(m.skin, o.level ?? m.fine.limb)
  return { sheet: sh, at }
}

// ---------------------------------------------------------------- a head

export interface NoseSpec { long: number; wide: number; tip: number; up?: number; bridge?: number; drop?: number; y?: number }
export interface HeadSpec {
  /** half the height, half width, half depth, in metres */
  h: number; w: number; d: number
  /** how wide the jaw is against the cheeks, how far the chin comes forward, how round the cheeks are, how strong the brow */
  jaw: number; chin: number; cheek: number; brow: number
  nose: NoseSpec
  /** the lowest point is this far below the middle, in half heads */
  long?: number
  look: Look; face: Look
  /** the middle of the head, seen from the bone it turns on */
  c: P3
  /** the ears */
  ear?: number
  /** how thick the neck is, in half heads; leave it out when cloth hides it */
  neck?: number
  /** the whole head so many times bigger, the chin staying where it is */
  size?: number
}
/** the columns stand closer in front, where the nose is */
const HA = [-10, 10, 37, 66, 96, 130, 163, 197, 230, 264, 294, 323].map(a => (a * Math.PI) / 180)
export interface Head { sheet: Sheet; c: Vector3; h: number; w: number; d: number; /** the place on the face at x, y in half heads, this far off the skin */ face: (x: number, y: number, off?: number) => Vector3; /** out of the face there */ out: (x: number, y: number) => Vector3 }

const V3 = (c: Vector3, w: number, h: number, d: number): { c: Vector3; w: number; h: number; d: number } => ({ c, w, h, d })
/** An ear: a shell on the side of the head, with one line inside. */
function ear(m: Maker, H: { c: Vector3; w: number; h: number; d: number }, s: number, size: number, look: Look): void {
  const c = new Cage(), n = 6, k = 0.24 * size, at = (a: number, r: number, out: number, y = 0): number => c.v(H.c.x + s * (H.w * 0.97 + out * H.w), H.c.y + (-0.06 + y + Math.sin(a) * r * 1.25) * H.h, H.c.z - 0.06 * H.d + (Math.cos(a) * r - out * 0.5) * H.d, [HEAD, 1])
  const ring = (r: number, out: number, y = 0): number[] => Array.from({ length: n }, (_, i) => at((i / n) * TAU, r, out, y)), R = [ring(k * 0.7, -0.05), ring(k * 1.05, 0.10 * size, 0.02), ring(k * 1.2, 0.20 * size, 0.03), ring(k * 0.75, 0.16 * size, 0.01)]
  c.loft(R, { look, flip: s > 0 }); c.cap(R[3]!, look, { flip: s > 0 }); c.shade(R[3]!, 0.5); c.into(m.skin, m.fine.head)
}

export function head(m: Maker, o: HeadSpec): Head {
  const k = o.size ?? 1, h = o.h * k, w = o.w * k, d = o.d * k, lo = o.long ?? 1, C = m.rig.rest[HEAD]!.clone().add(new Vector3(...o.c)).add(new Vector3(0, (h - o.h) * lo * 0.92, (d - o.d) * 0.3)), c = new Cage()
  // height in half heads, half width, how far forward, how far back; the face is flatter than an egg
  const R: [number, number, number, number, Wt][] = [
    [-0.90 * lo, 0.40 * o.jaw, 0.52 + o.chin * 0.8, 0.30, [HEAD, 0.4, JAW, 0.6]],
    [-1.00 * lo, 0.60 * o.jaw, 0.74 + o.chin, 0.44, [HEAD, 0.4, JAW, 0.6]],
    [-0.80 * lo, 0.80 * o.jaw + o.cheek * 0.05, 0.88 + o.chin, 0.66, [HEAD, 0.35, JAW, 0.65]],
    [-0.52, 0.92 * lerp(1, o.jaw, 0.45) + o.cheek * 0.10, 0.92 + o.chin * 0.3, 0.84, [HEAD, 0.7, JAW, 0.3]],
    [-0.27, 0.99 + o.cheek * 0.10, 0.965, 0.93, [HEAD, 1]],
    [-0.03, 1.03 + o.cheek * 0.05, 0.955, 1.0, [HEAD, 1]],
    [0.21, 1.02, 0.945 , 1.03, [HEAD, 1]],
    [0.47, 1.0, 0.985 + o.brow * 0.08, 1.03, [HEAD, 1]],
    [0.76, 0.86, 0.84, 0.90, [HEAD, 1]],
    [0.98, 0.52, 0.48, 0.54, [HEAD, 1]],
  ]
  const g = 1 / 0.955
  const sh = new Sheet(R.length, 12, true, (r, k) => {
    const [y, wx, f, b, wt] = R[r]!, a = HA[k]!, sx = Math.sin(a), cz = Math.cos(a), front = cz > 0
    // flatten the face a little and keep the cheeks full
    const flat = front ? 1 - 0.10 * (1 - Math.abs(sx)) * smooth(-0.9, -0.3, y) * (1 - smooth(0.4, 0.9, y)) : 1
    return { p: [C.x + sx * wx * w * g, C.y + y * h, C.z + cz * (front ? f * flat : b) * d * g], w: wt }
  })
  const N0 = 4, N1 = 6 // the nose stands between these rows
  const at = sh.into(c, { look: (r, k) => (r >= N0 && r < N1 && k === 0 ? null : r < 1 ? o.look : k === 0 || k === 1 || k === 2 || k === 3 || k === 10 || k === 11 || k === 9 ? o.face : o.look), })
  c.cap(at[R.length - 1]!, o.look, { from: 11, dir: [0, 1, 0], lift: 0.10 * h }); c.cap(at[0]!, o.look, { from: 11, flip: true })
  if (o.neck) {
    const n = new Cage(), r = o.neck, N = m.rig.rest[NECK]!, low = N.y - 0.07, top = C.y - 0.45 * h, k = Sheet.rings([0, 0.34, 0.7, 1].map(t => ({ y: lerp(low, top, t), z: lerp(N.z, C.z - 0.12 * d, t), w: r * w * lerp(1.2, 1, t), f: r * d * lerp(1.1, 0.9, t), b: r * d * 1.1 })), 8, q => blend([[CHEST, 1], [1, 0.4, 0, 0][q]!], [[NECK, 1], [0, 0.6, 0.6, 0][q]!], [[HEAD, 1], [0, 0, 0.4, 1][q]!]), q => 0.25 + 0.2 * q)
    k.into(n, { look: { ...o.look, id: o.look.id === 250 ? 1 : o.look.id + 100 > 250 ? o.look.id - 100 : o.look.id + 100 } }); n.into(m.skin, m.fine.limb)
  }
  if (o.ear) for (const s of [-1, 1]) ear(m, V3(C, w, h, d), s, o.ear, o.look)
  // ---- the nose, pulled out of the face itself: bridge, wings, tip
  const n = o.nose, ny = n.y ?? 0, zf = (r: number): number => c.at(at[r]![0]!)[2], base = [at[N0]![0]!, at[N0]![1]!, at[N0 + 1]![1]!, at[N1]![1]!, at[N1]![0]!, at[N0 + 1]![0]!], hw: Wt = [HEAD, 1]
  const loop = (q: [number, number, number][]): number[] => q.map(([x, y, z]) => c.v(C.x + x * w, C.y + (y + ny) * h, z, hw))
  const Z = zf(N0 + 1), D = d, W = n.wide, T = n.tip, up = n.up ?? 0, dr = n.drop ?? 0
  const r1 = loop([[-W, -0.33 - dr * 0.4, Z + n.long * 0.35 * D], [W, -0.33 - dr * 0.4, Z + n.long * 0.35 * D], [W * 0.92, -0.10, Z + n.long * 0.42 * D], [W * 0.42, 0.20, Z + (n.bridge ?? 0.12) * D], [-W * 0.42, 0.20, Z + (n.bridge ?? 0.12) * D], [-W * 0.92, -0.10, Z + n.long * 0.42 * D]])
  const r2 = loop([[-T, -0.36 - dr + up * 0.5, Z + n.long * 0.98 * D], [T, -0.36 - dr + up * 0.5, Z + n.long * 0.98 * D], [T * 1.1, -0.14 - dr * 0.8 + up, Z + n.long * 1.12 * D], [T * 0.72, 0.04 - dr * 0.5 + up, Z + n.long * 0.95 * D], [-T * 0.72, 0.04 - dr * 0.5 + up, Z + n.long * 0.95 * D], [-T * 1.1, -0.14 - dr * 0.8 + up, Z + n.long * 1.12 * D]])
  c.loft([base, r1, r2], { look: o.look }); c.cap(r2, o.look, { from: 5 })
  // the shade on a face is one clean shape: the skin is lit as if the head were a simple egg
  const e = new Vector3()
  c.into(m.skin, m.fine.head, {
    normal: (p, nn) => { e.set((p.x - C.x) / (w * w), (p.y - C.y) / (h * h * 1.25), (p.z - C.z + d * 0.25) / (d * d)).normalize(); const nose = p.z > C.z + d * 1.02 ? 0.25 : 0.72; nn.lerp(e, nose).normalize() },
    uv: (p) => { const x = p.x - C.x, z = Math.max(0.02, p.z - C.z + d * 0.35); return [(Math.atan2(x, z) * d * 1.28) / h, (p.y - C.y) / h] },
  })
  // a place in the drawing of the face, found again on the head
  const find = (x: number, y: number, off: number): Spot => {
    const want = (x * h) / (d * 1.28), r = rowOf(sh, C.y + y * h); let a = want, q = sh.at(r, colOf(a), off)
    for (let i = 0; i < 4; i++) { a += want - Math.atan2(q.p.x - C.x, Math.max(0.02, q.p.z - C.z + d * 0.35)); q = sh.at(r, colOf(a), off) }
    return q
  }
  return { sheet: sh, c: C.clone(), h, w, d, face: (x, y, off = 0) => find(x, y, off).p, out: (x, y) => find(x, y, 0).n }
}
export const colOf = (a: number): number => { a = ((a % TAU) + TAU) % TAU; if (a > HA[11]!) return 11 + (a - HA[11]!) / (TAU + HA[0]! - HA[11]!) - 0; let i = 0; while (i < 11 && HA[i + 1]! <= a) i++; return a < HA[0]! ? 0 : i + (a - HA[i]!) / (HA[i + 1]! - HA[i]!) }
export const rowOf = (s: Sheet, y: number): number => s.rowOf(y)

export { BELLY, CHEST, HIPS, HEAD, NECK, HARD, PAT, stroke, ringPoint }
