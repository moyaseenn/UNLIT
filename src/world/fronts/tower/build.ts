// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// The building kit: every function returns a Shape whose paper (u, v) lies flat in world units, u along the grain.
import { type V2, type V3, add, cross, dot, len, mad, mix, mul, norm, sub, DEG, TAU, dice, type Rng } from './math'
import { type Plane, at, flat } from './plane'
import { Shape, sweep, boardSec, roundSec, along, line, curve, type Station, type SweepOpt } from './shape'

/** What a piece is made of decides which recipe paints it and how it takes the light. */
export interface Piece {
  name: string; S: Shape
  /** the flat colour everybody starts with */
  col: string
  /** width of the black outline in world units, 0 = none */
  ink: number
  /** how much of the outline's width the shape itself grows by (.28). 0 for thin things: then a stem can run out to a hair and still wear the full black */
  swell?: number
  /** makes the outline thinner or thicker in places */
  inkAt?: (p: V3, /** the face group */ g: number) => number
  crease: number
  /** how often the directions are smoothed over neighbours, so that a shine runs without kinks (0: not at all) */
  calm?: number
  /** pieces with the same sheet share one painted sheet of paper */
  sheet?: string
  /** dots of paint per world unit */
  ppu?: number
  /** how much it shines: 0 dull wood, .3 paint, 1 bare metal */
  gloss?: number
  twoSided?: boolean
  noShadow?: boolean
}
export const pieces: Piece[] = []
export function put(name: string, S: Shape, col: string, o: Partial<Piece> = {}): Piece { const p: Piece = { name, S, col, ink: .055, crease: 50, ...o }; pieces.push(p); return p }

/** Turned on a lathe: rings [radius, height] from the bottom up, n flat sides. The paper: u goes round (at the widest ring), v goes up along the profile. */
export function lathe(rings: V2[], n: number, turn = 0, ax = 0, az = 0, o: { from?: number; to?: number; capTop?: boolean; capBottom?: boolean; wob?: (i: number, j: number) => V2; skip?: (deg: number, y: number) => boolean } = {}): Shape {
  const S = new Shape(), R = Math.max(...rings.map(r => r[0])), a0 = o.from ?? 0, a1 = o.to ?? 360, m = Math.round(n * (a1 - a0) / 360)
  const v = [0]; for (let j = 1; j < rings.length; j++) v.push(v[j - 1] + Math.hypot(rings[j][0] - rings[j - 1][0], rings[j][1] - rings[j - 1][1]))
  const P = (i: number, j: number): V3 => { const a = (turn + a0 + i * 360 / n) * DEG, w = o.wob ? o.wob(i % n, j) : [0, 0], r = rings[j][0] + w[0]; return [ax + r * Math.sin(a), rings[j][1] + w[1], az + r * Math.cos(a)] }
  const U = (i: number) => (a0 + i * 360 / n) * DEG * R
  for (let i = 0; i < m; i++) for (let j = 0; j + 1 < rings.length; j++) {
    if (o.skip?.(turn + a0 + (i + .5) * 360 / n, (rings[j][1] + rings[j + 1][1]) / 2)) continue
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1)
    // outwards: up the profile crossed with round the axis
    const up = sub(rings[j + 1][0] + rings[j + 1][1] > -1e9 ? mul(add(c, d), .5) : c, mul(add(a, b), .5)), side = sub(b, a), nrm = cross(side, up)
    S.quad(a, b, c, d, [U(i), v[j]], [U(i + 1), v[j]], [U(i + 1), v[j + 1]], [U(i), v[j + 1]], 0, len(nrm) > 1e-9 ? nrm : undefined)
  }
  const cap = (j: number, dir: number) => { const l = Array.from({ length: m }, (_, i) => P(i, j)), r = rings[j][0], y0 = v[j] + dir * r; S.fan(l, l.map((_, i) => { const a = (a0 + i * 360 / n) * DEG; return [Math.sin(a) * r, y0 - dir * Math.cos(a) * r] as V2 }), 1, [0, dir, 0]) }
  if (o.capTop) cap(rings.length - 1, 1); if (o.capBottom) cap(0, -1)
  return S
}

export interface BeamOpt { bevel?: number; end?: number | [number | false, number | false]; n?: number; taper?: number; wob?: number; seed?: number | string; bow?: (t: number) => V2; k?: (t: number) => V2; crooked?: number; u0?: number }
/** A plank or post from a to b, w across the front, d deep, its front looking towards `face`. bevel cuts the long edges, end cuts the ends. */
export function beam(a: V3, b: V3, w: number, d: number, face: V3, o: BeamOpt = {}): Shape {
  const S = new Shape(), n = o.n ?? 1, { sec, iv0, front } = boardSec(w, d, o.bevel ?? .03), r = dice(o.seed ?? 'beam')
  const path = line(a, b, n), t0 = norm(sub(b, a)), x0 = norm(cross(face, t0)), y0 = norm(cross(t0, x0))
  if (o.bow) path.forEach((p, i) => { const q = o.bow!(i / n); path[i] = mad(mad(p, x0, -q[0]), y0, q[1]) })
  const st = along(path, face, t => { const k = o.k ? o.k(t) : [1, 1] as V2, tp = 1 - (o.taper ?? 0) * t; return [k[0] * tp, k[1] * tp] })
  if (o.crooked) st.forEach(s => { s.kx = (s.kx ?? 1) * (1 + r.s(o.crooked!)); s.ky = (s.ky ?? 1) * (1 + r.s(o.crooked!)) })
  const e = o.end ?? .02, [ea, eb] = Array.isArray(e) ? e : [e, e]
  sweep(S, sec, st, { iv0, front, capA: ea, capB: eb, u0: o.u0 })
  return S
}
/** A round (n-sided) rod along a path; r may change along the way. */
export function rod(path: V3[], r: number | ((t: number) => number), n = 8, o: { end?: number | [number | false, number | false]; face?: V3; turn?: number } = {}): Shape {
  const S = new Shape(), R = typeof r === 'number' ? r : Math.max(...Array.from({ length: 9 }, (_, i) => r(i / 8))), { sec, iv0, front } = roundSec(R, n, o.turn ?? 0)
  const st = along(path, o.face ?? [0, 0, 1], t => (typeof r === 'number' ? r : r(t)) / R), e = o.end ?? .02, [ea, eb] = Array.isArray(e) ? e : [e, e]
  sweep(S, sec, st, { iv0, front, capA: ea, capB: eb }); return S
}
/** A flat shape cut out of a board: outline (s, t) on a plane, front at `z1`, back at `z0`, front edge cut by `bevel`. grain: degrees the paper is turned. */
export function slab(p: Plane, pts: V2[], z0: number, z1: number, bevel = .03, o: { grain?: number; back?: boolean; bulge?: number; wide?: (a: V2, b: V2) => number; /** how much is broken off the back edge */ foot?: number } = {}): Shape {
  const S = new Shape(), n = pts.length, area = pts.reduce((a, q, i) => { const r = pts[(i + 1) % n]; return a + q[0] * r[1] - r[0] * q[1] }, 0); if (area < 0) pts = [...pts].reverse()
  const g = (o.grain ?? 0) * DEG, cg = Math.cos(g), sg = Math.sin(g), uv = (q: V2): V2 => [q[0] * cg + q[1] * sg, -q[0] * sg + q[1] * cg]
  const inner = inset(pts, bevel, o.wide), F = tris(inner), foot = o.foot ?? 0, back = foot ? inset(pts, foot, o.wide) : pts, zf = z0 + foot
  for (const [a, b, c] of F) S.tri(at(p, ...inner[a], z1), at(p, ...inner[b], z1), at(p, ...inner[c], z1), uv(inner[a]), uv(inner[b]), uv(inner[c]), 0, p.n)
  if (o.back !== false) for (const [a, b, c] of tris(back)) S.tri(at(p, ...back[a], z0), at(p, ...back[b], z0), at(p, ...back[c], z0), uv(back[a]), uv(back[b]), uv(back[c]), 0, mul(p.n, -1))
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = pts[i], b = pts[j], ia = inner[i], ib = inner[j], e: V2 = norm2([b[0] - a[0], b[1] - a[1]]), out: V2 = [e[1], -e[0]], o3 = add(mul(p.ex, out[0]), mul(p.ey, out[1]))
    const z = z1 - bevel, off = (q: V2, k: number): V2 => uv([q[0] + out[0] * k, q[1] + out[1] * k])
    S.quad(at(p, ...ia, z1), at(p, ...ib, z1), at(p, ...b, z), at(p, ...a, z), uv(ia), uv(ib), off(b, bevel * .4), off(a, bevel * .4), 0, add(o3, p.n))
    S.quad(at(p, ...a, z), at(p, ...b, z), at(p, ...b, zf), at(p, ...a, zf), off(a, bevel * .4), off(b, bevel * .4), off(b, bevel * .4 + z - zf), off(a, bevel * .4 + z - zf), 0, o3)
    if (foot) S.quad(at(p, ...a, zf), at(p, ...b, zf), at(p, ...back[j], z0), at(p, ...back[i], z0), off(a, bevel * .4 + z - zf), off(b, bevel * .4 + z - zf), off(b, bevel * .4 + z - z0), off(a, bevel * .4 + z - z0), 0, sub(o3, p.n))
  }
  return S
}
const norm2 = (a: V2): V2 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l] }
/** moves every edge of a counter-clockwise outline inwards */
export function inset(pts: V2[], d: number, wide?: (a: V2, b: V2) => number): V2[] {
  const n = pts.length, w = pts.map((q, i) => wide ? wide(q, pts[(i + 1) % n]) : d) // w: how far edge i moves
  return pts.map((q, i) => { const h = (i + n - 1) % n, a = pts[h], b = pts[(i + 1) % n], e = norm2([q[0] - a[0], q[1] - a[1]]), f = norm2([b[0] - q[0], b[1] - q[1]]), m = norm2([-e[1] - f[1], e[0] + f[0]]), c = Math.max(.4, m[0] * -e[1] + m[1] * e[0])
    if (w[h] === w[i]) return [q[0] + m[0] * w[i] / c, q[1] + m[1] * w[i] / c]
    const x = e[0] * f[1] - e[1] * f[0]; if (Math.abs(x) < .06) { const k = (w[h] + w[i]) / 2; return [q[0] + m[0] * k / c, q[1] + m[1] * k / c] } // nearly straight on: meet in the middle
    const p: V2 = [q[0] - e[1] * w[h], q[1] + e[0] * w[h]], r: V2 = [q[0] - f[1] * w[i], q[1] + f[0] * w[i]], t = ((r[0] - p[0]) * f[1] - (r[1] - p[1]) * f[0]) / x; return [p[0] + e[0] * t, p[1] + e[1] * t] })
}
/** cuts an outline into triangles by clipping ears */
export function tris(p: V2[]): [number, number, number][] {
  const turned = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1] }, 0) < 0, l = p.map((_, i) => i); if (turned) l.reverse()
  const out: [number, number, number][] = [], X = (a: V2, b: V2, c: V2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  let guard = 0
  while (l.length > 3 && guard++ < 4000) {
    let done = false, best = -1, bq = -1
    for (let i = 0; i < l.length; i++) {
      const a = l[(i + l.length - 1) % l.length], b = l[i], c = l[(i + 1) % l.length], k = X(p[a], p[b], p[c]); if (k <= 1e-12) continue
      if (l.some(q => q !== a && q !== b && q !== c && X(p[a], p[b], p[q]) >= -1e-12 && X(p[b], p[c], p[q]) >= -1e-12 && X(p[c], p[a], p[q]) >= -1e-12)) continue
      const L = Math.max(Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), Math.hypot(p[c][0] - p[b][0], p[c][1] - p[b][1]), Math.hypot(p[a][0] - p[c][0], p[a][1] - p[c][1])), q = k / (L * L)
      if (q > bq) { bq = q; best = i }
    }
    if (best >= 0) { const i = best; out.push([l[(i + l.length - 1) % l.length], l[i], l[(i + 1) % l.length]]); l.splice(i, 1); done = true }
    if (!done) l.splice(0, 1)
  }
  if (l.length === 3) out.push([l[0], l[1], l[2]])
  return out
}
/** an eight-sided bolt head sitting on a surface: a low dome with a flat rim */
export function bolt(c: V3, n: V3, r: number, h = r * .6, sides = 8, turn = .4): Shape {
  const S = new Shape(); n = norm(n); const x = norm(cross(Math.abs(n[1]) > .9 ? [0, 0, 1] : [0, 1, 0], n)), y = cross(n, x)
  const ring = (k: number, z: number) => Array.from({ length: sides }, (_, i): V3 => { const a = turn + i / sides * TAU; return add(mad(c, n, z), add(mul(x, Math.cos(a) * r * k), mul(y, Math.sin(a) * r * k))) })
  const uv = (k: number, i: number): V2 => { const a = turn + i / sides * TAU; return [Math.cos(a) * r * k, Math.sin(a) * r * k] }
  const L: [number, number, number][] = [[1, -.05, 1.35], [1, h * .35, 1], [.62, h * .85, .62], [0, h, 0]], R = L.slice(0, 3).map(([k, z]) => ring(k, z))
  for (let q = 0; q < 2; q++) for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; S.quad(R[q][i], R[q][j], R[q + 1][j], R[q + 1][i], uv(L[q][2], i), uv(L[q][2], i + 1), uv(L[q + 1][2], i + 1), uv(L[q + 1][2], i), 0, add(n, mul(sub(R[q][i], c), 1 / r))) }
  const top = mad(c, n, h); for (let i = 0; i < sides; i++) S.tri(R[2][i], R[2][(i + 1) % sides], top, uv(.62, i), uv(.62, i + 1), [0, 0], 0, n)
  return S
}
/** a bent bar: a cross-section pulled round a centre in a plane, from angle a to b (degrees, 0 = up, positive = to the right) */
export function arch(p: Plane, cs: number, ct: number, ri: number, ro: number, z0: number, z1: number, a: number, b: number, n: number, o: { bevel?: number; bevelIn?: number; end?: number | false; wob?: (i: number) => V2 } = {}): Shape {
  const S = new Shape(), w = ro - ri, d = z1 - z0, bv = o.bevel ?? .05, A = w / 2, C = d / 2
  // corners: back outer, front outer edge cut, front inner edge cut, back inner. v = 0 on the front's outer edge
  const sec: V2[] = [[A, -C], [A, C - bv], [A - bv, C], [-A + (o.bevelIn ?? bv), C], [-A, C - (o.bevelIn ?? bv)], [-A, -C]]
  const rm = (ri + ro) / 2, st: Station[] = Array.from({ length: n + 1 }, (_, i) => { const t = mix(a, b, i / n) * DEG, q = o.wob ? o.wob(i) : [0, 0], x = add(mul(p.ex, Math.sin(t)), mul(p.ey, Math.cos(t))); return { c: at(p, cs + Math.sin(t) * (rm + q[0]), ct + Math.cos(t) * (rm + q[0]), (z0 + z1) / 2), x, y: p.n, kx: 1 + q[1], ky: 1, u: t * rm } })
  sweep(S, sec, st, { iv0: 2, front: [2, 3], closed: true, capA: o.end ?? 0, capB: o.end ?? 0, u0: a * DEG * rm }); return S
}
export { Shape, sweep, boardSec, roundSec, along, line, curve, at, flat, dice, type Rng, type V2, type V3, type Station }
