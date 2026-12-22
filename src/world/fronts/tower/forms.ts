// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// The fat, slightly crooked pieces everything is made of. All of them give back a Shape whose paper runs with the grain (u, in metres).
import { Shape, add, sub, mul, mad, mix, norm, cross, dot, len, clamp, DEG, TAU, dice, wave, type V2, type V3, type Plane } from './kit'
import { tris as ears } from './build'

export interface WoodOpt {
  seed?: number | string
  /** how many pieces along the grain, and across the front */
  n?: number; m?: number
  /** how round the long edges are */
  edge?: number
  /** how deep the ends are chipped, first and last end */
  chip?: number | [number, number]
  /** width and depth along the piece, t = 0..1 */
  wide?: (t: number) => number; deep?: (t: number) => number
  /** how much its sides wobble, in metres */
  crooked?: number
  /** degrees it turns round its own axis from one end to the other */
  twist?: number
  /** how much the front bulges in the middle */
  belly?: number
  /** notches in the long sides: [where 0..1, side -1 or 1, how deep, how long 0..1] */
  nicks?: [number, number, number, number][]
  u0?: number
  /** the front face stays where it is when the piece gets thicker or thinner (ledges: the top stays level) */
  keep?: boolean
  /** no cut ends, because they are hidden behind something: paint isn't worn off there */
  open?: boolean
}
/**
 * A piece of timber along a path: a plank, a post, a bent beam. `w` across the front, `d` deep, its front looking towards `face`.
 * u runs along the grain, v = 0 at the front's first edge, the sides fold out from there.
 */
export function wood(path: V3[], w: number, d: number, face: V3 | ((t: number) => V3), o: WoodOpt = {}): Shape {
  const r = dice(o.seed ?? 'wood'), n0 = path.length - 1, m = o.m ?? 3, e = Math.min(o.edge ?? .05, w * .3, d * .45), S = new Shape(), cr = o.crooked ?? 0
  const chip = o.chip === undefined ? [.05, .05] : Array.isArray(o.chip) ? o.chip : [o.chip, o.chip]
  // the stations: where the piece is, which way is across and which way is front
  const st = path.map((c, i) => {
    const t = i / n0, T = norm(sub(path[Math.min(n0, i + 1)], path[Math.max(0, i - 1)])), f = typeof face === 'function' ? face(t) : face
    let x = norm(cross(T, f)), y = norm(cross(x, T)); if (o.twist) { const a = o.twist * (t - .5) * DEG, X = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); y = add(mul(y, Math.cos(a)), mul(x, -Math.sin(a))); x = X }
    return { c, T, x, y, t, W: w * (o.wide?.(t) ?? 1), D: d * (o.deep?.(t) ?? 1), l: r.s(cr), r: r.s(cr), z: r.s(cr * .7) } })
  // the section, starting in the middle of the back so that the seam is never seen. a, b: -1..1 of half the width and half the depth; ea, eb: how far the rounding pulls them back
  const sec: { a: number; b: number; ea: number; eb: number; front: boolean }[] = [
    { a: 0, b: -1, ea: 0, eb: 0, front: false }, { a: -1, b: -1, ea: 1, eb: 0, front: false }, { a: -1, b: -1, ea: 0, eb: 1, front: false }, { a: -1, b: 1, ea: 0, eb: -1, front: false }]
  for (let j = 0; j <= m; j++) sec.push({ a: -1 + 2 * j / m, b: 1, ea: j === 0 ? 1 : j === m ? -1 : 0, eb: 0, front: true })
  sec.push({ a: 1, b: 1, ea: 0, eb: -1, front: false }, { a: 1, b: -1, ea: 0, eb: 1, front: false }, { a: 1, b: -1, ea: -1, eb: 0, front: false })
  // a sawn end is never square: it is cut at a slant, and a little rough
  const N = sec.length, cutAt = [0, 1].map(() => [r.s(1), r.s(.7)]), rough = [0, 1].map(() => Array.from({ length: N }, () => r.s(.35))), jag = (k: number, j: number) => cutAt[k][0] * sec[j].a * .7 + cutAt[k][1] * sec[j].b * .5 + rough[k][j]
  /** point j of station i; `inn` pulls it inwards for the chamfer at the ends */
  const pt = (i: number, j: number, inn = 0): V3 => {
    const s = st[i], q = sec[j % N], hw = s.W / 2 - inn, hd = s.D / 2 - inn; let a = q.a * hw + q.ea * e, b = q.b * hd + q.eb * e + (o.keep ? (d - s.D) / 2 : 0); a += q.a < 0 ? s.l * -q.a : s.r * q.a; if (q.front) b += s.z + (o.belly ?? 0) * (1 - q.a * q.a)
    for (const [at, side, deep, long] of o.nicks ?? []) if (side * q.a > .5) a -= side * deep * clamp(1 - Math.abs(s.t - at) / long * 2)
    let p = mad(mad(s.c, s.x, a), s.y, b)
    if (i === 0 || i === n0) { const k = i ? 1 : 0; p = mad(p, s.T, (i ? 1 : -1) * (chip[k] * jag(k, j % N) + inn)) }
    return p }
  const mid = n0 >> 1, v = [0]; for (let j = 0; j < N; j++) v.push(v[j] + len(sub(pt(mid, j + 1), pt(mid, j)))); const v0 = v[4]
  const u = [o.u0 ?? 0]; for (let i = 1; i <= n0; i++) u.push(u[i - 1] + len(sub(st[i].c, st[i - 1].c)))
  for (let i = 0; i < n0; i++) for (let j = 0; j < N; j++) {
    const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), D = pt(i, j + 1)
    S.quad(a, b, c, D, [u[i], v[j] - v0], [u[i + 1], v[j] - v0], [u[i + 1], v[j + 1] - v0], [u[i], v[j + 1] - v0], 0, sub(mul(add(add(a, b), add(c, D)), .25), mul(add(st[i].c, st[i + 1].c), .5))) }
  if (o.open) return S
  // the ends: a chamfer all round and a flat face
  const ee = Math.min(e, Math.min(w, d) * .22)
  for (const [i, side] of [[0, -1], [n0, 1]] as const) {
    const s = st[i], ring = sec.map((_, j) => pt(i, j)), R = sec.map((_, j) => pt(i, j, ee)), out = mul(s.T, side), c = mul(ring.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / N), cc = mul(R.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / N)
    const uv = (p: V3, x: number): V2 => { const q = sub(p, s.c); return [u[i] + side * (x + (s.D / 2 - dot(q, s.y))), dot(q, s.x) + s.W / 2] }
    for (let j = 0; j < N; j++) { const h = (j + 1) % N; S.quad(ring[j], ring[h], R[h], R[j], uv(ring[j], 0), uv(ring[h], 0), uv(R[h], ee), uv(R[j], ee), 0, add(mul(out, .5), norm(sub(mul(add(ring[j], ring[h]), .5), c)))); S.tri(R[j], R[h], cc, uv(R[j], ee), uv(R[h], ee), uv(cc, ee), 1, out) }
  }
  return S
}
/** a straight plank from a to b; bow moves its middle line */
export const plank = (a: V3, b: V3, w: number, d: number, face: V3, o: WoodOpt & { bow?: (t: number) => V3 } = {}): Shape => { const n = o.n ?? 3; return wood(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p: V3 = [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; return o.bow ? add(p, o.bow(t)) : p }), w, d, face, o) }

const N2 = (x: number, y: number): V2 => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
/** A flat shape cut out of thick stuff with a round front edge and a smaller round back edge: brackets, buttons, plates. Outline [s, t] on a plane, grain in degrees. */
export function loaf(p: Plane, pts: V2[], z0: number, z1: number, round = .08, o: { grain?: number; steps?: number } = {}): Shape {
  const area = pts.reduce((a, q, i) => { const r = pts[(i + 1) % pts.length]; return a + q[0] * r[1] - r[0] * q[1] }, 0); if (area < 0) pts = [...pts].reverse()
  const S = new Shape(), n = pts.length, g = (o.grain ?? 0) * DEG, cg = Math.cos(g), sg = Math.sin(g), steps = o.steps ?? 2, back = Math.min(round * .6, (z1 - z0) * .3)
  const at = (q: V2, z: number): V3 => add(add(mul(p.n, p.o + z), mul(p.ex, q[0])), mul(p.ey, q[1])), uv = (q: V2): V2 => [q[0] * cg + q[1] * sg, -q[0] * sg + q[1] * cg]
  // every corner moves inwards along the middle of its two edges
  const inn = pts.map((q, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], e = N2(q[0] - a[0], q[1] - a[1]), f = N2(b[0] - q[0], b[1] - q[1]), m = N2(-e[1] - f[1], e[0] + f[0]), c = Math.max(.45, -m[0] * e[1] + m[1] * e[0]); return [m[0] / c, m[1] / c] as V2 }), ins = (d: number) => pts.map((q, i): V2 => [q[0] + inn[i][0] * d, q[1] + inn[i][1] * d])
  const rings: { l: V2[]; z: number; v: number }[] = [{ l: ins(back), z: z0, v: z1 - z0 + back }, { l: pts, z: z0 + back, v: z1 - z0 - back }, { l: pts, z: z1 - round, v: round }]
  for (let k = 1; k <= steps; k++) { const a = k / steps * 90 * DEG; rings.push({ l: ins(round * (1 - Math.cos(a))), z: z1 - round + round * Math.sin(a), v: round * (1 - k / steps) }) }
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = rings[k], B = rings[k + 1], e = N2(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]), o3 = add(add(mul(p.ex, e[1]), mul(p.ey, -e[0])), mul(p.n, k === 0 ? -.6 : k < 2 ? 0 : .3 + k * .3)), off = (q: V2, v: number): V2 => uv([q[0] + e[1] * v, q[1] - e[0] * v])
    S.quad(at(A.l[i], A.z), at(A.l[j], A.z), at(B.l[j], B.z), at(B.l[i], B.z), off(pts[i], A.v), off(pts[j], A.v), off(pts[j], B.v), off(pts[i], B.v), 0, o3) }
  const F = rings[rings.length - 1], B = rings[0]
  for (const [a, b, c] of ears(F.l)) S.tri(at(F.l[a], z1), at(F.l[b], z1), at(F.l[c], z1), uv(F.l[a]), uv(F.l[b]), uv(F.l[c]), 0, p.n)
  for (const [a, b, c] of ears(B.l)) S.tri(at(B.l[a], z0), at(B.l[b], z0), at(B.l[c], z0), uv(B.l[a]), uv(B.l[b]), uv(B.l[c]), 0, mul(p.n, -1))
  return S
}
/** A rope or a cable along a path, round, with small lumps you can feel in the outline. */
export function cord(path: V3[], r: number | ((t: number) => number), o: { sides?: number; lump?: number; seed?: number | string } = {}): Shape {
  const S = new Shape(), n = path.length - 1, k = o.sides ?? 7, w = wave(o.seed ?? 'cord'), R = (t: number) => (typeof r === 'number' ? r : r(t)); let X: V3 = [1, 0, 0]
  const fr = path.map((c, i) => { const T = norm(sub(path[Math.min(n, i + 1)], path[Math.max(0, i - 1)])), q = sub(X, mul(T, dot(X, T))); X = len(q) < .2 ? norm(cross(Math.abs(T[2]) > .9 ? [0, 1, 0] : [0, 0, 1], T)) : norm(q); return { c, x: X, y: cross(T, X), T } }), us = [0]; for (let i = 1; i <= n; i++) us.push(us[i - 1] + len(sub(path[i], path[i - 1])))
  const pt = (i: number, j: number): V3 => { const f = fr[i], a = (j % k) / k * TAU, q = R(i / n) * (1 + (o.lump ?? 0) * w(i * 1.7 + (j % k) * 3.1)); return add(f.c, add(mul(f.x, Math.cos(a) * q), mul(f.y, Math.sin(a) * q))) }, per = TAU * R(.5) / k
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) S.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1), [us[i], j * per], [us[i + 1], j * per], [us[i + 1], (j + 1) * per], [us[i], (j + 1) * per], 0, sub(mul(add(pt(i, j), pt(i + 1, j + 1)), .5), mul(add(fr[i].c, fr[i + 1].c), .5)))
  for (const [i, s] of [[0, -1], [n, 1]] as const) { const f = fr[i], c = mad(f.c, f.T, s * R(i / n) * .35); for (let j = 0; j < k; j++) S.tri(pt(i, j), pt(i, j + 1), c, [us[i], j * per], [us[i], (j + 1) * per], [us[i] + s * .1, (j + .5) * per], 0, mul(f.T, s)) }
  return S
}
/** a wire wound round a line from a to b: `turns` times, `R` wide, `r` thick */
export const coil = (a: V3, b: V3, R: number | ((t: number) => number), r: number, turns: number, o: { per?: number; sides?: number; from?: number } = {}): Shape => {
  const T = norm(sub(b, a)), X = norm(cross(Math.abs(T[1]) > .9 ? [0, 0, 1] : [0, 1, 0], T)), Y = cross(T, X), n = Math.round(turns * (o.per ?? 8)), at = (t: number) => (typeof R === 'number' ? R : R(t))
  return cord(Array.from({ length: n + 1 }, (_, i): V3 => { const t = i / n, w = (o.from ?? 0) * DEG + t * turns * TAU; return add([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], add(mul(X, Math.cos(w) * at(t)), mul(Y, Math.sin(w) * at(t)))) }), r, { sides: o.sides ?? 5 })
}
/** A thin thing with two sides: cloth, lace, a rug. P(u, v) with u and v from 0 to 1; t = how thick. The paper is in metres, u along the cloth. */
export function cloth(P: (u: number, v: number) => V3, nu: number, nv: number, t: number, size: V2): Shape {
  const S = new Shape(), g = Array.from({ length: nu + 1 }, (_, i) => Array.from({ length: nv + 1 }, (_, j) => P(i / nu, j / nv)))
  const nn = g.map((c, i) => c.map((_, j) => norm(cross(sub(g[Math.min(nu, i + 1)][j], g[Math.max(0, i - 1)][j]), sub(g[i][Math.max(0, j - 1)], g[i][Math.min(nv, j + 1)])))))
  const at = (i: number, j: number, s: number) => mad(g[i][j], nn[i][j], s * t / 2), uv = (i: number, j: number): V2 => [i / nu * size[0], j / nv * size[1]]
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const s of [1, -1]) S.quad(at(i, j, s), at(i + 1, j, s), at(i + 1, j + 1, s), at(i, j + 1, s), uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1), 0, mul(nn[i][j], s))
  const edge = (a: [number, number], b: [number, number], o: V3) => S.quad(at(...a, 1), at(...b, 1), at(...b, -1), at(...a, -1), uv(...a), uv(...b), uv(...b), uv(...a), 0, o)
  for (let i = 0; i < nu; i++) { edge([i, 0], [i + 1, 0], sub(g[i][0], g[i][1])); edge([i, nv], [i + 1, nv], sub(g[i][nv], g[i][nv - 1])) }
  for (let j = 0; j < nv; j++) { edge([0, j], [0, j + 1], sub(g[0][j], g[1][j])); edge([nu, j], [nu, j + 1], sub(g[nu][j], g[nu - 1][j])) }
  return S
}
/** A stuffed thing along a line: a leather pad, a bolster. Every station says where its middle is, how far it goes to both sides (w) and up and down (h); flat < 1 makes it squarer, 1 is an ellipse. */
export function stuffed(st: { c: V3; w: number; h: number; side: V3; up: V3 }[], n = 16, square: V2 = [.5, .7]): Shape {
  const S = new Shape(), m = st.length - 1, p = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e
  const P = (i: number, j: number): V3 => { const s = st[i], a = (j % n) / n * TAU; return add(s.c, add(mul(s.side, p(Math.cos(a), square[0]) * s.w), mul(s.up, p(Math.sin(a), square[1]) * s.h))) }
  const u = [0]; for (let i = 1; i <= m; i++) u.push(u[i - 1] + len(sub(st[i].c, st[i - 1].c))); const v = [0], q = m >> 1; for (let j = 0; j < n; j++) v.push(v[j] + len(sub(P(q, j + 1), P(q, j))))
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), [u[i], v[j]], [u[i + 1], v[j]], [u[i + 1], v[j + 1]], [u[i], v[j + 1]], 0, sub(mul(add(P(i, j), P(i + 1, j + 1)), .5), mul(add(st[i].c, st[i + 1].c), .5)))
  for (const [i, s] of [[0, -1], [m, 1]] as const) { const T = mul(norm(sub(st[Math.min(m, i + 1)].c, st[Math.max(0, i - 1)].c)), s), c = mad(st[i].c, T, st[i].h * .5); for (let j = 0; j < n; j++) S.tri(P(i, j), P(i, j + 1), c, [u[i], v[j]], [u[i], v[j + 1]], [u[i] + s * st[i].h, (v[j] + v[j + 1]) / 2], 0, T) }
  return S
}
