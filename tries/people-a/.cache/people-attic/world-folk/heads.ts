/**
 * Hair, hats, beards and glasses. Hair and caps are pulled over the head that is there: a line is
 * sent out from the middle of the head in every direction and the cloth lies a finger above where
 * it comes out, so nothing ever floats or sinks in.
 */
import { cols, drawn, FP, patch, type Making } from './parts'
import { B } from './rig'
import { add, clamp, dot, frame, hoops, lerp, mix, mul, place, smooth, strand, sub, unit, type Frame, type Grid, type Hold, type V3 } from './skin'
import { brim, dye, lump, tail, type Cloth } from './wardrobe'

const HEAD: Hold = [B.head, 1]
/** A place in head sizes, measured from the middle of the head. */
export const spot = (m: Making, x: number, y: number, z: number): V3 => add(m.d.skull, [x * m.d.face, y * m.d.face, z * m.d.face])
/** The frame of the whole head, in case a hat sits a little askew: nod back, turn, lean. */
export function perch(m: Making, x: number, y: number, z: number, back = 0, lean = 0): Frame { return frame(spot(m, x, y, z), unit([Math.sin(lean), Math.cos(back) * Math.cos(lean), -Math.sin(back)]), [0, 0, 1]) }

export interface Pelt { /** how far down it comes, in radians from the crown: 0 is the front, a half turn the back */ end: (th: number) => number; /** metres above the skin; t runs from the crown to the edge */ off: (th: number, t: number) => number; cols?: number; rows?: number; crown?: V3; hold?: Hold; uv?: [number, number, number, number]; roll?: number }
/** Something pulled over the head: hair, a cap, a helmet, a hood. */
export function pelt(m: Making, on: Grid, o: Pelt): Grid {
  const s = m.s, C = cols(m, o.cols ?? 14), R = Math.max(3, Math.round((o.rows ?? 5) * (m.fine > 1 ? 1.7 : 1))), O = add(m.d.skull, [0, m.d.face * 0.12, 0]), up = unit(o.crown ?? [0, 1, -0.12]), fr = frame(O, up, [0, 0, 1]), F = m.d.face
  const way = (th: number, ph: number): V3 => sub(place(fr, [Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th)]), O)
  const at = (r: number, c: number): V3 => {
    const th = (c / C) * Math.PI * 2, e = o.end(th), last = r > R, t = last ? 1 : r / R, d = way(th, Math.max(0.0001, e * t)), h = s.hit([on], O, d, true) ?? { p: add(O, d, F), n: d }
    return add(h.p, d, last ? -(o.roll ?? 0.010) : o.off(th, t))
  }
  return s.net(R + 1, C, at, (p, r) => (r > R ? [0, -1, 0] : sub(p, O)), o.hold ?? HEAD, { closed: true, uv: o.uv ?? [0, 1, 0, 1] })
}
/** The usual hairline: high over the forehead, round the ears, down to the nape. */
export const line = (front: number, ear: number, nape: number) => (th: number): number => { const c = Math.cos(th); return c > 0 ? lerp(ear, front, smooth(0.1, 0.85, c)) : lerp(ear, nape, smooth(0, 0.8, -c)) }

/** A lock of hair, a wisp, an eyebrow that sticks out: thick at the start, a point at the end. */
export function lock(m: Making, pts: V3[], w: number, o: { flat?: number; hold?: Hold | ((p: V3) => Hold); front?: V3; blunt?: number } = {}): void {
  const n = pts.length - 1, f = o.flat ?? 0.7; m.s.sweep(strand(pts.map((p, i) => { const t = i / n, k = i === n ? (o.blunt ?? 0) : Math.sin(Math.PI * lerp(0.28, 0.86, t)); return { p, a: Math.max(0.002, w * k), f: Math.max(0.002, w * f * k) } }), o.front ?? [0, 0, 1], m.fine > 1 ? 2 : 1), { cols: cols(m, 5), hold: o.hold ?? HEAD })
}

/** A headscarf tied under the chin: a thick roll round the face, a soft dome behind it, a knot, two ends, and a corner down the back. */
export function headscarf(m: Making, coat: Grid, o: { hair?: string } = {}): void {
  const { s, d, fine, c } = m, C = d.skull, F = d.face, P = (x: number, y: number, z: number): V3 => spot(m, x, y, z)
  s.ink(o.hair ?? c.hair); // a little hair peeps out in front
  for (const q of [1, -1]) { s.as(14, q > 0 ? 0 : 1); s.sweep(strand([{ p: P(q * -0.10, 1.02, 0.66), a: 0.004 }, { p: P(q * 0.18, 0.95, 0.80), a: F * 0.14, f: F * 0.175 }, { p: P(q * 0.52, 0.74, 0.76), a: F * 0.15, f: F * 0.20 }, { p: P(q * 0.80, 0.40, 0.56), a: F * 0.116, f: F * 0.15 }, { p: P(q * 0.92, 0.12, 0.40), a: 0.002 }], [0, 0, 1], fine), { cols: cols(m, 6), hold: HEAD }) }
  s.ink(c.extra, FP.flowers, 'cloth'); s.as(9, 0)
  drawn(m, 'headscarf', 1.45, 0.62, p => { for (const q of [-1, 1]) for (const [a, b, e, w] of [[0.60, 0.30, 0.06, 0.012], [0.54, 0.22, 0.16, 0.010], [0.47, 0.13, 0.30, 0.009]] as const) p.line([[0.725 + q * a, 0.02], [0.725 + q * (a * 0.7 + b * 0.3 + 0.03), 0.02 + e * 0.6 + 0.10], [0.725 + q * b, 0.16 + e]], w, [0.9, 0]) })
  s.sweep(hoops(frame(C, [0, 0.10, -1], [0, 1, 0]), [ // y runs backwards here, z is up
    { y: -0.44 * F, a: 1.06 * F, f: 1.16 * F, b: 1.16 * F }, { y: -0.15 * F, a: 1.24 * F, f: 1.36 * F, b: 1.28 * F }, { y: 0.30 * F, a: 1.33 * F, f: 1.44 * F, b: 1.30 * F }, { y: 0.78 * F, a: 1.24 * F, f: 1.30 * F, b: 1.24 * F, z: -0.006 },
    { y: 1.15 * F, a: 0.98 * F, f: 0.98 * F, b: 1.04 * F, z: -0.020 }, { y: 1.42 * F, a: 0.56 * F, f: 0.56 * F, b: 0.66 * F, z: -0.045 }, { y: 1.54 * F, a: 0.002, f: 0.002, z: -0.055 },
  ], fine), { cols: cols(m, 14), hold: HEAD, uv: [0.5, 1.5, 0, 1] })
  const loop = [Math.PI, 2.55, 2.05, 1.5, 0.95, 0.42, 0, -0.42, -0.95, -1.5, -2.05, -2.55, -Math.PI].map((a, i, l) => { const top = (1 + Math.cos(a)) / 2, end = i === 0 || i === l.length - 1; return { p: P(Math.sin(a) * (1.06 + 0.04 * top), Math.cos(a) * (Math.cos(a) > 0 ? 1.16 : 1.18), 0.70 - 0.24 * top + (Math.cos(a) < 0 ? 0.10 : 0)), a: F * (end ? 0.105 : 0.128 + 0.08 * top), f: F * (end ? 0.15 : 0.20 + 0.07 * top), b: F * (end ? 0.175 : 0.29 + 0.09 * top) } })
  s.ink(c.extra); s.as(10, 0); drawn(m, 'roll', 0.24, 1.2, p => { for (let i = 0; i < 9; i++) p.line([[0.02 + (i % 2) * 0.03, 0.10 + i * 0.125], [0.10, 0.135 + i * 0.125], [0.16 + (i % 3) * 0.02, 0.20 + i * 0.125]], 0.008, [0, 0]) })
  s.sweep(strand(loop, [0, 0, 1], fine > 1 ? 2 : 1), { cols: cols(m, 6), hold: HEAD })
  // the corner that hangs down the back lies on the coat
  s.ink(c.extra, FP.flowers, 'cloth'); s.as(9, 1); s.size = [0.44, 0.40]
  s.lay(coat, (a, b) => [0.5 + (a - 0.5) * 0.30 * (0.05 + 0.95 * b), lerp(0.62, 0.975, b)], Math.round(4 * (fine > 1 ? 2 : 1)), Math.round(4 * (fine > 1 ? 2 : 1)), 0.016)
  knot(m, P(0.06, -1.30, 0.86), [F * 1.22, F * 1.0], { mat: c.extra, pat: FP.flowers, mat2: 'cloth', size: [0.24, 0.24] }, HEAD)
}
/** A knot with two loose ends. */
export function knot(m: Making, K: V3, ends: [number, number], cloth: Cloth, hold: Hold, o: { r?: number; wide?: number } = {}): void {
  const { s, fine } = m, r = o.r ?? 0.036, w = o.wide ?? 1
  s.ink(cloth.mat); s.as(15, 0); s.sweep(strand([{ p: add(K, [-r * 1.4, 0.010, -0.01]), a: 0.002 }, { p: add(K, [-r, 0.008, 0]), a: r * 0.83, f: r * 0.78 }, { p: add(K, [0, 0, 0.010]), a: r, f: r * 0.9 }, { p: add(K, [r, 0.004, 0]), a: r * 0.78, f: r * 0.72 }, { p: add(K, [r * 1.4, 0.004, -0.01]), a: 0.002 }], [0, 0, 1], fine), { cols: cols(m, 6), hold })
  dye(m, cloth)
  for (const [q, b0, l] of [[1, B.tailA, ends[0]], [-1, B.tailB, ends[1]]] as const) { const A = add(K, [q * r * 0.45, -r * 0.33, 0.004]); tail(m, [0, 1, 2, 3].map(k => add(A, [q * (0.030 * k + 0.004 * k * k) * w, -l * (k / 3), 0.012 * k])), b0, [0.018 * w, 0.040 * w, 0.058 * w, 0.070 * w], 0.012, q > 0 ? 1 : 2) }
}

/** Round glasses. The glass carries the eye behind it, made larger. */
export function glasses(m: Making, x: number, y: number, r: number, mat: string, z = 0.95): void {
  const { s, d, fine } = m, C = d.skull, F = d.face, R = r * F, N = cols(m, 12), e = 0.034 * F
  for (const q of [1, -1]) {
    const a = q * 0.24, way: V3 = [Math.sin(a), -0.05, Math.cos(a)], o: V3 = [C[0] + q * x * F, C[1] + d.eyes + y * F, C[2] + F * z], f = frame(o, way, [0, 1, 0])
    s.ink(m.skin, FP.lens); s.as(16, 0); s.size = [F, F]; const v0 = s.n
    s.sweep(hoops(f, [{ y: 0.0, a: R * 0.98, f: R * 0.98 }, { y: 0.010, a: R * 0.62, f: R * 0.62 }, { y: 0.014, a: 0.001, f: 0.001 }]), { cols: N, hold: HEAD })
    for (let v = v0; v < s.n; v++) { const p: V3 = [s.p[v * 3]! - o[0], s.p[v * 3 + 1]! - o[1], s.p[v * 3 + 2]! - o[2]]; s.uv[v * 2] = q * x - dot(p, f.x) / F; s.uv[v * 2 + 1] = y + dot(p, f.z) / F }
    s.ink(mat); s.as(17, 0)
    s.sweep(strand(Array.from({ length: N + 1 }, (_, k) => { const t = (k / N) * Math.PI * 2; return { p: place(f, [Math.sin(t) * (R + e * 0.6), 0.004, Math.cos(t) * (R + e * 0.6)]), a: e, f: e } }), f.y), { cols: cols(m, 4), hold: HEAD })
    s.as(17, 1); s.sweep(strand([{ p: place(f, [-q * (R + e), 0.002, 0.012]), a: e * 0.8 }, { p: [C[0] + q * F * 0.98, C[1] + d.eyes + 0.01, C[2] + F * 0.30], a: e * 0.8 }], [0, 1, 0]), { cols: 4, hold: HEAD })
  }
  const o = (q: number): V3 => [C[0] + q * (x * F - R * 0.96), C[1] + d.eyes + y * F + R * 0.20, C[2] + F * (z + 0.035)]
  s.ink(mat); s.as(17, 2); s.sweep(strand([{ p: o(-1), a: e }, { p: add(mix(o(-1), o(1), 0.5), [0, 0.012, 0.010]), a: e }, { p: o(1), a: e }], [0, 0, 1], fine), { cols: 4, hold: HEAD })
}

/** A cap with a peak: a band, a soft top that is wider or narrower than it, a peak in front. */
export function peaked(m: Making, f: Frame, r: number, o: { mat: string; band: string; peak: string; high?: number; top?: number; long?: number; badge?: string; soft?: number; depth?: number }): void {
  const s = m.s, h = o.high ?? r * 0.75, t = (o.top ?? 1.12) * r, k = o.depth ?? 1.08, b = r * 0.36, sag = o.soft ?? 0
  s.ink(o.band); s.as(18, 0); s.sweep(hoops(f, [{ y: -0.006, a: r * 0.94, f: r * k * 0.94 }, { y: 0, a: r * 1.02, f: r * k * 1.02 }, { y: b, a: r * 1.03, f: r * k * 1.03 }, { y: b + 0.004, a: r * 0.98, f: r * k * 0.98 }], 1), { cols: cols(m, 12), hold: HEAD })
  s.ink(o.mat); s.as(18, 1); s.sweep(hoops(f, [{ y: b - 0.002, a: r * 0.99, f: r * k * 0.99 }, { y: lerp(b, h, 0.45), a: t * 0.98, f: t * k * 0.98, z: -sag * 0.3 }, { y: lerp(b, h, 0.72), a: t * 1.02, f: t * k * 1.02, z: -sag * 0.6 }, { y: h * 0.98, a: t * 0.80, f: t * k * 0.80, z: -sag }, { y: h * 1.05, a: t * 0.30, f: t * k * 0.30, z: -sag }, { y: h * 1.06, a: 0.001, f: 0.001, z: -sag }], m.fine > 1 ? 2 : 1), { cols: cols(m, 12), hold: HEAD })
  s.ink(o.peak); s.as(18, 2); const L = o.long ?? r * 0.62
  brim(m, f, th => { const q = Math.cos(th * 1.18); return [r * 0.97, r * 1.0 + L * Math.max(0.02, q) ** 0.75] }, { from: -1.3, to: 1.3, droop: th => L * 0.42 * Math.cos(th) + 0.004, thick: 0.014, cols: 9, depth: k })
  if (o.badge) { s.ink(o.badge); s.as(18, 3); lump(m, frame(place(f, [0, b * 0.62, r * k * 1.02]), f.z, f.y), [r * 0.17, 0.012, r * 0.21], HEAD, { cols: 6, fine: 1 }) }
}
/** A hat with a brim all round. */
export function brimmed(m: Making, f: Frame, r: number, o: { mat: string; band: string; wide: number; high: number; top?: number; droop?: number; curl?: number; dent?: number; depth?: number; thick?: number; flat?: boolean }): void {
  const s = m.s, k = o.depth ?? 1.06, h = o.high, t = o.top ?? 0.92
  s.ink(o.mat); s.as(18, 0); brim(m, f, () => [r * 0.90, r + o.wide], { droop: th => (o.droop ?? 0) * o.wide * (0.5 + 0.5 * Math.cos(th) ** 2) - (o.curl ?? 0) * o.wide * Math.sin(th) ** 2, thick: o.thick ?? 0.016, cols: 18, depth: k })
  s.as(18, 1); s.sweep(hoops(f, [{ y: -0.004, a: r * 1.01, f: r * k * 1.01 }, { y: h * 0.35, a: r * lerp(1, t, 0.4), f: r * k * lerp(1, t, 0.4) }, { y: h * 0.88, a: r * t, f: r * k * t, sharp: o.flat }, { y: h * (o.flat ? 0.985 : 1.0), a: r * t * (o.flat ? 0.92 : 0.70), f: r * k * t * (o.flat ? 0.92 : 0.70), sharp: o.flat }, { y: h * (1 - (o.dent ?? 0)), a: 0.001, f: 0.001 }], m.fine > 1 ? 2 : 1), { cols: cols(m, 12), hold: HEAD })
  s.ink(o.band); s.as(18, 2); s.sweep(hoops(f, [{ y: 0.004, a: r * 0.98, f: r * k * 0.98 }, { y: 0.006, a: r * 1.055, f: r * k * 1.055 }, { y: h * 0.30, a: r * 1.03 * lerp(1, t, 0.35), f: r * k * 1.03 * lerp(1, t, 0.35) }, { y: h * 0.31, a: r * 0.95 * lerp(1, t, 0.35), f: r * k * 0.95 * lerp(1, t, 0.35) }], 1), { cols: cols(m, 12), hold: HEAD })
}

/** Two horns of hair under the nose, each on its own bone, so they lift when somebody talks. */
export function moustache(m: Making, mat: string, o: { long?: number; thick?: number; y?: number; curl?: number; z?: number } = {}): void {
  const { s, at, fine, d } = m, F = d.face, L = o.long ?? 1.0, T = o.thick ?? 0.2, y = o.y ?? -0.34, k = o.curl ?? 0.35, z = o.z ?? 0.98
  s.ink(mat, FP.hair); s.size = [0.12, 0.3]
  for (const i of [0, 1] as const) {
    const q = i ? -1 : 1, P = (x: number, yy: number, zz: number): V3 => spot(m, q * x * L, y + yy, zz); s.as(19, i); at[B.beard + i] = P(0.02, 0, z)
    s.sweep(strand([{ p: P(-0.03, 0.02, z), a: 0.003, f: 0.003 }, { p: P(0.07, 0.03, z + 0.05), a: F * T * 0.72, f: F * T * 0.6 }, { p: P(0.38, -0.05, z + 0.02), a: F * T * 1.05, f: F * T * 0.72 }, { p: P(0.72, -0.10, z - 0.16), a: F * T * 0.80, f: F * T * 0.62 }, { p: P(1.0, 0.02 + k * 0.2, z - 0.34), a: F * T * 0.42, f: F * T * 0.40 }, { p: P(1.12, k, z - 0.40), a: 0.002, f: 0.002 }], [0, 0, 1], fine > 1 ? 2 : 1), { cols: cols(m, 6), hold: [B.beard + i, 1], uv: [0, 1, 0, 1] })
  }
}
/** A beard from ear to ear. `long` is how far it goes below the chin, `point` how much it narrows. */
export function beard(m: Making, face: Grid, mat: string, o: { long?: number; point?: number; full?: number; top?: number; waves?: number } = {}): void {
  const { s, d } = m, F = d.face, C = cols(m, 10), R = m.fine > 1 ? 9 : 5, L = (o.long ?? 0.8) * F, full = o.full ?? 0.16, top = o.top ?? -0.72, W = 1.55, wav = o.waves ?? 0.04
  const rim = (th: number): number => lerp(top, 0.16, smooth(0.35, 1.45, Math.abs(th))) // under the mouth in the middle, up to the ears at the sides
  const at = (r: number, c: number): V3 => {
    const th = lerp(-W, W, c / C), y0 = rim(th) * F, t = Math.max(0, r - 1) / (R - 1), deep = (-1.0 * F - L) * Math.cos(th * 0.62 * (o.point ?? 1)) ** 1.4, y = lerp(y0, Math.min(y0 - 0.02, deep), t), O: V3 = [d.skull[0], d.skull[1] + Math.max(y, -0.80 * F), d.skull[2]], w: V3 = [Math.sin(th), 0, Math.cos(th)]
    const h = s.hit([face], add(O, w, -0.02), w, true), base = h ? Math.max(0, dot(sub(h.p, O), w)) : F * 0.7, low = smooth(-0.75 * F, -1.0 * F - L, y), swell = full * F * Math.sin(Math.PI * clamp(0.16 + t * 0.62)) + wav * F * Math.sin(th * 9 + 1) * t
    if (r === 0) return add(O, w, base - 0.006)
    const wide = lerp(1, 0.55, low * (o.point ?? 1)); return [d.skull[0] + w[0] * (base + swell) * wide, d.skull[1] + y, d.skull[2] + w[2] * (base + swell) * lerp(1, 0.86, low)]
  }
  s.ink(mat, FP.hair); s.as(19, 2); s.size = [0.5, 0.35]
  m.at[B.beard] = spot(m, 0.05, -0.4, 0.95); m.at[B.beard + 1] = spot(m, -0.05, -0.4, 0.95)
  s.net(R, C, at, p => sub(p, add(d.skull, [0, -0.4 * F, 0])), p => { const t = smooth(-0.55 * F, -1.2 * F - L * 0.5, p[1] - d.skull[1]) * 0.8, q = smooth(-0.3 * F, 0.3 * F, p[0]); return [B.head, 1 - t, B.beard, t * q, B.beard + 1, t * (1 - q)] }, { uv: [0, 1, 0, 1] })
}
export { mul, patch }
