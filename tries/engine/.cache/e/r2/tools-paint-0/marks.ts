// What is laid over the strips: the worn and the dark long edges, the small marks a house gets by hand, and the rows that run along its foot.
// Marks are painted on see-through paper: tone and line as always, and the paper itself remembers how much they cover.
import { MARKS, type MarkName } from '../../src/render/paint/names.ts'
import { Paper, carve, clamp, cut, dice, grit, line, mix, pieces, step, tone, type Dab, type V2 } from './recipes.ts'
const D = 1 / 80
const T = (t: number, h = '#806050'): Dab => tone(h, t), K = (k = 1): Dab => line('#1a0f0c', k)

// ------------------------------------------------------------------ long edges. Eight rows, two for each kind: the side that looks up, the side that looks down. The edge itself is at v = 0
export function edges(p: Paper, row: number, seed: string) {
  const r = dice('ed' + seed), low = row % 2, kind = row >> 1, E = cut(seed + 'e', 0.22, p.long), N = cut(seed + 'n', 0.06, p.long), G = grit('ed' + seed, 80), L = p.long, fade = (i: number) => step(p.wide * 0.96, p.wide * 0.62, p.v(i))
  for (let i = 0; i < p.m.length; i += 4) p.m[i] = 0.5
  const run = (v: [number, number], w: [number, number], d: Dab, len: [number, number], gap: [number, number], a: [number, number], o = {}) => pieces(L, r, len, gap, (u, l) => { const y = r.f(...v) * D; p.stroke([[u, y + r.s(0.5) * D], [u + l * 0.33, y], [u + l * 0.7, y + r.s(0.6) * D], [u + l, y + r.s(0.4) * D]], D * r.f(...w), d, { a: r.f(...a), taper: [0.12, 0.3], thin: 0.15, wob: 0.35, keep: fade, ...o }) })
  const band = (d: Dab, a: number, deep: (u: number) => number, soft: number) => p.wash(d, (u, v, i) => { const e = deep(u) + G(u * 16, v * 40) * D * 1.6; return a * (1 - step(e - soft, e + soft, v)) * fade(i) })
  if (kind === 0) { // bare wood
    if (!low) { band(T(0.74), 0.6, u => D * (3.2 + 1.6 * E(u)), D * 2.6); run([0.9, 2.4], [1.6, 3.4], T(0.98), [0.15, 0.9], [0.02, 0.25], [0.8, 1]); run([0.4, 1.2], [0.6, 1.2], K(0.9), [0.05, 0.3], [0.3, 1.4], [0.9, 1]) }
    else { band(T(0.2), 0.85, u => D * (3 + 2 * E(u)), D * 2.8); run([0.8, 3.2], [1.2, 3], T(0.04), [0.12, 0.7], [0.04, 0.3], [0.6, 1]); run([0.5, 1.6], [0.8, 2.2], K(1), [0.1, 0.55], [0.08, 0.6], [0.9, 1]); run([4, 7], [0.6, 1.2], T(0.06), [0.08, 0.3], [0.3, 0.9], [0.5, 0.9]) }
  } else if (kind === 1) { // painted wood: a thin ragged black border, the bright rim where the paint broke, and here and there orange undercoat. The wear is a hill: a piece that is more worn is worn further in
    const jag = (u: number) => D * Math.max(0.15, (low ? 1.5 : 0.8) + (low ? 1.3 : 0.9) * N(u) + 0.8 * E(u)), bare = (u: number) => D * (low ? 4.5 : 6) * Math.max(0, E((u * 1.7 + 1.3) % L) * 1.5 - 0.35)
    if (low) band(T(0.24), 0.7, u => jag(u) + D * 3, D * 2.2); else band(T(0.8), 0.6, u => jag(u) + D * (3 + 1.4 * E(u)), D * 1.6)
    p.wash(T(1), (u, v, i) => { const j = jag(u) + bare(u); return (low ? 0.5 : 1) * clamp((D * (1.35 + 0.8 * N((u * 2.3) % L)) - Math.abs(v - j - D * 0.7)) * p.k + 0.5) * step(-0.35, 0.05, G(u * 5, 7)) * fade(i) })
    for (let i = 0; i < p.w * p.h; i++) { const u = p.u(i), v = p.v(i), h = bare(u), q = 0.5 + (jag(u) + h - v) / (D * 9) - (h < D * 0.6 ? 0.22 : 0) + 0.06 * G(u * 9, v * 26); if (q > 0.05) { const m = i * 4; p.m[m + 2] = clamp(q); if (q > 0.5) p.m[m] = 0.52 + 0.3 * G(u * 7, v * 22); p.a[i] = 1 } }
    p.wash(K(1), (u, v) => clamp((jag(u) - v) * p.k + 0.5))
    pieces(L, r, [0.05, 0.13], [0.3, 1.1], (u, l) => { const d = D * r.f(2.4, 5.5), s = r() < 0.5 ? 1 : -1, x = (t: number) => (s > 0 ? u + t * l : u + l - t * l); p.patch([[x(0), -D], [x(0.55), -D], [x(0.72), d * 0.55], [x(1.15), d], [x(0.6), d * 0.8], [x(0.25), d * 0.45]], K(1), { rough: D * 0.4, size: 12 }) }) // thorns that run in from the edge
  } else if (kind === 2) { // stone
    if (!low) { run([1.2, 3], [2, 4.6], T(0.96), [0.1, 0.55], [0.03, 0.3], [0.7, 1], { dry: 0.2 }); band(T(0.7), 0.5, u => D * (4 + 2 * E(u)), D * 2); pieces(L, r, [0.05, 0.13], [0.7, 2.2], (u, l) => { const h = D * r.f(1.6, 3.6), P: V2[] = [[u, -D], [u + l * 0.18, h * 0.75], [u + l * 0.45, h], [u + l * 0.7, h * 0.45], [u + l, -D]]; p.patch(P.map(([x, y]) => [x, y + D * 1.3]), T(0.98), { rough: D * 0.4, size: 14 }); p.patch(P, T(0.16), { rough: D * 0.4, size: 14 }) }) } // a bite out of the edge, its lower rim catches the light
    else { band(T(0.14), 0.8, u => D * (4 + 2.4 * E(u)), D * 3); run([0.6, 2], [1, 2.4], K(1), [0.1, 0.6], [0.1, 0.8], [0.9, 1]) }
  } else { // metal: a hard thin light, a soft dark, rust in clumps
    if (!low) { band(T(0.72), 0.6, u => D * (3.4 + 1.6 * E(u)), D * 2.6); run([1, 1.9], [0.7, 1.6], T(1), [0.25, 1.4], [0.05, 0.5], [0.9, 1]) }
    else { band(T(0.08), 0.8, u => D * (4.5 + 2 * E(u)), D * 3.4); for (let i = 0; i < p.w * p.h; i++) { const u = p.u(i), v = p.v(i), q = 0.9 - v / (D * 7) + 0.9 * G(u * 3.2, 3) + 0.35 * G(u * 13, v * 50) - 0.45; if (q > 0) { p.m[i * 4 + 2] = clamp(q) * step(p.wide, p.wide * 0.5, v); p.a[i] = 1 } } }
  }
}

// ------------------------------------------------------------------ the marks, each in its own place on the layer
type At = (x: number, y: number) => V2
const how: Record<MarkName, (p: Paper, at: At, w: number, h: number, r: ReturnType<typeof dice>) => void> = {
  rust: (p, at, w, _h, r) => runs(p, at, w, r, { n: 5, len: [0.3, 1.08] }), rust2: (p, at, w, _h, r) => runs(p, at, w, r, { n: 3, len: [0.25, 0.7] }),
  crack: (p, at, w, _h, r) => crack(p, at, w * 0.5, r, { steps: 9, len: 0.115, wide: 2.6, forks: 3 }), crack2: (p, at, w, _h, r) => crack(p, at, w * 0.5, r, { steps: 6, len: 0.085, wide: 2, forks: 1 }),
  sill: (p, at, w, _h, r) => { // rain that ran off a ledge: dark right below it, longest at its two ends
    const N = grit('sill', 64); cover(p, at, T(0.3), (x, y) => (0.62 - 0.2 * N(x * 5, 2)) * (1 - step(0.02, 0.10 + 0.05 * N(x * 7, 1), y)) * step(0, 0.05, x) * step(w, w - 0.05, x), w, 0.3)
    for (let k = 0; k < 15; k++) { const e = r(), x = e < 0.35 ? r.f(0.03, 0.2) : e < 0.7 ? w - r.f(0.03, 0.2) : r.f(0.1, w - 0.1), l = r.f(0.08, e < 0.7 ? 0.56 : 0.32); p.stroke([at(x, -0.01), at(x + r.s(0.012), l * 0.5), at(x + r.s(0.018), l)], D * r.f(1.6, 5.5), r.pick([T(0.18), T(0.3), T(0.42)]), { a: r.f(0.35, 0.8), soft: [0.35, 0.9], taper: [0, 0.75], thin: 0.1, wob: 0.35, dry: r.f(0, 0.25) }) }
  },
  stain: (p, at, w, h, _r) => { // an old water stain: hardly darker inside, a sure dark rim, a second one within
    const N = grit('stain', 64), f = (x: number, y: number) => 1 - Math.hypot((x - w / 2) / (w * 0.46), (y - h / 2) / (h * 0.44)) + 0.36 * N(x * 4.2, y * 5) + 0.12 * N(x * 15, y * 15)
    cover(p, at, T(0.34), (x, y) => 0.34 * step(0, 0.06, f(x, y)) + 0.16 * step(0.5, 0.2, f(x, y)) * step(0, 0.06, f(x, y)), w, h); cover(p, at, T(0.16), (x, y) => 0.5 * clamp(1 - Math.abs(f(x, y) - 0.05) / 0.035) * step(-0.3, 0.25, N(x * 3, y * 3 + 9)), w, h); cover(p, at, T(0.24), (x, y) => 0.3 * clamp(1 - Math.abs(f(x, y) - 0.44) / 0.03) * step(-0.1, 0.3, N(x * 3 + 5, y * 3)), w, h)
  },
  corner: (p, at, w, h, r) => { // dirt that collects in a corner; the corner is at the lower left
    const N = grit('corner', 64), d = (x: number, y: number) => (x / w) ** 0.8 + ((h - y) / h) ** 0.8 + 0.3 * N(x * 7, y * 7) + 0.12 * N(x * 24, y * 24)
    cover(p, at, T(0.34), (x, y) => 0.55 * step(1.0, 0.62, d(x, y)), w, h); cover(p, at, T(0.12), (x, y) => 0.75 * step(0.62, 0.34, d(x, y)), w, h)
    for (let k = 0; k < 9; k++) { const q = r.f(0.06, 0.4), side = r() < 0.5; p.stroke(side ? [at(0.01, h - q), at(r.f(0.05, 0.14), h - q * 0.9), at(r.f(0.12, 0.3), h - q * 0.86)] : [at(q, h), at(q * 0.95, h - r.f(0.05, 0.12)), at(q * 0.9, h - r.f(0.12, 0.26))], D * r.f(1, 3.4), r.pick([T(0.08), T(0.2)]), { a: r.f(0.4, 0.8), taper: [0, 0.8], wob: 0.4, soft: 0.5 }) }
  },
  bricks: (p, at, _w, _h, r) => { // three bricks that show through, none of them drawn to the end
    for (const [x, y, w, h, t] of [[0.07, 0.07, 0.36, 0.135, 0.66], [0.47, 0.235, 0.31, 0.13, 0.52], [0.2, 0.44, 0.34, 0.125, 0.74]] as const) {
      const P = ([[x + 0.012, y], [x + w * 0.5, y + r.s(0.006)], [x + w, y + 0.006], [x + w - 0.006, y + h], [x + w * 0.5, y + h + r.s(0.006)], [x, y + h - 0.004]] as V2[]).map(q => at(...q)); p.patch(P, T(t), { rough: D * 1.6, soft: D * 1.6, size: 11, a: 0.8 })
      for (let k = 0; k < 5; k++) { const v = y + r.f(0.15, 0.85) * h, u = x + r.f(0, 0.5) * w; p.stroke([at(u, v), at(u + w * r.f(0.15, 0.45), v + r.s(0.006))], D * r.f(1.5, 4), T(t + r.s(0.2)), { a: 0.5, dry: 0.4, soft: 0.6 }) }
      const e = D * 0.4, dash = (q: V2[], k: number) => p.stroke(q.map(z => at(...z)), D * k, K(1), { taper: [0.15, 0.45], wob: 0.55, dry: 0.1 })
      dash([[x - e, y + h * r.f(0.5, 0.8)], [x - e, y - e], [x + w * r.f(0.25, 0.5), y - e]], r.f(1, 1.7)); dash([[x + w * r.f(0.6, 0.75), y - e], [x + w * r.f(0.86, 0.95), y - e * 0.5]], 0.9); dash([[x + w + e, y + h * r.f(0.2, 0.5)], [x + w + e, y + h + e], [x + w * r.f(0.45, 0.7), y + h + e]], r.f(1, 1.8))
    }
  },
  chip: (p, at, _w, _h, r) => chip(p, at, r, [[0.03, 0.07], [0.11, 0.045], [0.2, 0.06], [0.285, 0.1], [0.265, 0.17], [0.19, 0.21], [0.12, 0.19], [0.055, 0.15]]), chip2: (p, at, _w, _h, r) => chip(p, at, r, [[0.05, 0.12], [0.14, 0.09], [0.26, 0.105], [0.235, 0.165], [0.15, 0.2], [0.08, 0.18]]),
  flake: (p, at, w, h, r) => { // plaster has come off: the bricks behind it, the black shadow of the upper edge, the light of the lower one
    const N = grit('flake', 64), f = (x: number, y: number) => (1 - Math.hypot((x - w / 2) / (w * 0.42), (y - h / 2) / (h * 0.4))) * 0.24 + 0.05 * N(x * 9, y * 9) + 0.016 * N(x * 30, y * 30), on = (i: number) => { const [x0, y0] = at(0, 0); return clamp(f(p.u(i) - x0, p.v(i) - y0) * p.k + 0.5) }
    cover(p, at, T(0.96), (x, y) => clamp((f(x, y) + D * 2) * p.k + 0.5) * 0.9, w, h); cover(p, at, K(0.8), (x, y) => clamp(f(x, y) * p.k + 0.5), w, h)
    const bh = 0.098; for (let c = 0; c < 7; c++) for (let k = -1; k < 4; k++) { const x = k * 0.24 + (c & 1 ? 0.12 : 0) + r.s(0.008), y = c * bh - 0.02, e = D * 0.7; p.patch([at(x + e, y + e), at(x + 0.24 - e, y + e + r.s(0.004)), at(x + 0.24 - e, y + bh - e), at(x + e, y + bh - e)], T(r.f(0.38, 0.74)), { rough: D * 0.6, size: 12, keep: on }); p.stroke([at(x + 0.03, y + bh * 0.3), at(x + 0.2, y + bh * 0.33)], D * 1.6, T(0.95), { a: 0.7, dry: 0.3, keep: on }) }
    cover(p, at, K(1), (x, y) => { const d = f(x, y); return clamp((D * (1.3 + 1.6 * step(h * 0.6, h * 0.2, y) + 0.7 * N(x * 12, y * 12)) - Math.abs(d - D * 0.4)) * p.k + 0.5) * step(-0.25, 0.1, N(x * 5 + 3, y * 5) + 0.4 * step(h * 0.6, h * 0.3, y)) }, w, h); cover(p, at, T(0.1), (x, y) => 0.6 * step(D * 9, D * 2, f(x, y)) * step(h * 0.55, h * 0.2, y) * clamp(f(x, y) * p.k), w, h)
  },
  split: (p, at, _w, h, r) => { // a split that starts at the left end of a board
    const q = (y0: number, l: number, w: number) => { const P = Array.from({ length: 8 }, (_, i): V2 => at((i / 7) * l, h * y0 + r.s(D * 0.6))); carve(p, P, w * D, K(1), { side: 1, taper: [0, 0.95], lean: [1.8, 0.75, T(0.16)], glint: [0.5, 0.85, T(0.98)] }) }
    q(0.5, 1.1, 3.2); q(0.3, 0.5, 2); q(0.72, 0.36, 1.6)
  },
  scratch: (p, at, w, h, r) => { for (let k = 0; k < 8; k++) { const x = r.f(0.03, w * 0.5), y = r.f(0.04, h - 0.1), l = r.f(0.1, 0.28), s = 0.16 + r.s(0.05); carve(p, [at(x, y), at(x + l * 0.5, y + l * s * 0.45), at(x + l, y + l * s)], D * r.f(0.6, 1.3), k % 3 ? T(1) : K(1), { side: 1, lean: [0.9, 0.7, T(0.12)], taper: [0.2, 0.6] }) } },
  drip: (p, at, w, _h, r) => { cover(p, at, T(0.2), (_x, y) => 0.5 * step(0.05, 0, y), w, 0.08); for (let k = 0; k < 9; k++) { const x = r.f(0.03, w - 0.03), l = r.f(0.07, 0.42), t = r.pick([0.12, 0.25, 0.4]), q = D * r.f(0.9, 2.2); p.stroke([at(x, 0), at(x + r.s(0.005), l * 0.6), at(x + r.s(0.008), l)], q, T(t), { a: 0.75, soft: 0.35, taper: [0, 0.2], thin: 0.5, wob: 0.25 }); p.stroke([at(x, l - 0.012), at(x, l + 0.008)], q * 1.5, T(t * 0.6), { a: 0.85, soft: 0.3, taper: [0.4, 0.3] }) } },
  soot: (p, at, w, h, _r) => { const N = grit('soot', 64), f = (x: number, y: number) => { const q = (h - y) / h, e = Math.abs(x - w / 2) / (w * (0.12 + 0.36 * q)); return (1 - e) * (1 - q * 0.75) + 0.34 * N(x * 5, y * 4) + 0.12 * N(x * 17, y * 15) }; cover(p, at, T(0.42), (x, y) => 0.42 * step(0.1, 0.32, f(x, y)) * step(h, h - 0.03, y), w, h); cover(p, at, T(0.14), (x, y) => 0.62 * step(0.42, 0.64, f(x, y)) * step(h, h - 0.03, y), w, h) },
}
function cover(p: Paper, at: At, d: Dab, f: (x: number, y: number) => number, w: number, h: number) { const [x0, y0] = at(0, 0), a = Math.max(0, Math.floor(x0 * p.k)), b = Math.min(p.w, Math.ceil((x0 + w) * p.k)), c = Math.max(0, Math.floor(y0 * p.k)), e = Math.min(p.h, Math.ceil((y0 + h) * p.k)); for (let j = c; j < e; j++) for (let i = a; i < b; i++) { const q = f((i + 0.5) / p.k - x0, (j + 0.5) / p.k - y0); if (q > 0.003) p.put(j * p.w + i, d, Math.min(1, q)) } }
function runs(p: Paper, at: At, w: number, r: ReturnType<typeof dice>, o: { n: number; len: [number, number] }) { // rust runs down from its bolt: a dark ring, a wide soft stain, a few sure streaks
  const c = w / 2, y0 = 0.05
  p.stroke([at(c, y0), at(c + 0.006, 0.3), at(c - 0.004, o.len[1] * 0.7)], 0.13, T(0.62), { a: 0.5, soft: 0.95, taper: [0, 0.8], thin: 0.05, wob: 0.3 })
  for (let k = 0; k < o.n; k++) { const x = c + ((k + 0.5) / o.n - 0.5) * 0.1 + r.s(0.012), l = r.f(...o.len) * (1 - 0.35 * Math.abs(x - c) / 0.05), s = r.s(0.022); p.stroke([at(mix(x, c, 0.5), y0), at(x, y0 + 0.08), at(x + s * 0.6, y0 + l * 0.55), at(x + s, y0 + l)], D * r.f(1.3, 3.6), r.pick([T(0.3), T(0.42), T(0.22)]), { a: r.f(0.7, 1), soft: [0.25, 0.7], taper: [0, 0.6], thin: 0.12, wob: 0.45, dry: r.f(0, 0.18), run: 0.25 }); if (r() < 0.6) p.stroke([at(x + 0.01, y0 + 0.1), at(x + s * 0.6 + 0.011, y0 + l * 0.5)], D * 1.1, T(0.95), { a: 0.7, dry: 0.3 }) }
  p.stroke([at(c - 0.02, y0), at(c + 0.02, y0 + 0.004)], 0.085, T(0.2), { a: 0.95, soft: 0.55, taper: [0.5, 0.5], thin: 0.5, wob: 0.3 })
}
function crack(p: Paper, at: At, x0: number, r: ReturnType<typeof dice>, o: { steps: number; len: number; wide: number; forks: number }) {
  let x = x0, y = 0.015, a = r.s(0.5); const P: V2[] = [[x, y]]; for (let k = 0; k < o.steps; k++) { a = a * 0.35 + r.s(1); const l = o.len * r.f(0.6, 1.25); x += Math.sin(a) * l; y += Math.cos(a) * l; P.push([x, y]) }
  const draw = (q: V2[], w: number, t: [number, number]) => { // straight bits with corners, as if it had been snapped
    const s = q.map(z => at(...z)); p.stroke(s.flatMap((z, i): V2[] => (i ? [[mix(s[i - 1]![0], z[0], 0.98), mix(s[i - 1]![1], z[1], 0.98)], z] : [z])).map(([u, v]): V2 => [u + w * D * 1.1, v + D * 0.4]), w * D * 3.2, T(0.18), { a: 0.6, soft: [0.4, 1], taper: t, thin: 0.1, wob: 0.3 }); p.stroke(s.map(([u, v]): V2 => [u - w * D * 0.8, v]), w * D * 0.8, T(1), { a: 0.85, taper: t, wob: 0.4 }); p.stroke(s, w * D, K(1), { taper: t, wob: 0.55 }) }
  for (let k = 0; k < o.forks; k++) { const i = 1 + Math.floor(((k + r.f(0.2, 0.9)) / o.forks) * (o.steps - 3)), b = P[i]!, s = k % 2 ? 1 : -1, Q: V2[] = [b]; let u = b[0], v = b[1]; for (let j = 0; j < r.int(2, 3); j++) { u += s * r.f(0.03, 0.07); v += r.f(0.01, 0.07); Q.push([u, v]) } draw(Q, o.wide * 0.55, [0, 0.8]) }
  draw(P, o.wide, [0.02, 0.8])
}
function chip(p: Paper, at: At, r: ReturnType<typeof dice>, P: V2[]) {
  const q = P.map(z => at(...z)), top = P.slice(0, Math.ceil(P.length / 2)).map(z => at(...z)), low = P.slice(Math.ceil(P.length / 2) - 1).map(z => at(...z)); p.patch(q, T(0.4), { rough: D * 0.9, size: 14 }); p.patch(q.map(([x, y]): V2 => [x + D * 1.2, y + D * 1.6]), T(0.62), { rough: D, size: 12, a: 0.9, keep: i => clamp((Paper.inside(q)(p.u(i), p.v(i)) - D * 0.6) * p.k + 0.5) })
  p.stroke(low.map(([x, y]): V2 => [x, y + D * 0.4]), D * 1.7, T(1), { a: 0.95, taper: [0.2, 0.2], wob: 0.4 }); p.stroke(top, D * r.f(2, 2.8), K(1), { taper: [0.15, 0.35], wob: 0.6 })
}
export function marks(p: Paper, _row: number, seed: string) {
  p.clear = true; for (const [name, m] of Object.entries(MARKS)) { const [x, y, w, h] = m.at; how[name as MarkName](p, (a, b) => [x + a, y + b], w, h, dice(seed + name)) }
}

// ------------------------------------------------------------------ along the foot of a wall: v runs down, the ground is at the lower edge
export function foot(p: Paper, row: number, seed: string) {
  p.clear = true; const r = dice('fo' + seed), H = p.wide, L = p.long, N = grit('fo' + seed, 80), E = cut(seed, 0.35, L), up = (h: number) => H - h
  if (row === 0) { // moss: cushions that climb a little here and there, light on top, dark below
    const h = (u: number) => 0.055 + 0.075 * E(u) + 0.05 * N(u * 9, 2), d = (u: number, v: number) => h(u) - (H - v) + 0.03 * N(u * 30, v * 34)
    p.wash(T(0.36), (u, v) => 0.95 * step(-0.004, 0.012, d(u, v))); p.wash(T(0.16), (u, v) => 0.8 * step(0.03, 0.075, d(u, v)))
    for (let k = 0; k < 240; k++) { const u = r.f(0, L), t = h(u) * r.f(0.35, 1.05); if (t < 0.03) continue; const y = up(t); p.stroke([[u - r.f(0.012, 0.035), y + 0.008], [u, y - 0.003], [u + r.f(0.012, 0.035), y + 0.008]], D * r.f(1.4, 3.4), r.pick([T(0.72), T(0.94), T(0.56), T(0.5)]), { a: r.f(0.6, 0.95), soft: [0.2, 0.9], taper: [0.3, 0.3], wob: 0.4 }) }
    pieces(L, r, [0.05, 0.22], [0.1, 0.7], (u, l) => { if (h(u) > 0.05 && h(u + l) > 0.05) p.stroke(Array.from({ length: 5 }, (_, i): V2 => { const x = u + (l * i) / 4; return [x, up(h(x % L)) - D * 0.3] }), D * r.f(0.8, 1.7), K(1), { taper: [0.3, 0.4], wob: 0.5 }) })
  } else if (row === 1) { // the tide: wet and dark up to a line of salt
    const h = (u: number) => 0.2 + 0.028 * E(u) + 0.02 * N(u * 7, 4); p.wash(T(0.12), (u, v) => 0.5 * step(-0.006, 0.006, h(u) - (H - v))); p.wash(T(0.04), (u, v) => 0.4 * step(0.05, 0.2, h(u) - (H - v) + 0.04 * N(u * 11, v * 9)))
    pieces(L, r, [0.12, 0.8], [0.04, 0.35], (u, l) => p.stroke(Array.from({ length: 7 }, (_, i): V2 => { const x = u + (l * i) / 6; return [x, up(h(x % L)) - D * 0.2] }), D * r.f(0.9, 2.2), T(1), { a: 0.85, taper: [0.2, 0.3], wob: 0.5, dry: 0.15 })); pieces(L, r, [0.1, 0.5], [0.3, 1], (u, l) => p.stroke([[u, up(0.262)], [u + l, up(0.258)]], D * r.f(0.6, 1.2), T(1), { a: 0.5, taper: [0.3, 0.4], dry: 0.35 }))
    for (let k = 0; k < 26; k++) { const u = r.f(0, L), l = r.f(0.03, 0.1); p.stroke([[u, up(h(u))], [u + r.s(0.004), up(h(u)) + l]], D * r.f(0.8, 1.8), T(0.03), { a: 0.6, taper: [0, 0.6] }) }
  } else if (row === 2) { // splashed dirt, brushed upwards
    const h = (u: number) => 0.12 + 0.05 * E(u) + 0.05 * N(u * 8, 1); p.wash(T(0.28), (u, v) => 0.66 * step(-0.05, 0.1, h(u) - (H - v) + 0.03 * N(u * 26, v * 6))); p.wash(T(0.1), (u, v) => 0.7 * step(0.05, 0.0, H - v + 0.02 * N(u * 14, 3)))
    for (let k = 0; k < 130; k++) { const u = r.f(0, L), l = h(u) * r.f(0.7, 1.7); p.stroke([[u, H], [u + r.s(0.012), H - l * 0.6], [u + r.s(0.02), H - l]], D * r.f(1.2, 4.5), r.pick([T(0.2), T(0.32), T(0.1)]), { a: r.f(0.25, 0.6), soft: 0.6, taper: [0, 0.8], dry: r.f(0.1, 0.5) }) }
  } else { // tufts of grass: every blade black first, then green, light on one side
    for (let u = 0.1; u < L - 0.05; u += r.f(0.16, 0.62)) { const n = r.int(3, 9), big = r.f(0.09, 0.27), B = Array.from({ length: n }, (_, k) => { const x = u + ((k + 0.5) / n - 0.5) * 0.11, lean = ((k + 0.5) / n - 0.5) * 0.9 + r.s(0.3), l = big * r.f(0.5, 1.1) * (1 - 0.4 * Math.abs((k + 0.5) / n - 0.5)); return { P: [[x, H + 0.01], [x + lean * l * 0.35, H - l * 0.55], [x + lean * l * 0.85, H - l]] as V2[], w: D * r.f(1.5, 2.6) } })
      for (const b of B) p.stroke(b.P, b.w + D * 1.7, K(1), { taper: [0, 0.85], thin: 0.1, wob: 0.1 }); for (const b of B) { p.stroke(b.P, b.w, T(r.f(0.35, 0.62)), { taper: [0, 0.85], thin: 0.05, wob: 0.1 }); p.stroke(b.P.map(([x, y]): V2 => [x - b.w * 0.2, y]), b.w * 0.4, T(0.95), { a: 0.8, taper: [0.2, 0.7] }) } }
  }
}
