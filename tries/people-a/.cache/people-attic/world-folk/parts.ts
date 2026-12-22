/**
 * The parts people are made of: hands, shoes, sleeves, legs, heads. Each one takes sizes and
 * grows out of what is already there. Nothing here knows who the person is.
 */
import { B } from './rig'
import type { Paper, Sheets } from './sheet'
import { add, clamp, cross, dot, frame, hoops, lerp, mul, place, Skin, smooth, strand, sub, unit, type Frame, type Grid, type Hold, type Hoop, type Row, type V3 } from './skin'

/** What is drawn on people, on top of the town's own patterns. The numbers are the shader's. */
export const FP = { face: 30, quilt: 31, check: 32, hoop: 33, pin: 34, dots: 35, knit: 36, rib: 37, tweed: 38, flowers: 39, hair: 40, lens: 41 } as const

/** Sizes of a person, all in the bind pose. */
export interface Sizes {
  hips: V3; belly: V3; chest: V3; neck: V3; head: V3
  /** the middle of the head, half as wide as it is, and how high the eyes sit from the middle */
  skull: V3; face: number; eyes: number
  clav: V3; shoulder: V3
  /** upper arm, lower arm, and how far the arms stand off in the bind pose */
  arm: [number, number]; spread: number
  /** how wide apart the legs are, where the hip joint, the knee and the ankle are */
  leg: { x: number; hip: number; knee: number; ankle: number; z: number }
  /** how thick a leg is, trousers and all */
  thigh: number
  /** the size of the hands, and how thick the fingers are */
  hand: number
  /** where the skirt starts to swing, and how wide it is there */
  swing: number; waist: [number, number, number]
  /** how far the chin is below the middle of the head */
  chin: number
  /** where the nose ends and how wide it is there, in head sizes from the eyes: the face draws its shadow */
  nose: [number, number]
  /** how long the shoes are */
  sole: number
  /** as high as they stand, hat and all */
  tall: number
  /** the outside of what they wear, for hands that rest on it and elbows that must stay out of it */
  shape: Row[]
}

export interface Colours { skin: string; hair: string; top: string; low: string; trim: string; shoe: string; extra: string }
/** Fine is 1 for the street and more from close by. */
export interface Making { s: Skin; d: Sizes; at: V3[]; fine: number; skin: string; c: Colours; sheets: Sheets }
export const cols = (m: Making, n: number): number => Math.max(3, Math.round(n * (m.fine > 1 ? 1 + (m.fine - 1) * 0.62 : 1)))
export const side = (i: 0 | 1): number => (i ? -1 : 1)

/** Direction of an arm in the bind pose. */
export const armWay = (d: Sizes, i: 0 | 1): V3 => unit([side(i) * Math.sin(d.spread), -Math.cos(d.spread), 0.10])
/** The arm's own frame: y runs to the hand, z to the front. */
export const armFrame = (d: Sizes, i: 0 | 1): Frame => frame([side(i) * d.shoulder[0], d.shoulder[1], d.shoulder[2]], armWay(d, i), [0, 0, 1])

/** Which bones hold a point of an arm that is y metres from the shoulder. */
export function armHold(d: Sizes, i: 0 | 1, soft = 0.085): (y: number) => Hold {
  const [up] = d.arm
  return y => {
    if (y < up * 0.55) { const w = smooth(0.0, up * 0.5, y); return w < 1 ? [B.shoulder + i, 1 - w, B.arm + i, w] : [B.arm + i, 1] }
    const t = (y - up) / soft; if (t <= -1) return [B.arm + i, 1]; if (t >= 1) return [B.fore + i, 1]
    return t < 0 ? [B.arm + i, smooth(0, 1, -t), B.elbow + i, 1 - smooth(0, 1, -t)] : [B.elbow + i, 1 - smooth(0, 1, t), B.fore + i, smooth(0, 1, t)]
  }
}

/** A sleeve that grows out of whatever is worn on the body. The list says how thick it is at so many metres down the arm. */
export function sleeve(m: Making, i: 0 | 1, on: Grid[], list: [number, number, number?][], o: { cols?: number; focus?: V3; pull?: number; uv?: [number, number, number, number]; fold?: (th: number, v: number, s: number) => number; dim?: (v: number, th: number) => number; rows?: number } = {}): Grid {
  const d = m.d, f = armFrame(d, i), hold = armHold(d, i), q = side(i), focus = o.focus ?? [d.shoulder[0] * 0.3, d.shoulder[1] - 0.03, d.shoulder[2]]
  const rows = hoops(f, list.map(([y, r, flat]) => ({ y, a: r * (flat ?? 1), f: r })), m.fine), y = (p: V3): number => dot(sub(p, f.o), f.y)
  return m.s.sweep(rows, { cols: cols(m, o.cols ?? 9), hold: p => hold(y(p)), root: { on, to: [focus[0] * q, focus[1], focus[2]], rows: (o.rows ?? 2) + (m.fine > 1 ? 2 : 0), pull: o.pull ?? 1 }, uv: o.uv, fold: o.fold, dim: o.dim })
}
/** A ring round the arm: cuffs, bands, turned-back sleeves. Its inside is dark. */
export function cuff(m: Making, i: 0 | 1, y0: number, y1: number, r0: number, r1: number, inner: string, o: { cols?: number; thick?: number } = {}): void {
  const f = armFrame(m.d, i), hold = armHold(m.d, i), t = o.thick ?? 0.012, n = cols(m, o.cols ?? 9), y = (p: V3): number => dot(sub(p, f.o), f.y), h = (p: V3): Hold => hold(y(p))
  const near = m.fine > 1; m.s.sweep(hoops(f, ([{ y: y0 + 0.004, a: r0 - t, f: r0 - t, sharp: true }, { y: y0, a: r0, f: r0 }, near && { y: (y0 + y1) / 2, a: (r0 + r1) / 2 + 0.003, f: (r0 + r1) / 2 + 0.003 }, { y: y1, a: r1, f: r1 }, near && { y: y1 + 0.004, a: r1 - t * 0.6, f: r1 - t * 0.6 }] as (Hoop | false)[]).filter(q => !!q), near ? 2 : 1), { cols: n, hold: h })
  m.s.ink(inner); m.s.part++
  m.s.sweep(hoops(f, near ? [{ y: y1 + 0.002, a: r1 - t * 0.6, f: r1 - t * 0.6 }, { y: y1 - 0.035, a: r1 * 0.7, f: r1 * 0.7 }, { y: y1 - 0.05, a: 0.02, f: 0.02 }] : [{ y: y1, a: r1 * 0.99, f: r1 * 0.99 }, { y: y1 - 0.04, a: 0.02, f: 0.02 }]), { cols: n, hold: h, dim: () => 0 })
}

/**
 * A hand: a palm, a thumb and three fingers, a size too large. It is made open and flat; how it
 * holds, points or rests is up to its bones. Local directions: y to the fingertips, x to the
 * thumb, z out of the palm.
 */
export function hand(m: Making, i: 0 | 1, o: { long?: number; thick?: number; fingers?: number; wrist?: number } = {}): void {
  const { s, d, at } = m, k = d.hand, long = o.long ?? 1, fat = o.thick ?? 1, f = handFrame(d, i), H = B.hand + i, F = B.finger + i * 8
  s.ink(m.skin); s.as(20 + i, 0)
  // the wrist runs back into the sleeve, held by the arm there, so a hand can turn without coming loose
  const wrist = (p: V3): Hold => { const t = smooth(-0.075 * k, 0.005 * k, dot(sub(p, f.o), f.y)); return [B.fore + i, 1 - t, H, t] }
  const near = m.fine > 1, palm = s.sweep(hoops(f, ([
    { y: -(o.wrist ?? 0.12) * k, a: 0.026 * k * fat, f: 0.024 * k * fat }, near && { y: -0.03 * k, a: 0.026 * k * fat, f: 0.022 * k * fat, n: 2.2 }, { y: 0.006 * k, a: 0.032 * k * fat, f: 0.024 * k * fat, n: 2.4 }, { y: 0.045 * k, a: 0.047 * k * fat, f: 0.027 * k * fat, b: 0.024 * k * fat, n: 2.6 },
    { y: 0.080 * k, a: 0.048 * k * fat, f: 0.024 * k * fat, b: 0.023 * k * fat, n: 2.6 }, near && { y: 0.094 * k, a: 0.038 * k * fat, f: 0.014 * k * fat, b: 0.014 * k * fat, n: 2.4 }, { y: 0.097 * k, a: 0.001, f: 0.001 }] as (Hoop | false)[]).filter(h => !!h), near ? 2 : 1), { cols: cols(m, 6), hold: wrist })
  const grow = (n: number, from: V3, way: V3, l: number, r: number): void => {
    // the joint sits a little inside the palm, so a bent finger still fills its knuckle
    const a = F + n * 2, b = a + 1, p = (t: number): V3 => place(f, add(from, way, l * t)); at[a] = p(0); at[b] = p(0.52)
    const w = unit(sub(p(1), p(0))), hold = (q: V3): Hold => { const t = smooth(0.40, 0.64, dot(sub(q, at[a]!), w) / l); return [a, 1 - t, b, t] }
    s.as(20 + i, 1 + n)
    s.sweep(strand(near ? [{ p: p(0.18), a: r * 1.03 }, { p: p(0.52), a: r * 1.02 }, { p: p(0.86), a: r * 0.96 }, { p: p(1), a: r * 0.62 }, { p: p(1.045), a: 0.0012 }] : [{ p: p(0.16), a: r * 1.1 }, { p: p(0.54), a: r * 1.1 }, { p: p(0.94), a: r * 0.92 }, { p: p(1.05), a: 0.0012 }], f.z, near ? 2 : 1), { cols: near ? cols(m, 5) : 4, hold, root: { on: [palm], to: place(f, add(from, way, -r * 1.6)), rows: near ? 1 : 0, pull: 0.7 } })
  }
  const n = o.fingers ?? 3, r = 0.0185 * k * fat * (n > 3 ? 0.82 : 1), w = 0.034 * k * fat
  for (let q = 0; q < n; q++) { const t = n > 1 ? q / (n - 1) : 0.5, x = lerp(w, -w, t), L = [0.074, 0.082, 0.070, 0.06][n > 3 ? q : q]! * k * long; if (q < 3) grow(1 + q, [x, 0.076 * k, 0], unit([lerp(0.16, -0.16, t), 1, 0.05]), L, r) }
  grow(0, [0.028 * k * fat, 0.022 * k, 0.006 * k], unit([0.86, 0.62, 0.34]), 0.074 * k * lerp(1, long, 0.6), r * 1.08)
}
export function handFrame(d: Sizes, i: 0 | 1): Frame {
  const f = armFrame(d, i), y = f.y, o = add(f.o, y, d.arm[0] + d.arm[1]), z = unit(sub([-side(i), 0, 0], mul(y, dot([-side(i), 0, 0], y)))) // palms look at the thighs, thumbs to the front
  const x = i === 0 ? cross(z, y) : cross(y, z) // the right hand is the left one in a mirror
  return { o, x, y, z }
}

/** A shoe, heel to toe. It stands on the floor at y = 0; `out` turns the toes out. */
export function shoe(m: Making, i: 0 | 1, o: { long: number; wide: number; high: number; mat: string; sole?: string; out?: number; toe?: number; shaft?: number; shaftR?: number; cuff?: string }): void {
  const { s, d } = m, q = side(i), x = q * d.leg.x, z = d.leg.z, turn = q * (o.out ?? 0.25), way: V3 = [Math.sin(turn), 0, Math.cos(turn)], { long: L, wide: W, high: H } = o, toe = o.toe ?? 1.15
  const f = frame([x, 0, z], way, [0, 1, 0]), hold: Hold = [B.foot + i, 1], sole = 0.022, near = m.fine > 1
  const prof = (grow: number, low: number): Hoop[] => {
    const h = (y: number, a: number, top: number, n = 2.5): Hoop => ({ y: y * L, a: a * W + grow, z: (top * H + low) / 2, f: (top * H - low) / 2 + grow * 0.3, b: (top * H - low) / 2 + grow * 0.3, n })
    const all = [h(-0.34, 0.02, 0.3), h(-0.325, 0.62, 0.62), h(-0.22, 0.86, 0.92), h(-0.02, 0.86, 1.0), h(0.20, 0.96, 0.78), h(0.42, toe, 0.70 * lerp(1, toe, 0.7)), h(0.58, toe * 0.86, 0.52 * lerp(1, toe, 0.7)), h(0.655, toe * 0.4, 0.30), h(0.665, 0.02, 0.2)]
    return near ? all : [0, 1, 3, 5, 6, 8].map(i => all[i]!)
  }
  s.ink(o.mat); s.as(24 + i, 0)
  const flat = (lo: number, hi: number) => (p: V3): V3 => [p[0], clamp(p[1], lo, hi), p[2]]
  const body = s.sweep(hoops(f, prof(0, sole), near ? 2 : 1), { cols: near ? cols(m, 8) : 7, hold, shape: flat(sole * 0.9, 9) })
  s.ink(o.sole ?? 'hair'); s.as(26 + i, 0)
  s.sweep(hoops(f, prof(0.010, 0.0), near ? 2 : 1), { cols: near ? cols(m, 8) : 6, hold, shape: flat(0, sole + 0.004) })
  if (o.shaft) { // boots
    const r = o.shaftR ?? W * 0.84, g = frame([x, 0, z - 0.02], [0, 1, 0], way)
    s.ink(o.mat); s.as(24 + i, 1)
    const h2 = (p: V3): Hold => { const t = smooth(d.leg.ankle - 0.02, d.leg.ankle + 0.07, p[1]); return [B.foot + i, 1 - t, B.shin + i, t] }
    s.sweep(hoops(g, [{ y: H * 0.55, a: r * 0.98, f: r * 1.02, z: 0.004 }, { y: lerp(H, o.shaft, 0.4), a: r * 0.99, f: r * 1.02 }, { y: o.shaft, a: r * 1.14, f: r * 1.16 }], m.fine), { cols: near ? cols(m, 8) : 7, hold: h2 })
    if (o.cuff) s.ink(o.cuff); s.as(28 + i, 0)
    s.sweep(hoops(g, [{ y: o.shaft - 0.035, a: r * 1.12, f: r * 1.14, sharp: true }, { y: o.shaft - 0.035, a: r * 1.24, f: r * 1.26 }, { y: o.shaft + 0.012, a: r * 1.26, f: r * 1.28 }, { y: o.shaft + 0.018, a: r * 1.0, f: r * 1.0, sharp: true }, { y: o.shaft - 0.05, a: r * 0.8, f: r * 0.8 }].slice(near ? 0 : 1), near ? 2 : 1), { cols: near ? cols(m, 8) : 7, hold: h2 })
  }
  void body
}

/** A leg in a trouser or a stocking, from the hip down. */
export function leg(m: Making, i: 0 | 1, list: [number, number][], o: { cols?: number; uv?: [number, number, number, number] } = {}): Grid {
  const d = m.d, x = side(i) * d.leg.x, K = d.leg.knee, rows = hoops(frame([x, 0, d.leg.z], [0, 1, 0], [0, 0, 1]), list.map(([y, r]) => ({ y, a: r, f: r })), m.fine)
  const hold = (p: V3): Hold => { const t = (K - p[1]) / 0.07; if (t <= -1) return [B.thigh + i, 1]; if (t >= 1) return [B.shin + i, 1]; return t < 0 ? [B.thigh + i, smooth(0, 1, -t), B.knee + i, 1 - smooth(0, 1, -t)] : [B.knee + i, 1 - smooth(0, 1, t), B.shin + i, smooth(0, 1, t)] }
  return m.s.sweep(rows, { cols: cols(m, o.cols ?? 7), hold, uv: o.uv })
}

/** Which bones hold a point of the trunk: up the spine, out to the shoulders, and down into whatever swings below the waist. */
export function trunk(d: Sizes, o: { swing?: boolean; stiff?: number } = {}): (p: V3) => Hold {
  const span = (a: number, b: number, y: number): number => smooth(a, b, y), hinge = o.swing ?? true
  return p => {
    const y = p[1]
    if (hinge && y < d.swing) {
      const w = smooth(0, 0.07, d.swing - y), low = smooth(0.045, -0.045, y - (d.swing + d.shape[0]!.c[1]) / 2), a = (Math.atan2(p[0] / d.waist[0], (p[2] - d.hips[2]) / (p[2] > d.hips[2] ? d.waist[1] : d.waist[2])) / (Math.PI / 4) + 8) % 8, i = Math.floor(a) % 8, t = smooth(0, 1, a - Math.floor(a))
      const j = (i + 1) % 8; if (low > 0 && w >= 1) return low >= 1 ? [B.hem + i, 1 - t, B.hem + j, t] : [B.skirt + i, (1 - t) * (1 - low), B.skirt + j, t * (1 - low), B.hem + i, (1 - t) * low, B.hem + j, t * low]
      return w >= 1 ? [B.skirt + i, 1 - t, B.skirt + j, t] : [B.hips, 1 - w, B.skirt + i, (1 - t) * w, B.skirt + j, t * w]
    }
    if (y < d.belly[1]) { const t = span(d.hips[1] - 0.02, d.belly[1] + 0.06, y); return [B.hips, 1 - t, B.belly, t] }
    const c = span(d.belly[1] + 0.0, d.chest[1] + 0.02, y), n = span(d.neck[1] - 0.05, d.neck[1] + 0.10, y) * 0.75, s = span(d.shoulder[0] * 0.42, d.shoulder[0] * 0.95, Math.abs(p[0])) * span(d.shoulder[1] - 0.24, d.shoulder[1] - 0.02, y)
    if (c < 1) return s > 0.01 ? [B.belly, (1 - c) * (1 - s), B.chest, c * (1 - s), B.clav + (p[0] > 0 ? 0 : 1), s] : [B.belly, 1 - c, B.chest, c]
    const o2: Hold = [B.chest, (1 - n) * (1 - s)]; if (n > 0) o2.push(B.neck, n * (1 - s)); if (s > 0) o2.push(B.clav + (p[0] > 0 ? 0 : 1), s); return o2
  }
}

/** A nose, in head sizes from the middle of the head: how high, how far its ridge stands out of the face, how thick. The first place lies under the skin, so it grows out of the brow. */
export interface Nose { path: [y: number, out: number, r: number][]; wide?: number }

/** The head itself. The drawing on it needs to know where on the face a point is: across and up from between the eyes, in head sizes. */
export function head(m: Making, list: Hoop[], o: { nose: Nose; ears?: number; neck?: [number, number]; cols?: number }): { face: Grid } {
  const { s, d } = m, C = d.skull, f = frame(C, [0, 1, 0], [0, 0, 1]), hold: Hold = [B.head, 1], w = d.face, ey = C[1] + d.eyes
  if (o.neck) { s.ink(m.skin); s.as(3, 1); s.sweep(hoops(frame(add(d.neck, [0, -0.04, -0.01]), sub(add(C, [0, 0, -0.02]), d.neck), [0, 0, 1]), [{ y: 0, a: o.neck[0] * 1.15, f: o.neck[0] * 1.1 }, { y: 0.06, a: o.neck[0], f: o.neck[0] }, { y: o.neck[1], a: o.neck[0] * 1.02, f: o.neck[0] }], 1), { cols: cols(m, 7), hold: p => { const t = smooth(d.neck[1] - 0.02, d.head[1] + 0.03, p[1]); return [B.neck, 1 - t, B.head, t] }, dim: () => 0 }) }
  s.ink(m.skin, FP.face); s.as(3, 0); s.size = [w, w]
  const v0 = s.n, g = s.sweep(hoops(f, list, m.fine), { cols: cols(m, o.cols ?? 12), hold })
  // distances on the drawing are measured along the skin, so nothing gets squeezed towards the ears
  for (let v = v0; v < s.n; v++) { const x = s.p[v * 3]! - C[0], z = s.p[v * 3 + 2]! - C[2]; s.uv[v * 2] = Math.atan2(x, z) * Math.max(0.6 * w, Math.min(w, Math.hypot(x, z) * 1.02)) / w; s.uv[v * 2 + 1] = (s.p[v * 3 + 1]! - ey) / w }
  // the nose comes out from between the eyes, thin first, and is thickest at its end
  const n = o.nose; s.ink(m.skin); s.as(3, 2)
  const way = n.path.map(([y, out, r]) => { const h = s.hit([g], [C[0], C[1] + y * w, C[2] + 1], [0, 0, -1])!; return { p: [C[0], C[1] + y * w, h.p[2] + (out - r) * w] as V3, a: r * w * (n.wide ?? 1), f: r * w } }), end = way[way.length - 1]!, t = unit(sub(end.p, way[way.length - 2]!.p))
  s.sweep(strand([...way, { p: add(end.p, t, end.f * 0.62), a: end.a * 0.76, f: end.f * 0.76 }, { p: add(end.p, t, end.f * 0.98), a: 0.001 }], [0, 0, 1], m.fine > 1 ? 2 : 1), { cols: cols(m, 7), hold })
  d.nose = [n.path[n.path.length - 1]![0] - n.path[n.path.length - 1]![2] * 0.8 - d.eyes / w, n.path[n.path.length - 1]![2] * (n.wide ?? 1)]
  if (o.ears) for (const q of [1, -1]) {
    const e = o.ears; s.ink(m.skin); s.as(4, q > 0 ? 0 : 1)
    const h = s.hit([g], [C[0] + q * 1, C[1] - 0.005, C[2] - 0.03], [-q, 0, 0]); if (!h) continue
    s.sweep(strand([{ p: add(h.p, [q * e * 0.35, 0, -e * 0.12]), a: e * 0.40, f: e * 0.72, b: e * 0.80 }, { p: add(h.p, [q * e * 0.62, e * 0.03, -e * 0.30]), a: e * 0.34, f: e * 0.80, b: e * 0.86 }, { p: add(h.p, [q * e * 0.80, e * 0.04, -e * 0.42]), a: e * 0.10, f: e * 0.45, b: e * 0.5 }, { p: add(h.p, [q * e * 0.82, e * 0.04, -e * 0.43]), a: 0.001 }], [0, 1, 0], m.fine > 1 ? 2 : 1), { cols: cols(m, 6), hold, root: { on: [g], to: add(h.p, [-q * 0.04, 0, 0]), rows: 1, pull: 0.6 } })
  }
  return { face: g }
}
// ---------------------------------------------------------------- small things laid on clothes
/** Put a drawing on whatever is made next. It is drawn once and shared by everybody who wears it. */
export function drawn(m: Making, name: string, w: number, h: number, draw: (p: Paper) => void): void { const g = m.sheets.get(name, w, h, draw); m.s.sheet = g.i; m.s.size = g.size }
/** How far along a sweep a height is, at one place round it. */
export function along(m: Making, g: Grid, u: number, y: number): number {
  let lo = 0, hi = 1; const up = m.s.on(g, u, 1).p[1] > m.s.on(g, u, 0).p[1]
  for (let i = 0; i < 14; i++) { const q = (lo + hi) / 2; if (m.s.on(g, u, q).p[1] < y === up) lo = q; else hi = q }
  return (lo + hi) / 2
}
/** A button, a stud, an eye of a toy: a small dome on a surface. */
export function button(m: Making, g: Grid, u: number, y: number, r: number, mat: string, o: { high?: number; cols?: number; part?: number } = {}): void {
  const t = m.s.on(g, u, along(m, g, u, y), 0), f = frame(t.p, t.n, [0, 1, 0]), h = o.high ?? r * 0.55; m.s.ink(mat); m.s.as(30, o.part ?? 0)
  m.s.sweep(hoops(f, m.fine > 1 ? [{ y: -0.01, a: r, f: r, sharp: true }, { y: h * 0.6, a: r, f: r }, { y: h, a: r * 0.62, f: r * 0.62 }, { y: h * 1.05, a: 0.001, f: 0.001 }] : [{ y: -0.004, a: r * 1.04, f: r * 1.04 }, { y: h * 0.8, a: r * 0.8, f: r * 0.8 }, { y: h, a: 0.001, f: 0.001 }]), { cols: m.fine > 1 ? cols(m, o.cols ?? 7) : 6, hold: t.hold })
}
/** A piece of cloth laid on another: between two places round it and two heights. */
export function patch(m: Making, g: Grid, u0: number, u1: number, y0: number, y1: number, o: { cols?: number; rows?: number; off?: number | ((a: number, b: number) => number); round?: number; bow?: number; uv?: [number, number, number, number]; lean?: number; /** 1: it runs to a point below */ point?: number } = {}): Grid {
  const w = (u1 - u0) / 2, mid = (u0 + u1) / 2, R = o.round ?? 0
  const at = (a: number, b: number): [number, number] => { // b runs from the bottom up; round corners below
    const k = (R ? 1 - Math.pow(Math.max(0, 1 - b / R), 2.2) * 0.42 : 1) * lerp(1, 0.04 + 0.96 * b, o.point ?? 0), x = (a * 2 - 1) * w * k, u = mid + x + (o.lean ?? 0) * (b - 0.5), y = lerp(y0, y1, b) - (o.bow ?? 0) * (1 - (a * 2 - 1) ** 2) * (1 - b)
    return [u, along(m, g, u, y)]
  }
  // its lines fall on the lines of the cloth below, so no corner of that ever comes through
  const lines = (least: number, inside: number[]): number[] => { let l = [0, ...inside.filter(t => t > 0.04 && t < 0.96).sort((p, q) => p - q), 1]; while (l.length <= least) { let k = 0; l.forEach((t, i) => { if (i && t - l[i - 1]! > l[k + 1]! - l[k]!) k = i - 1 }); l = [...l.slice(0, k + 1), (l[k]! + l[k + 1]!) / 2, ...l.slice(k + 1)] } return l }
  const C = g.cols - 1, across = Array.from({ length: Math.ceil((u1 - u0) * C) + 1 }, (_, i) => ((Math.ceil(u0 * C - 1e-6) + i) / C - u0) / (u1 - u0)), up = Array.from({ length: g.rows }, (_, r) => (m.s.on(g, mid, r / (g.rows - 1)).p[1] - y0) / (y1 - y0))
  return m.s.lay(g, at, lines(Math.min(o.cols ?? 3, m.fine > 1 ? 99 : 4), across), lines(o.rows ?? 3, up), o.off ?? 0.012, { uv: o.uv })
}
/** Where a hand holds things: up towards the thumb, front out of the palm. */
export function grip(m: Making, i: 0 | 1): Frame { const f = handFrame(m.d, i), k = m.d.hand; return frame(place(f, [0, 0.062 * k, 0.034 * k]), f.x, f.z) }
