// Bare wood: boards, posts and beams, what happens at their sawn ends and along their edges.
// What the eye should see (docs/ART.md, 5): a few long lines that wave, meet and part again, a calm soft change of tone between them, and all the drama at the ends.
// Never short dashes of one length, never lines at even distances, never a knot with rings, never a tone with a hard round border.
import { Field, PX, flecks, smoke, veins, type Family, type Vein } from './hand.ts'
import { clamp, dice, grit, mix, step, type Paper, type V2 } from './paper.ts'

export const WOOD: Family = ['#4a2316', '#98563a', '#cf8c5c', '#cf7d3e', '#170a06', '#94818c']

/** A board you look at from the front. Two or three lines carry it, long ones that swell, meet and part again, a few thin brown ones go with them. The rest is quiet: smoke with a torn border, as if somebody had gone over it twice. calm row: hardly any line. busy row: a strip of orange or gray between two lines. */
export function plank(p: Paper, row: number, seed: string): void {
  const busy = row % 2 === 1, [long, all] = lines(p, seed, busy ? 0.1 : 0.15, busy ? 0.034 : 0.026)
  const F = new Field(p); F.swells(seed + 'big', 1.2, 0.2, 0.085).swells(seed + 'mottle', 0.4, 0.075, 0.05); quiet(F, seed)
  F.between(long, seed, busy ? 0.13 : 0.07, { cool: busy ? 0.2 : 0.1, melt: 12, bright: 1.6 }).hairs(seed, 0.05, { long: 0.45, wide: 1.7, calm: 0.05 }); pulls(F, seed, busy ? 10 : 7)
  F.lines(all, seed).calm().lay(WOOD)
}
/** Round wood and beams, seen from all sides: the same lines all the way round it, a step lighter than boards. */
export function post(p: Paper, row: number, seed: string): void {
  const [long, all] = lines(p, seed, row ? 0.095 : 0.125, 0.03), F = new Field(p, 0.57); F.swells(seed + 'big', 0.9, 0.16, 0.08).swells(seed + 'mottle', 0.35, 0.06, 0.04); quiet(F, seed)
  F.between(long, seed, 0.12, { cool: 0.18, melt: 11 }).hairs(seed, 0.05, { long: 0.4, wide: 1.6, calm: 0 }); pulls(F, seed, 10)
  F.lines(all, seed).calm(9, 0.57).lay(WOOD)
}
/** Two hands of lines: the few that carry the board, dark and swelling, and thinner ones that lean on them. gap: metres from one carrying line to the next. Gives back the few, and all of them together */
function lines(p: Paper, seed: string, gap: number, wave: number): [Vein[], Vein[]] {
  const long = veins(p, seed, { gap, wave, turn: 0.8, sway: 0.045, w: [2.6, 4.6], long: [1.3, 3.4], rest: [0.1, 0.6], g: [1, 0.92], lean: 0.17, glint: 0.24 }), r = dice('by' + seed), N = grit('by' + seed, 6), n = p.w, thin: Vein[] = []
  // a thin one starts beside a long one, a finger away, drifts off and dies. It never runs alone in the middle of the quiet part
  for (const l of long) {
    if (r() < 0.25) continue; const side = r() < 0.5 ? 1 : -1, away = r.f(0.012, 0.026), start = r(), share = r.f(0.2, 0.42), k = thin.length * 7.7, y = new Float32Array(n), ink = new Float32Array(n)
    for (let x = 0; x < n; x++) { const q = ((x / n - start + 1) % 1) / share; y[x] = l.y[x]! + side * (away * (0.5 + 1.1 * Math.min(1, q)) + 0.006 * N((x / n) * 6, k + 2)); ink[x] = q < 1 ? Math.sin(Math.PI * Math.pow(q, 0.7)) * (0.75 + 0.25 * N((x / n) * 6, k + 9)) : 0 }
    thin.push({ y, ink, w: r.f(1.6, 2.3), g: r.pick([0.62, 0.74, 0.86]), lean: 0.06, glint: 0.1 })
  }
  return [long, [...long, ...thin]]
}
/** the quiet part: a paler and a darker smoke, here and there a cold one */
function quiet(F: Field, seed: string): void { const { p } = F, pale = smoke(p, seed + 'sp', 1.1, 0.17, -0.06, 0.18), dusk = smoke(p, seed + 'sd', 0.8, 0.13, -0.26, 0.14), cold = smoke(p, seed + 'sw', 1.5, 0.16, -0.3, 0.12); F.add('t', (u, v) => 0.1 * pale(u, v) - 0.11 * dusk(u, v)).add('a', (u, v) => 0.25 * cold(u, v)) }
/** Broad strokes that lie over several lines: one sure side, the other runs out. Half of them light, half dark, a few bluish. */
function pulls(F: Field, seed: string, n: number): void {
  const r = dice('pull' + seed), { p } = F, S = grit('ps' + seed, 4)
  for (let k = 0; k < n; k++) { const u = r.f(0, p.long), v = r.f(0, p.wide), l = r.f(0.5, 1.5), m = 5, path = Array.from({ length: m + 1 }, (_, i): V2 => { const x = u + (l * i) / m; return [x, v + 0.014 * S((x / p.long) * 4, v * 9) + r.s(0.002)] }), kind = r(); F.pull(path, r.f(6, 17), kind < 0.5 ? r.f(0.07, 0.17) : -r.f(0.06, 0.15), { side: r() < 0.5 ? 1 : -1, ends: [r.f(0.2, 0.45), r.f(0.3, 0.6)] }); if (kind > 0.84) F.pull(path, r.f(4, 9), r.f(0.35, 0.7), { what: 'a', side: 0, ends: [0.3, 0.5] }) }
}
/** How one end of a thing looks, eight of them in a row of paper, each .625 m long. a: metres from the cut. Towards .56 it all has to be gone. */
export const CELLS = 8, CELL = 0.625, GONE = [0.36, 0.55] as const
/** The slanted rim of the end is painted too. It lies at the end of its cell: from .62 m backwards, as wide as a finger. So a place on the paper of a cell is a metres from the cut, and below 0 it is on the rim. */
export const RIM = 0.62, fromCut = (u: number): number => { const a = u % CELL; return a > RIM - 0.045 ? a - RIM : a }
/** lets everything run out before the next end begins */
export function fade(F: Field): Field { const { p } = F; for (let i = 0; i < p.w * p.h; i++) { const k = 1 - step(GONE[0], GONE[1], fromCut(p.u(i))); F.t[i] = 0.5 + (F.t[i]! - 0.5) * k; F.g[i]! *= k; F.b[i]! *= k; F.a[i]! *= k } return F }
/** A split that comes in from the end: as wide as a finger there (w dots), half a dot at its tip. One side runs almost straight along the grain, the other one leans, with a single notch in it. It bends once or twice. Never the same on both sides, or it looks like a fir tree. */
export function split(F: Field, u0: number, v: number, long: number, w: number, seed: string, o: { drift?: number; strong?: number } = {}): (a: number) => number {
  const { p } = F, r = dice('sp' + seed), N = grit('sp' + r.int(0, 30)), off = r() * 60, dr = o.drift ?? r.s(0.03), bend = r.s(0.008), y = (a: number) => v + dr * (a / long) + bend * Math.sin((a / long) * 4 + off)
  const flat = r.f(0.12, 0.3), way = r() < 0.5, notch = r.f(0.15, 0.6), deep = r() < 0.5 ? r.f(0.2, 0.45) : 0, x0 = Math.round(u0 * p.k), x1 = Math.round((u0 + long) * p.k)
  const straight = (t: number, a: number) => w * flat * Math.pow(1 - t, 0.6) * (1 + 0.25 * N(a * 12, off)) + 0.3, leans = (t: number, a: number) => w * (1 - flat) * Math.pow(1 - t, 1.25) * (1 + 0.22 * N(a * 16, off + 5) + 0.1 * N(a * 60, off + 9)) * (t > notch ? 1 - deep : 1) + 0.3
  for (let x = x0; x < x1; x++) { const a = (x + 0.5 - x0) / p.k, t = Math.min(1, a / long), c = y(a) * p.k, end = step(1, 0.86, t), up = (way ? straight(t, a) : leans(t, a)) * end, low = (way ? leans(t, a) : straight(t, a)) * end; for (let j = Math.max(0, Math.floor(c - up - 2)); j <= Math.min(p.h - 1, Math.ceil(c + low + 2)); j++) { const z = j + 0.5 - c, m = step(0.6, -0.5, z < 0 ? -z - up : z - low) * Math.min(1, (up + low) * 1.2) * (o.strong ?? 1), i = j * p.w + (x % p.w); if (m > F.g[i]!) F.g[i] = m } }
  return y
}
/** a fold in the wood that isn't open yet: it drifts and bends like a split */
const fold = (v: number, r: ReturnType<typeof dice>) => { const d = r.s(0.14), b = r.s(0.005), o = r.f(0, 6); return (a: number) => v + d * a + b * Math.sin(a * 21 + o) }
/** The sawn end of a board. The wood stands in three to five uneven splinters there: each has a lit upper half with one sure side and falls into shadow below, and a thin black split runs in between two of them. After a hand's width it is calm again. */
export function endWood(p: Paper, _row: number, seed: string): void {
  const F = new Field(p), r = dice('ew' + seed)
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, end = seed + c, N = grit('wx' + end), here = (u: number) => u >= u0 && u < u0 + CELL
    // splinters: uneven, some of them only a soft fold, about half with a black split above them, one or two of those deep
    const S: { v: number; l: number; k: number; y: (a: number) => number }[] = [], rim = (v: number) => S.push({ v, l: 0.16, k: 0.6, y: split(F, u0, v, 0.16, 7, seed + 'rim', { drift: 0 }) }); let deep = 0
    rim(0) // each end begins and stops with the same split, right on the border of the row: so a face that is wider than a row can go on with another end
    for (let v = r.f(0.04, 0.09), k = 0; v < p.wide - 0.03; v += r.pick([r.f(0.035, 0.06), r.f(0.055, 0.09), r.f(0.09, 0.13)]), k++) { const cut = r() < 0.55, big = cut && deep < 2 && r() < 0.35, l = big ? r.f(0.26, 0.5) : r.f(0.09, 0.32); if (big) deep++; S.push({ v, l: Math.max(l, 0.14), k: r() < 0.2 ? 0.15 : r.f(0.55, 1), y: cut ? split(F, u0, v, l, big ? r.f(6, 10) : r.f(2.4, 4.6), end + k, { strong: r.pick([1, 1, 1, 0.75]) }) : fold(v, r) }) }
    rim(p.wide)
    F.add('t', (u, v) => { // each splinter: light where it stands up, right under the split, falling into shadow towards the next one
      if (!here(u)) return 0; const a = u - u0; let k = 0; while (k + 1 < S.length && S[k + 1]!.y(a) < v) k++; const s = S[k]!, n = S[k + 1]; if (!n) return 0; const q = clamp((v - s.y(a)) / (n.y(a) - s.y(a))), f = 1 - step(0.02, 1, a / (s.l * 1.15) + 0.12 * N(v * 60, a * 12)), g = 1 - step(0.02, 1, a / (n.l * 1.15) + 0.12 * N(v * 60, a * 12))
      return s.k * f * 0.42 * (1 - step(0, 0.72, q)) - n.k * g * 0.34 * step(0.35, 1, q) })
    // weather: on some ends the rain has turned the last hand's width gray, on others it is warm and fresh. Its border runs with the grain
    const kind = r(), reach = r.f(0.05, 0.14), rag = (u: number, v: number) => 1 - step(reach * 0.55, reach * 1.25, u - u0 + reach * (0.9 * N(v * 24, 3) + 0.35 * N(v * 80, (u - u0) * 6)))
    if (kind < 0.34) { F.add('a', (u, v) => (here(u) ? rag(u, v) * 0.85 : 0)); F.add('t', (u, v) => (here(u) ? -rag(u, v) * 0.16 : 0)) } else if (kind < 0.72) { F.add('b', (u, v) => (here(u) ? rag(u, v) * 0.93 : 0)); F.add('t', (u, v) => (here(u) ? -rag(u, v) * 0.06 : 0)) }
    F.add('t', (u, v) => (here(u) ? (1 - step(0.004, 0.03, u - u0 + 0.014 * N(v * 40 + 9, (u - u0) * 30))) * 0.1 : 0)) // the very rim is pale
  }
  for (let i = 0; i < p.w * p.h; i++) { const a = fromCut(p.u(i)); if (a >= 0) continue; const x = i % p.w, at = i - x + Math.round(Math.floor(p.u(i) / CELL) * CELL * p.k); F.t[i] = F.t[at]! + 0.08; F.g[i] = F.g[at]!; F.b[i] = F.b[at]!; F.a[i] = F.a[at]! } // the rim goes on with what lies at the cut, a step paler
  fade(F).lay(WOOD)
}

/** Along the long edges of a board, .156 m of it, v = 0 is the edge itself. up: the side that looks at the sky has a pale rim with a thin dark line under it. down: a soft shadow, and black that begins as nothing and ends as thick as a finger. */
export function edgeWood(p: Paper, up: boolean, seed: string): void {
  const F = new Field(p), r = dice('eg' + seed), N = swell(p, seed), M = grit('em' + seed, 46), here = flecks(p, seed + 'where', 0.55, 9, -0.12, 0.5)
  if (up) {
    const wide = (u: number) => (2.2 + 3.6 * here(u, 0)) * (1 + 0.45 * M((u / p.long) * 46, 3))
    F.add('t', (u, v) => { const y = v / PX, w = wide(u); return (step(w + 1.8, w - 0.8, y) * 0.32 + (1 - step(3, 19, y + 3 * N(u, v))) * 0.06) * (0.2 + 0.8 * here(u, 0)) })
    piece(p, r, [0.25, 1.1], [0.25, 1], (u, l) => { const n = 6, dir = r() < 0.5; F.pull(Array.from({ length: n + 1 }, (_, i): V2 => { const x = u + (l * i) / n; return [x, (wide(x) + 1.6) * PX] }), r.f(2.2, 3.4), r.f(0.75, 1), { what: 'g', max: true, side: 0, ends: dir ? [0.05, 0.8] : [0.8, 0.05] }) })
  } else {
    F.add('t', (u, v) => { const y = v / PX, w = 9 + 9 * N(u, 0.02); return -0.2 * (1 - step(w * 0.15, w * 1.25, y + 2 * N(u, v * 3))) })
    piece(p, r, [0.45, 1.5], [0.15, 0.7], (u, l) => { const w = r.f(2.6, 6), dir = r() < 0.5, off = r() * 99; for (let x = Math.round(u * p.k); x < Math.round((u + l) * p.k); x++) { const t = (x / p.k - u) / l, q = dir ? t : 1 - t, h = w * Math.pow(q, 1.4) * (1 + 0.5 * M(x / 17 + off, 1) + 0.2 * M(x / 6 + off, 7)) * step(1, 0.985, q); for (let j = 0; j < Math.min(p.h, h + 2); j++) { const i = j * p.w + (x % p.w); F.g[i] = Math.max(F.g[i]!, step(h + 0.6, h - 0.5, j + 0.5)) } } })
  }
  F.lay(WOOD)
}
const swell = (p: Paper, seed: string) => { const n = 9, A = grit('es' + seed, n), B = grit('et' + seed, n * 4); return (u: number, v: number) => A((u / p.long) * n, v * 20) * 0.7 + B((u / p.long) * n * 4, v * 60) * 0.35 }
/** pieces with pauses, all the way along the paper */
export function piece(p: Paper, r: ReturnType<typeof dice>, len: [number, number], gap: [number, number], f: (u: number, l: number) => void): void { for (let u = r.f(0, gap[1]); u < p.long - len[0] * 0.5;) { const l = Math.min(r.f(...len), p.long - u); f(u, l); u += l + r.f(...gap) } }
export { clamp, mix }
