// Metal, lacquer and leather: everything smooth. docs/ART.md, 5, "Metal" and "Lacquer".
// What the eye should see: a few big smoky patches from dark to pale, never the white streak (the light makes it, and only on dark patches). Rust creeps in from a joint in lobes with a pale fringe. On every rim a pale worn line with a black one right beside it.
// Never scratches, never a clean blend from dark to light, never a patch with a hard border.
import { Field, PX, flecks, near, smoke, swell, type Family } from './hand.ts'
import { clamp, dice, grit, mix, step, type Paper, type V2 } from './paper.ts'
import { CELL, CELLS, fade, piece } from './wood.ts'

export const IRON: Family = ['#101020', '#46455c', '#aaa4cc', '#ac5426', '#08070f', '#6076b4']
export const HIDE: Family = ['#42201a', '#9a4a2a', '#d39470', '#c55f2a', '#0f0704', '#8a6670']

/** Iron, brass, copper. The game turns the same paint into each of them. */
export function metal(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), dark = smoke(p, seed + 'd', 1.3, 0.6, -0.08, 0.17), deep = smoke(p, seed + 'e', 0.8, 0.36, -0.36, 0.14), pale = smoke(p, seed + 'p', 1.1, 0.5, -0.12, 0.16), glow = smoke(p, seed + 'g', 0.6, 0.24, -0.38, 0.1)
  F.add('t', (u, v) => -0.2 * dark(u, v) - 0.13 * deep(u, v) + 0.19 * pale(u, v) + 0.13 * glow(u, v)).swells(seed + 'b', 1.6, 0.5, 0.06)
  F.add('a', (() => { const C = smoke(p, seed + 'c', 1.2, 0.4, -0.2, 0.2); return (u, v) => 0.3 * C(u, v) })())
  // rust in lobes: brown fog first, then rust, a pale fringe round it. Every lobe has a strength of its own: on a well kept thing (wear .3) only one or two in five metres show, on an old one all of them
  const L = swell(p, seed + 'r', 0.36, 0.3), B = swell(p, seed + 'rb', 0.1, 0.08), lobes = (u: number, v: number) => L(u, v) + 0.16 * B(u, v) - 0.56, K = swell(p, seed + 'rk', 1.1, 0.7), strong = (u: number, v: number) => 0.74 + 0.26 * step(-0.1, 0.35, K(u, v))
  F.add('b', (u, v) => { const q = lobes(u, v); return q < -0.08 ? 0 : (0.3 * step(-0.08, 0, q) + 0.7 * step(-0.014, 0.014, q)) * strong(u, v) }).add('t', (u, v) => { const q = lobes(u, v), k = step(0.74, 1, strong(u, v)); return 0.13 * k * step(-0.07, -0.02, q) * (1 - step(-0.014, 0.014, q)) - 0.12 * step(0.03, 0.16, q) * (0.3 + 0.7 * k) })
  // long quiet hairs along it, no scratches
  F.hairs(seed, 0.035, { long: 0.7, wide: 2.4, calm: 0.15 }).lay(IRON)
}
/** Where a pipe or a strap ends: darker towards the joint, black in it, rust running out of it in lobes. */
export function endMetal(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('em' + seed)
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, N = grit('en' + seed + c), here = (u: number) => u >= u0 && u < u0 + CELL, rust = c % 4 === 3 ? 0 : r.f(0.05, 0.2), rag = (v: number, k: number) => 0.62 * N(v * 9, k) + 0.34 * N(v * 26, k + 5) + 0.14 * N(v * 80, k + 9)
    F.add('t', (u, v) => { if (!here(u)) return 0; const a = u - u0, q = a / PX; return 0.34 * step(1.6, 2.6, q) * (1 - step(4, 7 + 3 * rag(v, 3), q)) - 0.2 * step(6, 10, q) * (1 - step(0.05, 0.2, a + 0.05 * rag(v, 9))) }) // a pale worn line right behind the black one, then a dusky band
    F.add('g', (u, v) => (here(u) ? step(0.5, -0.5, (u - u0) / PX - 1.4 - 1.2 * Math.max(0, rag(v, 30))) + 0.95 * step(1.5, 0.5, Math.abs((u - u0) / PX - 8.4 - 1.2 * rag(v, 40))) * step(-0.15, 0.1, rag(v * 0.6, 44)) : 0))
    if (rust) F.add('b', (u, v) => { if (!here(u)) return 0; const d = rust * (0.55 + 1.1 * rag(v, 60)) - (u - u0); return 0.3 * step(-0.02, 0.0, d) + 0.7 * step(-0.003, 0.003, d) }).add('t', (u, v) => { if (!here(u)) return 0; const d = rust * (0.55 + 1.1 * rag(v, 60)) - (u - u0); return 0.2 * step(-0.022, -0.006, d) * (1 - step(-0.003, 0.003, d)) - 0.1 * step(0.01, 0.06, d) })
  }
  fade(F).lay(IRON)
}
/** The long edges of straps, plates, keys, handles. v = 0 is the edge. up: a pale worn line and a black one beside it. down: dusk and a thin black line, now and then something brown that seeps out. */
export function edgeMetal(p: Paper, up: boolean, seed: string): void {
  const F = new Field(p), r = dice('ei' + seed), n = 24, A = grit('ei' + seed, n), B = grit('ej' + seed, n * 6), s = n / p.long, wob = (u: number, k: number) => A(u * s, k) * 0.7 + B(u * s * 6, k + 3) * 0.3, on = flecks(p, seed + 'on', 0.7, 9, -0.2, 0.4)
  if (up) {
    F.add('t', (u, v) => { const y = v / PX, w = 3 + 1.5 * wob(u, 2) + 1.2 * on(u, 0); return (0.34 * step(w + 1, w - 0.9, y) + 0.09 * (1 - step(4, 16 + 5 * wob(u, 6), y))) * (0.35 + 0.65 * on(u, 0)) })
    piece(p, r, [0.3, 1.3], [0.2, 0.9], (u, l) => { const a = r() < 0.5; F.pull(Array.from({ length: 7 }, (_, i): V2 => { const x = u + (l * i) / 6; return [x, (4.9 + 1.4 * wob(x, 2) + 1.2 * on(x % p.long, 0)) * PX] }), r.f(1.9, 2.8), r.f(0.8, 1), { what: 'g', max: true, side: 0, ends: a ? [0.06, 0.6] : [0.6, 0.06] }) })
  } else {
    const L = flecks(p, seed + 'seep', 0.42, 9, 0.2, 0.3)
    F.add('t', (u, v) => { const y = v / PX, w = 13 + 6 * wob(u, 4); return -0.24 * (1 - step(w * 0.25, w, y)) }).add('b', (u, v) => { const d = L(u, 0) * (13 + 5 * wob(u, 9)) - v / PX + 1.5 * wob(u * 3, 12); return L(u, 0) < 0.12 ? 0 : 0.35 * step(-2.6, 0, d) + 0.6 * step(-0.6, 0.6, d) })
    piece(p, r, [0.4, 1.6], [0.1, 0.6], (u, l) => { const a = r() < 0.5; F.pull(Array.from({ length: 7 }, (_, i): V2 => { const x = u + (l * i) / 6; return [x, (1 + 0.8 * wob(x, 8)) * PX] }), r.f(2.4, 4.4), 1, { what: 'g', max: true, side: 0, ends: a ? [0.05, 0.6] : [0.6, 0.05] }) })
  }
  F.lay(IRON)
}

/** Smooth paint, enamel, glazed clay, bone: a strong calm colour, long soft changes, hairs you can only just see. */
export function skin(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('skin' + seed), dust = smoke(p, seed + 'dust', 1.3, 0.34, -0.2, 0.22), dusk = smoke(p, seed + 'dusk', 1.4, 0.4, -0.22, 0.2)
  F.swells(seed + 'big', 1.5, 0.42, 0.09).add('t', (u, v) => 0.12 * dust(u, v) - 0.11 * dusk(u, v)).add('a', (u, v) => 0.22 * dusk(u, v)).hairs(seed, 0.045, { long: 0.9, wide: 2.2, calm: 0 })
  for (let k = 0; k < 9; k++) { const u = r.f(0, p.long), v = r.f(0, p.wide), l = r.f(0.5, 1.4), a = r.s(0.03); F.pull([[u, v], [u + l / 2, v + a], [u + l, v + r.s(0.02)]], r.f(5, 16), r.f(0.06, 0.15) * (r() < 0.6 ? 1 : -1), { side: r() < 0.5 ? 1 : -1, ends: [0.4, 0.5] }) }
  // two thin cracks in five metres, with a corner in each, a pale rim on one side. Only old things show them
  for (let k = 0; k < 2; k++) { const u = r.f(0, p.long), v = ((k + r.f(0.2, 0.8)) / 2) * p.wide, l = r.f(0.35, 0.8), a = r.s(0.05), P: V2[] = [[u, v], [u + l * r.f(0.25, 0.4), v + a], [u + l * r.f(0.55, 0.7), v + a * 0.3], [u + l, v + a * 1.4]]; F.pull(P.map(([x, y]): V2 => [x, y + 2 * PX]), 2.2, 0.18, { side: 0 }).pull(P, r.f(1.7, 2.4), k ? 0.56 : 0.68, { what: 'g', max: true, side: 0, ends: [0.05, 0.7] }) }
  F.lay(IRON)
}
/** Leather: calm and dull. Long soft changes along it, folds that lie across it: a wide soft shadow with one sure side, a black line only in its deepest part, a pale ridge beside it. Where it's rubbed the colour below looks out in a few long licks. */
export function leather(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('hide' + seed), worn = smoke(p, seed + 'w', 1.7, 0.3, -0.16, 0.2), dusk = smoke(p, seed + 'd', 2, 0.36, -0.12, 0.24), rub = smoke(p, seed + 'rub', 0.9, 0.12, -0.52, 0.08)
  F.add('t', (u, v) => 0.13 * worn(u, v) - 0.14 * dusk(u, v) + 0.1 * rub(u, v)).add('b', (u, v) => 0.7 * rub(u, v)).swells(seed + 'm', 0.6, 0.2, 0.05).hairs(seed, 0.03, { long: 0.35, wide: 3, calm: 0.1 })
  const N = 7; for (let k = 0; k < N; k++) {
    const u = ((k + r.f(0.1, 0.8)) / N) * p.long, v = r.f(0, p.wide), n = r.pick([1, 1, 2, 3]), turn = Math.PI / 2 + r.s(0.35), R = dice('cr' + seed + k), long = r.f(0.35, 0.7); let off = 0
    for (let j = 0; j < n; j++) { const l = long * (j ? R.f(0.45, 0.7) : 1), x = u + off, y = v + R.s(0.05), b = l * R.f(0.06, 0.14) * (R() < 0.5 ? 1 : -1), P = Array.from({ length: 6 }, (_, i): V2 => { const q = l * (i / 5 - 0.5), w = b * (1 - ((2 * i) / 5 - 1) ** 2); return [x + q * Math.cos(turn) - w, y + q * Math.sin(turn)] }), s: 1 | -1 = R() < 0.7 ? 1 : -1
      F.pull(P, R.f(13, 24), -R.f(0.18, 0.3), { side: s, ends: [0.35, 0.45] }).pull(P.map(([a, c]): V2 => [a + s * 3.2 * PX, c]), 7, R.f(0.12, 0.24), { side: 0, ends: [0.3, 0.5] }) // the fold: shadow on one side, a ridge on the other
      const deep = P.slice(1, R.int(4, 5)), w = j ? R.f(1.8, 2.6) : R.f(2.8, 4.4); near(p, deep, (w / 2 + 1.5) * PX, (i, t, d) => { const h = (w / 2) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t), 0.7)), 0.8), m = step(h + 0.65, h - 0.5, Math.abs(d) / PX) * Math.min(1, h * 1.6) * (j ? 0.72 : 1); if (m > F.g[i]!) F.g[i] = m }); off += R.f(0.05, 0.1) }
  }
  F.lay(HIDE)
}
export { mix }
