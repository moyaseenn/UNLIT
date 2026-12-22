// What changes in the renderer so that round metal carries its paint like a pipe that was rolled open, and the lamp's streak runs along it (src/world/round.ts says how). Every place stands there exactly once: [file, as it is now, as it will be]
const P = 'src/world/pieces.ts', S = 'src/render/paint/shaders.ts', C = 'src/render/paint/colours.ts', W = 'src/world/pen.ts'
/** painters of mine: always the newest */
export const mine = ['iron.ts', 'tile.ts'].map(f => 'tools/paint/' + f)
/** new files */
export const fresh = ['src/world/round.ts']
export const places = [
  // ---- pieces.ts: every corner of round metal says how far along, how far round, and which way the thing runs there
  [P, "import type { Pen, V2, V3 } from './pen'\n", "import type { Pen, V2, V3 } from './pen'\nimport { HALF, pointed, roundAt, runsOf, sideOf, wayOf } from './round'\n"],
  [P, 'const TURN: V3 = norm([-0.4, 0.42, 0.81]), turnsOf = new WeakMap<Studied, number[]>()\n', `const turnsOf = new WeakMap<Studied, number[]>(), waysOf = new WeakMap<Studied, Way[]>()
/** Round metal (round.ts), for every corner: how far along the thing it is and how long the thing is, in metres of the strip, how far the lamp's streak runs, and the thing's axis there */
interface Way { u: number; long: number; runs: number; axis: V3; /** the direction this corner faces, the same for all faces of the skin, so no face stands out */ n?: V3 }
/** Faces that share their light across an edge (or nearly: less than 25 degrees apart) are one skin of metal, however few sides a pipe has. */
function skins(S: Shape, Q: Studied): Map<number, number[]> {
  const T = Q.of.length, up = Array.from({ length: T }, (_, i) => i), root = (i: number): number => { while (up[i] !== i) { up[i] = up[up[i]!]!; i = up[i]! } return i }, ids = S.p.map(q => q.map(x => Math.round(x * 1000)).join()), at = new Map<string, number[]>(), out = new Map<number, number[]>()
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) { let i = t * 3 + e, j = t * 3 + ((e + 1) % 3); if (ids[i]! > ids[j]!) [i, j] = [j, i]; const k = ids[i]! + '|' + ids[j]!, l = at.get(k); if (!l) { at.set(k, [i, j]); continue } for (let m = 0; m < l.length; m += 2) if (dot(Q.n[i]!, Q.n[l[m]!]!) > 0.906 && dot(Q.n[j]!, Q.n[l[m + 1]!]!) > 0.906) up[root(t)] = root(Math.floor(l[m]! / 3)); l.push(i, j) }
  for (let t = 0; t < T; t++) { const r = root(t), l = out.get(r); if (l) l.push(t); else out.set(r, [t]) } return out
}
export const ways = (S: Shape, Q: Studied): Way[] => { turns(S, Q); return waysOf.get(Q)! }
`],
  [P, 'const out = new Array<number>(S.p.length).fill(NaN), at = new Map<string, V3>()', 'const way = S.p.map((): Way => ({ u: 0, long: 0, runs: 0, axis: [0, 1, 0] })); waysOf.set(Q, way); const out = new Array<number>(S.p.length).fill(NaN), at = new Map<string, V3>()'],
  [P, 'groups = new Map<number, number[]>(); Q.soft.forEach((g, t) => { const l = groups.get(g); if (l) l.push(t); else groups.set(g, [t]) })\n', 'groups = skins(S, Q)\n'],
  [P, 'for (let k = 0; k < 3; k++) { const i = t * 3 + k, j = t * 3 + ((k + 1) % 3), d = sub(S.p[j]!, S.p[i]!), l = len(d) || 1, b = dot(sub(Q.n[j]!, Q.n[i]!), d) / (l * l), c = Math.abs(dot(d, g)) / l; v0 = Math.min(v0, S.uv[i]![1]); v1 = Math.max(v1, S.uv[i]![1]); if (c > 0.9) bu = Math.abs(b) > Math.abs(bu) ? b : bu; else if (c < 0.45) bw = Math.abs(b) > Math.abs(bw) ? b : bw }', `for (let k = 0; k < 3; k++) { const v = S.uv[t * 3 + k]![1]; v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
      const d1 = sub(S.p[t * 3 + 1]!, S.p[t * 3]!), d2 = sub(S.p[t * 3 + 2]!, S.p[t * 3]!), m1 = sub(Q.n[t * 3 + 1]!, Q.n[t * 3]!), m2 = sub(Q.n[t * 3 + 2]!, Q.n[t * 3]!), x1 = dot(d1, g), y1 = dot(d1, w), x2 = dot(d2, g), y2 = dot(d2, w), D = x1 * y2 - x2 * y1 // how the light turns over this face, along the grain and across it
      if (Math.abs(D) > 1e-9) { bu = (dot(m1, g) * y2 - dot(m2, g) * y1) / D; bw = (dot(m2, w) * x1 - dot(m1, w) * x2) / D }`],
  [P, '    if (tris.length < 6) return\n    let along = 0, across_ = 0', '    if (tris.length < 6 || tris.every(t => Q.end[t])) return\n    let along = 0, across_ = 0'],
  [P, 'const axis = tu > tw ? W : U; // a pot turns once round its height, a pipe or a ring once round its own middle\n', `const axis = tu > tw ? W : U; // a pot turns once round its height, a pipe or a ring once round its own middle
    const pot = tu > tw ? 1 : 0, most = Math.max(1e-6, Math.abs(along), Math.abs(across_)), runs = runsOf(Math.min(Math.abs(along), Math.abs(across_)) / most), k0 = HALF / Math.max(0.02, Math.min(1.2, area / most)); let a0 = 1e9, a1 = -1e9; for (const t of tris) for (let k = 0; k < 3; k++) { const x = S.uv[t * 3 + k]![pot]!; a0 = Math.min(a0, x); a1 = Math.max(a1, x) }
    for (const t of tris) for (let k = 0; k < 3; k++) { const w = way[t * 3 + k]!; w.u = (S.uv[t * 3 + k]![pot]! - a0) * k0; w.long = pot ? 0 : (a1 - a0) * k0; w.runs = runs }
`],
  [P, 'for (const t of tris) { let first = 0; for (let k = 0; k < 3; k++) { const i = t * 3 + k, n = Q.n[i]!, v = at.get(key(i, si))!; let A = norm(sub(v, [n[0] * dot(v, n), n[1] * dot(v, n), n[2] * dot(v, n)])); if (A[0] * 0.35 + A[1] + A[2] * 0.12 < 0) A = [-A[0], -A[1], -A[2]]; const L = norm(sub(TURN, [A[0] * dot(TURN, A), A[1] * dot(TURN, A), A[2] * dot(TURN, A)])); let o = Math.atan2(dot(cross(L, n), A), dot(L, n)); if (k) { while (o - first > Math.PI) o -= 2 * Math.PI; while (o - first < -Math.PI) o += 2 * Math.PI } else first = o; out[i] = Math.max(-3.9, Math.min(3.9, o)) } }',
    'const mean = new Map<string, V3>(); for (const t of tris) for (let k = 0; k < 3; k++) { const q = key(t * 3 + k, si), m = mean.get(q); mean.set(q, m ? add(m, Q.n[t * 3 + k]!) : Q.n[t * 3 + k]!) }\n    for (const t of tris) { let first = 0, A0: V3 | undefined; for (let k = 0; k < 3; k++) { const i = t * 3 + k, m = norm(mean.get(key(i, si))!), n = dot(m, Q.n[i]!) > 0.8 ? m : Q.n[i]!, v = at.get(key(i, si))!, A = pointed(norm(sub(v, [n[0] * dot(v, n), n[1] * dot(v, n), n[2] * dot(v, n)])), A0); A0 ??= A; let o = roundAt(n, A); if (k) { while (o - first > Math.PI) o -= 2 * Math.PI; while (o - first < -Math.PI) o += 2 * Math.PI } else first = o; out[i] = Math.max(-3.9, Math.min(3.9, o * sideOf(A))); way[i]!.axis = A; way[i]!.n = n } }'],
  [P, "turn = name === 'metal' ? turns(S, Q) : undefined;", "turn = name === 'metal' ? turns(S, Q) : undefined, way = turn ? ways(S, Q) : undefined; let near: number | undefined;"],
  [P, 'n = Q.n[i]!, r = folded', 'n = way?.[i]!.n ?? Q.n[i]!, r = folded'],
  [P, ': S.uv[i]!, u = (turned ? Q.u1 - uv[0] : uv[0] - (glowing ? 0 : Q.u0)) * girth; let v = (uv[1]', ': S.uv[i]!; let u = (turned ? Q.u1 - uv[0] : uv[0] - (glowing ? 0 : Q.u0)) * girth, v = (uv[1]'],
  [P, 'if (turn && !Number.isNaN(turn[i]!)) { p.top = 99; p.bot = 50 + turn[i]! }', 'if (turn && !Number.isNaN(turn[i]!)) { const w = way![i]!, lie = wayOf(norm(p.turned(w.axis)), w.runs, k ? near : undefined); near = lie.angle; p.top = lie.top; p.bot = 50 + turn[i]!; u = w.u; v = lie.v; if (p.long) p.long = w.long }'],
  // ---- pen.ts: the same for what the pen turns and for its wires
  [W, "import { become, sawnWood, weather, type Form, type Painted } from './repaint'\n", "import { become, sawnWood, weather, type Form, type Painted } from './repaint'\nimport { HALF, pointed, roundAt, runsOf, sideOf, wayOf } from './round'\n"],
  [W, 'const PALE: V3 = [-0.458, 0.814, 0.356], TURN: V3 = [-0.402, 0.422, 0.813]\n', 'const PALE: V3 = [-0.458, 0.814, 0.356]\n'],
  [W, 'u?: number; inside?: boolean } = {}) {\n', 'u?: number; inside?: boolean } = {}) {\n    if (prof.length < 2) return // one point makes no surface (people.ts asks for that)\n'],
  [W, '  private turned(v: V3): V3 {', '  turned(v: V3): V3 {'],
  [W, `  private round(n: V3, axis: V3): number { const N = unit(this.turned(n)); let A = unit(this.turned(axis)); if (A[0] * 0.35 + A[1] + A[2] * 0.12 < 0) A = [-A[0], -A[1], -A[2]]; const k = dot3(TURN, A), T = unit([TURN[0] - A[0] * k, TURN[1] - A[1] * k, TURN[2] - A[2] * k]); return Math.atan2((T[1] * N[2] - T[2] * N[1]) * A[0] + (T[2] * N[0] - T[0] * N[2]) * A[1] + (T[0] * N[1] - T[1] * N[0]) * A[2], dot3(T, N)) }`, `  private round(n: V3, axis: V3): number { return roundAt(unit(this.turned(n)), pointed(unit(this.turned(axis)))) }`],
  [W, 'if (re?.glows) this.long = R * 1.2\n', `if (re?.glows) this.long = R * 1.2
    const high = Math.abs(prof[prof.length - 1]![1] - prof[0]![1]), A = pointed(unit(this.turned([0, 1, 0]))), side = sideOf(A), n0 = nm[0]!, n1 = nm[nm.length - 1]!, lie = wayOf(A, runsOf((Math.acos(Math.max(-1, Math.min(1, n0[0] * n1[0] + n0[1] * n1[1]))) * R) / Math.max(0.01, high)))
`],
  [W, '=> { if (re.metal) this.bot = 50 + (t ?? 0); return re.glows', '=> { if (re.metal) { this.bot = 50 + (t ?? 0) * side; this.top = lie.top; return this.vert(sn * r * f, y, cs * r * f, sn * m[0], m[1], cs * m[0], (v * HALF) / R, lie.v, o.sway?.(y)) } return re.glows'],
  [W, 'cuts = new Set<number>()\n', 'cuts = new Set<number>(); let angle: number | undefined\n'],
  [W, 'const ring: number[] = []; let last: number | undefined', 'const ring: number[] = [], A = re?.metal ? pointed(unit(this.turned([dx, dy, dz]))) : undefined, side = A ? sideOf(A) : 1, lie = A ? wayOf(A, 0.86, angle) : undefined; angle = lie?.angle; let last: number | undefined'],
  [W, 'nx, ny, nz, re.glows ? 0 : run, re.glows ? 0 : (j / sides) * TAU * mid, o.sway?.(t)))', 'nx, ny, nz, re.glows ? 0 : lie ? (run * HALF) / mid : run, re.glows ? 0 : lie ? lie.v : (j / sides) * TAU * mid, o.sway?.(t)))'],
  [W, 'this.bot = 50 + w + (w < last ? TAU : -TAU); at(); cuts.add(k * 100 + ring.length - 1) } last = w; this.bot = 50 + w; at() }', 'this.bot = 50 + (w + (w < last ? TAU : -TAU)) * side; at(); cuts.add(k * 100 + ring.length - 1) } last = w; this.bot = 50 + w * side; this.top = lie!.top; at() }'],
  // ---- shaders.ts: the strip's height is the way round it, only where along it we are is left to chance. Flat metal takes its paper from the calm pale side
  [S, 'else { tallM = vQ.x; row = 0.; y = vUV.y / vQ.x + vH.w; x += vH.z * far; g.y = vUV.y / vQ.x; }', 'else { tallM = vQ.x; row = 0.; g.y = vUV.y / vQ.x; y = g.y + vH.w; x += vH.z * far; if (vQ.z > 1.5) { if (vEdge.y > 46. && vEdge.y < 54.) { g.y = (vEdge.y - 50.) * .1591549; y = g.y + .5; } else y = g.y + .25 + .16 * vH.w; } } // metal: iron.ts, "a pipe rolled open"'],
  // the lamp's streak runs along a pipe. It stops where the metal is rusty or pale
  [S, 'Place at = Place(vW, vS, N, Ns, V, vec3(wob, wobf, bristle), vec3(vP.z > 1.5 && vP.z < 2.5 ? vUV * vec2(.40, .36)', 'bool pipe = vQ.z > 1.5 && vEdge.y > 46. && vEdge.y < 54.; Place at = Place(vW, vS, N, Ns, V, vec3(wob, wobf, bristle), vec3(vP.z > 1.5 && vP.z < 2.5 ? vec2(vUV.x, pipe ? vEdge.y * .2 : vUV.y) * vec2(.40, .36)'],
  [S, '  Light o = lightOn(at); vec3 c = finish(a, o, at, p.g, p.b);', `  Light o = lightOn(at); float worn = vQ.z > 1.5 ? max(p.b, max(smoothstep(.20, .60, p.a) * .996, smoothstep(.50, .68, p.r) * .985)) : p.b;
  #ifdef FINE
    if (pipe && vEdge.x < 35.) { // which way the pipe runs, unpacked again (round.ts, wayOf)
      float K = floor((vUV.y + 8.) / 16.), w = vUV.y - 16. * K, up = clamp(vEdge.x * .1 - 2., -1., 1.), lv = sqrt(1. - up * up); vec3 A = vec3(cos(w) * lv, up, sin(w) * lv), H = normalize(V + o.dir);
      at.Ns = normalize(N + A * (dot(H, A) - dot(N, A)) * K / 15.);
    }
  #endif
  vec3 c = finish(a, o, at, p.g, worn);`],
]
/** whole parts that go: [file, from here, up to and with here] */
export const gone = [[S, '  #ifndef MARK\n    if (vQ.z > 1.5 && vEdge.y > 46. && vEdge.y < 54.) { // round metal carries two or three big patches', '* (1. - p.b));\n    }\n  #endif\n']]
/** metals: [name, dark, main, light, wear, line, cool]. cool is the brown breath round the rust, wear the rust itself. On brass the breath is orange and the worn places are the dark film (docs/research/real/metal.md) */
export const metals = {
  steel: ['#1f1918', '#5f5353', '#b5a1a1', '#76401f', '#0b0706', '#694c40'],
  iron: ['#191412', '#4a3f3a', '#968478', '#76401f', '#090605', '#5c4034'],
  brass: ['#2c1a08', '#9a6416', '#f0be58', '#4a3416', '#120804', '#a85518'],
  copper: ['#34100a', '#9c4024', '#f0a078', '#3e2a1e', '#140605', '#a4502a'],
}
export const colours = C
