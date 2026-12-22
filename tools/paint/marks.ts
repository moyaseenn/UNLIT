// Small marks a house gets by hand, and the rows that run along the foot of its walls. docs/ART.md, 5 and 8.
// They lie on see-through paper: how much they cover, their line, their tone, what is worn. The big ones are soft and hardly darker than the wall, the small ones are sharp. Each is placed once or twice on a house, never strewn.
import { MARKS, type MarkName } from '../../src/render/paint/names.ts'
import { edgePaint } from './coat.ts'
import { Field, PX, near, swell } from './hand.ts'
import { edgeMetal } from './iron.ts'
import { Paper, carve, clamp, dice, grit, line, mix, step, tone, type Dab, type V2 } from './recipes.ts'
import { edgeStone } from './stone.ts'
import { edgeWood } from './wood.ts'

/** The long edges of things, two rows for each kind: the side that looks up, the side that looks down. The edge itself is at v = 0 */
export const edges = (p: Paper, row: number, seed: string): void => [edgeWood, edgePaint, edgeStone, edgeMetal][row >> 1]!(p, row % 2 === 0, seed)

const D = 1 / 80, T = (t: number): Dab => tone('#806050', t), K = (k = 1): Dab => line('#1a0f0c', k)
type At = (x: number, y: number) => V2
type Mark = (p: Paper, at: At, w: number, h: number, r: ReturnType<typeof dice>) => void

// ------------------------------------------------------------------ single strokes, straight on the paper
const stroked: Partial<Record<MarkName, Mark>> = {
  rust: (p, at, w, _h, r) => runs(p, at, w, r, { n: 5, len: [0.3, 1.08] }), rust2: (p, at, w, _h, r) => runs(p, at, w, r, { n: 3, len: [0.25, 0.7] }),
  chip: (p, at, _w, _h, r) => chip(p, at, r, [[0.03, 0.07], [0.11, 0.045], [0.2, 0.06], [0.285, 0.1], [0.265, 0.17], [0.19, 0.21], [0.12, 0.19], [0.055, 0.15]]), chip2: (p, at, _w, _h, r) => chip(p, at, r, [[0.05, 0.12], [0.14, 0.09], [0.26, 0.105], [0.235, 0.165], [0.15, 0.2], [0.08, 0.18]]),
  split: (p, at, _w, h, r) => { // a split that starts at the left end of a board
    const q = (y0: number, l: number, w: number) => { const P = Array.from({ length: 8 }, (_, i): V2 => at((i / 7) * l, h * y0 + r.s(D * 0.6))); carve(p, P, w * D, K(1), { side: 1, taper: [0, 0.95], lean: [1.8, 0.75, T(0.16)], glint: [0.5, 0.85, T(0.98)] }) }
    q(0.5, 1.1, 3.2); q(0.3, 0.5, 2); q(0.72, 0.36, 1.6)
  },
  scratch: (p, at, w, h, r) => { for (let k = 0; k < 8; k++) { const x = r.f(0.03, w * 0.5), y = r.f(0.04, h - 0.1), l = r.f(0.1, 0.28), s = 0.16 + r.s(0.05); carve(p, [at(x, y), at(x + l * 0.5, y + l * s * 0.45), at(x + l, y + l * s)], D * r.f(0.6, 1.3), k % 3 ? T(1) : K(1), { side: 1, lean: [0.9, 0.7, T(0.12)], taper: [0.2, 0.6] }) } },
}
function runs(p: Paper, at: At, w: number, r: ReturnType<typeof dice>, o: { n: number; len: [number, number] }) { // rust runs down from its bolt: a dark ring, a wide soft stain, a few sure streaks
  const c = w / 2, y0 = 0.05
  p.stroke([at(c, y0), at(c + 0.006, 0.3), at(c - 0.004, o.len[1] * 0.7)], 0.13, T(0.62), { a: 0.5, soft: 0.95, taper: [0, 0.8], thin: 0.05, wob: 0.3 })
  for (let k = 0; k < o.n; k++) { const x = c + ((k + 0.5) / o.n - 0.5) * 0.1 + r.s(0.012), l = r.f(...o.len) * (1 - 0.35 * Math.abs(x - c) / 0.05), s = r.s(0.022); p.stroke([at(mix(x, c, 0.5), y0), at(x, y0 + 0.08), at(x + s * 0.6, y0 + l * 0.55), at(x + s, y0 + l)], D * r.f(1.3, 3.6), r.pick([T(0.3), T(0.42), T(0.22)]), { a: r.f(0.7, 1), soft: [0.25, 0.7], taper: [0, 0.6], thin: 0.12, wob: 0.45, dry: r.f(0, 0.18), run: 0.25 }); if (r() < 0.6) p.stroke([at(x + 0.01, y0 + 0.1), at(x + s * 0.6 + 0.011, y0 + l * 0.5)], D * 1.1, T(0.95), { a: 0.7, dry: 0.3 }) }
  p.stroke([at(c - 0.02, y0), at(c + 0.02, y0 + 0.004)], 0.085, T(0.2), { a: 0.95, soft: 0.55, taper: [0.5, 0.5], thin: 0.5, wob: 0.3 })
}
function chip(p: Paper, at: At, r: ReturnType<typeof dice>, P: V2[]) {
  const q = P.map(z => at(...z)), top = P.slice(0, Math.ceil(P.length / 2)).map(z => at(...z)), low = P.slice(Math.ceil(P.length / 2) - 1).map(z => at(...z)); p.patch(q, T(0.4), { rough: D * 0.9, size: 14 }); p.patch(q.map(([x, y]): V2 => [x + D * 1.2, y + D * 1.6]), T(0.62), { rough: D, size: 12, a: 0.9, keep: i => clamp((Paper.inside(q)(p.u(i), p.v(i)) - D * 0.6) * p.k + 0.5) })
  p.stroke(low.map(([x, y]): V2 => [x, y + D * 0.4]), D * 1.7, T(1), { a: 0.95, taper: [0.2, 0.2], wob: 0.4 }); p.stroke(top, D * r.f(2, 2.8), K(1), { taper: [0.15, 0.35], wob: 0.6 })
}

// ------------------------------------------------------------------ soft things, built like the strips: tone, line, wear, and `a`, which here says how much of the wall is covered
/** One mark on its own piece of paper. put: adds to a channel (cover takes the most of what is there, so two soft things don't add up to a hard one). ink: a black line that covers by itself. pale: a lick of light. */
class Mark_ extends Field {
  constructor(w: number, h: number) { super(new Paper(Math.round(w / PX), Math.round(h / PX), 1 / PX, 'mark', false), 0.3) }
  cover(f: (x: number, y: number) => number): this { const { w, h } = this.p; for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i++) this.a[i] = Math.max(this.a[i]!, f((x + 0.5) * PX, (j + 0.5) * PX)); return this }
  ink(P: V2[], wide: number, ends: [number, number], k = 1, corners = false): this { const g = Float32Array.from(this.g); this.pull(P, wide, k, { what: 'g', max: true, side: 0, ends, corners }); for (let i = 0; i < g.length; i++) if (this.g[i]! > g[i]!) this.a[i] = Math.max(this.a[i]!, this.g[i]!); return this }
  pale(P: V2[], wide: number, ends: [number, number], k = 0.8, corners = false): this { near(this.p, P, (wide / 2 + 1) * PX, (i, t, d) => { const m = step(wide / 2 + 0.8, wide / 2 - 0.6, Math.abs(d) / PX) * step(0, ends[0], t) * (1 - step(1 - ends[1], 1, t)) * k; if (m > 0.02) { this.t[i] = mix(this.t[i]!, 0.97, m); this.a[i] = Math.max(this.a[i]!, m) } }, corners); return this }
}
const moved = (P: V2[], x: number, y: number): V2[] => P.map(([a, b]) => [a + x * PX, b + y * PX])
/** a line that was snapped, not drawn: straight pieces of very different length, a corner between any two */
const snapped = (r: ReturnType<typeof dice>, from: V2, steps: number, len: number, slant: number): V2[] => { const P: V2[] = [from]; let [x, y] = from, s = r() < 0.5 ? 1 : -1; for (let k = 0; k < steps; k++) { const l = len * r.pick([0.35, 0.7, 1.1, 1.9]), a = s * slant * r.pick([0.25, 0.7, 1.3]) + 0.12; x += Math.sin(a) * l; y += Math.cos(a) * l; P.push([x, y]); if (r() < 0.8) s = -s } return P }
/** one brick that shows through old plaster: a warm cloud without a border, two or three of its sides drawn, below thicker than above */
function shows(F: Mark_, r: ReturnType<typeof dice>, x: number, y: number, w: number, h: number, t: number): void {
  const N = grit('sh' + r.int(0, 99), 64), I = Paper.inside([[x + 0.01, y], [x + w - 0.012, y + r.s(0.006)], [x + w, y + 0.014], [x + w - 0.006, y + h - 0.01], [x + w - 0.016, y + h], [x + 0.012, y + h - r.f(0, 0.007)], [x, y + h - 0.012]]), a = (u: number, v: number) => step(-3 * PX, 2 * PX, I(u, v) + 0.006 * N(u * 30, v * 30))
  F.add('t', (u, v) => a(u, v) * (t - 0.3 + 0.07 * N(u * 9, v * 9))).cover((u, v) => a(u, v) * (0.62 + 0.2 * step(-0.2, 0.3, N(u * 5, v * 7 + 9))))
  const y1 = y + h, x1 = x + w; F.pale([[x + w * 0.1, y1 - 4 * PX], [x + w * 0.5, y1 - 4.4 * PX], [x + w * r.f(0.6, 0.9), y1 - 3.6 * PX]], 2, [0.2, 0.5], 0.7)
  F.ink([[x + w * r.f(0, 0.2), y - PX], [x + w * 0.4, y - r.f(0, 2) * PX], [x + w * r.f(0.55, 0.9), y - PX]], r.f(2, 2.8), [0.06, 0.5]); if (r() < 0.7) F.ink([[x - PX, y + h * r.f(0.1, 0.35)], [x - 1.6 * PX, y1 - 0.02], [x + 0.01, y1 + PX], [x + w * r.f(0.12, 0.3), y1 + 1.6 * PX]], r.f(2, 3), [0.4, 0.3])
  F.ink([[x + w * r.f(0.4, 0.6), y1 + 1.6 * PX], [x + w * 0.8, y1 + 2.4 * PX], [x1 + PX, y1 + PX]], r.f(3.2, 4.8), [0.6, 0.06]).ink([[x1 + PX, y1], [x1 + 1.6 * PX, y1 - h * r.f(0.3, 0.6)]], r.f(2.2, 3.2), [0.05, 0.6])
}
const crack = (steps: number, len: number, wide: number, forks: number) => (F: Mark_, w: number, _h: number, r: ReturnType<typeof dice>): void => {
  const P = snapped(r, [w * 0.42, 0.01], steps, len, 0.5), draw = (q: V2[], a: number, from: number) => { near(F.p, q, 9 * PX, (i, t, d) => { const m = 0.24 * (1 - step(1, 8, Math.abs(d) / PX)) * (1 - t); if (m > F.a[i]!) { F.a[i] = m; F.t[i] = 0.2 } }, true); F.pale(moved(q, a * 0.8 + 0.8, 0.4), a * 0.7, [from, 0.8], 0.75, true).ink(q, a, [from, 0.95], 1, true) }
  for (let k = 0; k < forks; k++) { const i = 1 + Math.floor(((k + r.f(0.2, 0.8)) / forks) * (steps - 2)), b = P[i]!, s = (P[i + 1] ?? b)[0] > b[0] ? -1 : 1; draw([b, [b[0] + s * r.f(0.03, 0.07), b[1] + r.f(0.03, 0.09)], [b[0] + s * r.f(0.06, 0.13), b[1] + r.f(0.12, 0.26)]], wide * 0.6, 0.03) }
  draw(P, wide, 0.02)
}
const built: Partial<Record<MarkName, (F: Mark_, w: number, h: number, r: ReturnType<typeof dice>) => void>> = {
  crack: crack(8, 0.12, 3.8, 2), crack2: crack(5, 0.1, 3, 1),
  // under a ledge: a thin line, a gap, a second one, then dirt that fades. Only at the two ends some of it has run down
  sill: (F, w, _h, r) => {
    const N = grit('sill', 64), deep = (x: number) => 0.075 + 0.05 * N(x * 3, 1) + 0.02 * N(x * 14, 4); F.cover((x, y) => 0.52 * (1 - step(0.2 * deep(x), deep(x), y + 0.02 * N(x * 9, y * 22))) * step(0, 0.09, x) * step(w, w - 0.09, x)).add('t', (_x, y) => -0.1 * (1 - step(0, 0.05, y)))
    for (const [x, l] of [[0.07, 0.4], [0.13, 0.14], [0.4, 0.09], [w - 0.2, 0.2], [w - 0.08, 0.5]] as const) { const a = r.f(4, 9), s = r.s(0.012); near(F.p, [[x, 0], [x + s * 0.4, l * 0.5], [x + s, l]], a * PX, (i, t, d) => { const m = (1 - step(0.25, 1, Math.abs(d) / PX / (a * (1 - 0.6 * t)))) * 0.5 * (1 - step(0.35, 1, t)); if (m > F.a[i]!) { F.a[i] = m; F.t[i] = 0.22 } }) }
    F.ink([[0.02, 1.2 * PX], [w * 0.3, 1.6 * PX], [w * 0.64, 1.1 * PX]], 2.4, [0.03, 0.4]).ink([[w * 0.58, 1.7 * PX], [w - 0.03, 1.1 * PX]], 2.8, [0.4, 0.03]).ink([[w * 0.12, 6.6 * PX], [w * 0.4, 7.2 * PX]], 1.9, [0.3, 0.5], 0.85).ink([[w * 0.66, 7.4 * PX], [w * 0.93, 6.4 * PX]], 1.9, [0.5, 0.2], 0.85)
  },
  // an old water stain: hardly darker, and only its lower border left a rim, broken in places
  stain: (F, w, h, r) => {
    const N = grit('stain', 64), f = (x: number, y: number) => 1 - Math.hypot((x - w / 2) / (w * 0.46), (y - h * 0.46) / (h * 0.44)) + 0.3 * N(x * 3.2, y * 4) + 0.1 * N(x * 11, y * 12) + 0.03 * N(x * 40, y * 40), low = (y: number) => step(h * 0.25, h * 0.7, y); F.cover((x, y) => { const q = f(x, y); return 0.3 * step(0, mix(0.5, 0.05, low(y)), q) }).add('t', (x, y) => 0.05 - 0.12 * low(y) + 0.06 * N(x * 5, y * 5))
    F.cover((x, y) => 0.55 * clamp(1.2 - Math.abs(f(x, y) - 0.03) / 0.022) * low(y) * step(-0.12, 0.2, N(x * 2.6, 3 + r.int(0, 0)))).add('t', (x, y) => -0.12 * clamp(1.2 - Math.abs(f(x, y) - 0.03) / 0.03) * low(y))
  },
  // dirt that collects in a corner. The corner is at the lower left. A wedge without a border, darkest right in the corner
  corner: (F, w, h) => { const N = grit('corner', 64), d = (x: number, y: number) => Math.min((x / w) * 1.5 + ((h - y) / h) * 0.35, (x / w) * 0.35 + ((h - y) / h) * 1.5) + 0.16 * N(x * 6, y * 6) + 0.07 * N(x * 20, y * 20) + 0.02 * N(x * 70, y * 70); F.cover((x, y) => 0.6 * (1 - step(0.02, 0.5, d(x, y)))).add('t', (x, y) => 0.04 - 0.2 * (1 - step(0.02, 0.2, d(x, y)))) },
  bricks: (F, _w, _h, r) => { shows(F, r, 0.07, 0.08, 0.37, 0.14, 0.62); shows(F, r, 0.49, 0.25, 0.33, 0.135, 0.44); shows(F, r, 0.17, 0.44, 0.35, 0.13, 0.72) },
  // plaster has come off: a torn hole, the bricks in it, a black shadow under its upper edge, and all round a pale broken lip
  flake: (F, w, h, r) => {
    const N = grit('flake', 64), f = (x: number, y: number) => (1 - Math.hypot((x - w / 2) / (w * 0.41), (y - h / 2) / (h * 0.38))) * 0.23 + 0.046 * N(x * 8, y * 8) + 0.018 * N(x * 26, y * 26) + 0.004 * N(x * 90, y * 90), up = (y: number) => 1 - step(h * 0.2, h * 0.62, y), lip = (x: number, y: number) => 0.006 + 0.012 * step(-0.2, 0.3, N(x * 6, y * 6 + 20)) * (1.2 - up(y))
    F.cover((x, y) => step(-1.4 * PX, 0.4 * PX, f(x, y) + lip(x, y))).add('b', (x, y) => step(1 * PX, -1 * PX, f(x, y)) * step(-1.4 * PX, 0.4 * PX, f(x, y) + lip(x, y))).add('t', (x, y) => { const q = f(x, y); return q < 0 ? 0.6 : -0.16 }) // the lip is the wall itself, broken
    const bh = 0.112, bw = 0.27; for (let c = 0; c < 7; c++) for (let k = -1; k < 4; k++) { const x = k * bw + (c & 1 ? bw * 0.5 : 0) + r.s(0.012) - 0.05, y = c * bh - 0.03 + r.s(0.004), a = bw * r.f(0.9, 0.96), b = bh * r.f(0.84, 0.93), t = r.pick([0.18, 0.28, 0.36, 0.46, 0.56]), I = Paper.inside([[x + 0.01, y], [x + a - 0.01, y + r.s(0.005)], [x + a, y + 0.012], [x + a - 0.004, y + b - 0.012], [x + a - 0.014, y + b], [x + 0.012, y + b - r.f(0, 0.006)], [x, y + b - 0.012], [x, y + 0.012]])
      F.add('t', (u, v) => { if (u < x - 0.01 || u > x + a + 0.01 || v < y - 0.01 || v > y + b + 0.01 || f(u, v) < 0) return 0; const d = I(u, v) / PX + 0.6 * N(u * 60, v * 60); return step(-0.8, 0.8, d) * (t + 0.05 * N(u * 14, v * 40)) + 0.16 * step(-0.5, 0.8, d) * step(5.5, 3.2, d) * step(y + b * 0.62, y + b * 0.3, v) }) }
    F.add('t', (x, y) => { const q = f(x, y); return q > 0 ? -0.42 * (1 - step(0, 0.07, q)) * up(y) : 0 }) // the shadow of the upper edge
    F.add('g', (x, y) => { const q = f(x, y) / PX, a = 1.2 + 4.6 * up(y) * (1 + 0.4 * N(x * 12, 3)), seen = Math.max(up(y), step(0.0, 0.35, N(x * 5, y * 5 + 40))); return step(-1, 0.4, q) * step(a + 0.7, a - 0.6, q) * seen })
  },
  // runs under something wet: five or six of very different length, thick where they start, none ends in a drop
  drip: (F, w, _h, r) => { const N = grit('drip', 64); F.cover((x, y) => 0.5 * (1 - step(0.004, 0.022 + 0.012 * N(x * 9, 1), y)) * step(0, 0.05, x) * step(w, w - 0.05, x)); for (let k = 0; k < 6; k++) { const x = w * ((k + r.f(0.2, 0.8)) / 6), l = r.pick([r.f(0.05, 0.1), r.f(0.12, 0.22), r.f(0.26, 0.43)]), a = r.f(3.4, 7), s = r.s(0.008), t = r.f(0.14, 0.3); near(F.p, [[x, 0], [x + s, l * 0.55], [x + s * 0.5, l]], a * PX, (i, q, d) => { const half = (a / 2) * (1 - 0.62 * Math.pow(q, 0.6)), m = step(half + 1.2, half - 0.8, Math.abs(d) / PX) * (0.62 - 0.2 * q) * (1 - step(0.93, 1, q)); if (m > F.a[i]!) { F.a[i] = m; F.t[i] = t - 0.08 * step(0, half, d / PX) } }) } },
  // smoke over a chimney, a lamp, a stove pipe: it starts narrow at the bottom, leans and frays, its core hardly darker
  soot: (F, w, h) => { const N = grit('soot', 64), f = (x: number, y: number) => { const q = (h - y) / h, e = Math.abs(x - w * (0.5 + 0.1 * q * q)) / (w * (0.09 + 0.34 * q)); return 1 - e - 0.55 * q + 0.42 * N(x * 4, y * 3) + 0.2 * N(x * 12, y * 8) + 0.07 * N(x * 40, y * 26) }; F.cover((x, y) => 0.58 * step(0, 0.55, f(x, y))).add('t', (x, y) => 0.12 - 0.2 * step(0.35, 0.8, f(x, y))) },
}
export function marks(p: Paper, _row: number, seed: string): void {
  p.clear = true
  for (const [name, m] of Object.entries(MARKS)) {
    const [x, y, w, h] = m.at, r = dice(seed + name), old = stroked[name as MarkName]; if (old) { old(p, (a, b) => [x + a, y + b], w, h, r); continue }
    const F = new Mark_(w, h); built[name as MarkName]!(F, w, h, r); const x0 = Math.round(x * p.k), y0 = Math.round(y * p.k)
    for (let j = 0; j < F.p.h; j++) for (let i = 0; i < F.p.w; i++) { const a = j * F.p.w + i, b = (y0 + j) * p.w + x0 + i; p.a[b] = clamp(F.a[a]!); p.m.set([clamp(F.t[a]!), clamp(F.g[a]!), clamp(F.b[a]!), 0], b * 4); p.c.set([0.5, 0.4, 0.3], b * 3) }
  }
}

// ------------------------------------------------------------------ along the foot of a wall: v runs down, the ground is at the lower edge
export function foot(p: Paper, row: number, seed: string): void {
  const F = new Field(p, 0.3), r = dice('fo' + seed), H = p.wide, L = p.long, big = swell(p, seed + 'big', 0.9, 9), small = swell(p, seed + 's', 0.16, 0.08), fine = swell(p, seed + 'f', 0.05, 0.03), up = (v: number) => H - v
  if (row === 0) { // moss: a wet green tint that climbs in some places and is missing in others. Pale dabs on its upper side, dark where it meets the ground
    const high = (u: number) => 0.02 + 0.17 * step(-0.15, 0.5, big(u, 0)), d = (u: number, v: number) => high(u) - up(v) + 0.045 * small(u, v) + 0.018 * fine(u, v)
    F.add('a', (u, v) => 0.86 * step(-0.012, 0.03, d(u, v))).add('t', (u, v) => 0.1 + 0.1 * small(u * 1.7, v + 3) - 0.22 * step(0.06, 0, up(v)) + 0.16 * step(0.05, 0.005, d(u, v)))
    for (let k = 0; k < 120; k++) { const u = r.f(0, L), h = high(u); if (h < 0.05) continue; const y = H - h * r.f(0.3, 0.95), l = r.f(0.03, 0.08); F.pull([[u, y + 0.004], [u + l * 0.4, y - 0.006], [u + l, y + 0.005]], r.f(4, 9), r.f(0.12, 0.3), { side: 1, ends: [0.3, 0.5] }) }
  } else if (row === 1) { // the tide: wet and dark up to a line of salt that breaks off. Above it a fainter one, from the winter
    const high = (u: number) => 0.2 + 0.03 * big(u, 0) + 0.006 * fine(u, 3), d = (u: number, v: number) => high(u) - up(v)
    F.add('a', (u, v) => step(-0.006, 0.006, d(u, v)) * (0.42 + 0.2 * step(0.02, 0.16, d(u, v) + 0.05 * small(u, v)))).add('t', (u, v) => -0.14 - 0.1 * step(0.06, 0.18, d(u, v) + 0.03 * small(u, v)))
    const salt = (k: number, l0: [number, number], gap: [number, number], a: [number, number], strong: number) => { for (let u = r.f(0, 0.3); u < L - 0.1;) { const l = Math.min(r.f(...l0), L - u), w = r.f(...a); near(p, Array.from({ length: 7 }, (_, i): V2 => { const x = u + (l * i) / 6; return [x, H - high(x % L) - k - 1.4 * PX] }), w * PX, (i, t, e) => { const m = step(w / 2 + 0.7, w / 2 - 0.5, Math.abs(e) / PX) * step(0, 0.25, t) * (1 - step(0.6, 1, t)) * strong; if (m > 0.02) { F.t[i] = mix(F.t[i]!, 1, m); F.a[i] = Math.max(F.a[i]!, m) } }); u += l + r.f(...gap) } }
    salt(0, [0.2, 0.9], [0.05, 0.4], [2, 3.8], 0.95); salt(0.045, [0.15, 0.5], [0.4, 1.4], [1.6, 2.4], 0.6)
  } else if (row === 2) { // dirt that the rain has splashed up: a soft brown zone, high in some places, with a torn border. No strokes you could count
    const high = (u: number) => 0.1 + 0.12 * step(-0.35, 0.6, big(u, 0)), d = (u: number, v: number) => (high(u) - up(v)) / high(u) + 0.32 * small(u, v) + 0.12 * fine(u, v)
    F.add('a', (u, v) => 0.62 * step(-0.08, 0.75, d(u, v)) + 0.16 * step(0.035, 0, up(v))).add('t', (u, v) => 0.06 - 0.2 * step(0.35, 1.05, d(u, v)))
    for (let k = 0; k < 22; k++) { const u = r.f(0, L), l = high(u % L) * r.f(0.8, 1.35), a = r.f(8, 24); near(p, [[u, H], [u + r.s(0.012), H - l * 0.6], [u + r.s(0.02), H - l]], a * PX, (i, t, e) => { const m = 0.34 * (1 - step(0.2, 1, Math.abs(e) / PX / a)) * (1 - step(0.4, 1, t)); F.a[i] = Math.min(0.8, F.a[i]! + m * 0.6) }) }
  } else { // tufts: three to six blades from one foot, no two alike. Dark up to the middle, light only from there on, the last fifth a black claw
    F.t.fill(0.3); for (let u = 0.12; u < L - 0.1; u += r.f(0.2, 0.75)) { const n = r.int(2, 6), tall = r.f(0.12, 0.3)
      const B = Array.from({ length: n }, (_, k) => { const q = n > 1 ? k / (n - 1) - 0.5 : 0, l = tall * r.f(0.55, 1) * (1 - 0.35 * Math.abs(q)), lean = q * 0.9 + r.s(0.25), x = u + q * 0.06 + r.s(0.008); return { P: [[x, H + 0.012], [x + lean * l * 0.14, H - l * 0.42], [x + lean * l * 0.38, H - l * 0.76], [x + lean * l * 0.72, H - l]] as V2[], w: r.f(4.4, 7.4), s: lean > 0 ? -1 : 1 } }).sort(() => r() - 0.5)
      for (const b of B) near(p, b.P, (b.w / 2 + 3) * PX, (i, t, e) => { const half = (b.w / 2) * Math.pow(Math.max(0, 1 - t), 0.62) * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.5))), x = Math.abs(e) / PX, m = step(half + 2.1, half + 1, x); if (m <= 0.02) return; const inn = step(half + 0.5, half - 0.6, x) * (1 - step(0.78, 0.9, t)), lit = step(0.42, 0.66, t) * step(-0.9, 0.7, ((e * b.s) / PX) / Math.max(0.6, half)); F.a[i] = Math.max(F.a[i]!, m); F.g[i] = mix(F.g[i]!, 1 - inn, m); F.t[i] = mix(F.t[i]!, 0.2 + 0.68 * lit, m) }) }
  }
  for (let i = 0; i < p.w * p.h; i++) { p.a[i] = clamp(F.a[i]!); p.m.set([clamp(F.t[i]!), clamp(F.g[i]!), clamp(F.b[i]!), 0], i * 4); p.c.set([0.4, 0.35, 0.25], i * 3) }
}
