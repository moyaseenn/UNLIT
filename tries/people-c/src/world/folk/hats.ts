/**
 * Hair, beards and hats: big simple shapes first, a few cut-in strands after. All of it sits on the
 * skull and leaves the face free: a brim starts above the brows and tips backwards.
 * Numbers are in half heads, seen from the middle of the head.
 */
import { Quaternion, Vector3 } from 'three'
import type { V3 } from '../pen'
import { blend, Cage, type Look, type P3, type Wt } from './cage'
import { colOf, rowOf, type Head, type Maker } from './parts'
import { HEAD, JAW } from './rig'
import { along, bump, clamp, hill, lerp, Sheet, SHRINK, smooth, stroke, wrap } from './sheet'
import { band, dip, type Along } from './wear'

const TAU = Math.PI * 2
const ON: Wt = [HEAD, 1]

// ---------------------------------------------------------------- a place on a hat, wherever the hat sits
/** A little space of its own on the head: tipped back, leaning, pushed about. */
export class Seat {
  readonly o: Vector3; readonly q: Quaternion
  constructor(readonly H: Head, x: number, y: number, z: number, back = 0, lean = 0, turn = 0, readonly k = 1) { this.o = new Vector3(H.c.x + x * H.w, H.c.y + y * H.h, H.c.z + z * H.d); this.q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -back)).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -lean)) }
  p(x: number, y: number, z: number): P3 { const v = new Vector3(x * this.H.w * this.k, y * this.H.h * this.k, z * this.H.d * this.k).applyQuaternion(this.q).add(this.o); return [v.x, v.y, v.z] }
  at(x: number, y: number, z: number): Vector3 { return new Vector3(...this.p(x, y, z)) }
}
/** One ring of a hat: height, half width, how far forward, how far back, and how it wobbles. */
export interface Hoop2 { y: number; w: number; f?: number; b?: number; z?: number; x?: number; look?: Look; up?: (a: number) => number; out?: (a: number) => number }
/** Rings from below upwards, closed on top. */
export function crown(m: Maker, S: Seat, rings: Hoop2[], look: Look, o: { cols?: number; crease?: number[]; lift?: number; open?: boolean; wt?: Wt; level?: number; uv?: (r: number, c: number) => readonly [number, number] } = {}): Sheet {
  const n = o.cols ?? 12, g = 1 / SHRINK(n), c = new Cage(), wt = o.wt ?? ON
  const sh = new Sheet(rings.length, n, true, (r, k) => { const q = rings[r]!, a = (k / n) * TAU, s = Math.sin(a), e = Math.cos(a), out = 1 + (q.out?.(a) ?? 0); return { p: S.p((q.x ?? 0) + s * q.w * g * out, q.y + (q.up?.(a) ?? 0), (q.z ?? 0) + e * (e > 0 ? q.f ?? q.w : q.b ?? q.w) * g * out), w: wt } })
  const at = sh.into(c, { look: r => rings[r]!.look ?? look, uv: o.uv ?? ((r, k) => [k * 0.1, r * 0.08]) }); for (const r of o.crease ?? []) c.crease(at[r]!, 2)
  if (!o.open) { const top = at[at.length - 1]!, u = new Vector3(0, 1, 0).applyQuaternion(S.q); c.cap(top, rings[rings.length - 2]!.look ?? look, { from: 11, dir: [u.x, u.y, u.z], lift: (o.lift ?? 0.06) * S.H.h }) }
  c.into(m.skin, o.level ?? m.fine.hair); return sh
}
/** The peak of a cap: a half moon sticking out in front. */
export function peak(m: Maker, S: Seat, look: Look, o: { y: number; w: number; f: number; long: number; drop?: number; span?: number; thick?: number; turn?: number }): void {
  const n = 7, c = new Cage(), sp = o.span ?? 1.05, th = o.thick ?? 0.05, rows = [[0, 0], [0.55, 0.25], [1, 1], [1, 1], [0.55, 0.25], [0, 0]] as const
  const sh = new Sheet(6, n, false, (r, k) => { const u = (k / (n - 1)) * 2 - 1, a = u * sp + (o.turn ?? 0), [t, d] = rows[r]!, far = o.long * Math.sqrt(Math.max(0.02, 1 - u * u)) * t; return { p: S.p(Math.sin(a) * (o.w + far * 0.55), o.y - (o.drop ?? 0.16) * d * Math.sqrt(Math.max(0, 1 - u * u)) - (r > 2 ? th : 0), Math.cos(a) * o.f + far * Math.cos(o.turn ?? 0)), w: ON } })
  const at = sh.into(c, { look, flip: true }); c.crease(at[2]!, 2, true); c.crease(at[3]!, 2, true); c.into(m.skin, m.fine.hair)
}
/** Strips of a different colour round a hat, a ribbon: a ring laid on it. */
export function hatBand(m: Maker, on: Sheet, r: number, wide: number, look: Look, thick = 0.007): Sheet { const c = new Cage(), sh = on.over(4, on.cols, (i, k) => ({ r: r + [-0.5, -0.4, 0.4, 0.5][i]! * wide, c: k, off: i === 0 || i === 3 ? -0.002 : thick }), true); sh.into(c, { look, uv: (q, k) => [k * 0.06, q * 0.03] }); c.into(m.skin, m.fine.hair); return sh }
/** a round thing: a button, a brooch, a pompon */
export function ball(m: Maker, bone: number, p: V3, r: number, look: Look, squash = 1): void { m.skin.on(bone, k => { dip(k, look); k.tube([[p[0], p[1] - r * 0.95 * squash, p[2]], [p[0], p[1] - r * 0.6 * squash, p[2]], [p[0], p[1], p[2]], [p[0], p[1] + r * 0.6 * squash, p[2]], [p[0], p[1] + r * 0.95 * squash, p[2]]], t => r * [0.25, 0.8, 1, 0.8, 0.25][Math.round(t * 4)]!, m.fine.seg) }) }

// ---------------------------------------------------------------- hair
export interface HairSpec {
  look: Look
  /** the lower edge by angle (0 front, positive to the reader's right): fringe, sides, neck */
  line: (a: number) => number
  /** how far it stands off the skull, by angle and by height (0 the edge, 1 the crown) */
  thick: (a: number, t: number) => number
  cols?: number; rows?: number
  /** where the hair turns in on top: pushed to the side, back */
  part?: number; back?: number
  /** ends swing outwards */
  flare?: number
}
/** Hair as one shell over the skull: rows from its edge up to the crown. Below the ears it falls straight. */
export function hair(m: Maker, H: Head, o: HairSpec): Sheet {
  const n = o.cols ?? 12, R = o.rows ?? 5, g = 1 / SHRINK(n), c = new Cage(), arc = 1.28
  const sh = new Sheet(R + 1, n, true, (r, k) => {
    const a = (k / n) * TAU, y0 = o.line(a), low = Math.max(0, -y0), from = y0 > 0 ? Math.asin(Math.min(0.98, y0)) : 0, t = r === 0 ? 0 : (r - 1) / (R - 1), s = t * (low + arc - from), fall = Math.max(0, low - s), lat = from + Math.max(0, s - low)
    const th = r === 0 ? -0.05 : o.thick(a, t), out = r === 0 ? 0 : (o.flare ?? 0) * (low ? fall / low : 0), rad = Math.cos(lat), e = Math.cos(a)
    return { p: [H.c.x + Math.sin(a) * H.w * g * (rad * 1.02 + th * (0.35 + 0.65 * rad) + out) + (o.part ?? 0) * t ** 2 * H.w, H.c.y + (Math.sin(lat) * 1.04 + th * Math.sin(lat) - fall + (r === 0 ? 0.02 : 0)) * H.h, H.c.z + e * H.d * g * (rad * 1.0 + th * (0.35 + 0.65 * rad) + out) - (o.back ?? 0.04) * H.d * t], w: ON }
  })
  const at = sh.into(c, { look: o.look, uv: (r, k) => [k * 0.05, r * 0.05] }); c.crease(at[0]!, 1); c.cap(at[R]!, o.look, { from: n === 12 ? 11 : 0, dir: [0, 1, 0], lift: (0.06 + o.thick(0, 1) * 0.12) * H.h })
  c.into(m.skin, m.fine.hair); return sh
}
export const strands = (m: Maker, on: Sheet, look: Look, list: readonly (readonly (readonly [number, number])[])[], wide = 0.007): void => { for (const p of list) stroke(m.skin, on, p, wide, m.line(look), { off: 0.003 }) }
/** One pointed lock of hair lying on the head, from one place on the face to another (across, up, in half heads). */
export function lock(m: Maker, H: Head, path: readonly (readonly [number, number])[], wide: number, look: Look, o: { off?: number; thick?: number; tip?: number } = {}): void {
  const pt = along(path), n = 5, pts: Along[] = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), [x, y] = pt(t), p = H.face(x, y, (o.off ?? 0.02) + 0.012 * Math.sin(t * Math.PI)), N = H.out(x, y), w = wide * H.h * [0.75, 1, 0.82, 0.46, o.tip ?? 0.06][i]!; return { p: [p.x, p.y, p.z], w, d: w * (o.thick ?? 0.42), n: [N.x, N.y, N.z], wt: ON } })
  band(m, pts, look, { cols: 6, level: m.fine.hair })
}
/** the usual hairline: high in front, over the ears, down to the neck */
export const line = (front: number, side: number, back: number, swing = 0): ((a: number) => number) => a => { const k = Math.abs(wrap(a)); return (k < 1.15 ? lerp(front, front - 0.06, k / 1.15) : k < 1.75 ? lerp(front - 0.06, side, smooth(1.15, 1.75, k)) : lerp(side, back, smooth(1.75, 2.5, k))) + swing * Math.sin(wrap(a)) * hill(k, 0, 1.4) }

/** A knot of hair with the turns drawn on it. */
export function bun(m: Maker, S: Seat, r: number, look: Look, o: { squash?: number; swirl?: boolean } = {}): Sheet {
  const q = o.squash ?? 1, sh = crown(m, S, [{ y: -0.92 * r * q, w: 0.45 * r }, { y: -0.6 * r * q, w: 0.88 * r }, { y: 0, w: 1.06 * r }, { y: 0.55 * r * q, w: 0.86 * r }, { y: 0.86 * r * q, w: 0.44 * r }], look, { cols: 8, lift: 0.10 * r })
  if (o.swirl !== false) strands(m, sh, look, [[[0.6, 0.5], [2.1, 1.6], [3.6, 3.4]], [[0.8, 6.0], [2.0, 7.2], [3.5, 8.6]], [[1.2, 3.4], [2.4, 4.5], [3.4, 6.0]]], 0.008)
  return sh
}
/** A plait: fat links down a line, each with its bones, and a ribbon where it ends. */
export function plait(m: Maker, pts: Vector3[], bones: number[], root: number, r: number, look: Look, tie: Look): void {
  const n = pts.length - 1, w = (t: number): Wt => { const k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k; return blend([[bones[k]!, 1], k === 0 ? Math.min(1, f + 0.35) : 1], [[root, 1], k === 0 ? Math.max(0, 0.65 - f) : 0]) }
  const at = (t: number): P3 => { const k = Math.min(n - 1, Math.floor(t * n)), p = pts[k]!.clone().lerp(pts[k + 1]!, t * n - k); return [p.x, p.y, p.z] }, L: Along[] = [], links = n * 2
  for (let i = 0; i <= links * 2; i++) { const t = (i / (links * 2)) * 0.86, fat = i % 2 ? 1 : 0.62, s = r * (1 - 0.28 * t) * fat; L.push({ p: at(t), w: s, d: s * 0.92, wt: w(t) }) }
  const sh = band(m, L, look, { cols: 6, level: Math.max(0, m.fine.hair - 1) }); void sh
  const e = at(0.86), f = at(1.0), wt = w(0.95); band(m, [{ p: e, w: r * 0.62, d: r * 0.6, wt }, { p: at(0.90), w: r * 0.66, d: r * 0.62, wt }], tie, { cols: 6, level: 0, blunt: true }); band(m, [{ p: at(0.90), w: r * 0.45, d: r * 0.42, wt }, { p: at(0.96), w: r * 0.72, d: r * 0.6, wt }, { p: f, w: r * 0.16, d: r * 0.14, wt }], look, { cols: 6, level: 0 })
}

/** The face again, by angle and height, for whatever grows on it. */
const cheek = (H: Head, a: number, y: number, off: number): Vector3 => { const q = H.sheet.at(rowOf(H.sheet, H.c.y + y * H.h), colOf(a), off); return q.p }
export interface BeardSpec { look: Look; /** below the chin */ long: number; wide: number; thick: number; /** 0 round, 1 a point */ point?: number; /** how high it goes at the ears */ side?: number; tufts?: number }
export function beard(m: Maker, H: Head, o: BeardSpec): Sheet {
  const n = 11, span = 1.72, c = new Cage(), P = o.point ?? 0.3, th = o.thick
  const sh = new Sheet(6, n, false, (r, k) => {
    const u = (k / (n - 1)) * 2 - 1, a = u * span, e = Math.abs(a), top = e < 0.62 ? -0.84 : lerp(-0.84, o.side ?? 0.15, smooth(0.55, 1.5, e)), mid = 1 - u * u, t = [0, 0.05, 0.45, 0.8, 1, 0.75][r]!
    const jaw = lerp(-0.9, -0.3, smooth(0.5, 1.72, e)), y = r < 3 ? lerp(top, jaw, t * 1.25) : jaw, p = cheek(H, a * (r === 5 ? 0.8 : 1), Math.max(-0.98, y), r === 0 ? 0.002 : th * [0, 0.8, 1.15, 1.2, 0.8, 0.1][r]! * H.h)
    const drop = [0, 0, 0.10, 0.52, 1, 0.55][r]! * o.long * lerp(mid ** 0.6, mid ** 2.4, P) * H.h, tuft = r === 4 ? (o.tufts ?? 0.05) * (k % 2 ? 1 : -1) * H.h : 0
    p.y -= drop + tuft; p.x = H.c.x + (p.x - H.c.x) * lerp(1, o.wide, [0, 0, 0.4, 0.9, 1, 0.8][r]! * mid); p.z -= r === 4 ? drop * 0.12 : r === 5 ? 0.05 : 0
    return { p: [p.x, p.y, p.z], w: r < 1 ? ON : blend([ON, 0.45], [[JAW, 1], 0.55]) }
  }), at = sh.into(c, { look: o.look, flip: true, uv: (r, k) => [k * 0.05, r * 0.05] }); c.crease(at[0]!, 2, true); c.crease(at[4]!, 1, true); c.into(m.skin, m.fine.hair)
  strands(m, sh, o.look, [[[1.2, 3.2], [2.6, 3.7], [4.0, 4.3]], [[1.2, 6.8], [2.6, 6.4], [4.0, 5.8]], [[1.0, 1.5], [2.0, 2.0], [3.6, 2.9]], [[1.0, 8.5], [2.0, 8.0], [3.6, 7.2]], [[1.6, 5.1], [2.8, 5.0], [4.1, 5.05]]], 0.0075)
  return sh
}
export interface TacheSpec { look: Look; /** how far out it goes, how thick, how much it hangs, how much the ends turn up */ wide: number; thick: number; drop: number; curl: number; y?: number }
/** A moustache: two brush strokes with a body, from under the nose outwards. Its ends move with the jaw. */
export function moustache(m: Maker, H: Head, o: TacheSpec): void {
  const y = o.y ?? -0.40
  for (const s of [-1, 1]) {
    const pts: Along[] = [0, 0.18, 0.42, 0.68, 0.88, 1].map((t, i) => {
      const x = t * o.wide, yy = y - o.drop * Math.sin(t * 2.2) + o.curl * smooth(0.55, 1, t), on = H.face(s * Math.min(x, 0.92), yy, 0.012), p = on.clone(); if (x > 0.92) p.x += s * (x - 0.92) * H.h
      const N = H.out(s * Math.min(x, 0.8), yy), fat = [0.62, 1, 1.02, 0.7, 0.36, 0.1][i]! * o.thick * H.h; return { p: [p.x, p.y, p.z], w: fat, d: fat * 0.62, n: [N.x, N.y, N.z], wt: blend([ON, 1 - 0.55 * t], [[JAW, 1], 0.55 * t]) }
    }), sh = band(m, pts, o.look, { cols: 6, level: m.fine.hair })
    strands(m, sh, o.look, [[[0.6, s > 0 ? 0.3 : 5.7], [2, s > 0 ? 0.6 : 5.4], [3.6, s > 0 ? 0.3 : 5.7]]], 0.006)
  }
}
export { bump, clamp, hill, lerp, smooth, TAU, wrap }
