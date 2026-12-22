// Everything soft: rope, cloth, sacking, leather, and the calm skin of enamel, clay and bone. docs/ART.md, 5, "Rope and knots", "Cloth".
import { Field, PX, smoke, swell, veins, type Family } from './hand.ts'
import { type Paper, clamp, dice, grit, step, type V2 } from './paper.ts'
import { CELL, CELLS, fade } from './wood.ts'

export const HEMP: Family = ['#584a30', '#a49169', '#dccf9c', '#a49169', '#22130a', '#654526'] // the cool one is the tan strand
export const LINEN: Family = ['#80686a', '#dcc6a0', '#fff0cc', '#c99a6a', '#2a1b20', '#aaa4c4']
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
function fold(F: Field, P: V2[], s: 1 | -1, w: number, o: { dusk?: number; deep?: number; ridge?: number; line?: number } = {}): void {
  const ends: [number, number] = [0.3, 0.42]; F.pull(P, w * (o.dusk ?? 5.5), -(o.deep ?? 0.22), { side: s, ends, sure: 2 }).pull(P.map(([x, y]): V2 => [x, y - s * (w / 2 + 0.6) * PX]), w * 3, o.ridge ?? 0.17, { side: s > 0 ? -1 : 1, ends, sure: 1.4 }); if (o.line !== 0) F.pull(P, w, o.line ?? 1, { what: 'g', max: true, side: 0, ends: [0.4, 0.55] })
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
/** Sacking, the cloth of a loudspeaker: threads over and under. You see them only in patches, and holes only where it's worn thin. */
export function weave(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), n = 104, m = 26, B = grit('wb' + seed, 52, 13), C = grit('wc' + seed, 104, 26), seen = smoke(p, seed + 's', 0.9, 0.34, 0.06, 0.3), open = smoke(p, seed + 'o', 0.7, 0.26, -0.3, 0.16), pale = smoke(p, seed + 'p', 1.1, 0.4, -0.1, 0.2), dusk = smoke(p, seed + 'd', 1, 0.4, -0.18, 0.2), r = dice('wv' + seed), warp = Array.from({ length: n }, () => r.s(0.07)), weft = Array.from({ length: m }, () => r.s(0.07))
  const at = (u: number, v: number) => { const x = (u / p.long) * n + 0.42 * B((u / p.long) * 52 * 0.5, (v / p.wide) * 13) + 0.1 * C((v / p.wide) * 26, 3), y = (v / p.wide) * m + 0.42 * B((u / p.long) * 52, (v / p.wide) * 13 + 5) + 0.1 * C((u / p.long) * 104, 9), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, over = (((i + j) % 2) + 2) % 2 === 0; return { along: over ? a : b, across: over ? b : a, over, i: ((i % n) + n) % n, j: ((j % m) + m) % m, a, b } }
  F.swells(seed + 'big', 1.4, 0.5, 0.05).add('t', (u, v) => 0.1 * pale(u, v) - 0.12 * dusk(u, v)).add('a', (u, v) => 0.35 * dusk(u + 0.3, v))
  F.add('t', (u, v) => { const q = at(u, v), s = 0.3 + 0.7 * seen(u, v), bow = step(0, 0.32, q.along) * step(1, 0.68, q.along); return s * ((q.over ? weft[q.j]! : warp[q.i]!) + 0.17 * bow * step(0.04, 0.3, q.across) * step(0.7, 0.4, q.across) * (q.over ? 1 : 0.6) - 0.2 * Math.max(1 - bow, step(0.72, 1, q.across) * 0.8)) })
  F.add('g', (u, v) => { const q = at(u, v), e = Math.min(q.a, 1 - q.a), f = Math.min(q.b, 1 - q.b), o = open(u, v); return o * clamp((0.13 + 0.1 * C((u / p.long) * 104, (v / p.wide) * 26) - Math.hypot(e, f * 0.8)) * 9 + 0.35) })
  const V = veins(p, seed, { gap: 0.4, wave: 0.02, turn: 1, w: [1.6, 2.6], long: [0.15, 0.5], rest: [1.4, 3], g: [0.8, 0.62], lean: 0.08, glint: 0.2 }); F.lines(V, seed).lay(LINEN) // a thread that has pulled tight, three in the whole strip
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
