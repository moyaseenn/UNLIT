// Ways of using the brush that several materials share.
import { Paper, clamp, dice, grit, mix, type Dab, type V2 } from './paper.ts'
export * from './paper.ts'
const DOT = 1 / 80
export type Face = [number, number, number, number]

/** A line cut by hand: straight bits with corners, -1..1; it meets itself after `round`. */
export function cut(seed: string | number, every = 1, round = 5): (x: number) => number {
  const r = dice('cut' + seed), X = [0], Y = [r.s(1)]; while (X[X.length - 1]! < round - every * 0.6) { X.push(X[X.length - 1]! + every * r.f(0.35, 1.6)); Y.push(r.s(1)) } const e = round / Math.max(X[X.length - 1]! + every * 0.6, round); for (let i = 0; i < X.length; i++) X[i]! *= e; X.push(round); Y.push(Y[0]!)
  return q => { const x = ((q % round) + round) % round; let a = 0, b = X.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (X[m]! <= x) a = m; else b = m } return mix(Y[a]!, Y[b]!, clamp((x - X[a]!) / (X[b]! - X[a]! || 1))) }
}
/** The torn end of old paint: how far it stays back at every v. */
export function fingers(seed: string | number, v0: number, v1: number, wide: number, depth: number, slit: number): (v: number) => number {
  const r = dice('fin' + seed), F: { a: number; b: number; e: number; p: number; s: number; lean: number }[] = []; let v = v0 - wide * r()
  while (v < v1 + wide) { const w = wide * r.f(0.5, 1.7); F.push({ a: v, b: v + w, e: depth * Math.pow(r(), 1.3), p: r.f(1.6, 3.4), s: slit * r.f(0.35, 1.3), lean: r.s(0.35) }); v += w }
  return x => { const f = F.find(q => x >= q.a && x < q.b) ?? F[F.length - 1]!, q = clamp((x - f.a) / (f.b - f.a)) * 2 - 1, t = clamp(Math.abs(q - f.lean) / (1 + Math.abs(f.lean))); return f.e + Math.pow(t, f.p * 2.2) * f.s + Math.pow(t, 2) * f.s * 0.12 }
}
/** A field of grain: lines in it never cross, they bend together and go round a knot. It meets itself after `round` metres. */
export function grain(seed: string | number, round: number, o: { sway?: number; long?: number; knots?: { u: number; v: number; r: number }[] } = {}): (u: number, g: number) => number {
  const n = Math.max(1, Math.round(round / (o.long ?? 1))), l = n / round, A = grit('fa' + seed, n), B = grit('fb' + seed, n * 2), a = o.sway ?? 0.03
  return (u, g) => { let v = g + a * (A(u * l, g * 4) * 0.7 + B(u * l * 2, g * 6 + 3) * 0.35); for (const k of o.knots ?? []) { const x = (u - k.u) / (k.r * 2.4), y = v - k.v, q = Math.exp(-x * x); v += (y < 0 ? -1 : 1) * k.r * q * Math.exp(-Math.abs(y) / (k.r * 2.2)) } return v }
}
/** Drawn grain: dark cuts that follow the field, thick and thin, broken off, some of them forking. n rows of them, `per` of the length filled. */
export function threads(p: Paper, f: Face, F: (u: number, g: number) => number, o: { n: number; per: number; w: [number, number]; col: Dab; seed: string | number; len: [number, number]; fork?: number; fat?: number; soft?: number; keep?: (i: number) => number }) {
  const r = dice('ln' + o.seed), [u0, u1, v0, v1] = f
  for (let k = 0; k < o.n; k++) for (let u = u0 + r.f(0, 0.8); u < u1;) {
    const l = r.f(...o.len) * (r() < 0.5 ? 0.5 : 1), g = mix(v0, v1, (k + 0.5 + r.s(0.42)) / o.n), n = Math.max(3, Math.round(l / (DOT * 9))), fat = r() < (o.fat ?? 0.16) ? 1.9 : 1, w = DOT * r.f(...o.w) * fat * (l < 0.3 ? 0.8 : 1)
    const P = Array.from({ length: n + 1 }, (_, i): V2 => { const x = u + (l * i) / n; return [x, F(x, g) + r.s(DOT * 0.35)] })
    p.stroke(P, w, o.col, { taper: [r.f(0.08, 0.3), r.f(0.3, 0.6)], wob: 0.4, soft: o.soft ?? 0.3, keep: o.keep })
    if (r() < (o.fork ?? 0.2) && n > 5) { const i = r.int(1, n - 3), m = r.int(3, Math.min(n - i, 8)), s = r.pick([-1, 1]); p.stroke(P.slice(i, i + m + 1).map((q, j): V2 => [q[0], q[1] + s * DOT * (0.4 + 1.2 * j ** 1.3)]), w * 0.7, o.col, { taper: [0, 0.7], wob: 0.5, keep: o.keep }) }
    u += l + r.f(0.1, 0.9) * (1 - o.per) * 2.4
  }
}
/** Broad strokes that run with the grain: the big lights and darks of wood and paint. */
export function sweeps(p: Paper, f: Face, F: (u: number, g: number) => number, o: { n: number; w: [number, number]; tones: Dab[]; seed: string | number; len: [number, number]; a?: [number, number]; keep?: (i: number) => number; soft?: number | [number, number]; dry?: [number, number]; thin?: number }) {
  const r = dice('sw' + o.seed), [u0, u1, v0, v1] = f
  for (let k = 0; k < o.n; k++) { const g = r.f(v0, v1), l = r.f(...o.len), a = r.f(u0, u1), n = Math.max(3, Math.round(l / (DOT * 14))), s = o.soft ?? ((r() < 0.5 ? [0.1, 0.9] : [0.9, 0.1]) as [number, number]); p.stroke(Array.from({ length: n + 1 }, (_, i): V2 => { const u = a + (l * i) / n; return [u, F(u, g)] }), DOT * r.f(...o.w), r.pick(o.tones), { a: o.a ? r.f(...o.a) : 0.7, soft: s, taper: [0.1, 0.25], thin: o.thin ?? 0.25, dry: o.dry ? r.f(...o.dry) : r.f(0, 0.3), hairs: 5, vary: 0.02, keep: o.keep }) }
}

const along = (p: V2[], f: (i: number) => number): V2[] => p.map((q, i): V2 => { const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = f(i); return [q[0] - ((b[1] - a[1]) / l) * k, q[1] + ((b[0] - a[0]) / l) * k] })
export interface Carve { side?: 1 | -1; /** a soft dark that leans against the line: how wide (in line widths), how strong */ lean?: [number, number, Dab]; /** the thin light edge on its other side */ glint?: [number, number, Dab]; taper?: [number, number]; wob?: number; a?: number; keep?: (i: number) => number }
/** A cut with everything that belongs to it. Between black and colour there is always a third thing. */
export function carve(p: Paper, pts: V2[], w: number, col: Dab, o: Carve = {}) {
  const s = o.side ?? 1, path = Paper.flow(pts, 5), taper = o.taper ?? [0.12, 0.6]
  if (o.lean) p.stroke(along(path, () => s * w * (0.35 + o.lean![0] * 0.4)), w * (1 + o.lean[0]), o.lean[2], { a: o.lean[1], soft: s > 0 ? [0.3, 1] : [1, 0.3], taper, thin: 0.2, wob: 0.3, keep: o.keep })
  if (o.glint) p.stroke(along(path, () => -s * w * (0.5 + o.glint![0] * 0.5)), w * o.glint[0], o.glint[2], { a: o.glint[1], soft: 0.4, taper: [0.2, 0.6], wob: 0.4, dry: 0.15, keep: o.keep })
  p.stroke(path, w, col, { taper, wob: o.wob ?? 0.4, soft: 0.25, a: o.a, keep: o.keep })
}
/** A broken line along the paper: pieces with pauses. f gets the start and the length of every piece. */
export function pieces(long: number, r: ReturnType<typeof dice>, len: [number, number], gap: [number, number], f: (u: number, l: number) => void) { for (let u = r.f(0, len[0]); u < long;) { const l = Math.min(r.f(...len), long * 0.95); f(u, l); u += l + r.f(...gap) } }
