/**
 * Clothes that go on top of a coat or under it: trousers with real hips, collars, aprons, belts,
 * shawls, straps. Everything is laid on the garment below it, so it moves with it and never sinks in.
 */
import { Vector3 } from 'three'
import { blend, Cage, HARD, type Look, type P3, type Wt } from './cage'
import { legW, PAT, type Limb, type Maker, type Torso } from './parts'
import { arm, CHEST, CLAV, FOOT, HIPH, HIPS, leg, NECK, SHIN, SHO, THIGH, type Side } from './rig'
import { along, bump, clamp, hill, lerp, ringPoint, Sheet, SHRINK, smooth, stroke, type Ring } from './sheet'

const TAU = Math.PI * 2

// ---------------------------------------------------------------- trousers

export interface TrouserSpec {
  /** the waist, hidden under the shirt, and the widest place */
  waist: Ring; hip: Ring
  /** where the legs part */
  crotch: number
  /** along the leg: 0 hip, 1 knee, 2 ankle; half width, half depth, pushed out and forward */
  rings: { t: number; w: number; d?: number; x?: number; z?: number }[]
  look: Look; uv?: number
}
/** One waist that parts into two legs. The crotch is a single point both legs share, so hips bend like hips. */
export function trousers(m: Maker, o: TrouserSpec): [Limb, Limb] {
  const { rig } = m, c = new Cage(), g12 = 1 / SHRINK(12), g8 = 1 / SHRINK(8), hh = (s: Side): Wt => [leg(s, HIPH), 1], H: Wt = [HIPS, 1]
  const ring = (r: Ring, w: (a: number) => Wt): number[] => Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * TAU, p = ringPoint(r, a, g12); return c.v(p[0], p[1], p[2], w(a)) })
  const near = (a: number, k: number): Wt => { const s: Side = Math.sin(a) > 0 ? 1 : 0, f = Math.abs(Math.sin(a)) * k; return blend([H, 1 - f], [hh(s), f]) }
  const split: Ring = { ...o.hip, y: lerp(o.crotch, o.hip.y, 0.42), w: o.hip.w * 1.0, up: a => -0.55 * (o.hip.y - o.crotch) * (1 - Math.abs(Math.sin(a))) ** 1.5 }
  const P0 = ring(split, a => near(a, 0.72)), P1 = ring(o.hip, a => near(a, 0.3)), P2 = ring(o.waist, () => H)
  for (const k of [0, 6]) c.follow(P0[k]!, blend([H, 0.6], [hh(0), 0.2], [hh(1), 0.2]))
  const X = c.v(0, o.crotch - 0.012, (o.hip.z ?? 0) + (o.hip.f - o.hip.b) * 0.3, blend([H, 0.3], [hh(0), 0.35], [hh(1), 0.35])), u = o.uv ?? 0.07
  c.loft([P0, P1, P2], { look: o.look, uv: (r, k) => [k * u * 1.2, 1 + r * 0.1] })
  const R = [...o.rings].reverse()
  return ([0, 1] as Side[]).map(s => {
    const A = rig.rest[leg(s, THIGH)]!, K = rig.rest[leg(s, SHIN)]!, F = rig.rest[leg(s, FOOT)]!, sg = s ? 1 : -1, ang = (k: number): number => ((s ? k - 1 : k + 3) / 8) * TAU
    const top = s ? [P0[0]!, P0[1]!, P0[2]!, P0[3]!, P0[4]!, P0[5]!, P0[6]!, X] : [P0[6]!, P0[7]!, P0[8]!, P0[9]!, P0[10]!, P0[11]!, P0[0]!, X]
    const rows = R.map(q => Array.from({ length: 8 }, (_, k) => { const a = ang(k), p = q.t <= 1 ? new Vector3().lerpVectors(A, K, q.t) : new Vector3().lerpVectors(K, F, q.t - 1); return c.v(p.x + sg * (q.x ?? 0) + Math.sin(a) * q.w * g8, p.y, p.z + (q.z ?? 0) + Math.cos(a) * (q.d ?? q.w) * g8, legW(s, q.t)) }))
    c.loft([...rows, top], { look: o.look, uv: (r, k) => [k * u, r * 0.12] }); c.crease(rows[0]!, 2)
    // the same leg as a sheet, first column in front, last row at the crotch
    const all = [...rows, top], sh = new Sheet(all.length, 8, true, (r, k) => { const i = all[r]![(k + (s ? 1 : 5)) % 8]!; return { p: c.at(i), w: c.weights(i) } })
    if (s) c.into(m.skin, m.fine.limb)
    return { sheet: sh, at: all }
  }) as [Limb, Limb]
}

// ---------------------------------------------------------------- lying on a coat

/** A ribbon lying on a sheet along a line: a strap, a tie, the edge of a lapel. */
export function ribbon(m: Maker, on: Sheet, path: readonly (readonly [number, number])[], wide: number | ((t: number) => number), thick: number, look: Look, o: { n?: number; off?: number; level?: number } = {}): Sheet {
  const pt = along(path), n = o.n ?? 10, W = typeof wide === 'number' ? () => wide : wide, q = Array.from({ length: n }, (_, i) => on.at(...pt(i / (n - 1)), o.off ?? 0)), c = new Cage()
  const sh = new Sheet(n, 4, false, (r, k) => {
    const a = q[r]!, d = new Vector3().subVectors(q[Math.min(n - 1, r + 1)]!.p, q[Math.max(0, r - 1)]!.p).normalize(), s = new Vector3().crossVectors(d, a.n).normalize(), w = W(r / (n - 1)) * 0.5, x = [-1, -0.86, 0.86, 1][k]! * w, h = k === 0 || k === 3 ? -0.002 : thick
    return { p: [a.p.x + s.x * x + a.n.x * h, a.p.y + s.y * x + a.n.y * h, a.p.z + s.z * x + a.n.z * h], w: a.w }
  })
  sh.into(c, { look, uv: (r, k) => [k * 0.03, r * 0.05] }); c.into(m.skin, o.level ?? m.fine.limb)
  return sh
}
/** The strip the buttons sit on. */
export function placket(m: Maker, T: Torso, r0: number, r1: number, wide: number, look: Look, o: { c?: number; n?: number; thick?: number } = {}): Sheet {
  const n = o.n ?? 6, c = new Cage(), at = o.c ?? 0, h = wide / 2, sh = T.sheet.over(n, 4, (i, k) => ({ r: lerp(r0, r1, i / (n - 1)), c: at + lerp(-h, h, k / 3) + 0.04 * Math.sin(i * 1.3), off: k === 0 || k === 3 ? 0.003 : o.thick ?? 0.015 }))
  sh.into(c, { look }); c.into(m.skin, m.fine.limb); return sh
}
/** What shows between the lapels: whatever is worn below. */
export function vee(m: Maker, T: Torso, low: number, wide: number, look: Look, o: { top?: number; off?: number } = {}): Sheet {
  const n = 5, c = new Cage(), top = o.top ?? 8, sh = T.sheet.over(n, 3, (i, k) => { const t = i / (n - 1); return { r: lerp(low, top, t), c: (k - 1) * (0.04 + wide * t ** 0.8), off: o.off ?? 0.004 } }), at = sh.into(c, { look, uv: (r, k) => [k * 0.06, r * 0.06] })
  for (const k of [0, 2]) c.crease(at.map(r => r[k]!), 2, true)
  c.into(m.skin, m.fine.limb); return sh
}
/** Two lapels folded back from the opening, with the notch that makes them lapels. */
export function lapels(m: Maker, T: Torso, low: number, wide: number, look: Look, o: { top?: number; open?: number; notch?: number; thick?: number } = {}): void {
  const top = o.top ?? 7.7, open = o.open ?? 1.1, notch = o.notch ?? 0.66
  for (const s of [-1, 1]) {
    const n = 6, c = new Cage(), sh = T.sheet.over(n, 4, (i, k) => {
      const t = [0, 0.22, 0.45, notch, notch + 0.04, 1][i]!, r = lerp(low, top, t), edge = open * t ** 0.8, w = i === n - 1 ? wide * 0.62 : t <= notch ? wide * Math.min(1, t / notch) ** 0.75 : wide * 0.66, u = k / 3, q = edge - 0.05 + (w + 0.05) * u
      return { r: r + (i === 3 ? 0.18 * u : 0), c: s * q, off: k === 0 ? 0.006 : k === 3 ? 0.012 : (o.thick ?? 0.018) }
    }), at = sh.into(c, { look, flip: s < 0, uv: (r, k) => [k * 0.05, r * 0.07] })
    c.crease(at.map(r => r[3]!), 3, true); c.crease(at.map(r => r[0]!), 2, true); c.into(m.skin, m.fine.limb)
  }
}
/** A collar that stands up round the neck, open in front. */
export function standCollar(m: Maker, T: Torso, h: number, look: Look, o: { from?: number; flare?: number; open?: number; dip?: number; thick?: number; inside?: Look; back?: number } = {}): Sheet {
  const from = o.from ?? 7.5, fl = o.flare ?? 0.03, th = o.thick ?? 0.012, op = o.open ?? 0.6, c = new Cage()
  const sh = new Sheet(5, 13, false, (r, k) => {
    const a = op * 0.5 + ((TAU - op) * k) / 12, q = T.sheet.at(from, (a / TAU) * 12, 0.004), away = new Vector3(q.n.x, 0, q.n.z).normalize(), back = 0.5 - 0.5 * Math.cos(a), H = h * (1 + (o.back ?? 0) * back) - (o.dip ?? 0.25) * h * (1 - back) ** 2
    const y = [0, 0.55, 1, 0.94, 0.1][r]! * H, f = [0.004, 0.45, 1, 0.92, 0.1][r]! * fl + [th, th, th * 0.6, -th * 0.6, -th][r]!
    return { p: [q.p.x + away.x * f, q.p.y + y, q.p.z + away.z * f], w: r === 0 ? q.w : blend([q.w, 0.6], [[NECK, 1], 0.4]) }
  }), at = sh.into(c, { look: r => (r >= 2 && o.inside ? o.inside : look), uv: (r, k) => [k * 0.05, r * 0.05] })
  c.crease(at[2]!, 2, true); c.crease(at.map(r => r[0]!), 2, true); c.crease(at.map(r => r[12]!), 2, true); c.into(m.skin, m.fine.limb); return sh
}
/** A shirt collar: folded over, two points in front. */
export function shirtCollar(m: Maker, T: Torso, look: Look, o: { from?: number; h?: number; point?: number; spread?: number; out?: number } = {}): void {
  const from = o.from ?? 7.6, h = o.h ?? 0.04, pt = o.point ?? 0.075, sp = o.spread ?? 0.5, c = new Cage()
  const sh = new Sheet(4, 13, false, (r, k) => {
    const u = k / 12, e = Math.min(u, 1 - u) * 12, a = 0.10 + (TAU - 0.20) * u + (e < 1 ? 0 : 0), tip = Math.max(0, 1 - Math.abs(e - sp * 2) / 1.6), q = T.sheet.at(from - [0.62 + tip * pt * 9, 0.3, 0, 0][r]! * (e < 0.5 ? 0.35 : 1), (a / TAU) * 12, 0.004), away = new Vector3(q.n.x, q.n.y * 0.4, q.n.z).normalize(), f = [0.016, 0.020, 0.012, -0.006][r]! + (o.out ?? 0)
    return { p: [q.p.x + away.x * f, q.p.y + [0, h * 0.75, h, h * 0.3][r]!, q.p.z + away.z * f], w: blend([q.w, 0.75], [[NECK, 1], 0.25]) }
  }), at = sh.into(c, { look, uv: (r, k) => [k * 0.05, r * 0.05] })
  c.crease(at[0]!, 3, true); c.crease(at.map(r => r[0]!), 3, true); c.crease(at.map(r => r[12]!), 3, true); c.into(m.skin, m.fine.limb)
}

/** A belt or a waistband: a flat ring standing off a little. */
export function belt(m: Maker, on: Sheet, r: number, wide: number, thick: number, look: Look, o: { slope?: number; c?: number } = {}): Sheet {
  const c = new Cage(), sh = on.over(4, on.cols, (i, k) => ({ r: r + [-0.5, -0.42, 0.42, 0.5][i]! * wide + (o.slope ?? 0) * Math.cos((k / on.cols) * TAU), c: k, off: i === 0 || i === 3 ? -0.003 : thick }), true)
  sh.into(c, { look, uv: (q, k) => [k * 0.08, q * 0.03] }); c.into(m.skin, m.fine.limb); return sh
}

export interface ApronSpec {
  /** rows: lower edge, waist, top of the bib (leave out for an apron that starts at the waist) */
  low: number; waist: number; bib?: number
  /** half widths in columns: at the hem, at the waist, of the bib */
  hem: number; mid: number; top?: number
  look: Look; edge?: Look; thick?: number; scallop?: number
}
/** An apron laid over a dress or a coat, tied at the back. */
export function apron(m: Maker, T: Torso, o: ApronSpec): Sheet {
  const c = new Cage(), th = o.thick ?? 0.016, bib = o.bib !== undefined, rows = bib ? [0, 0.03, 0.15, 0.55, 0.97, 1.05, 1.5, 1.96, 2] : [0, 0.03, 0.15, 0.55, 1], U = [-1, -0.965, -0.66, -0.33, 0, 0.33, 0.66, 0.965, 1], C = U.length
  const place = (t: number, u: number): { r: number; c: number } => {
    const r = t <= 1 ? lerp(o.low, o.waist, t) : lerp(o.waist, o.bib ?? 0, t - 1), w = t <= 1 ? lerp(o.hem, o.mid, smooth(0, 1, t)) : lerp(Math.min(o.mid, (o.top ?? 1.2) * 1.12), o.top ?? 1.2, clamp((t - 1) * 1.4))
    return { r: r + (t < 0.2 ? 0.5 * Math.abs(u) ** 3 * (1 - t * 5) + (o.scallop ?? 0) * Math.cos(u * 9) * (1 - t * 5) : 0), c: u * w }
  }
  const sh = T.sheet.over(rows.length, C, (i, k) => { const t = rows[i]!, u = U[k]!, q = place(t, u), rim = i === 0 || i === rows.length - 1 || k === 0 || k === C - 1; return { r: q.r, c: q.c, off: rim ? -0.006 : th + (t < 0.6 ? 0.008 * Math.cos(u * 8) : 0) } })
  const at = sh.into(c, { look: r => (o.edge && r <= 1 ? o.edge : o.look), uv: (r, k) => [k * 0.075, r * 0.09] })
  c.crease(at[1]!.slice(1, -1), 2, true); for (const k of [1, C - 2]) c.crease(at.slice(1, -1).map(r => r[k]!), 2, true); if (bib) c.crease(at[4]!.slice(1, -1), 2, true)
  c.into(m.skin, m.fine.body)
  return sh
}
/** Strings round the waist and a bow behind. */
export function bow(m: Maker, T: Torso, r: number, look: Look, size = 1): void {
  belt(m, T.sheet, r, 0.42, 0.026, look)
  const q = T.sheet.at(r, 6, 0.028), k = size * 0.1
  for (const s of [-1, 1]) {
    loop(m, q.p, [s * 0.9, 0.35, -0.3], [s * 1.0, -0.15, -0.5], k * 1.2, k * 0.55, q.w, look)
    const c = new Cage(), p = (x: number, y: number, z: number): number => c.v(q.p.x + s * x * k, q.p.y + y * k, q.p.z + z * k - 0.01, q.w), A = [p(0, 0, 0), p(0.35, 0.05, -0.1)], B = [p(0.25, -1.0, -0.25), p(0.85, -0.9, -0.25)], C = [p(0.35, -2.1, -0.15), p(1.1, -1.9, -0.15)]
    c.loft([C, B, A], { look, open: true, flip: s > 0 }); c.crease(C, HARD, true); c.into(m.skin, m.fine.limb)
  }
}
/** One loop of a bow: a fat leaf. */
function loop(m: Maker, at: Vector3, dir: P3, _up: P3, long: number, wide: number, w: Wt, look: Look): void {
  const d = new Vector3(...dir).normalize(), y = new Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize(), z = new Vector3().crossVectors(d, y), c = new Cage(), ring = (t: number, h: number, th: number): number[] => [[0, th], [h, 0], [0, -th], [-h, 0]].map(([a, b]) => c.v(at.x + d.x * long * t + y.x * a! + z.x * b!, at.y + d.y * long * t + y.y * a! + z.y * b!, at.z + d.z * long * t + y.z * a! + z.z * b!, w))
  const r = [ring(0, wide * 0.25, 0.012), ring(0.4, wide * 1.0, 0.022), ring(0.8, wide * 1.15, 0.024), ring(1.05, wide * 0.7, 0.014)]
  c.loft(r, { look }); c.cap(r[3]!, look); c.into(m.skin, m.fine.limb)
}

/** A leather pouch hanging from a belt: a soft box with a flap and a stud. `at` its upper edge, `out` the way it faces. */
export function pouch(m: Maker, at: Vector3, out: Vector3, wide: number, tall: number, deep: number, look: Look, stud: Look, w: Wt = [HIPS, 1]): Cage {
  const n = out.clone().normalize(), x = new Vector3().crossVectors(new Vector3(0, 1, 0), n).normalize(), c = new Cage(), P = (a: number, y: number, d: number): number => { const p = at.clone().addScaledVector(x, a * wide).addScaledVector(n, d * deep); return c.v(p.x, p.y + y * tall, p.z, w) }
  const ring = (y: number, a: number, f: number, b: number): number[] => [P(0, y, f), P(a * 0.8, y, f * 0.9), P(a, y, (f + b) / 2), P(a * 0.8, y, b), P(0, y, b), P(-a * 0.8, y, b), P(-a, y, (f + b) / 2), P(-a * 0.8, y, f * 0.9)]
  const R = [ring(-1, 0.80, 0.8, 0), ring(-0.80, 1.0, 1.25, -0.1), ring(-0.4, 1.02, 1.3, -0.1), ring(0, 0.92, 1.0, 0)]
  c.loft(R, { look, flip: false }); c.cap(R[0]!, look, { flip: true }); c.cap(R[3]!, look); c.crease(R[3]!, 2); c.into(m.skin, m.fine.limb)
  const f = new Cage(), Q = (a: number, y: number, d: number): number => { const p = at.clone().addScaledVector(x, a * wide).addScaledVector(n, d * deep); return f.v(p.x, p.y + y * tall, p.z, w) }, F = [[-1.0, 0.0], [-0.55, 0.0], [0, 0], [0.55, 0], [1, 0]].map(([a]) => a!)
  const rows = [F.map(a => Q(a * 0.7, -0.52 + 0.10 * a * a, 1.50)), F.map(a => Q(a * 1.02, -0.40, 1.46 - 0.3 * a * a)), F.map(a => Q(a * 1.04, 0.02, 1.16 - 0.2 * a * a)), F.map(a => Q(a * 1.0, 0.07, 0.3)), F.map(a => Q(a * 0.95, 0.03, -0.1))]
  f.loft(rows, { look: m.again(look), open: true }); f.crease(rows[0]!, 2, true); f.into(m.skin, m.fine.limb)
  const s = new Cage(), q = at.clone().addScaledVector(n, 1.52 * deep), b = (r: number, d: number): number[] => Array.from({ length: 6 }, (_, i) => { const t = (i / 6) * TAU, p = q.clone().addScaledVector(x, Math.cos(t) * r).addScaledVector(n, d); return s.v(p.x, p.y - 0.36 * tall + Math.sin(t) * r, p.z, w) }), A = b(0.015, -0.004), B = b(0.013, 0.007)
  s.loft([A, B], { look: stud }); s.cap(B, stud); s.into(m.skin, m.fine.limb)
  return c
}

/** A shawl: lies on the shoulders and goes up with them, with a point behind and two ends crossed in front. */
export function shawl(m: Maker, T: Torso, look: Look, o: { edge?: Look; long?: number; back?: number; pin?: Look; off?: number } = {}): Sheet {
  const L = o.long ?? 1.5, B = o.back ?? 1.6, off = o.off ?? 0.035, side = (a: number): number => Math.abs(Math.sin(a))
  const c = new Cage(), low = (a: number): number => T.hole + 1.35 - L * bump(a, 0, 1.0) * 0.75 - B * bump(a, Math.PI, 1.35)
  const S = T.sheet, sh = new Sheet(6, 12, true, (r, k) => {
    const a = (k / 12) * TAU, t = [0, 0.06, 0.4, 0.75, 1, 1.06][r]!, row = lerp(low(a), 8.0, t), q = S.at(Math.min(8, row), k, off * (r === 0 ? 0.2 : 1) * (1 - 0.35 * t)), s: Side = Math.sin(a) > 0 ? 1 : 0, out = side(a) ** 2 * (1 - t)
    // over the arm it stands out and follows the shoulder
    const x = Math.sin(a) * 0.05 * out, w = blend([q.w, 1 - 0.6 * out], [[arm(s, CLAV), 1], 0.3 * out], [[arm(s, SHO), 1], 0.3 * out])
    return { p: [q.p.x + x, q.p.y - 0.012 * out, q.p.z], w: r > 3 ? blend([[CHEST, 1], 0.7], [[NECK, 1], 0.3]) : w }
  }), at = sh.into(c, { look: r => (r <= 1 && o.edge ? o.edge : look), uv: (r, k) => [k * 0.12, r * 0.1] })
  c.crease(at[1]!, 2); c.into(m.skin, m.fine.body)
  for (const p of [[[1.3, 0.35], [2.4, 1.1], [3.6, 1.9]], [[1.3, 11.6], [2.4, 10.9], [3.6, 10.1]], [[1.2, 5.6], [2.3, 5.0], [3.8, 4.4]]] as [number, number][][]) stroke(m.skin, sh, p, 0.009, m.line(look))
  if (o.pin) { const q = sh.at(2.2, 0, 0.006), b = new Cage(), ring = (r: number, h: number): number[] => Array.from({ length: 6 }, (_, i) => { const t = (i / 6) * TAU, p = q.p.clone().addScaledVector(q.u, Math.cos(t) * r).addScaledVector(q.v, Math.sin(t) * r).addScaledVector(q.n, h); return b.v(p.x, p.y, p.z, q.w) }), A = ring(0.036, -0.004), C = ring(0.034, 0.014); b.loft([A, C], { look: o.pin }); b.cap(C, o.pin); b.into(m.skin, m.fine.limb) }
  return sh
}

/** A strap from one shoulder to the other hip, all the way round, and what hangs on it. */
export function strap(m: Maker, T: Torso, s: Side, look: Look, wide = 0.045): void {
  const f = (c: number): number => (s ? c : 12 - c), g = (c: number): number => (s ? c : 12 - c)
  ribbon(m, T.sheet, [[7.6, f(10.9)], [6.4, f(11.4)], [5.2, f(12.4)], [4.1, f(13.6)], [3.1, f(14.6)]].map(([r, c]) => [r!, c!] as const), wide, 0.012, look, { n: 7 })
  ribbon(m, T.sheet, [[7.6, g(9.4)], [6.4, g(7.9)], [5.2, g(6.4)], [4.1, g(5.2)], [3.1, g(3.6)]].map(([r, c]) => [r!, c!] as const), wide, 0.012, look, { n: 7 })
}

export { bump, clamp, hill, lerp, PAT, smooth }
