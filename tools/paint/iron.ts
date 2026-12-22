// Metal, lacquer and leather: everything smooth. docs/ART.md, 5, "Metal" and "Lacquer".
// What the eye should see: a few big smoky patches from dark to pale, never the white streak (the light makes it, and only on dark patches). Rust creeps in from a joint in lobes with a pale fringe. On every rim a pale worn line with a black one right beside it.
// Never scratches, never a clean blend from dark to light, never a patch with a hard border.
import { Field, PX, flecks, near, smoke, swell, type Family } from './hand.ts'
import { clamp, dice, grit, mix, step, type Paper, type V2 } from './paper.ts'
import { CELL, CELLS, fade, piece } from './wood.ts'

export const IRON: Family = ['#1f1918', '#5f5353', '#b5a1a1', '#76401f', '#0b0706', '#694c40']
export const HIDE: Family = ['#42201a', '#9a4a2a', '#d39470', '#c55f2a', '#0f0704', '#8a6670']

// ------------------------------------------------------------------ smoke: how every patch on metal ends
interface Smoke { /** what the place becomes: tone, line, rust, warm haze. What isn't named stays as it is */ t?: number; g?: number; b?: number; a?: number; /** how strongly */ k?: number; /** how far the border wanders (metres on a pipe 40 cm thick) */ wave?: number; /** half as wide as its border is soft, at its crispest and at its most lost place */ fog?: [number, number]; /** small feathery bites, in groups */ bite?: number }
/** Lays a tone over a place. f: metres in from its border (below zero: outside). The border is never a clean blend and never a cut: slow waves, crisp here and lost in fog there, with small bites eaten into it. That border is what says "painted by hand". */
function haze(F: Field, seed: string, f: (u: number, v: number) => number, o: Smoke): void {
  const { p } = F, W = swell(p, seed + 'w', 0.18, 0.18), X = swell(p, seed + 'x', 0.056, 0.056), S = swell(p, seed + 's', 0.26, 0.26), G = swell(p, seed + 'g', 0.12, 0.12), n = Math.round(p.long / 0.02), m = Math.round(p.wide / 0.02), C = grit(seed + 'c', n, m), wave = o.wave ?? 0.022, [f0, f1] = o.fog ?? [0.008, 0.04], bite = o.bite ?? 0.006, far = f1 + wave * 2 + bite * 2 + 0.01
  for (let i = 0; i < p.w * p.h; i++) {
    const u = p.u(i), v = p.v(i), d = f(u, v); if (d < -far) continue
    let on = 1; if (d < far) { const soft = Math.max(bite > 0.003 ? 0.007 : 0.0025, mix(f0, f1, step(-0.3, 0.4, S(u, v)))), fine = (0.5 - Math.abs(C((u / p.long) * n, (v / p.wide) * m))) * 1.3; on = step(-soft, soft, d + W(u, v) * wave * 1.6 + X(u, v) * wave * 0.6 + fine * bite * 1.4 * step(-0.35, 0.35, G(u, v))) }
    const k = on * (o.k ?? 1); if (k <= 0) continue
    if (o.t !== undefined) F.t[i]! += (o.t - F.t[i]!) * k; if (o.g !== undefined) F.g[i] = Math.max(F.g[i]!, o.g * k); if (o.b !== undefined) F.b[i]! += (o.b - F.b[i]!) * k; if (o.a !== undefined) F.a[i]! += (o.a - F.a[i]!) * k
  }
}
/** Breaths on a big calm place, every one of them very soft: which tone, how much of the place, how strongly. */
function breath(F: Field, seed: string, l: [t: number, share: number, k: number][], size = 0.14, keep?: (u: number, v: number) => number): void { const { p } = F; l.forEach(([t, share, k], n) => { const N = swell(p, seed + n, size, size), at = 0.5 - share * 1.1; for (let i = 0; i < p.w * p.h; i++) { const u = p.u(i), v = p.v(i), on = (keep ? keep(u, v) : 1) * k * step(at - 0.2, at + 0.28, N(u, v)); if (on > 0) F.t[i]! += (t - F.t[i]!) * on } }) }
/** A value told at some places along the strip, in between it goes smoothly, and the end meets the beginning. */
const told = (p: Paper, ...l: V2[]) => { const L = p.long; return (u: number): number => { const x = ((u % L) + L) % L; let i = l.findIndex(q => q[0] > x); if (i < 0) i = l.length; const b = i === l.length ? [l[0]![0] + L, l[0]![1]] : l[i]!, a = i ? l[i - 1]! : [l[l.length - 1]![0] - L, l[l.length - 1]![1]]; return mix(a[1]!, b[1]!, step(0, 1, (x - a[0]!) / (b[0]! - a[0]! || 1))) } }

/** Iron, steel, brass, copper on everything round: the strip is a pipe 40 cm thick, rolled open. Its middle is the line that mirrors the sky, above it lies the side towards the moon, below it the side that turns away, top and bottom meet at the back. So every patch lies where a painter would put it:
 *  the pale side with its clouds of rust, over a smoky border into the dark patch, in which the lamp draws its white streak, then one bright band and the dark underside. */
export function metal(p: Paper, _row: number, seed: string): void {
  const F = new Field(p, 0.46), R = 0.2, turn = (v: number) => (v - p.wide / 2) / R // how far round, in radians: -3.1 .. 3.1
  breath(F, seed + 'b', [[0.6, 0.4, 0.75], [0.35, 0.4, 0.7], [0.52, 0.25, 0.5]], 0.2)
  { const N = swell(p, seed + 'warm', 0.6, 0.3); F.add('a', (u, v) => 0.4 * step(-0.35, 0.45, N(u, v))) } // a warm breath over half of it, or it would be concrete
  // two dark patches in five metres, long and torn, each with borders that wander. In between lies rust, and there the streak of the lamp stops
  const at = told(p, [0.2, 0.7], [0.75, 0.62], [1.3, 0.86], [1.9, 0.6], [2.9, 0.86], [3.4, 0.66], [3.9, 0.84], [4.5, 0.6]), half = told(p, [0.12, -0.5], [0.42, 0.3], [0.85, 0.52], [1.3, 0.44], [1.75, 0.2], [2.05, -0.4], [2.7, -0.5], [2.98, 0.3], [3.35, 0.5], [3.7, 0.36], [4.1, 0.54], [4.5, 0.26], [4.75, -0.35])
  const dark = (more: number) => (u: number, v: number) => (half(u) + more - Math.abs(turn(v) - at(u))) * R
  haze(F, seed + 'fringe', dark(0.32), { t: 0.64, k: 0.75, wave: 0.018, fog: [0.02, 0.05], bite: 0 })
  haze(F, seed + 'dusk', dark(0.08), { t: 0.26, a: 0, k: 0.95, wave: 0.028, fog: [0.007, 0.04], bite: 0.01 })
  haze(F, seed + 'dark', dark(-0.16), { t: 0.05, k: 0.95, wave: 0.03, fog: [0.01, 0.06], bite: 0.008 })
  // the bright band beside it: one crisp side, and it comes and goes. After it the thing turns away into the dark
  haze(F, seed + 'under', (_u, v) => Math.min(turn(v) - 1.62, 3.4 - turn(v)) * R, { t: 0.07, a: 0, wave: 0.01, fog: [0.005, 0.016], bite: 0.004 })
  const band = told(p, [0.2, -0.05], [0.7, 0.14], [1.2, 0.17], [1.7, -0.03], [2.9, -0.06], [3.3, 0.12], [3.8, 0.19], [4.4, 0.1], [4.8, -0.06]), low = told(p, [0.2, 1.42], [1.4, 1.46], [2.6, 1.38], [3.9, 1.45])
  haze(F, seed + 'band', (u, v) => (band(u) - Math.abs(turn(v) - low(u))) * R, { t: 0.84, a: 0.1, k: 0.95, wave: 0.008, fog: [0.004, 0.02], bite: 0.004 })
  // the back, seen on rings and hooks: dusk that turns into the pale side
  haze(F, seed + 'back', (_u, v) => (-1.75 - turn(v)) * R, { t: 0.22, k: 0.9, wave: 0.02, fog: [0.03, 0.09] })
  // rust: big clouds, and most of them hang on the low side, where water stays (docs/research/real/metal.md). Only one goes right across. A brown breath first, then the rust, darker in its heart. Each has a strength of its own, so a well kept thing shows one or two of them and an old one all
  const N = swell(p, seed + 'cloud', 0.42, 0.26), places: [u: number, turn: number, long: number, round: number, k: number][] = [[2.35, 0.35, 0.62, 1.35, 1], [4.85, 1.2, 0.7, 0.62, 0.95], [1.05, 1.5, 0.55, 0.5, 0.92], [3.55, 1.45, 0.5, 0.5, 0.96], [0.15, -0.75, 0.5, 0.6, 0.9]]
  places.forEach(([x, y, l, w, strong], n) => { const f = (u: number, v: number) => { let d = Math.abs(u - x); if (d > p.long / 2) d = p.long - d; return 0.15 * (1.15 - Math.hypot(d / l, (turn(v) - y) / w) * 1.15 + 0.95 * N(u, v)) }
    haze(F, seed + 'breath' + n, (u, v) => f(u, v) + 0.07, { a: 0.5, k: strong, wave: 0.03, fog: [0.07, 0.12], bite: 0 }); haze(F, seed + 'fog' + n, (u, v) => f(u, v) + 0.015, { a: 1, k: strong, wave: 0.035, fog: [0.025, 0.09], bite: 0.003 })
    haze(F, seed + 'rust' + n, (u, v) => f(u, v) - 0.03, { b: strong, wave: 0.035, fog: [0.04, 0.1], bite: 0.003 }); haze(F, seed + 'deep' + n, (u, v) => f(u, v) - 0.09, { t: 0.3, k: 0.7, wave: 0.03, fog: [0.02, 0.06], bite: 0 }) })
  F.lay(IRON)
}
/** Where a pipe ends: black in the joint, a hair of pale worn metal right behind it, and rust that comes out of it in lobes with a pale fringe round them. */
export function endMetal(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('em' + seed)
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, N = grit('en' + seed + c, 64, 4), here = (u: number) => u >= u0 && u < u0 + CELL, y = (v: number) => (v / p.wide) * 4, much = [0.13, 0.05, 0.2, 0.08, 0.16, 0, 0.1, 0.06][(c + row * 3) % 8]!
    const lobe = (v: number) => much * (0.7 + 1.1 * N(3, y(v)) + 0.5 * N(9, y(v) * 1)) // how far the rust has come, told round the pipe
    if (much) { haze(F, seed + c + 'fr', (u, v) => (here(u) ? lobe(v) + 0.045 - (u - u0) : -1), { t: 0.66, k: 0.6, wave: 0.02, fog: [0.02, 0.05], bite: 0 }); haze(F, seed + c + 'fo', (u, v) => (here(u) ? lobe(v) + 0.02 - (u - u0) : -1), { a: 0.9, wave: 0.02, fog: [0.02, 0.05], bite: 0 }); haze(F, seed + c + 'ru', (u, v) => (here(u) ? lobe(v) - (u - u0) : -1), { b: 1, t: 0.46, wave: 0.02, fog: [0.01, 0.04], bite: 0.006 }); haze(F, seed + c + 'de', (u, v) => (here(u) ? lobe(v) * 0.5 - (u - u0) : -1), { t: 0.3, wave: 0.02, fog: [0.02, 0.04], bite: 0 }) }
    haze(F, seed + c + 'pale', (u, v) => (here(u) ? 0.008 + 0.006 * N(20, y(v)) - Math.abs(u - u0 - 0.019) : -1), { t: 0.86, k: 0.9, wave: 0.003, fog: [0.003, 0.008], bite: 0 })
    haze(F, seed + c + 'ink', (u, v) => (here(u) ? 0.011 + 0.004 * N(30, y(v)) - (u - u0) : -1), { g: 1, wave: 0.002, fog: [0.0025, 0.004], bite: 0 }); r()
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
