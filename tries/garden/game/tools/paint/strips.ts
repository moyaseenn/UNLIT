// What is on our shared sheets, and how every strip is painted. A strip is 5 m long and meets itself at its ends.
// Their names, kinds and rows are in src/render/paint/names.ts, which the game reads too.
import { STRIPS, type StripDef } from '../../src/render/paint/names.ts'
import { Paper, carve, clamp, cut, dice, fingers, grain, grit, line, pieces, step, sweeps, threads, tone, wear, type V2 } from './recipes.ts'
import { edges, foot, marks } from './marks.ts'
import { leaves } from './leaves.ts'

export const K = 204.8, W = 1024, H = 256
/** one dot of the finished picture, in metres: every brush is measured in it */
export const D = 1 / 80
export interface Strip extends StripDef { paint: (p: Paper, row: number, seed: string) => void }
const all = (p: Paper) => [0, p.long, 0, p.wide] as [number, number, number, number]

// ------------------------------------------------------------------ wood
const wood = { main: tone('#80503a', 0.5), light: [tone('#a06545', 0.7), tone('#b0714c', 0.82), tone('#8f5a40', 0.6)], dark: [tone('#5e3626', 0.22), tone('#6d402c', 0.33)], line: line('#24130c'), cool: [tone('#8f8088', 0.62, 1), tone('#a08c94', 0.74, 1), tone('#7f7884', 0.5, 1)] }
/** calm 1: a plank that has been looked after, few and short cuts. calm 0: an old one. */
function timber(p: Paper, seed: string, o: { lines?: number; w?: [number, number]; sway?: number; cool?: number; big?: number; mid?: number; len?: [number, number]; knots?: number; fat?: number; flocks?: number } = {}) {
  const r = dice('tb' + seed), knots = Array.from({ length: o.knots ?? 0 }, (_, i) => ({ u: ((i + r.f(0.2, 0.8)) / (o.knots ?? 1)) * p.long, v: p.wide * r.f(0.3, 0.7), r: D * r.f(2.2, 3.4) })), f = all(p), F = grain(seed, p.long, { sway: o.sway ?? 0.03, long: 0.8, knots }), A = p.long * p.wide
  p.fill(wood.main)
  p.cloud(wood.light[0]!, { size: 1.1, a: 0.55, seed: seed + 'x', from: 0.05, soft: 0.2, flat: 3 }); p.cloud(wood.dark[1]!, { size: 1.2, a: 0.6, seed: seed + 'y', from: 0.1, soft: 0.2, flat: 3 }) // big soft tones first: most of a board is only this
  sweeps(p, f, F, { n: A * (o.big ?? 18), w: [9, 24], tones: [...wood.light, ...wood.dark, wood.main], seed: seed + 'A', a: [0.3, 0.7], len: [0.5, 1.7] })
  sweeps(p, f, F, { n: A * (o.mid ?? 34), w: [2.5, 7], tones: [...wood.light, ...wood.dark, wood.dark[1]!, wood.main], seed: seed + 'B', a: [0.35, 0.8], len: [0.2, 0.9] })
  sweeps(p, f, F, { n: A * (o.cool ?? 6), w: [1.5, 4], tones: wood.cool, seed: seed + 'S', a: [0.35, 0.75], len: [0.12, 0.6], dry: [0.15, 0.55] })
  // the grain: many fine brown lines first, then the few black ones that are cuts
  threads(p, f, F, { n: Math.round(p.wide / D / 4.2), per: 0.35, w: [0.45, 1], col: tone('#5e3626', 0.2), seed: seed + 'g', len: [0.15, 0.9], fork: 0.15, fat: 0.1, soft: 0.6 })
  // dark lines come in flocks: four to nine thin ones side by side that start and stop where they like
  for (let k = 0; k < A * (o.flocks ?? 2); k++) { const u = r.f(0, p.long), g = r.f(0.06, 0.94) * p.wide, n = r.int(2, 5), long = r.f(0.16, 0.6), gap = D * r.f(1.1, 1.9); for (let j = 0; j < n; j++) { const l = long * r.f(0.35, 1.1), a = u + r.f(0, long * 0.6), v = g + (j - n / 2) * gap + r.s(D * 0.3), m = Math.max(3, Math.round(l / 0.1)); if (v < D || v > p.wide - D) continue; p.stroke(Array.from({ length: m + 1 }, (_, i): V2 => { const x = a + (l * i) / m; return [x, F(x, v) + r.s(D * 0.15)] }), D * r.f(0.55, 1.05), line('#2a120a', r.f(0.4, 0.85)), { taper: [r.f(0.1, 0.4), r.f(0.4, 0.8)], wob: 0.35 }) } }
  // the few black ones are cuts: thin, a soft brown on one side, a light edge on the other
  { const n = o.lines ?? 2, w = o.w ?? [0.7, 1.7], len = o.len ?? [0.2, 1]; for (let k = 0; k < n; k++) pieces(p.long, r, len, [0.8, 2.6], (u, l) => { const g = p.wide * clamp((k + 0.5 + r.s(0.45)) / n, 0.04, 0.96), m = Math.max(3, Math.round(l / 0.12)), wd = D * r.f(...w) * (r() < (o.fat ?? 0.1) ? 1.8 : 1); carve(p, Array.from({ length: m + 1 }, (_, i): V2 => { const x = u + (l * i) / m; return [x, F(x, g) + r.s(D * 0.3)] }), wd, wood.line, { side: r() < 0.6 ? 1 : -1, lean: [2.4, 0.55, wood.dark[0]!], glint: [0.7, 0.75, wood.light[1]!], taper: [r.f(0.08, 0.35), r.f(0.4, 0.75)] }) }) }
  for (const k of knots) { const ring = (q: number, col: typeof wood.line, w: number, a = 1) => p.stroke(Array.from({ length: 13 }, (_, i): [number, number] => { const w0 = (i / 12) * Math.PI * 2 + 0.7; return [k.u + Math.cos(w0) * k.r * q * 1.7, k.v + Math.sin(w0) * k.r * q] }), D * w, col, { a, taper: [0.2, 0.4], wob: 0.5, soft: 0.3 }); p.patch(Array.from({ length: 9 }, (_, i): [number, number] => { const a = (i / 9) * Math.PI * 2; return [k.u + Math.cos(a) * k.r * 1.5, k.v + Math.sin(a) * k.r * 0.9] }), wood.dark[1]!, { rough: D * 0.4, a: 0.9 }); ring(1, wood.line, 0.9); ring(1.45, tone('#4b2718', 0.12), 0.7, 0.9); p.stroke([[k.u - k.r * 0.8, k.v], [k.u, k.v + D * 0.2], [k.u + k.r * 0.7, k.v - D * 0.1]], k.r * 0.9, wood.line, { taper: [0.5, 0.5], wob: 0.3 }) }
}

// ------------------------------------------------------------------ painted boards: old paint that has come off at the edges
const pine = { main: tone('#2f9d88', 0.5), light: [tone('#4fb59c', 0.7), tone('#7cc9ae', 0.86)], dark: [tone('#1f7f72', 0.28), tone('#17695f', 0.16)], line: line('#15110d'), wear: wear('#d8682a'), pale: tone('#a9d9bf', 1) }
function painted(p: Paper, seed: string) {
  const r = dice('pt' + seed), f = all(p), F = grain(seed, p.long, { sway: 0.045, long: 1.25 }), A = p.long * p.wide
  p.fill(pine.main)
  // calm, wide strokes first: one side of each is sharp, the other runs out
  sweeps(p, f, F, { n: A * 7, w: [14, 34], tones: [pine.light[0]!, pine.light[0]!, pine.main, ...pine.dark], seed: seed + 'a', a: [0.35, 0.7], len: [0.9, 2.8], dry: [0, 0.1] })
  sweeps(p, f, F, { n: A * 13, w: [3, 9], tones: [...pine.light, pine.main, pine.dark[0]!, pine.dark[0]!], seed: seed + 'b', a: [0.45, 0.85], len: [0.4, 1.7], dry: [0, 0.2] })
  // then the few that make it look painted: long, thin, tapering, pale ones and dark ones side by side
  for (let k = 0; k < A * 2.1; k++) { const u = r.f(0, p.long), g = r.f(0.05, 0.95) * p.wide, l = r.f(0.3, 1.1), m = 7, off = D * r.f(1.4, 3.2), P = (d: number, a: number, b: number) => Array.from({ length: m + 1 }, (_, i): V2 => { const x = u + l * (a + ((b - a) * i) / m); return [x, F(x, g + d)] }); p.stroke(P(0, 0, 1), D * r.f(1.2, 3), r.pick([pine.pale, pine.light[1]!, pine.light[1]!]), { a: r.f(0.6, 0.95), soft: [0.1, 0.5], taper: [0.25, 0.6], wob: 0.2, dry: r.f(0, 0.25) }); if (r() < 0.6) p.stroke(P(off, r.f(0, 0.3), r.f(0.6, 1)), D * r.f(0.8, 2.2), pine.dark[1]!, { a: r.f(0.5, 0.9), taper: [0.3, 0.6], wob: 0.2 }) }
  // chips: long lens shapes along the grain, black wood inside, orange undercoat on one side, a thin pale border
  const chip = (u: number, v: number, l: number, w: number) => { const n = 7, up: V2[] = [], lo: V2[] = []; for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(Math.PI * Math.pow(t, r.f(0.8, 1.25))) * w; up.push([u + l * t, v - b * r.f(0.35, 0.65)]); lo.unshift([u + l * t, v + b * r.f(0.35, 0.65)]) } const P = [...up, ...lo.slice(1, -1)]; p.patch(P.map(([x, y]) => [x - D * 0.6, y - D * 0.9]), pine.pale, { rough: D * 0.7, size: 14, a: 0.85 }); p.patch(P, r() < 0.65 ? pine.wear : pine.line, { rough: D * 0.8, size: 16 }); p.patch(P.map(([x, y]) => [x + D * r.f(0.8, 1.6), y + D * r.f(0.3, 1.1)]), pine.line, { rough: D * 0.9, size: 18, keep: i => (Paper.inside(P)(p.u(i) < u - 0.1 ? p.u(i) + p.long : p.u(i), p.v(i)) > -D * 0.3 ? 1 : 0) }) }
  for (let k = 0; k < A * 0.55; k++) chip(r.f(0, p.long), r.f(p.wide * 0.08, p.wide * 0.92), r.f(0.12, 0.5), D * r.f(1.6, 4.2))
  // a few long cuts, each with the pale rim of the paint that broke there
  { const n = 2; for (let k = 0; k < n; k++) pieces(p.long, r, [0.3, 1.1], [1.2, 3.4], (u, l) => { const g = p.wide * clamp((k + 0.5 + r.s(0.45)) / n, 0.06, 0.94), m = Math.max(3, Math.round(l / 0.12)); carve(p, Array.from({ length: m + 1 }, (_, i): V2 => { const x = u + (l * i) / m; return [x, F(x, g) + r.s(D * 0.3)] }), D * r.f(1, 2.6), pine.line, { side: r() < 0.5 ? 1 : -1, glint: [0.8, 0.95, pine.pale], taper: [r.f(0.1, 0.35), r.f(0.4, 0.75)] }) }) }
}

// ------------------------------------------------------------------ stone
const rock = { main: tone('#77716a', 0.5), light: [tone('#938c80', 0.72), tone('#a9a192', 0.88)], dark: [tone('#5a5754', 0.28), tone('#474648', 0.14)], cool: [tone('#7d7f92', 0.6, 1), tone('#6a6c84', 0.42, 1)], line: line('#1b1818'), wear: wear('#8a6a45', 0.55) }
/** the skin of a stone: big soft patches, a few flat brush marks, pits */
function skin(p: Paper, seed: string, keep?: (i: number) => number) {
  const r = dice('sk' + seed)
  p.cloud(rock.light[0]!, { size: 0.42, a: 0.75, seed: seed + 1, from: 0.02, soft: 0.12, keep }); p.cloud(rock.dark[0]!, { size: 0.36, a: 0.7, seed: seed + 2, from: 0.05, soft: 0.12, keep }); p.cloud(rock.cool[0]!, { size: 0.3, a: 0.55, seed: seed + 3, from: 0.12, soft: 0.1, keep }); p.cloud(rock.light[1]!, { size: 0.24, a: 0.6, seed: seed + 4, from: 0.22, soft: 0.08, keep })
  for (let k = 0; k < p.long * p.wide * 26; k++) { const u = r.f(0, p.long), v = r.f(0, p.wide), l = r.f(0.05, 0.28), a = r.s(0.5); p.stroke([[u, v], [u + l * 0.5, v + a * l * 0.5 + r.s(D)], [u + l, v + a * l]], D * r.f(2, 7), r.pick([...rock.light, rock.main, ...rock.dark, ...rock.cool]), { a: r.f(0.3, 0.75), soft: r() < 0.5 ? [0.1, 0.8] : [0.8, 0.1], taper: [0.1, 0.25], thin: 0.4, dry: r.f(0, 0.4), hairs: 4, keep }) }
}
function nicks(p: Paper, seed: string, n: number, keep?: (i: number) => number) { // short cracks that fork, each with a light side
  const r = dice('nk' + seed); for (let k = 0; k < n; k++) { let u = r.f(0, p.long), v = r.f(0, p.wide), a = r.f(0, 6.3); const l = r.f(0.03, 0.09), P: V2[] = [[u, v]]; for (let i = 0; i < r.int(2, 4); i++) { a += r.s(0.9); u += Math.cos(a) * l; v += Math.sin(a) * l * 0.8; P.push([u, v]) } p.stroke(P.map(([x, y]) => [x + D * 0.9, y + D * 0.9]), D * 1.3, rock.light[1]!, { taper: [0.05, 0.5], keep, a: 0.8 }); p.stroke(P, D * r.f(1.4, 2.8), rock.line, { taper: [0.05, 0.9], wob: 0.35, keep }) }
}
/** a crack in stone: straight bits with corners, mostly along it, fat where it begins. Never a curl, that looks like a worm */
function cracks(p: Paper, seed: string, n: number) {
  const r = dice('ck' + seed); for (let k = 0; k < n; k++) { let u = ((k + r()) / n) * p.long, v = r.f(0.12, 0.88) * p.wide, a = r.s(0.45) + (r() < 0.5 ? 0 : Math.PI); const P: V2[] = [[u, v]]; for (let i = 0; i < r.int(3, 5); i++) { const l = r.f(0.05, 0.14), t = a + (i & 1 ? -1 : 1) * r.f(0.25, 0.7); for (let q = 1; q <= 4; q++) P.push([u + (Math.cos(t) * l * q) / 4, v + (Math.sin(t) * l * 0.8 * q) / 4]); u += Math.cos(t) * l; v += Math.sin(t) * l * 0.8 } p.stroke(P.map(([x, y]) => [x + D * 0.9, y + D * 0.9]), D * 1.2, rock.light[1]!, { taper: [0, 0.7], a: 0.8 }); p.stroke(P, D * r.f(1.6, 2.6), rock.line, { taper: [0, 0.95], wob: 0.3 }) }
}
function stone(p: Paper, _row: number, seed: string) { p.fill(rock.main); skin(p, seed); cracks(p, seed, 3) }
/** a course of cut blocks with its joints: a wobbly black line round each block, broken here and there, a light upper edge */
function blocks(p: Paper, seed: string, o: { long: [number, number]; gap: number; round: number; lift?: number }) {
  const r = dice('bl' + seed), B: { a: number; b: number; t: number }[] = []; let u = 0; while (u < p.long - o.long[0]) { let l = r.f(...o.long); if (p.long - u - l < o.long[0]) l = p.long - u; B.push({ a: u, b: u + l, t: r.f(-1, 1) }); u += l }
  p.fill(line('#1d1a1c')); const g = o.gap
  const P = B.map(b => { const j = () => r.s(D * 0.9), c = Math.min(o.round, (b.b - b.a) * 0.4), y0 = g + D * r.f(0, 1.4), y1 = p.wide - g - D * r.f(0, 1.4); return [[b.a + g + c, y0 + j()], [(b.a + b.b) / 2, y0 + j()], [b.b - g - c, y0 + j()], [b.b - g - c * 0.25, y0 + c * 0.3], [b.b - g, y0 + c + j()], [b.b - g + j(), p.wide / 2], [b.b - g, y1 - c + j()], [b.b - g - c * 0.3, y1 - c * 0.25], [b.b - g - c, y1 + j()], [(b.a + b.b) / 2, y1 + j()], [b.a + g + c, y1 + j()], [b.a + g + c * 0.25, y1 - c * 0.3], [b.a + g, y1 - c + j()], [b.a + g + j(), p.wide / 2], [b.a + g, y0 + c + j()], [b.a + g + c * 0.3, y0 + c * 0.25]] as V2[] })
  const own = new Float32Array(p.w * p.h).fill(-1), F = P.map(q => Paper.inside(Paper.flow([...q, q[0]!], 3).slice(0, -1)))
  for (let i = 0; i < own.length; i++) { const x = p.u(i), y = p.v(i); B.forEach((b, k) => { if (x > b.a - 0.02 && x < b.b + 0.02) own[i] = Math.max(own[i]!, F[k]!(x, y)) }) }
  const keep = (i: number) => clamp(own[i]! * p.k + 0.5)
  p.wash(rock.main, (_u, _v, i) => keep(i)); skin(p, seed, keep)
  B.forEach((b, k) => { const c = b.t > 0.35 ? rock.light[0]! : b.t < -0.35 ? rock.dark[0]! : b.t > 0 ? rock.cool[0]! : rock.main; p.wash(c, (x, y, i) => (F[k]!(x, y) > -0.002 ? keep(i) * 0.5 * Math.abs(b.t) : 0)) })
  // light from above: the upper rim pale, the foot dark and soft
  const N = grit('rim' + seed, 40)
  p.wash(rock.light[1]!, (x, y, i) => { const d = own[i]!; if (d < 0 || d > D * 5) return 0; const top = step(p.wide * 0.55, p.wide * 0.1, y), wd = D * (1.4 + 2.6 * top) * clamp(0.55 + N(x * 8, y * 8)); return keep(i) * clamp((wd - Math.abs(d - D * 1.2)) * p.k + 0.5) * (0.25 + 0.7 * top) })
  p.wash(rock.dark[1]!, (x, y, i) => { const d = own[i]!; return d < 0 ? 0 : keep(i) * step(p.wide * 0.35, p.wide, y) * (1 - step(0, o.lift ?? 0.07, d)) * (0.75 + 0.4 * N(x * 5, y * 5)) })
  nicks(p, seed, Math.round(B.length * 0.9), keep)
}

// ------------------------------------------------------------------ the ground: big uneven stones. Every joint has its own strength, so the ground can be drawn more in one place and less in another (Pen.lines)
function cobble(p: Paper, _row: number, seed: string) {
  const r = dice('co' + seed), L = p.long, H = p.wide, S: { x: number; y: number; t: number; c: number }[] = []
  for (let tries = 0; tries < 6000 && S.length < 150; tries++) { const x = r.f(0, L), y = r.f(0, H), big = 0.5 + 0.34 * Math.abs(Math.sin(x * 1.3 + y * 2.1)); if (S.every(s => { let a = Math.abs(s.x - x), b = Math.abs(s.y - y); a = Math.min(a, L - a) / 1.35; b = Math.min(b, H - b); return Math.hypot(a, b) > big })) S.push({ x, y, t: r.s(1), c: r() }) }
  const n = S.length, A = grit('w1' + seed, 20, 10), B = grit('w2' + seed, 60, 30), quietN = grit('q' + seed, 5, 3), level = new Map<number, number>(), pick = dice('lv' + seed), own = new Int16Array(p.w * p.h), gap = new Float32Array(p.w * p.h), pair = new Float32Array(p.w * p.h), below = new Float32Array(p.w * p.h)
  const lv = (a: number, b: number) => { const k = Math.min(a, b) * 1000 + Math.max(a, b); let v = level.get(k); if (v === undefined) { v = pick() < 0.36 ? pick.f(0.62, 1) : pick.f(0.08, 0.4); level.set(k, v) } return v }
  for (let i = 0; i < own.length; i++) { // the two nearest stones: the joint runs where both are equally far
    const u = p.u(i), v = p.v(i), x = u + 0.05 * A((u / L) * 20, (v / H) * 10) + 0.016 * B((u / L) * 60, (v / H) * 30), y = v + 0.045 * A((u / L) * 20 + 7, (v / H) * 10 + 3) + 0.014 * B((u / L) * 60 + 9, (v / H) * 30)
    let d1 = 1e9, d2 = 1e9, a = 0, b = 0, ay = 0; for (let k = 0; k < n; k++) { const s = S[k]!; let q = x - s.x, w = y - s.y; if (q > L / 2) q -= L; if (q < -L / 2) q += L; if (w > H / 2) w -= H; if (w < -H / 2) w += H; const d = Math.sqrt((q * q) / 1.82 + w * w); if (d < d1) { d2 = d1; b = a; d1 = d; a = k; ay = w } else if (d < d2) { d2 = d; b = k } }
    own[i] = a; gap[i] = (d2 - d1) * 0.62; pair[i] = lv(a, b); below[i] = ay
  }
  p.fill(rock.main); p.cloud(rock.dark[0]!, { size: 2.2, a: 0.65, seed: seed + 1, from: 0, soft: 0.05, flat: 1.6 }); p.cloud(rock.light[0]!, { size: 1.8, a: 0.6, seed: seed + 2, from: 0.06, soft: 0.05, flat: 1.6 }); p.cloud(rock.cool[0]!, { size: 1.4, a: 0.5, seed: seed + 3, from: 0.16, soft: 0.06, flat: 1.6 }); p.cloud(rock.light[1]!, { size: 1.1, a: 0.4, seed: seed + 4, from: 0.27, soft: 0.04, flat: 1.6 })
  p.wash(rock.light[0]!, (_u, _v, i) => { const t = S[own[i]!]!.t; return t > 0 ? t * 0.55 * step(0, 0.03, gap[i]!) : 0 }); p.wash(rock.dark[0]!, (_u, _v, i) => { const t = S[own[i]!]!.t; return t < 0 ? -t * 0.6 * step(0, 0.03, gap[i]!) : 0 })
  for (let k = 0; k < 260; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.12, 0.5); p.stroke([[u, v], [u + l / 2, v + r.s(0.03)], [u + l, v + r.s(0.05)]], r.f(0.03, 0.12), r.pick([...rock.light, rock.main, ...rock.dark, ...rock.cool]), { a: r.f(0.2, 0.5), soft: [0.2, 0.9], taper: [0.15, 0.3], thin: 0.4, dry: r.f(0, 0.4), hairs: 4 }) }
  const quiet = (u: number, v: number) => step(-0.35, 0.3, quietN((u / L) * 5, (v / H) * 3)), N = grit('br' + seed, 90, 45)
  p.wash(rock.light[1]!, (u, v, i) => { const g = gap[i]!, up = step(0.02, -0.12, below[i]!); return pair[i]! > 0.5 ? 0.85 * up * quiet(u, v) * clamp((0.016 - Math.abs(g - 0.042)) * p.k + 0.5) * step(-0.2, 0.2, N((u / L) * 90, (v / H) * 45)) : 0 }) // the far rim of a drawn stone catches light
  p.wash(rock.dark[1]!, (_u, _v, i) => 0.7 * step(0.075, 0.01, gap[i]!) * step(0, 0.12, below[i]!) * step(0.3, 0.6, pair[i]!))
  for (let i = 0; i < own.length; i++) { const u = p.u(i), v = p.v(i), q = pair[i]! * (0.55 + 0.5 * quiet(u, v)) * (0.86 + 0.3 * N((u / L) * 90 + 3, (v / H) * 45)), w = (0.007 + 0.02 * clamp(q)) * (1 + 0.45 * B((u / L) * 60 + 5, (v / H) * 30)), m = clamp((w - gap[i]!) * p.k + 0.6); if (m > 0 && q > 0.05) p.put(i, line('#1b1818', clamp(q * 1.15)), m) }
}

// ------------------------------------------------------------------ roof tiles: red paint, torn into black fingers at the lower end, a worn brown rim
const clay = { main: tone('#a8432f', 0.5), light: [tone('#c4583a', 0.7), tone('#dd7a4e', 0.88)], dark: [tone('#7f2f27', 0.26), tone('#5f2523', 0.12)], line: line('#170d0f'), wear: wear('#b9824f', 0.6), cool: [tone('#9a5a66', 0.55, 1)] }
function tiles(p: Paper, _row: number, seed: string) {
  const r = dice('ti' + seed), n = 20, wd = p.long / n; p.fill(clay.line)
  for (let k = 0; k < n; k++) {
    const a = k * wd + r.s(0.012), b = (k + 1) * wd + r.s(0.012), low = p.wide - D * r.f(1.6, 4.4), lean = r.s(0.014), t = r.f(-1, 1), g = D * r.f(0.8, 1.4), c = 0.035
    const P: V2[] = [[a + g, -0.03], [b - g, -0.03], [b - g + lean, low - c], [b - g - c + lean, low - r.f(0, 0.01)], [(a + b) / 2 + lean, low + r.f(0, D)], [a + g + c + lean, low - r.f(0, 0.01)], [a + g + lean, low - c]], F = Paper.inside(P), keep = (i: number) => { let x = p.u(i); if (x < a - 0.3) x += p.long; if (x > b + 0.3) x -= p.long; return clamp(F(x, p.v(i)) * p.k + 0.5) }
    const deep = (i: number) => { let x = p.u(i); if (x < a - 0.3) x += p.long; if (x > b + 0.3) x -= p.long; return F(x, p.v(i)) }
    p.wash(clay.wear, (_u, _v, i) => keep(i)); p.wash(clay.main, (_u, _v, i) => clamp((deep(i) - D * (0.9 + 0.8 * Math.abs(t))) * p.k + 0.5))
    const base = t > 0.45 ? clay.light[0]! : t < -0.4 ? clay.dark[0]! : t < -0.1 ? clay.cool[0]! : clay.main; p.wash(base, (_u, _v, i) => clamp((deep(i) - D * 1.6) * p.k + 0.5) * 0.7)
    for (let q = 0; q < 9; q++) { const x = r.f(a, b), y = r.f(0, p.wide * 0.8); p.stroke([[x, y], [x + r.s(0.012), y + 0.05], [x + r.s(0.014), y + r.f(0.07, 0.18)]], D * r.f(1.5, 5), r.pick([...clay.light, clay.main, ...clay.dark]), { a: r.f(0.35, 0.8), soft: [0.1, 0.7], taper: [0.1, 0.3], thin: 0.3, dry: r.f(0, 0.4), keep: i => clamp((deep(i) - D) * p.k) }) }
    // black fingers from below
    for (let q = 0; q < r.int(2, 5); q++) { const x = r.f(a + g * 2, b - g * 2), l = r.f(0.03, 0.13); p.stroke([[x, low + 0.01], [x + r.s(0.008), low - l * 0.5], [x + r.s(0.012), low - l]], D * r.f(1.4, 4), clay.line, { taper: [0, 0.9], wob: 0.4, keep }) }
  }
  p.wash(clay.line, (u, v) => step(0.075, 0.0, v) * (0.72 + 0.3 * Math.sin(u * 31))) // the row above throws its shadow
}

// ------------------------------------------------------------------ walls: big soft stains, long strokes that run down it, hardly a line. Bricks, cracks and dirt are marks, laid by hand
const lime = { main: tone('#c9ac84', 0.5), light: [tone('#dcc39c', 0.68), tone('#ead6b2', 0.84)], dark: [tone('#ab8d6d', 0.32), tone('#8f7560', 0.18)], cool: [tone('#a79aa0', 0.46, 0.8)], line: line('#2b1d1a') }
function plaster(p: Paper, _row: number, seed: string) {
  p.fill(lime.main); const r = dice('pl' + seed), L = p.long, H = p.wide
  p.cloud(lime.light[0]!, { size: 1.7, a: 0.85, seed: seed + 1, from: -0.02, soft: 0.05, flat: 0.8 }); p.cloud(lime.dark[0]!, { size: 1.25, a: 0.55, seed: seed + 2, from: 0.12, soft: 0.05 }); p.cloud(lime.light[1]!, { size: 1.0, a: 0.55, seed: seed + 4, from: 0.2, soft: 0.16 }); p.cloud(lime.dark[1]!, { size: 0.8, a: 0.35, seed: seed + 5, from: 0.27, soft: 0.05 })
  for (let k = 0; k < 120; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.25, 1.1), q = r.s(0.05); p.stroke([[u, v], [u + q * 0.6, v + l * 0.5], [u + q, v + l]], D * r.f(4, 15), r.pick([...lime.light, lime.main, lime.main, lime.dark[0]!]), { a: r.f(0.2, 0.55), soft: r() < 0.5 ? [0.15, 0.95] : [0.95, 0.15], taper: [0.15, 0.35], thin: 0.3, dry: r.f(0.1, 0.55), hairs: 6 }) }
  for (let k = 0; k < 26; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.1, 0.5); p.stroke([[u, v], [u + r.s(0.012), v + l * 0.5], [u + r.s(0.02), v + l]], D * r.f(1, 2.6), r.pick([lime.dark[1]!, lime.light[1]!, lime.cool[0]!]), { a: r.f(0.4, 0.8), taper: [0.3, 0.5], dry: r.f(0.1, 0.5) }) }
}
/** a whole wall of bricks: one in three is drawn, the others are only a slightly different red */
const clayBrick = { main: tone('#a8553a', 0.5), light: [tone('#c26a44', 0.7), tone('#dc8a5a', 0.9)], dark: [tone('#8e4634', 0.3), tone('#6b332c', 0.16)], joint: tone('#c9a880', 0.86), line: line('#1c0f0c') }
function bricks(p: Paper, _row: number, seed: string) {
  const r = dice('br' + seed), bw = 0.25, bh = p.wide / 20, N = grit('br' + seed, 20, 10), quiet = (u: number, v: number) => N((u / p.long) * 20 * 0.5, (v / p.wide) * 10 * 0.5) // where nothing is drawn, only toned
  p.fill(clayBrick.main); p.cloud(clayBrick.dark[0]!, { size: 1.1, a: 0.6, seed: seed + 1, from: 0.02, soft: 0.06 }); p.cloud(clayBrick.light[0]!, { size: 0.9, a: 0.6, seed: seed + 2, from: 0.08, soft: 0.06 }); p.cloud(clayBrick.dark[1]!, { size: 0.7, a: 0.35, seed: seed + 3, from: 0.26, soft: 0.05 })
  for (let c = 0; c < 20; c++) for (let k = 0; k < 20; k++) {
    const x = (k + (c & 1 ? 0.5 : 0)) * bw + r.s(0.008), y = c * bh + r.s(0.004), q = quiet(x, y) + r.s(0.45), e = D * r.f(0.5, 0.9), t = r.pick([clayBrick.light[0]!, clayBrick.light[1]!, clayBrick.dark[0]!, clayBrick.dark[1]!, clayBrick.main, clayBrick.main]), P: V2[] = [[x + e, y + e + r.s(0.004)], [x + bw - e, y + e + r.s(0.004)], [x + bw - e, y + bh - e], [x + e, y + bh - e + r.s(0.004)]]
    p.patch(P, t, { rough: D * 0.8, size: 12, a: q > 0 ? 0.75 : 0.35, soft: q > 0 ? 0 : D * 2 }); if (q < 0.02) continue
    const l = Math.min(1, 0.55 + q), K = line('#1c0f0c', Math.min(1, 0.45 + q * 0.9)); p.stroke([[x + e, y + e * 1.8], [x + bw * r.f(0.6, 0.95), y + e * 1.8]], D * 1.2, clayBrick.light[1]!, { a: 0.8, dry: 0.3, taper: [0.1, 0.3] })
    p.stroke([[x, y + bh * r.f(0.3, 0.9)], [x, y], [x + bw * r.f(0.3, 0.9), y]], D * r.f(0.9, 1.7) * l, K, { taper: [0.1, 0.4], wob: 0.5 }); p.stroke([[x + bw * r.f(0.1, 0.4), y + bh], [x + bw, y + bh], [x + bw, y + bh * r.f(0.2, 0.6)]], D * r.f(1.1, 2.2) * l, K, { taper: [0.3, 0.3], wob: 0.5 })
  }
}

// ------------------------------------------------------------------ metal: no lines at all, only soft tones that melt into each other, a few rubs, rust that eats in from one side. Its one bright band and its dark one are laid on by the shader, because they follow the turn of the thing and not the paper
const iron = { main: tone('#4d4a5a', 0.5), light: [tone('#75708a', 0.72), tone('#a49cba', 0.92)], dark: [tone('#2c2a36', 0.2), tone('#1b1a24', 0.06)], cool: [tone('#6d7ba6', 0.68, 1)], line: line('#0f0d14'), wear: wear('#a65328', 0.5) }
/** a patch with a torn border on one side that melts away on the other */
const eaten = (p: Paper, r: ReturnType<typeof dice>, u: number, v: number, l: number, h: number, d: (typeof iron.light)[0], a: number, rough = 0.8, soft = 0) => { const n = 11, P: V2[] = [...Array.from({ length: n }, (_, i): V2 => [u + (l * i) / n, v - h * Math.sin((Math.PI * (i + 0.4)) / (n + 0.3)) * r.f(0.5, 1.2)]), ...Array.from({ length: n }, (_, i): V2 => [u + l - (l * i) / n, v + h * Math.sin((Math.PI * (i + 0.4)) / (n + 0.3)) * r.f(0.35, 0.9)])]; p.patch(P, d, { rough: D * rough, size: 14, a, soft }); return P }
function metal(p: Paper, _row: number, seed: string) {
  p.fill(iron.main); const r = dice('me' + seed), L = p.long, H = p.wide, F = grain(seed, L, { sway: 0.03, long: 1.6 }), f = all(p)
  p.cloud(iron.dark[0]!, { size: 1.5, a: 0.5, seed: seed + 1, from: 0, soft: 0.35, flat: 1.6 }); p.cloud(iron.light[0]!, { size: 1.3, a: 0.45, seed: seed + 2, from: 0.05, soft: 0.35, flat: 1.6 }); p.cloud(iron.cool[0]!, { size: 0.9, a: 0.3, seed: seed + 3, from: 0.2, soft: 0.25, flat: 1.6 })
  sweeps(p, f, F, { n: 14, w: [9, 22], tones: [iron.light[0]!, iron.main, iron.dark[0]!], seed: seed + 'a', a: [0.2, 0.42], len: [0.7, 2], soft: [0.6, 0.95], dry: [0, 0.1] })
  for (let k = 0; k < 9; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.06, 0.26); p.stroke([[u, v], [u + l * 0.5, v + r.s(0.008)], [u + l, v + r.s(0.014)]], D * r.f(0.8, 1.7), r.pick([iron.light[1]!, iron.light[1]!, iron.dark[1]!]), { a: r.f(0.4, 0.8), taper: [0.25, 0.5], dry: r.f(0, 0.4) }) }
  // rust: a few patches, big and small, with specks thrown round them
  for (let k = 0; k < 7; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.1, 0.46), h = l * r.f(0.12, 0.26); eaten(p, r, u - D * 3, v - D * 2, l + D * 6, h + D * 4, iron.dark[0]!, 0.4, 1.2, D * 5); eaten(p, r, u, v, l, h, iron.wear, 1); for (let j = 0; j < r.int(2, 6); j++) { const x = u + r.f(-0.3, 1.3) * l, y = v + r.s(h * 2.4), q = D * r.f(0.6, 1.5); p.patch([[x - q * 1.6, y], [x, y - q * 0.8], [x + q * 1.5, y + q * 0.2], [x, y + q * 0.8]], iron.wear, { rough: D * 0.3, size: 20, a: 0.9 }) } }
}
// ------------------------------------------------------------------ smooth skins: glazed clay, ivory, enamel, feathers, glass. Nothing runs across them: two or three soft tones, a few scuffs, one hair crack
function skins(p: Paper, _row: number, seed: string) {
  p.fill(iron.main); const r = dice('sn' + seed), L = p.long, H = p.wide
  p.cloud(iron.light[0]!, { size: 0.8, a: 0.55, seed: seed + 1, from: 0.03, soft: 0.16 }); p.cloud(iron.dark[0]!, { size: 0.75, a: 0.4, seed: seed + 2, from: 0.12, soft: 0.16 }); p.cloud(iron.light[1]!, { size: 0.45, a: 0.35, seed: seed + 3, from: 0.3, soft: 0.1 })
  for (let k = 0; k < 7; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.05, 0.16), w = r.f(0, 6.3); p.stroke([[u, v], [u + Math.cos(w) * l * 0.5, v + Math.sin(w) * l * 0.5 + r.s(0.01)], [u + Math.cos(w) * l, v + Math.sin(w) * l]], D * r.f(1, 2.6), r.pick([iron.light[1]!, iron.dark[1]!]), { a: r.f(0.3, 0.6), taper: [0.3, 0.5], soft: 0.4 }) }
  for (let k = 0; k < 2; k++) { let u = r.f(0, L), v = r.f(0, H); const P: V2[] = [[u, v]], lean = r.s(0.5); for (let i = 0; i < 3; i++) { const l = r.f(0.03, 0.08); u += l; v += l * (lean + r.s(0.25)); P.push([u, v]) } carve(p, P, D * r.f(0.9, 1.3), iron.line, { glint: [0.8, 0.8, iron.light[1]!], taper: [0.05, 0.8] }) }
}
// ------------------------------------------------------------------ leather: soft clouds, places rubbed pale, and creases where it bends. They run across it, two to four side by side, each a dark fold with a light back
function leather(p: Paper, _row: number, seed: string) {
  p.fill(iron.main); const r = dice('le' + seed), L = p.long, H = p.wide
  p.cloud(iron.light[0]!, { size: 0.7, a: 0.6, seed: seed + 1, from: 0.02, soft: 0.22 }); p.cloud(iron.dark[0]!, { size: 0.8, a: 0.6, seed: seed + 2, from: 0.06, soft: 0.22 }); p.cloud(iron.light[1]!, { size: 0.34, a: 0.4, seed: seed + 3, from: 0.3, soft: 0.1 })
  for (let k = 0; k < 13; k++) { const u = (L * (k + r())) / 13, v = r.f(0, H), n = r.int(2, 4), l = r.f(0.14, 0.34), lean = r.s(0.12); for (let j = 0; j < n; j++) { const x = u + j * r.f(0.028, 0.05), q = l * r.f(0.45, 1), y = v + r.s(l * 0.25), bow = r.f(0.008, 0.03) * (j % 2 ? 1 : 0.6); carve(p, [[x, y - q / 2], [x + bow + lean * q * 0.25, y - q * 0.2], [x + bow * 1.1 + lean * q * 0.6, y + q * 0.15], [x + lean * q, y + q / 2]], D * r.f(0.9, 2), iron.line, { side: 1, lean: [3.4, 0.6, iron.dark[0]!], glint: [1.5, 0.75, iron.light[1]!], taper: [0.35, 0.55], a: 0.9 }) } }
  for (let k = 0; k < 9; k++) eaten(p, r, r.f(0, L), r.f(0, H), r.f(0.04, 0.16), D * r.f(0.8, 2.4), r.pick([iron.wear, iron.light[1]!]), 0.8, 0.6) // scuffs
}

// ------------------------------------------------------------------ rope, cloth
function rope(p: Paper, _row: number, seed: string) { // slanted strands, a light one and a dark one in turn; it meets itself all round the rope
  const N = grit('ro' + seed, 90, 16), n = 88, pitch = p.long / n, A = tone('#a8946a', 0.72), B = tone('#7a5636', 0.36), K = line('#1a110c', 0.92), at = (u: number, v: number) => { const x = v / 0.15625; return u / pitch + x * 2 + 0.15 * Math.sin(x * 6.2832) + 0.07 * N(u * 18, v * 12.8) }
  p.wash(A, () => 1); p.wash(B, (u, v) => { const q = at(u, v), t = q - Math.floor(q); return Math.floor(q) % 2 ? 0.95 - 0.35 * step(0.55, 0.15, t) : 0.4 * step(0.5, 1, t) })
  p.wash(tone('#e0cf9e', 1), (u, v) => { const q = at(u, v), t = q - Math.floor(q); return Math.floor(q) % 2 ? 0 : 0.85 * step(0.14, 0.28, t) * step(0.6, 0.38, t) })
  p.wash(K, (u, v) => { const q = at(u, v), t = q - Math.floor(q), k = Math.floor(q + 0.5) % 2; return clamp(((k ? 0.075 : 0.05) + 0.03 * N(u * 7, 3) - Math.min(t, 1 - t)) * pitch * p.k + 0.5) })
}
const weave = { main: tone('#b8a890', 0.5), light: [tone('#d2c3a8', 0.72), tone('#e6d9c0', 0.88)], dark: [tone('#93836f', 0.28), tone('#75685c', 0.14)], cool: [tone('#9a94a4', 0.46, 1)], line: line('#2a201c') }
function cloth(p: Paper, _row: number, seed: string) { // only folds: a pale back, beside it a dark valley, both sharp towards each other and melting away on the far side
  p.fill(weave.main); const r = dice('cl' + seed), L = p.long, H = p.wide, F = grain(seed, L, { sway: 0.09, long: 1.3 })
  p.cloud(weave.light[0]!, { size: 1.1, a: 0.5, seed: seed + 1, from: 0.04, soft: 0.25, flat: 2 }); p.cloud(weave.dark[0]!, { size: 1.0, a: 0.5, seed: seed + 2, from: 0.1, soft: 0.25, flat: 2 }); p.cloud(weave.cool[0]!, { size: 0.8, a: 0.3, seed: seed + 3, from: 0.2, soft: 0.2 })
  for (let k = 0; k < 15; k++) { const u = r.f(0, L), g = (H * (k + r())) / 15, l = r.f(0.6, 2), w = D * r.f(5, 12), m = Math.max(4, Math.round(l / 0.14)), P = (d: number, a: number, b: number) => Array.from({ length: m + 1 }, (_, i): V2 => { const x = u + l * (a + ((b - a) * i) / m); return [x, F(x, g) + d] }); p.stroke(P(w * 0.5, 0.05, 0.92), w, weave.dark[r() < 0.4 ? 1 : 0]!, { a: r.f(0.4, 0.75), soft: [0.08, 1], taper: [0.35, 0.6], thin: 0.15 }); p.stroke(P(-w * 0.45, 0, 1), w * 0.9, weave.light[r() < 0.4 ? 1 : 0]!, { a: r.f(0.45, 0.8), soft: [1, 0.08], taper: [0.35, 0.6], thin: 0.15 }) }
}

/** coarse cloth: threads as thick as a finger that go over and under each other. Loudspeakers, sacks, baskets, chairs */
function weaves(p: Paper, _row: number, seed: string) {
  p.fill(weave.main); const r = dice('we' + seed), L = p.long, H = p.wide, n = 104, m = 26, N = grit('we' + seed, 20, 5), B = grit('wb' + seed, 104, 26), quiet = (u: number, v: number) => step(-0.25, 0.3, N((u / L) * 20, (v / H) * 5))
  p.cloud(weave.light[0]!, { size: 0.8, a: 0.6, seed: seed + 1, from: 0.02, soft: 0.06 }); p.cloud(weave.dark[0]!, { size: 0.7, a: 0.6, seed: seed + 2, from: 0.06, soft: 0.06 }); p.cloud(weave.cool[0]!, { size: 0.6, a: 0.4, seed: seed + 3, from: 0.22, soft: 0.05 })
  const at = (u: number, v: number) => { const x = (u / L) * n + 0.14 * B((v / H) * 26, 3), y = (v / H) * m + 0.14 * B((u / L) * 104, 9), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, over = (i + j) % 2 === 0; return { l: over ? a : b, c: over ? b : a, over, i, j } } // l: along the thread that lies on top, c: across it
  p.wash(weave.light[1]!, (u, v) => { const q = at(u, v); return (0.25 + 0.5 * quiet(u, v)) * step(0.05, 0.3, q.c) * step(0.62, 0.36, q.c) * step(0, 0.3, q.l) * step(1, 0.7, q.l) * (q.over ? 1 : 0.45) })
  p.wash(weave.dark[1]!, (u, v) => { const q = at(u, v); return (0.35 + 0.45 * quiet(u, v)) * Math.max(step(0.2, 0, q.l), step(0.8, 1, q.l), step(0.74, 1, q.c) * 0.8) })
  p.wash(weave.line, (u, v) => { const q = at(u, v), e = Math.min(q.l, 1 - q.l), f = Math.min(q.c, 1 - q.c); return quiet(u + 0.7, v + 0.2) * clamp((0.13 + 0.09 * B((u / L) * 104, (v / H) * 26) - Math.hypot(e, f * 0.75)) * 9 + 0.3) })
  for (let k = 0; k < 7; k++) { const u = r.f(0, L), v = r.f(0, H), l = r.f(0.15, 0.4), a = r.f(0, 1) < 0.5; carve(p, a ? [[u, v], [u + l / 2, v + r.s(0.012)], [u + l, v + r.s(0.02)]] : [[u, v], [u + r.s(0.012), v + l / 2], [u + r.s(0.02), v + l]], D * r.f(1, 1.7), weave.line, { glint: [0.9, 0.8, weave.light[1]!], taper: [0.2, 0.5] }) }
}

// ------------------------------------------------------------------ ends: 8 different ones side by side, .625 m each; nothing where they fade out
const EW = 128
function each(p: Paper, seed: string, f: (e: Paper, seed: string, r: ReturnType<typeof dice>) => void) {
  for (let c = 0; c < W / EW; c++) { const e = new Paper(EW, p.h, p.k, seed + c, false); for (let i = 0; i < e.m.length; i += 4) e.m[i] = 0.5; f(e, seed + 'c' + c, dice(seed + c)); for (let j = 0; j < p.h; j++) for (let x = 0; x < EW; x++) { const a = j * EW + x, b = j * W + c * EW + x, fade = step(EW - 4, EW - 14, x); for (let y = 0; y < 3; y++) p.c[b * 3 + y] = e.c[a * 3 + y]!; for (let y = 0; y < 4; y++) p.m[b * 4 + y] = y ? e.m[a * 4 + y]! * fade : 0.5 + (e.m[a * 4]! - 0.5) * fade; p.a[b] = e.a[a]! * fade } }
}
function endWood(p: Paper, _row: number, seed: string) {
  each(p, seed, (e, s, r) => {
    const n = Math.round(e.wide / 0.05), F = grain(s, 5, { sway: 0.02, long: 0.8 })
    for (let k = 0; k < n; k++) { const v = ((k + r.f(0.2, 0.8)) / n) * e.wide, l = r.f(0.04, 0.2) * (r() < 0.25 ? 2.4 : 1); if (r() < 0.75) { e.stroke([[0, v + D], [l * 0.5, F(l * 0.5, v) + D], [l * 1.05, F(l, v) + D * 0.5]], D * 1.4, wood.light[1]!, { taper: [0, 0.6], a: 0.8 }); e.stroke([[-0.02, v], [l * 0.4, F(l * 0.4, v)], [l, F(l, v)]], D * r.f(1.6, 5.5), wood.line, { taper: [0, 0.95], wob: 0.35 }) } }
    const E = cut(s, 0.03, 9); e.wash(wood.light[1]!, (u, v) => clamp((D * (2.2 + 1.8 * E(v + 1)) - u) * e.k + 0.5) * 0.9); e.wash(wood.line, (u, v) => clamp((D * (0.5 + 0.9 * E(v + 4)) - u) * e.k + 0.5))
  })
}
function endPaint(p: Paper, _row: number, seed: string) {
  each(p, seed, (e, s, r) => {
    const T = fingers(s, 0, e.wide, 0.075, r.f(0.03, 0.09), r.f(0.08, 0.26)), at = (u: number, v: number) => T(v) - u
    e.wash(pine.pale, (u, v) => clamp((at(u, v) + D * 1.4) * e.k + 0.5) * 0.85); e.wash(pine.wear, (u, v) => clamp((at(u, v) + D * 0.2) * e.k + 0.5) * step(-0.25, 0.1, Math.sin(v * 41 + r.int(0, 3)))); e.wash(pine.line, (u, v) => clamp((at(u, v) - D * 1.3) * e.k + 0.5))
    for (let k = 0; k < 9; k++) { const v = r.f(0, e.wide), u = r.f(0, 0.05), l = r.f(0.04, 0.16); e.stroke([[u, v], [u + l, v + r.s(0.006)]], D * r.f(0.8, 2.2), r.pick([wear('#6b3d22', 0.3), tone('#3a332c', 0.1)]), { a: 0.9, dry: 0.3, keep: i => clamp((at(e.u(i), e.v(i)) - D * 1.6) * e.k) }) }
  })
}
function endStone(p: Paper, _row: number, seed: string) {
  each(p, seed, (e, s, r) => {
    const E = cut(s, 0.09, 9), c = r.f(0.03, 0.07), at = (u: number, v: number) => { const y = Math.min(v, e.wide - v), q = y < c ? c - Math.sqrt(Math.max(0, c * c - (c - y) ** 2)) : 0; return u - q - D * (0.6 + 0.9 * E(v + 1)) }
    e.wash(rock.light[1]!, (u, v) => { const d = at(u, v); return clamp((D * (2 + 1.6 * E(v + 3)) - Math.abs(d - D * 3)) * e.k + 0.5) * step(e.wide, e.wide * 0.2, v) * 0.9 })
    e.wash(rock.line, (u, v) => clamp((D * (1.5 + 0.7 * E(v + 5)) - at(u, v)) * e.k + 0.5))
    if (r() < 0.6) { const v = r.f(0.15, 0.5) * e.wide * 2; e.stroke([[0, v], [r.f(0.05, 0.1), v + r.s(0.03)], [r.f(0.12, 0.24), v + r.s(0.07)]], D * r.f(1.5, 3), rock.line, { taper: [0, 0.9], wob: 0.4 }) }
  })
}
function endMetal(p: Paper, _row: number, seed: string) {
  each(p, seed, (e, s) => { const E = cut(s, 0.12, 9); e.wash(iron.light[1]!, (u, v) => clamp((D * (2 + 0.9 * E(v)) - Math.abs(u - D * 2.6)) * e.k + 0.5) * step(-0.5, 0.1, E(v + 3))); e.wash(iron.line, (u, v) => clamp((D * (0.9 + 0.4 * E(v + 2)) - u) * e.k + 0.5)); e.wash(iron.wear, (u, v) => clamp((D * 7 * (E(v * 1.4 + 6) - 0.25) - Math.abs(u - D * 4)) * e.k + 0.5) * 0.9) })
}
function endCloth(p: Paper, _row: number, seed: string) {
  each(p, seed, (e, s, r) => { const E = cut(s, 0.1, 9); e.wash(weave.dark[0]!, (u) => 0.55 * step(D * 9, D * 5, u)); for (let v = 0.01; v < e.wide; v += r.f(0.035, 0.055)) e.stroke([[D * 5.6, v], [D * 5.6 + r.s(0.004), v + 0.022]], D * 1.2, weave.line, { taper: [0.1, 0.2] }); e.wash(weave.light[1]!, (u, v) => clamp((D * (1.2 + 0.5 * E(v)) - Math.abs(u - D * 1.8)) * e.k + 0.5) * 0.8) })
}

const how: Record<string, (p: Paper, row: number, seed: string) => void> = {
  plank: (p, r, s) => timber(p, s, [{ lines: 2, fat: 0.05, len: [0.15, 0.7] as [number, number], flocks: 0.8 }, { lines: 4, knots: 2, len: [0.2, 1.1] as [number, number], flocks: 2.4 }][r]!), post: (p, _r, s) => timber(p, s, { lines: _r ? 4 : 2, sway: 0.05, w: [0.8, 1.9], len: [0.3, 1.4], knots: _r, flocks: _r ? 2 : 0.9 }), board: (p, _r, s) => painted(p, s), stone,
  blocks: (p, _r, s) => blocks(p, s, { long: [0.55, 1.15], gap: D * 0.9, round: 0.06 }), cobble,
  tile: tiles, plaster, brick: bricks, metal, skin: skins, leather, rope, cloth, weave: weaves, endWood, endPaint, endStone, endMetal, endCloth, edge: edges, marks, foot, leaf: leaves,
}
export const strips: Strip[] = STRIPS.map(d => ({ ...d, paint: how[d.name]! }))
