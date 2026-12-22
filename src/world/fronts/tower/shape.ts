// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// Chunky low-poly shapes. Every face also knows its place on the piece's own flat sheet of paper (u, v, in world units):
// u runs along the grain, v across it, and the sides fold out from the front like a box cut open. The painter only ever sees that sheet.
import { type V2, type V3, add, cross, dot, len, mad, mix, mul, norm, sub, TAU } from './math'

export class Shape {
  p: V3[] = []; uv: V2[] = []; g: number[] = []        // three entries per triangle
  hull = true
  tri(a: V3, b: V3, c: V3, ua: V2, ub: V2, uc: V2, g = 0, out?: V3) {
    const n = cross(sub(b, a), sub(c, a)); if (len(n) < 1e-9) return
    if (out && dot(n, out) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub] }
    this.p.push(a, b, c); this.uv.push(ua, ub, uc); this.g.push(g, g, g)
  }
  /** a, b, c, d go round the face */
  quad(a: V3, b: V3, c: V3, d: V3, ua: V2, ub: V2, uc: V2, ud: V2, g = 0, out?: V3) {
    // cut along the shorter diagonal, that keeps bent faces round
    if (len(sub(a, c)) <= len(sub(b, d))) { this.tri(a, b, c, ua, ub, uc, g, out); this.tri(a, c, d, ua, uc, ud, g, out) }
    else { this.tri(a, b, d, ua, ub, ud, g, out); this.tri(b, c, d, ub, uc, ud, g, out) }
  }
  fan(l: V3[], u: V2[], g = 0, out?: V3) { for (let i = 1; i + 1 < l.length; i++) this.tri(l[0], l[i], l[i + 1], u[0], u[i], u[i + 1], g, out) }
  add(o: Shape, du = 0, dv = 0) { o.p.forEach((q, i) => { this.p.push(q); this.uv.push([o.uv[i][0] + du, o.uv[i][1] + dv]); this.g.push(o.g[i]) }); return this }
  /** corner normals: faces of one group that meet at less than `crease` degrees are blended, big faces count more. `calm`: how often every corner then takes the middle of its neighbours, so that a shine runs along a bent pipe without kinks */
  normals(crease = 60, calm = 0): { n: V3[]; push: V3[] } {
    const key = (q: V3) => `${Math.round(q[0] * 2e3)},${Math.round(q[1] * 2e3)},${Math.round(q[2] * 2e3)}`
    const F: V3[] = [], at = new Map<string, number[]>(), c = Math.cos(crease * Math.PI / 180)
    for (let i = 0; i < this.p.length; i += 3) F.push(cross(sub(this.p[i + 1], this.p[i]), sub(this.p[i + 2], this.p[i])))
    const U = F.map(norm)
    this.p.forEach((q, i) => { const k = key(q); const l = at.get(k); if (l) l.push(i); else at.set(k, [i]) })
    const n: V3[] = [], push: V3[] = []
    this.p.forEach((q, i) => {
      const f = i / 3 | 0; let s: V3 = [0, 0, 0]; const l = at.get(key(q))!
      for (const j of l) { const e = j / 3 | 0; if (this.g[j] === this.g[i] && dot(U[f], U[e]) > c) s = add(s, F[e]) }
      n.push(norm(s))
      // the outline copy is pushed out so far that every face moves by the full width: solve it by a few steps
      const uniq: V3[] = []; for (const j of l) { const e = U[j / 3 | 0]; if (!uniq.some(x => dot(x, e) > .995)) uniq.push(e) }
      // faces that look nearly the same way count as one side, however many there are, or the outline gets bumps
      const sides: V3[] = []; for (const e of uniq) { const k = sides.findIndex(x => dot(norm(x), e) > .88); if (k < 0) sides.push(e); else sides[k] = add(sides[k], e) }
      const v = norm(sides.reduce((a, b) => add(a, norm(b)), [0, 0, 0] as V3))
      const low = Math.min(...uniq.map(e => dot(v, e))); push.push(mul(v, Math.min(1.6, 1 / Math.max(.35, low))))
    })
    if (calm > 0) {
      const ids = new Map<string, number>(), id = this.p.map((q, i) => { const k = `${key(q)}|${n[i].map(x => Math.round(x * 50)).join()}`; if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k)! })
      let N: V3[] = []; id.forEach((k, i) => { N[k] = n[i] }); const near = N.map(() => new Set<number>()); for (let i = 0; i < id.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { near[id[i + a]].add(id[i + b]); near[id[i + b]].add(id[i + a]) }
      for (let t = 0; t < calm; t++) N = N.map((q, k) => { let s: V3 = mul(q, 2); for (const j of near[k]) if (dot(N[j], q) > c) s = add(s, N[j]); return norm(s) })
      id.forEach((k, i) => { n[i] = N[k] })
    }
    return { n, push }
  }
}

export interface Station { c: V3; x: V3; y: V3; kx?: number; ky?: number; u?: number; off?: (sx: number, sy: number, j: number) => V2 }
export interface SweepOpt { iv0?: number; closed?: boolean; capA?: number | false; capB?: number | false; front?: [number, number]; g?: (j: number) => number; u0?: number; v?: number[]; capG?: number }
/**
 * Pulls a cross-section along a path. sec: corners of the section (x across the front, y towards the viewer).
 * iv0: the corner where v = 0. capA/capB: how far the ends are chamfered (0 = straight), false = open.
 * front: first and last corner of the front edge, the ends fold out from there.
 */
export function sweep(S: Shape, sec: V2[], st: Station[], o: SweepOpt = {}) {
  const N = sec.length, iv0 = o.iv0 ?? 0, closed = o.closed ?? true, last = closed ? N : N - 1
  const turn = Math.sign(sec.reduce((a, q, i) => { const r = sec[(i + 1) % N]; return a + q[0] * r[1] - r[0] * q[1] }, 0)) || 1
  const pt = (s: Station, j: number): V3 => { let [x, y] = sec[j % N]; if (s.off) { const d = s.off(x, y, j % N); x += d[0]; y += d[1] } return mad(mad(s.c, s.x, x * (s.kx ?? 1)), s.y, y * (s.ky ?? 1)) }
  let v: number[]
  if (o.v) v = o.v
  else { v = [0]; for (let j = 0; j < N; j++) v.push(v[j] + Math.hypot(sec[(j + 1) % N][0] - sec[j][0], sec[(j + 1) % N][1] - sec[j][1])); const z = v[iv0]; v = v.map(q => q - z) }
  const u: number[] = [o.u0 ?? 0]; for (let i = 1; i < st.length; i++) u.push(st[i].u ?? u[i - 1] + len(sub(st[i].c, st[i - 1].c)))
  for (let i = 0; i + 1 < st.length; i++) for (let j = 0; j < last; j++) {
    const a = pt(st[i], j), b = pt(st[i + 1], j), c = pt(st[i + 1], j + 1), d = pt(st[i], j + 1), e = sec[(j + 1) % N], f = sec[j % N]
    // outwards is to the right of the section's edge when its corners run anticlockwise
    const face = add(mul(st[i].x, (e[1] - f[1]) * turn), mul(st[i].y, (f[0] - e[0]) * turn))
    S.quad(a, b, c, d, [u[i], v[j]], [u[i + 1], v[j]], [u[i + 1], v[j + 1]], [u[i], v[j + 1]], o.g ? o.g(j) : 0, face)
  }
  const cap = (s: Station, inner: Station, uu: number, dir: number, ch: number) => {
    const out = norm(sub(s.c, inner.c)), [f0] = o.front ?? [iv0, iv0 + 1], yf = sec[f0 % N][1], x0 = sec[f0 % N][0], sg = Math.sign((sec[(o.front ?? [iv0, iv0 + 1])[1] % N][0]) - x0) || 1
    const uvOf = (x: number, y: number, extra: number): V2 => [uu + dir * (extra + (yf - y)), v[f0] + (x - x0) * sg]
    const ring = sec.map((_, j) => pt(s, j)), cen = s.c
    if (ch > 0) {
      const w = Math.max(...sec.map(q => Math.abs(q[0]))), h = Math.max(...sec.map(q => Math.abs(q[1]))), kx = Math.max(.1, 1 - ch / w), ky = Math.max(.1, 1 - ch / h)
      const s2: Station = { ...s, c: mad(s.c, out, ch), kx: (s.kx ?? 1) * kx, ky: (s.ky ?? 1) * ky }, r2 = sec.map((_, j) => pt(s2, j))
      for (let j = 0; j < N; j++) { const k = (j + 1) % N; const m = mul(add(add(ring[j], ring[k]), add(r2[j], r2[k])), .25)
        const isF = v[j] >= v[f0] - 1e-6 && v[j + 1] <= v[f0] + Math.abs(sec[(o.front ?? [iv0, iv0 + 1])[1] % N][0] - x0) + 1e-6
        const A: V2 = isF ? [uu, v[j]] : uvOf(sec[j][0], sec[j][1], 0), B: V2 = isF ? [uu, v[j + 1]] : uvOf(sec[k][0], sec[k][1], 0)
        S.quad(ring[j], ring[k], r2[k], r2[j], A, B, uvOf(sec[k][0] * kx, sec[k][1] * ky, ch), uvOf(sec[j][0] * kx, sec[j][1] * ky, ch), o.capG ?? 0, add(sub(m, cen), mul(out, ch))) }
      S.fan(r2, sec.map(q => uvOf(q[0] * kx, q[1] * ky, ch)), o.capG ?? 0, out)
    } else S.fan(ring, sec.map(q => uvOf(q[0], q[1], 0)), o.capG ?? 0, out)
  }
  if (closed && o.capA !== false) cap(st[0], st[1], u[0], -1, o.capA ?? 0)
  if (closed && o.capB !== false) cap(st[st.length - 1], st[st.length - 2], u[u.length - 1], 1, o.capB ?? 0)
  return { L: u[u.length - 1], v }
}
/** cross-section of a board: w across the front, d deep, b chamfer. Corner 0 and 1 are the front face, v = 0 at corner 0. */
export function boardSec(w: number, d: number, b: number): { sec: V2[]; iv0: number; front: [number, number] } {
  const a = w / 2, c = d / 2
  // start in the middle of the back so the paper's seam is never seen
  return { sec: [[-a * .02, -c], [-a + b, -c], [-a, -c + b], [-a, c - b], [-a + b, c], [a - b, c], [a, c - b], [a, -c + b], [a - b, -c]], iv0: 4, front: [4, 5] }
}
/** a round section with n corners, starting at the back */
export function roundSec(r: number, n: number, turn = 0): { sec: V2[]; iv0: number; front: [number, number] } {
  const sec = Array.from({ length: n }, (_, i): V2 => { const a = -TAU / 4 + turn + (i + .5) / n * TAU; return [-Math.cos(a) * r, Math.sin(a) * r] })
  return { sec, iv0: Math.floor(n / 2) - 1, front: [Math.floor(n / 2) - 1, Math.floor(n / 2)] }
}
/** stations along a path: x = up x tangent (across), y = towards the viewer side `face` */
export function along(path: V3[], face: V3 | ((i: number) => V3), k?: (t: number, i: number) => number | V2): Station[] {
  return path.map((c, i) => {
    const t = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)])), f = typeof face === 'function' ? face(i) : face
    const x = norm(cross(f, t)), y = norm(cross(t, x)); const s = k ? k(i / (path.length - 1), i) : 1
    return { c, x: mul(x, -1), y, kx: typeof s === 'number' ? s : s[0], ky: typeof s === 'number' ? s : s[1] }
  })
}
export const line = (a: V3, b: V3, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), mix(a[2], b[2], i / n)])
/** a smooth curve through points (Catmull-Rom), n steps between two of them */
export function curve(p: V3[], n: number): V3[] {
  const out: V3[] = []
  for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)) as V3) } }
  out.push(p[p.length - 1]); return out
}
