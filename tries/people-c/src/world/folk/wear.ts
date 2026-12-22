/** What people wear on their heads and faces, round their necks and over their coats. */
import { Vector3 } from 'three'
import { PAT } from '../palette'
import type { Pen, V3 } from '../pen'
import { blend, Cage, HARD, type Look, type P3, type Wt } from './cage'
import type { Head, Maker } from './parts'
import { CHEST, HEAD, NECK } from './rig'
import { clamp, hill, lerp, ringPoint, Sheet, SHRINK, stroke, wrap, type Ring } from './sheet'

const TAU = Math.PI * 2

/** Dips the pen that draws solid shapes into one of our inks. */
export function dip(p: Pen, l: Look): Pen { p.mat = l.mat; p.mat2 = l.mat2; p.pat = l.pat; p.id = l.id; p.flag = l.seen; return p }

/** Rings round the face going back over the head: a headscarf, a hood. In half heads; `t` up, `b` down. */
export interface Hoop { z: number; w: number; t: number; b: number; sq?: number; out?: (a: number) => number; tone?: number }
export function hoodSheet(H: Head, hoops: Hoop[], cols = 12, w: (r: number, a: number) => Wt = () => [HEAD, 1]): Sheet {
  const g = 1 / SHRINK(cols)
  // angle 0 is the top, going round over the reader's right
  return new Sheet(hoops.length, cols, true, (r, c) => {
    const q = hoops[r]!, a = (c / cols) * TAU, s = Math.sin(a), k = Math.cos(a), o = 1 + (q.out?.(a) ?? 0)
    return { p: [H.c.x + s * q.w * H.w * g * o, H.c.y + k * (k > 0 ? q.t : q.b) * H.h * g * o, H.c.z + q.z * H.d], w: w(r, a), tone: q.tone }
  })
}

/** Two round lenses, the bridge and the arms, bent to the face. */
export function glasses(m: Maker, H: Head, at: { x: number; y: number; r: number; off: number; thick: number; ink: string; arms?: boolean }): void {
  const lens = m.ink(at.ink), seg = m.fine.seg * 2 + 2
  m.skin.on(HEAD, p => {
    dip(p, lens); const c = [-1, 1].map(s => H.face(s * at.x, at.y, at.off)), n = [-1, 1].map(s => H.out(s * at.x, at.y))
    const flat = n.map((v, i) => new Vector3(v.x * 0.55, v.y * 0.3, v.z).normalize().multiplyScalar(1).setX((i ? 1 : -1) * Math.min(0.42, Math.abs(v.x * 0.55))).normalize())
    const rim = (i: number, a: number, r = at.r): V3 => { const N = flat[i]!, u = new Vector3(N.z, 0, -N.x).normalize(), v = new Vector3().crossVectors(N, u), q = c[i]!; return [q.x + (u.x * Math.cos(a) + v.x * Math.sin(a)) * r * H.h, q.y + (u.y * Math.cos(a) + v.y * Math.sin(a)) * r * H.h, q.z + (u.z * Math.cos(a) + v.z * Math.sin(a)) * r * H.h] }
    for (const i of [0, 1]) p.tube(Array.from({ length: seg + 1 }, (_, k) => rim(i, (k / seg) * TAU)), at.thick, m.fine.seg > 10 ? 6 : 4)
    const a = rim(0, 0.35), b = rim(1, Math.PI - 0.35), mid = H.face(0, at.y + at.r * 0.42, at.off * 1.2); p.tube([a, [mid.x, mid.y, mid.z], b], at.thick * 0.9, 4)
    if (at.arms !== false) for (const i of [0, 1]) { const q = rim(i, i ? 0.1 : Math.PI - 0.1), s = i ? 1 : -1; p.tube([q, [H.c.x + s * H.w * 1.08, q[1], H.c.z + H.d * 0.3], [H.c.x + s * H.w * 1.12, q[1] - 0.01, H.c.z - H.d * 0.1]], at.thick * 0.8, 4) }
  })
}

/** A soft ring of cloth round the neck, lying on the shoulders. Rings from the inside of the top, over the outside, to the lower edge. */
export function cowl(m: Maker, rings: Ring[], look: Look, o: { w?: (r: number, a: number) => Wt; cols?: number; tone?: (r: number, a: number) => number; level?: number; uv?: (r: number, c: number) => readonly [number, number] } = {}): Sheet {
  const n = o.cols ?? 12, c = new Cage(), sh = Sheet.rings(rings, n, o.w ?? ((r) => blend([[CHEST, 1], clamp(1 - r * 0.22)], [[NECK, 1], clamp(r * 0.22)])), o.tone)
  sh.into(c, { look, uv: o.uv ?? ((r, k) => [k * 0.12, r * 0.08]) }); c.into(m.skin, o.level ?? m.fine.body)
  return sh
}

/** A hanging tail of cloth, a scarf end, a braid: a flat or round tube along points, each with the bones it follows. */
export interface Along { p: P3; w: number; d: number; wt: Wt; /** which way its flat side looks */ n?: P3; tone?: number }
export function band(m: Maker, pts: Along[], look: Look, o: { cols?: number; level?: number; uv?: (r: number, c: number) => readonly [number, number]; blunt?: boolean } = {}): Sheet {
  const n = o.cols ?? 8, c = new Cage(), g = 1 / SHRINK(n), V = (a: P3): Vector3 => new Vector3(...a)
  const sh = new Sheet(pts.length, n, true, (r, k) => {
    const q = pts[r]!, d = V(pts[Math.min(pts.length - 1, r + 1)]!.p).sub(V(pts[Math.max(0, r - 1)]!.p)).normalize(), z = V(q.n ?? [0, 0, 1]); z.addScaledVector(d, -z.dot(d)).normalize(); const x = new Vector3().crossVectors(d, z)
    const a = (k / n) * TAU, s = Math.sin(a), e = Math.cos(a)
    return { p: [q.p[0] + (x.x * s * q.w + z.x * e * q.d) * g, q.p[1] + (x.y * s * q.w + z.y * e * q.d) * g, q.p[2] + (x.z * s * q.w + z.z * e * q.d) * g], w: q.wt, tone: q.tone }
  })
  const at = sh.into(c, { look, uv: o.uv ?? ((r, k) => [k * 0.05, r * 0.06]) }); c.cap(at[at.length - 1]!, look); c.cap(at[0]!, look, { flip: true })
  if (o.blunt) { c.crease(at[at.length - 1]!, 2); c.crease(at[0]!, 2) }
  c.into(m.skin, o.level ?? m.fine.limb)
  return sh
}

/** Round buttons sewn on a sheet. */
export function buttons(m: Maker, on: Sheet, at: (readonly [number, number])[], r: number, look: Look): void {
  for (const [a, b] of at) { const q = on.at(a, b, 0.004); const w = q.w;
    const c = new Cage(), n = 6, ring = (rad: number, off: number): number[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * TAU, p = q.p.clone().addScaledVector(q.u, Math.cos(t) * rad / SHRINK(n)).addScaledVector(q.v, Math.sin(t) * rad / SHRINK(n)).addScaledVector(q.n, off); return c.v(p.x, p.y, p.z, w) })
    const A = ring(r, -0.004), B = ring(r * 1.04, r * 0.42), C = ring(r * 0.62, r * 0.62); c.loft([A, B, C], { look }); c.cap(C, look); c.into(m.skin, m.fine.limb) }
}

/** A roll of wool round an ankle, a wrist or a hood: a ring that isn't quite round. */
export function wool(m: Maker, at: Vector3, r: number, thick: number, wt: Wt, look: Look, o: { d?: number; tilt?: number; cols?: number; lump?: number } = {}): void {
  const n = o.cols ?? 10, c = new Cage(), g = 1 / SHRINK(n), k = 6, h = 1 / SHRINK(k), rings = Array.from({ length: k }, (_, i) => { const b = (i / k) * TAU; return Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU, q = 1 + (o.lump ?? 0.12) * Math.sin(j * 2.4 + i), R = r + Math.cos(b) * thick * q * h, y = Math.sin(b) * thick * q * h, t = o.tilt ?? 0; const x = Math.sin(a) * R * g, z = Math.cos(a) * R * g * ((o.d ?? r) / r); return c.v(at.x + x, at.y + y * Math.cos(t) - z * Math.sin(t), at.z + z * Math.cos(t) + y * Math.sin(t), wt) }) })
  c.loft([...rings, rings[0]!], { look, uv: (i, j) => [j * 0.05, i * 0.03] }); c.into(m.skin, Math.max(0, m.fine.limb - 1))
}

export { stroke, ringPoint, wrap, hill, lerp, HARD, PAT }
