// Everything soft: rope, cloth, sacking, leather, and the calm skin of enamel, clay and bone. docs/ART.md, 5, "Rope and knots", "Cloth".
import { Field, PX, near, swell, type Family } from './hand.ts'
import { Paper, clamp, dice, grit, step, type V2 } from './paper.ts'
import { CELL, CELLS, fade } from './wood.ts'

export const HEMP: Family = ['#584a30', '#a49169', '#dccf9c', '#a49169', '#22130a', '#654526'] // the cool one is the tan strand
export const LINEN: Family = ['#7a5f42', '#bfae90', '#ebdfc0', '#c07a2c', '#30190e', '#2f7f78'] // worn: ochre thread, cool: blue-green thread, both only for stitching
export const HIDE: Family = ['#47190f', '#a34a2a', '#e0885a', '#d6a274', '#2a1009', '#7a3a24']

/** A rope: four strands wound round each other, cream, tan, cream, tan. The height of the paper goes once round the rope and its length is twelve and a half rope widths, however thick the rope is (pieces.ts lays it that way).
 *  The tan strands lie in the cool mask, so the cool colour of hemp is tan. Nothing is even: here the strands cross the rope, a hand further on they lie almost along it, one is fat and the next is thin, and a line between two of them is pressed hard at one place and nearly gone at another. */
export function rope(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('ro' + seed), L = p.long, n = p.w, ROUND = 4, ALL = 16, A = grit('ro' + seed, 7), B = grit('rb' + seed, 9), C = grit('rc' + seed, 26), H = grit('rh' + seed, 60, 64)
  // how many strands have gone by after so many dots of rope
  const on = new Float32Array(n + 1); for (let i = 0; i < n; i++) on[i + 1] = on[i]! + 1 / (1 + 0.5 * A(((i + 0.5) / n) * 7, 3.3)); const sum = on[n]!; for (let i = 0; i <= n; i++) on[i]! *= ALL / sum
  const id = (k: number) => ((k % ROUND) + ROUND) % ROUND, wide = [0.1, -0.12, 0.02, -0.08], own = [0.05, -0.02, -0.06, 0.05]
  /** where the line below strand k runs: no strand is as wide as the next */
  const border = (k: number, u: number) => k + wide[id(k)]! + 0.17 * B((u / L) * 9, id(k) * 5.7) + 0.05 * C((u / L) * 26, id(k) * 3.1)
  /** the strand a place belongs to, how far across it (0..1), and how many dots it is to the line below and to the one above */
  const at = (u: number, v: number) => {
    const x = (((u / L) % 1) + 1) % 1 * n, i = Math.min(n - 1, Math.floor(x)), rate = on[i + 1]! - on[i]!, h = on[i]! + rate * (x - i) - (ROUND * v) / p.wide + 2 * ROUND; let k = Math.floor(h), lo = border(k, u), hi = border(k + 1, u); if (h < lo) { k--; hi = lo; lo = border(k, u) } else if (h >= hi) { k++; lo = hi; hi = border(k + 1, u) }
    const steep = Math.hypot(rate, ROUND / p.h); return { k: id(k), up: id(k + 1), f: (h - lo) / (hi - lo), lo: (h - lo) / steep, hi: (hi - h) / steep }
  }
  F.add('a', (u, v) => { const q = at(u, v), m = 0.5 * step(-0.6, 0.6, Math.min(q.lo, q.hi)); return q.k & 1 ? 0.5 + m : 0.5 - m })
  // each strand is round: pale just below its line, falling into dusk towards the next. Fibres run along it, and its tone changes slowly on its way
  F.add('t', (u, v) => { const q = at(u, v); return own[q.k]! + 0.13 * A((u / L) * 7, q.k * 7.3 + 20) + 0.16 * step(0.3, 0.06, q.f) - 0.24 * step(0.62, 1, q.f) + 0.07 * H(q.f * 7 + q.k * 11, (u / L) * 64) })
  // the lines: brown black, thick here and thin there
  F.add('g', (u, v) => { const q = at(u, v), k = q.lo < q.hi ? q.k : q.up, press = step(-0.55, 0.6, B((u / L) * 9 + k * 1.7, k * 9.1 + 40) + 0.35 * C((u / L) * 26, k * 4.3 + 11)), w = 1.6 + 7 * press; return step(w / 2 + 0.8, w / 2 - 0.6, Math.min(q.lo, q.hi)) * (0.62 + 0.38 * step(1, 2.4, w)) })
  // here and there a hairline beside them, and now and then a fibre that has sprung out and lies across
  F.add('g', (u, v) => { const q = at(u, v), e = Math.abs(q.lo - 8 - 3 * C((u / L) * 26, q.k * 6.7 + 80)), s = step(0.3, 0.5, B((u / L) * 9, q.k * 8.3 + 70)); return 0.85 * s * step(1.2, 0.3, e) })
  for (let k = 0; k < 9; k++) { const u = r.f(0, L), v = r.f(0, p.wide), l = r.f(0.12, 0.3), a = r.s(0.5); F.pull([[u, v], [u + l * 0.5, v + a * l * 0.6 + 0.02], [u + l, v + a * l]], r.f(2, 3.4), r() < 0.6 ? 0.3 : -0.3, { side: 0, ends: [0.2, 0.7] }) }
  F.lay(HEMP)
}

/** One fold, in cloth or leather: soft dusk on the side it falls to, a pale ridge on the other, and between them a dark line that's fattest in its middle and gone at both ends. w: how wide the line is, in dots. dusk: how wide the shade beside it, in line widths. line: 0 = the fold is too shallow for one */
function fold(F: Field, P: V2[], s: 1 | -1, w: number, o: { dusk?: number; deep?: number; ridge?: number; line?: number; /** how many dots its border takes */ sure?: number } = {}): void {
  const ends: [number, number] = [0.3, 0.42]; F.pull(P, w * (o.dusk ?? 5.5), -(o.deep ?? 0.22), { side: s, ends, sure: o.sure ?? 2 }).pull(P.map(([x, y]): V2 => [x, y - s * (w / 2 + 0.6) * PX]), w * 3, o.ridge ?? 0.17, { side: s > 0 ? -1 : 1, ends, sure: (o.sure ?? 2) * 0.7 }); if (o.line !== 0) F.pull(P, w, o.line ?? 1, { what: 'g', max: true, side: 0, ends: [0.4, 0.55] })
}
/** Broad pulls of a soft brush that you feel more than you see. They keep a calm place from looking empty. */
function broad(F: Field, r: ReturnType<typeof dice>, n: number, amount: [number, number]): Field {
  const { long, wide } = F.p; for (let k = 0; k < n; k++) { const u = r.f(0, long), v = r.f(0, wide), l = r.f(0.5, 1.4), a = r.s(0.06); F.pull([[u, v], [u + l / 2, v + a], [u + l, v + r.s(0.05)]], r.f(18, 40), r.f(...amount) * (r() < 0.55 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.4, 0.5], sure: 9 }) } return F
}

/** Cloth: one calm colour that goes from light to dusk and back over an arm's length. A few long folds lie along it, soft on both sides, and only one in three is so deep that it's dark at its root. Between them nothing happens. */
export function cloth(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('cl' + seed), n = 7
  F.swells(seed + 'big', 1.6, 0.62, 0.12).swells(seed + 'mid', 0.7, 0.4, 0.05).hairs(seed, 0.018, { long: 0.5, wide: 3, calm: 0 }); broad(F, r, 10, [0.04, 0.08])
  for (let k = 0; k < n; k++) {
    const u = ((k + r.f(0.1, 0.9)) / n) * p.long, v = ((((k * 3) % n) + r.f(0.1, 0.9)) / n) * p.wide, l = r.f(0.7, 1.7), a = r.s(0.12), b = r.s(0.07)
    fold(F, [[u, v], [u + l * 0.3, v + a * 0.6 + b], [u + l * 0.65, v + a * 0.8 + b], [u + l, v + a]], r() < 0.7 ? 1 : -1, r.f(2.4, 3.4), { dusk: r.f(8, 13), deep: r.f(0.12, 0.2), ridge: 0.13, line: k % 3 ? 0 : 0.9 })
  }
  F.lay(LINEN)
}
/** The hem: the cloth is doubled there, so it's a little darker, a pale seam where it's folded, stitches in twos and threes with pauses, a thread that came loose. */
export function endCloth(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('ecl' + seed)
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, N = grit('hem' + seed + c), here = (u: number) => u >= u0 && u < u0 + CELL, w = r.f(13, 17), hem = (v: number) => w + 2.4 * N(v * 5, 2) + 0.8 * N(v * 25, 5)
    F.add('t', (u, v) => { if (!here(u)) return 0; const x = (u - u0) / PX, q = x - hem(v); return -0.12 * step(1, -1, q) + 0.2 * step(2.6, 1.4, x) * step(-0.4, 0.2, N(v * 7, 9)) - 0.2 * step(-1, 0.6, q) * step(13, 1.5, q) * step(-0.35, 0.3, N(v * 4, 14)) + 0.16 * step(0.8, 0, Math.abs(q + 1.6)) }) // the fold throws a small shadow
    for (let v = r.f(0.01, 0.05); v < p.wide - 0.02;) { for (let k = r.int(1, 4); k > 0 && v < p.wide - 0.02; k--) { const x = u0 + (hem(v) - 5 + r.s(0.8)) * PX, l = r.f(0.028, 0.046); F.pull([[x, v], [x + r.s(0.006), v + l]], r.f(2.2, 3.2), r.pick([1, 0.92, 0.78]), { what: 'g', max: true, side: 0, ends: [0.15, 0.3] }); v += l + r.f(0.016, 0.03) } v += r.f(0.05, 0.16) }
    if (c % 3 === 1) { const v = r.f(0.1, 0.5); F.pull([[u0 + 3 * PX, v], [u0 + 0.05, v + 0.02], [u0 + 0.1, v - 0.01], [u0 + 0.16, v + 0.015]], 1.7, 0.8, { what: 'g', max: true, side: 0, ends: [0.05, 0.7] }) }
  }
  fade(F).lay(LINEN)
}
// ------------------------------------------------------------------ lace: a doily, the edge of a tablecloth, a curtain. docs/research/real/cloth-look.md, 1 and 2
// The cloth stays empty, only its edge is lace: a row of rings, under each of them a bow, and dark air between the threads.
// Every place on this layer is a certain piece of it (names.ts: placed). A shape that wants it lays its paper there, in metres, and has the same outline (cornerTeeth, bow):
//   edge     nine teeth, no two alike, TOOTH wide each. Paper 0 is where the cloth bends over its table
//   corner   a corner that hangs down, five teeth wide. Its lace runs round it on both sides and meets in the tip
//   middle   what lies flat on the table: nine teeth long, .63 high, the front edge below
export const TOOTH = 5.88 / 17, LACE = { edge: [0.04, 0], corner: [3.21, 0], middle: [0.04, 0.56], base: 0.2, deep: 0.12, drop: 0.9 } as const
const plus = (a: V2, b: V2, k = 1): V2 => [a[0] + b[0] * k, a[1] + b[1] * k], turned = ([x, y]: V2, deg: number): V2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c] }
/** One tooth: q from 0 to 1 gives the place on the line it stands on, and the way that points out of the cloth there. */
type Tooth = (q: number) => { at: V2; out: V2 }
const straight = (a: V2, b: V2): Tooth => { const d: V2 = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), out: V2 = [-d[1] / l, d[0] / l]; return q => ({ at: plus(a, d, q), out }) }
/** the seven teeth of the corner from left to right, its left end at x = 0. The one in the middle is bent round the tip */
export function cornerTeeth(): Tooth[] {
  const half = 2.5 * TOOTH, A: V2 = [0, LACE.base], T: V2 = [half, LACE.base + LACE.drop], B: V2 = [half * 2, LACE.base], on = (a: V2, b: V2, k: number): V2 => plus(a, [b[0] - a[0], b[1] - a[1]], k / 3.5), turn = (Math.atan2(LACE.drop, half) * 180) / Math.PI, L = on(A, T, 3), R = on(T, B, 0.5)
  const tip: Tooth = q => ({ at: q < 0.3 ? plus(L, [T[0] - L[0], T[1] - L[1]], q / 0.3) : q > 0.7 ? plus(T, [R[0] - T[0], R[1] - T[1]], (q - 0.7) / 0.3) : T, out: turned([0, 1], turn * (1 - 2 * clamp((q - 0.3) / 0.4))) })
  return [...[0, 1, 2].map(k => straight(on(A, T, k), on(A, T, k + 1))), tip, ...[0.5, 1.5, 2.5].map(k => straight(on(T, B, k), on(T, B, k + 1)))]
}
/** how far a tooth reaches out at q */
export const bow = (q: number): number => LACE.deep * Math.pow(Math.max(0, Math.sin(q * Math.PI)), 0.9)

/** A thick thread over dark air: round, pale on its upper left, dusk on its lower right. wide in dots */
function cord(F: Field, path: V2[], wide: number): void {
  near(F.p, path, (wide / 2 + 1.5) * PX, (i, t, d) => { const x = d / PX, m = step(wide / 2 + 0.6, wide / 2 - 0.6, Math.abs(x)), bead = 0.05 * Math.sin(t * 60); F.g[i] = F.g[i]! * (1 - m); F.t[i] = F.t[i]! + (0.62 + bead - 0.3 * (x / wide) - F.t[i]!) * m })
}
/** One tooth of lace: under the hem a row of open squares, below it half a wheel with three spokes, a bow round it all. from: where its cloth begins on the layer, wide: how long its foot is */
function toothAt(F: Field, r: ReturnType<typeof dice>, T: Tooth, from: V2, wide: number, tip = false): void {
  const P = (q: number, up: number): V2 => { const { at, out } = T(q); return plus(plus(from, at), out, up) }, line = (a: number, b: number, f: (q: number) => number, n = 14): V2[] => Array.from({ length: n + 1 }, (_, i) => { const q = a + ((b - a) * i) / n; return P(q, f(q)) })
  // dark air from the hem to the bow, then the threads on top of it
  for (let k = 0; k <= 26; k++) { const q = k / 26; F.pull([P(q, -0.044), P(q, Math.max(-0.03, bow(q) - 0.034))], (wide / 26 / PX) * 2.6, 1, { what: 'g', max: true, side: 0, ends: [0.001, 0.001] }) }
  for (let k = 0; k < 4; k++) { const q = (k + 0.5) / 4 + r.s(0.014); if (tip && k % 3) continue; cord(F, [P(q, -0.047), P(q + r.s(0.008), 0.002)], r.f(3.4, 4.2)) }
  cord(F, line(0, 1, () => 0.002 + r.s(0.0008), 8), r.f(4, 4.8))
  const m = 0.5 + r.s(0.02), foot = P(m, 0.004), out = T(m).out; for (const a of [-48, 0, 48]) { const w = tip ? T(0.5 - a / 260).out : turned(out, -a + r.s(4)), q = m + a / 260; cord(F, [plus(foot, w, 0.004), plus(foot, w, tip ? bow(0.5) - 0.02 : Math.min(0.09, (bow(q) - 0.012) / Math.max(0.5, w[0] * out[0] + w[1] * out[1])))], r.f(3.4, 4)) }
  cord(F, [plus(foot, [-out[1], out[0]], -0.02), plus(foot, out, 0.022), plus(foot, [-out[1], out[0]], 0.02)], 5) // its hub
  cord(F, line(0.015, 0.985, q => bow(q) - 0.014, 22), r.f(5.4, 6.4))
}
/** The hem above the lace: the cloth is folded over once, so there's a soft step. */
function hem(F: Field, P: V2[]): void { F.pull(P, 9, -0.17, { side: 1, ends: [0.02, 0.02], sure: 1.6 }).pull(P, 5, 0.16, { side: -1, ends: [0.02, 0.02], sure: 1.4 }) }
/** A ladder of small holes, as wide as a thumb, where threads were pulled out */
function ladder(F: Field, r: ReturnType<typeof dice>, a: V2, b: V2): void {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: V2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: V2 = [-d[1], d[0]]
  for (let x = r.f(0, 0.02); x < l - 0.01; x += r.f(0.027, 0.036)) { const c = plus(a, d, x), h = r.f(0.009, 0.012); F.pull([plus(c, n, -h), plus(plus(c, n, h), d, r.s(0.003))], r.f(2.8, 3.8), 1, { what: 'g', max: true, side: 0, ends: [0.02, 0.1] }) }
  F.pull([plus(a, n, 0.017), plus(b, n, 0.017)], 3.4, 0.17, { side: 0, ends: [0.02, 0.02] })
}
/** A small stitched flower: five petals and a heart in ochre, a stem and two leaves in blue-green. Every petal is three or four pulls of thread */
function stitched(F: Field, r: ReturnType<typeof dice>, at: V2, size: number): void {
  const thread = (P: V2[], what: 'a' | 'b', w: number) => F.pull(P, w, 1, { what, max: true, side: 0, ends: [0.04, 0.12] }), way = (deg: number) => turned([0, -1], deg)
  thread([plus(at, [0, size * 0.35]), plus(at, [size * 0.16, size * 1.0]), plus(at, [size * 0.02, size * 1.75])], 'a', 3.4)
  for (const [s, y] of [[1, 1.05], [-1, 1.3]] as const) for (let i = -1; i <= 1; i++) { const a = plus(at, [size * 0.12, size * y]); thread([a, plus(plus(a, way(s * (62 + i * 15)), size * 0.38), [0, -size * 0.02]), plus(a, way(s * (62 + i * 6)), size * (0.82 - Math.abs(i) * 0.12))], 'a', 3) }
  for (let k = 0; k < 5; k++) for (let i = -1.5; i <= 1.5; i++) { const w = k * 72 + 8, o = plus(at, way(w), size * 0.24); thread([o, plus(at, way(w + i * 13 + r.s(2)), size * (0.92 - Math.abs(i) * 0.09) * r.f(0.95, 1.05))], 'b', 3.2) }
  for (let k = 0; k < 5; k++) thread([plus(at, way(k * 72), size * 0.02), plus(at, way(k * 72 + 20), size * 0.17)], 'a', 3)
}
export function lace(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('la' + seed), E: V2 = [...LACE.edge], C: V2 = [...LACE.corner], M: V2 = [...LACE.middle], B = LACE.base, H = 2.5 * TOOTH, L = 9 * TOOTH
  F.swells(seed + 'big', 1.2, 0.5, 0.07).swells(seed + 'mid', 0.5, 0.31, 0.03).hairs(seed, 0.02, { long: 0.5, wide: 3, calm: 0 })
  // how it falls: wide soft folds and no line in any of them
  for (const [P, s, w] of [[[[0.4, 0.07], [0.47, 0.32], [0.63, 0.66]], 1, 3], [[[1.36, 0.07], [1.27, 0.3], [1.09, 0.7]], -1, 3], [[[0.95, 0.05], [0.93, 0.2], [0.9, 0.5]], 1, 2.4]] as [V2[], 1 | -1, number][]) fold(F, P.map(q => plus(C, q)), s, w, { dusk: 19, deep: 0.3, ridge: 0.13, line: 0, sure: 9 })
  for (const [u, s] of [[0.52, 1], [1.38, -1], [2.05, 1], [2.86, 1]] as const) fold(F, [plus(E, [u, 0.05]), plus(E, [u + 0.02 * s, 0.1]), plus(E, [u + 0.04 * s, 0.15])], s, 2.2, { dusk: 11, deep: 0.13, ridge: 0.07, line: 0, sure: 10 })
  // the edge
  hem(F, [plus(E, [-0.03, B - 0.082]), plus(E, [L / 2, B - 0.08]), plus(E, [L + 0.01, B - 0.082])]); for (let k = 0; k < 9; k++) toothAt(F, r, straight([k * TOOTH, B], [(k + 1) * TOOTH, B]), E, TOOTH)
  // the corner
  const teeth = cornerTeeth(), side = Math.hypot(H, LACE.drop) / 3.5, inside = (T: Tooth, q: number, up: number) => { const { at, out } = T(q); return plus(plus(C, at), out, up) }, cross = (deep: number): V2 => [C[0] + H, C[1] + B + LACE.drop - (deep * Math.hypot(H, LACE.drop)) / H] // where the two sides meet, so far inside
  hem(F, [inside(teeth[0]!, 0.05, -0.082), cross(0.082)]); hem(F, [cross(0.082), inside(teeth[6]!, 0.95, -0.082)]); ladder(F, r, inside(teeth[0]!, 0.72, -0.2), cross(0.2)); ladder(F, r, inside(teeth[6]!, 0.28, -0.2), cross(0.2)); teeth.forEach((T, i) => toothAt(F, r, T, C, side, i === 3))
  stitched(F, r, plus(C, [H, B + 0.12]), 0.13)
  // the middle: plain linen, one ladder along its front
  ladder(F, r, plus(M, [-0.03, 0.49]), plus(M, [L + 0.03, 0.49]))
  F.lay(LINEN)
}
/** Sacking, the cloth of a loudspeaker. From two steps away it's one plain colour (docs/research/real/cloth-look.md, 3). Here and there a hand's width where you see how it is woven, and single fat threads that run a little way. */
export function weave(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('wv' + seed), C = 0.056 // one square of the weave, three threads wide
  F.swells(seed + 'big', 1.4, 0.5, 0.1).swells(seed + 'mid', 0.5, 0.31, 0.05).hairs(seed, 0.03, { long: 0.3, wide: 2.4, calm: 0 })
  const thread = (P: V2[], dark: number) => { F.pull(P, 2.3, -0.2 * dark, { side: 0, ends: [0.06, 0.4], sure: 0.8 }).pull(P.map(([x, y]): V2 => [x, y - 2.2 * PX]), 2, 0.13 * dark, { side: 0, ends: [0.1, 0.4], sure: 0.9 }); if (dark > 0.8) F.pull(P, 1.5, 0.66, { what: 'g', max: true, side: 0, ends: [0.05, 0.6] }) }
  for (let n = 0; n < 15; n++) { const at: V2 = [((n + r.f(0.1, 0.9)) / 15) * p.long, r.f(0.06, p.wide - 0.06)], wide = r.int(3, 7), high = r.int(2, 4)
    for (let i = 0; i < wide; i++) for (let j = 0; j < high; j++) { const rim = Math.hypot((i + 0.5) / wide - 0.5, (j + 0.5) / high - 0.5) * 2; if (r() < rim - 0.25) continue // it gets lost towards its rim
      for (let k = 0; k < 3; k++) { const c = (k - 1) * C * 0.32, x = at[0] + (i - wide / 2) * C, y = at[1] + (j - high / 2) * C, l = C * r.f(0.34, 0.46), dark = r() < 0.34 - rim * 0.2 ? 1 : 0.75; thread((i + j) % 2 ? [[x - l, y + c + r.s(0.001)], [x + l, y + c + r.s(0.002)]] : [[x + c + r.s(0.001), y - l], [x + c + r.s(0.002), y + l]], dark) } } }
  for (let n = 0; n < 9; n++) { const x = r.f(0, p.long), y = r.f(0.04, p.wide - 0.04), l = r.f(0.14, 0.42); thread([[x, y], [x + l / 2, y + r.s(0.004)], [x + l, y + r.s(0.006)]], r() < 0.5 ? 1 : 0.6) }
  F.lay(LINEN)
}

/** Smooth paint, enamel, glazed clay, bone, bakelite: one strong calm colour with long soft changes in it, and nothing else. A streak or a crack in it would run round a cup or a plug like a ring; where one belongs, it is a mark laid on by hand. */
export function skin(p: Paper, _row: number, seed: string): void {
  const F = new Field(p); F.swells(seed + 'big', 1.6, 0.62, 0.11).swells(seed + 'mid', 0.6, 0.31, 0.04); broad(F, dice('skin' + seed), 9, [0.04, 0.08]).lay(HIDE)
}
/** Leather, old and soft: one warm brown that swells slowly from dusk to light, as if it were padded, and pale where hands have rubbed it. A few long creases run along it, a little slantwise, alone or two that meet. Nothing else in it has a border, and nothing in it is cool. */
export function leather(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('hide' + seed), rub = swell(p, seed + 'rub', 1.3, 0.5), n = 9
  F.swells(seed + 'big', 1.7, 0.62, 0.14).swells(seed + 'mid', 0.6, 0.31, 0.05).add('t', (u, v) => 0.13 * step(-0.05, 0.55, rub(u, v))).hairs(seed, 0.02, { long: 0.7, wide: 3.4, calm: 0 }); broad(F, r, 12, [0.05, 0.1])
  for (let k = 0; k < n; k++) {
    const u = ((k + r.f(0.1, 0.9)) / n) * p.long, v = ((((k * 4) % n) + r.f(0.1, 0.9)) / n) * p.wide, l = r.f(0.45, 1.25), a = r.s(0.16), b = r.s(0.07), s: 1 | -1 = r() < 0.7 ? 1 : -1, P: V2[] = [[u, v], [u + l * 0.3, v + a * 0.45 + b], [u + l * 0.65, v + a * 0.8 + b * 0.8], [u + l, v + a]]
    fold(F, P, s, r.f(2.2, 3.7), { dusk: 6.5 }); if (k % 3 === 1) { const [x, y] = P[2]!, d = r.f(0.16, 0.34); fold(F, [[x - 0.01, y + s * 0.012], [x + d * 0.5, y + s * (0.03 + d * 0.16)], [x + d, y + s * d * 0.55]], s, r.f(1.7, 2.5), { dusk: 6.5 }) }
  }
  F.lay(HIDE)
}
