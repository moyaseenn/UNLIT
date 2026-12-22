// The painted sheet of our plants, layer `leaf`. Every leaf fills its outline from render/paint/leaves.ts, everything round it is black, so nothing pale can bleed in from afar.
//   node tools/paint/run.ts leaf && node tools/paint/pack.ts
// How a leaf is painted, in this order: a dark foot, two halves with a hard border between them (one looks at the light, one doesn't), a few long soft strokes, the ribs, and last the black border.
// The border goes into the LINE channel: from afar it stays crisp, and asleep it is what's left of the leaf. It is thin on the side in the light and nearly twice as thick on the other one.
import { LEAVES, MOSS, outline, type LeafDef, type LeafName } from '../../src/render/paint/leaves.ts'
import { Paper, clamp, dice, grit, hex, line, mix, step, type Col, type Dab, type V2 } from './recipes.ts'

const D = 1 / 80, six = ['#17382f', '#4d7f63', '#b6cf7e'].map(hex) as [Col, Col, Col], straw = ['#6a4a24', '#c9a050', '#f0d690'].map(hex) as [Col, Col, Col]
const ramp = (c: [Col, Col, Col], t: number): Col => { const [a, b, k] = t < 0.5 ? [c[0], c[1], t * 2] : [c[1], c[2], t * 2 - 1]; return a.map((x, i) => x + (b[i]! - x) * k) as Col }
/** green, from its dark (0) over its own colour (.5) to its light (1); and the same in dead straw */
const T = (t: number): Dab => ({ c: ramp(six, clamp(t)), m: [clamp(t), 0, 0, 0] }), S = (t: number): Dab => ({ c: ramp(straw, clamp(t)), m: [clamp(t), 0, 1, 0] }), K = line('#0a1410')

function one(p: Paper, name: LeafName) {
  if (LEAVES[name].kind === 'stalk') return
  const d: LeafDef = LEAVES[name], r = dice('leaf' + name), P = outline(d), In = Paper.inside(P), [x0, y0] = d.at, L = d.long, N = grit('lf' + name), k = p.k, X = (t: number) => x0 + t * L
  const width = (t: number, i: 1 | 2) => { const c = d.cuts, q = clamp(t); for (let j = 1; j < c.length; j++) if (q <= c[j]![0]) return mix(c[j - 1]![i], c[j]![i], (q - c[j - 1]![0]) / (c[j]![0] - c[j - 1]![0] || 1)); return 0 }
  const xs = P.map(q => q[0]), ys = P.map(q => q[1]), a = Math.max(0, Math.floor((Math.min(...xs) - 0.02) * k)), b = Math.min(p.w, Math.ceil((Math.max(...xs) + 0.02) * k)), c = Math.max(0, Math.floor((Math.min(...ys) - 0.02) * k)), e = Math.min(p.h, Math.ceil((Math.max(...ys) + 0.02) * k))
  const deep = new Map<number, number>(), dots: [number, number, number, number][] = []
  for (let j = c; j < e; j++) for (let i = a; i < b; i++) { const x = (i + 0.5) / k, y = (j + 0.5) / k, q = In(x, y), n = j * p.w + i; deep.set(n, q); if (q > -0.012) dots.push([n, x, y, q]) }
  const keep = (i: number) => clamp((deep.get(i) ?? -1) * k + 0.5), all = (f: (x: number, y: number, q: number) => Dab) => { for (const [i, x, y, q] of dots) p.put(i, f(x, y, q), 1) }
  /** a stroke that stays inside. up: where across the leaf it runs, -1 the upper edge, 0 the middle, 1 the lower edge */
  const at = (t: number, up: number): V2 => [X(t), y0 + (up < 0 ? up * width(t, 1) : up * width(t, 2))]
  const sweep = (from: [number, number], to: [number, number], w: number, dab: Dab, o = {}) => p.stroke([at(...from), at(mix(from[0], to[0], 0.5), mix(from[1], to[1], 0.5) + r.s(0.06)), at(...to)], w, dab, { a: 0.85, soft: [0.3, 0.7], taper: [0.35, 0.45], thin: 0.08, wob: 0.25, keep, ...o })
  const cutLine = (from: [number, number], to: [number, number], w: number, o = {}) => p.stroke([at(...from), at(mix(from[0], to[0], 0.5), mix(from[1], to[1], 0.5) + r.s(0.04)), at(...to)], w, K, { taper: [0.12, 0.6], thin: 0.1, wob: 0.4, keep, ...o })
  /** last of all: the black border, thin above, thick below, never quite even */
  const border = (thin: number, thick: number, tip = 1) => { for (const [i, x, y, q] of dots) { const s = step(-0.03, 0.03, y - y0), w = mix(thin, thick, s) * (1 + 0.24 * N(x * 9, y > y0 ? 3 : 11)); p.put(i, K, clamp((w - q) * k + 0.5)); if (x > X(tip)) p.put(i, K, 1) } }
  const kind = d.kind

  if (kind === 'blade' || kind === 'dry') { // two long halves like a folded strip of paper. Dark at the foot up to two fifths, bright only near the end, then a black claw
    const G = kind === 'dry' ? S : T, bend = r.s(0.1), fold = (t: number) => bend + 0.12 * N(t * 4, 5)
    all((x, y) => { const t = (x - x0) / L, m = (y - y0) / (y < y0 ? width(t, 1) || 1 : width(t, 2) || 1), up = clamp((fold(t) - m) * 9 + 0.5); return G(mix(kind === 'dry' ? 0.3 : 0.12, 0.5, step(0.03, 0.36, t)) + 0.26 * step(0.36, 0.8, t) + mix(-0.2, 0.13, up) + 0.05 * N(x * 7, y * 60)) })
    sweep([0.36, -0.42], [0.95, -0.3], 0.05, G(0.97), { dry: 0.1 }); sweep([0.55, 0.42], [0.86, 0.35], 0.03, G(0.72)); sweep([-0.05, 0.4], [0.34, 0.55], 0.07, G(0.04), { taper: [0, 0.6] }); sweep([-0.05, -0.5], [0.24, -0.35], 0.05, G(0.08), { taper: [0, 0.7] })
    cutLine([0.05, 0.08], [r.f(0.45, 0.6), 0.14], 0.011); cutLine([0.12, -0.5], [r.f(0.3, 0.38), -0.42], 0.008); if (r() < 0.6) cutLine([0.6, 0.3], [0.8, 0.12], 0.008)
    if (kind === 'blade' && r() < 0.5) sweep([0.72, 0.5], [0.95, 0.2], 0.03, S(0.75), { soft: 0.4 })
    border(0.018, 0.031, 0.94)
  } else if (kind === 'ear') { // a bare stalk, then six pairs of seeds that lie on each other like tiles
    all((x) => { const t = (x - x0) / L; return S(t < 0.58 ? 0.4 : 0.55) }); sweep([0.05, -0.2], [0.58, -0.2], 0.012, S(0.95), { taper: [0.1, 0.1] })
    for (let j = 0; j < 7; j++) for (const s of [1, -1]) { const t = 0.6 + j * 0.052 + (s > 0 ? 0.02 : 0), A = at(t, 0.05 * s), B: V2 = [X(t + 0.085), y0 + s * 0.72 * width(t + 0.05, s < 0 ? 1 : 2)]; p.stroke([A, B], 0.042, S(s < 0 ? 1 : 0.72), { taper: [0.15, 0.5], thin: 0.15, soft: 0.1, keep }); p.stroke([[A[0] - 0.008, A[1] + 0.012 * s], [B[0], B[1] + 0.008 * s]], 0.011, K, { taper: [0.1, 0.35], keep }) }
    border(0.011, 0.018, 0.97)
  } else if (kind === 'spoon') { // thick and salty: panels between slanting ribs, each bright right behind its rib and darker up to the next one
    const V = [-0.4, 0.04, 0.19, 0.34, 0.47, 0.62, 0.76, 1.4].map((v, i) => v + (i > 1 && i < 7 ? r.s(0.022) : 0)), lean = 0.8
    all((x, y) => { const t = (x - x0) / L, up = y < y0, h = t - (Math.abs(y - y0) * lean) / L - (up ? 0 : 0.05), j = V.findIndex((v, i) => h >= v && h < V[i + 1]!), f = (h - V[j]!) / (V[j + 1]! - V[j]!); return T((up ? 0.5 : 0.22) + 0.36 * (1 - f) ** 1.4 - 0.26 * step(0.3, 0.02, t) + 0.07 * N(x * 9, y * 9)) })
    for (const s of [-1, 1]) for (let j = 2; j < 7; j++) { const t = V[j]! + (s > 0 ? 0.05 : 0), w = width(t + 0.12, s < 0 ? 1 : 2); if (t > 0.72 || w < 0.05) continue; const far = w * r.f(0.72, 0.86); p.stroke([[X(t), y0 + s * 0.008], [X(t) + far * lean * 0.38, y0 + s * far * 0.55], [X(t) + far * lean, y0 + s * far]], r.f(0.012, 0.021), T(0.02), { taper: [0.02, 0.6], thin: 0.12, wob: 0.3, keep }) }
    p.stroke([at(-0.02, 0), at(0.4, 0.02), at(0.9, 0)], 0.05, T(0.98), { taper: [0, 0.85], thin: 0.1, soft: 0.12, wob: 0.15, keep }); cutLine([0.03, 0.42], [0.34, 0.12], 0.013); cutLine([0.34, 0.1], [0.72, 0.07], 0.01)
    for (const [f, g] of [[r.f(0.5, 0.58), 0.72], [0.8, 0.92]] as const) p.stroke([0, 0.5, 1].map((q): V2 => { const t = mix(f, g, q); return [X(t), y0 + width(t, 2) - 0.052] }), 0.034, S(0.42), { a: 0.85, soft: [0.9, 0.3], taper: [0.4, 0.4], keep })
    border(0.024, 0.04)
  } else if (kind === 'vine') { // dark and waxy, three pale ribs like the toes of a bird. Every corner is folded along its rib: bright on the side that looks up, dark on the other one
    const A: V2 = [X(0.02), y0], big = L > 0.3, lobe = d.cuts[big ? 2 : 1]!, U: V2 = [X(lobe[0]), y0 - lobe[1]], W: V2 = [X(lobe[0]), y0 + lobe[2]], side = (b: V2, x: number, y: number) => ((b[0] - A[0]) * (y - A[1]) - (b[1] - A[1]) * (x - A[0])) / Math.hypot(b[0] - A[0], b[1] - A[1])
    all((x, y) => { const t = (x - x0) / L, up = y < y0, e = big ? side(up ? U : W, x, y) : up ? 1 : -1, f = clamp((e * (up ? 1 : -1)) * k * 0.8 + 0.5); return T((up ? mix(0.7, 0.4, f) : mix(0.1, 0.26, f)) + (up ? 0.24 : 0.12) * step(0.45, 0.85, t) + 0.06 * N(x * 9, y * 9) - 0.16 * step(0.2, 0.02, t)) })
    sweep([0.48, -0.5], [0.88, -0.36], 0.055, T(0.95), { dry: 0.08 }); if (big) {  sweep([0.5, 0.5], [0.8, 0.4], 0.04, T(0.5)) }
    const rib = (b: V2, w: number, to: number) => p.stroke([A, [mix(A[0], b[0], to * 0.5) + 0.006, mix(A[1], b[1], to * 0.5)], [mix(A[0], b[0], to), mix(A[1], b[1], to)]], w, T(1), { taper: [0, 0.75], thin: 0.15, wob: 0.2, keep }); if (big) { rib(U, 0.02, 0.86); rib(W, 0.018, 0.84) }
    p.stroke([at(-0.02, 0), at(0.5, 0.03), at(0.92, 0)], big ? 0.024 : 0.018, T(1), { taper: [0, 0.7], thin: 0.12, wob: 0.2, keep }); if (big) cutLine([0.1, 0.07], [0.52, 0.14], 0.011)
    if (name === 'vine1') p.stroke([at(0.58, 0.9), at(0.74, 0.8), at(0.9, 0.5)], 0.045, S(0.4), { a: 0.9, soft: [0.8, 0.2], taper: [0.4, 0.4], keep })
    border(big ? 0.012 : 0.01, big ? 0.021 : 0.0165)
  } else if (kind === 'small') {
    all((x, y) => { const t = (x - x0) / L; return T((y < y0 ? 0.66 : 0.3) + 0.16 * step(0.4, 0.9, t) - 0.2 * step(0.3, 0, t) + 0.05 * N(x * 12, y * 12)) }); sweep([0.4, -0.45], [0.84, -0.35], 0.034, T(1)); p.stroke([at(-0.02, 0), at(0.88, 0)], 0.015, T(0.95), { taper: [0, 0.7], keep }); border(0.015, 0.025)
  } else { // round and wavy, with pale ribs from the point where the stalk holds it, which is not quite the middle. Around that point it sinks in like a saucer
    const R = L, cx = x0 + R * 0.1, cy = y0 + R * 0.12, lit = (x: number, y: number) => { const l = Math.hypot(x - x0, y - y0) || 1; return ((x - x0) * -0.55 + (y - y0) * -0.83) / l }, n = d.cuts.length
    all((x, y) => { const q = Math.hypot(x - cx, y - cy) / R, l = lit(x, y) + 0.22 * N(x * 14, y * 14), w = ((Math.atan2(cy - y, x - cx) / (Math.PI * 2)) * n * 0.5 + n) % 1; return T(mix(0.26, 0.6, clamp(l * 3 + 0.55)) + 0.2 * (0.5 - w) + 0.24 * step(0.5, 0.95, q) * clamp(l * 2 + 0.4) - 0.34 * step(0.5, 0.12, q)) })
    for (let j = 0; j < n / 2; j++) { const w = (j / (n / 2)) * Math.PI * 2, f = r.f(0.66, 0.84); p.stroke([[cx, cy], [cx + Math.cos(w + 0.06) * R * f * 0.5, cy - Math.sin(w + 0.06) * R * f * 0.5], [cx + Math.cos(w) * R * f, cy - Math.sin(w) * R * f]], 0.013, T(0.98), { taper: [0, 0.75], thin: 0.12, wob: 0.2, keep }) }
    p.stroke([[cx - 0.01, cy], [cx + 0.01, cy + 0.002]], 0.026, T(1), { taper: [0.3, 0.3], thin: 0.5 }); p.stroke([[x0 - R * 0.62, y0 + R * 0.12], [x0 - R * 0.42, y0 - R * 0.42], [x0 + R * 0.06, y0 - R * 0.62]], 0.03, T(0.95), { a: 0.8, soft: 0.5, taper: [0.4, 0.4], keep })
    for (const [i, x, y, q] of dots) { const w = mix(0.03, 0.017, clamp(lit(x, y) * 1.6 + 0.5)) * (1 + 0.2 * N(x * 16, y * 16)); p.put(i, K, clamp((w - q) * k + 0.5)) }
  }
}

/** Moss that hangs over an edge or sits in a corner: cushions, light on top, dark and torn below. A mark: it is painted on see-through paper and then laid down in the order the marks have (cover, line, tone, wear). */
function moss(p: Paper, name: keyof typeof MOSS) {
  const [x0, y0, w, h] = MOSS[name], q = new Paper(Math.round(w * p.k), Math.round(h * p.k), p.k, 'moss' + name, false), r = dice(name), N = grit(name, 64); q.clear = true
  const lumps = name === 'cushion' ? Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, q = 0.2 * Math.sqrt(i / 15); return { x: w * 0.5 + Math.cos(a) * q * 1.15, y: h * 0.46 + Math.sin(a) * q * 0.95, a: r.f(0.06, 0.12), b: r.f(0.05, 0.075) } })
    : Array.from({ length: 17 }, (_, i) => { const f = (i + 0.5) / 17, e = Math.min(1, 3.2 * Math.min(f, 1 - f) + 0.25); return { x: w * (0.05 + 0.9 * f) + r.s(0.01), y: 0.06 + 0.012 * Math.sin(i * 1.9) + r.s(0.006), a: r.f(0.045, 0.07) * (0.6 + 0.4 * e), b: r.f(0.034, 0.052) * e } })
  const drips = name === 'cushion' ? [] : Array.from({ length: 7 }, (_, i) => ({ x: w * (0.1 + 0.8 * ((i + 0.5 + r.s(0.35)) / 7)), l: [0.1, 0.05, 0.08, 0.035, 0.115, 0.055, 0.07][(i + (name === 'moss' ? 0 : 3)) % 7]! * r.f(0.85, 1.1), a: r.f(0.03, 0.055) }))
  const inside = (x: number, y: number) => { let s = name === 'cushion' ? (1 - Math.hypot((x - w * 0.5) / (w * 0.36), (y - h * 0.45) / (h * 0.33))) * h * 0.33 : -1; for (const l of lumps) s = Math.max(s, (1 - Math.hypot((x - l.x) / l.a, (y - l.y) / l.b)) * Math.min(l.a, l.b)); for (const l of drips) { const t = (y - 0.05) / l.l; if (t > 0 && t < 1.15) s = Math.max(s, l.a * Math.max(0, 1 - t ** 1.3) - Math.abs(x - l.x)) } return s + 0.007 * N(x * 60, y * 60) }
  q.wash(T(0.3), (x, y) => clamp(inside(x, y) * q.k + 0.5)); q.wash(K, (x, y) => { const s = inside(x, y); return clamp(s * q.k + 0.5) * clamp((0.013 * (inside(x, y + 0.02) < 0.012 ? 1 : 0.35) - s) * q.k + 0.5) })
  const keep = (i: number) => clamp((inside(q.u(i), q.v(i)) - 0.012) * q.k + 0.5), flat = name === 'cushion'
  if (flat) for (let j = 0; j < 26; j++) { const x = w * r.f(0.2, 0.8), y = h * r.f(0.2, 0.74), l = r.f(0.03, 0.075), up = 1 - y / h; q.stroke([[x - l, y + l * 0.35], [x, y - l * 0.12], [x + l * 0.9, y + l * 0.3]], r.f(0.018, 0.04), T(clamp(0.02 + up * 1.02 + r.s(0.16))), { a: 0.85, soft: [0.15, 0.8], taper: [0.35, 0.4], keep }) }
  if (!flat) for (const l of [...lumps].sort((a, b) => a.y - b.y)) { q.stroke([[l.x - l.a * 0.7, l.y + l.b * 0.1], [l.x - l.a * 0.1, l.y - l.b * 0.45], [l.x + l.a * 0.55, l.y - l.b * 0.1]], l.b * 0.95, T(0.62), { a: 0.95, soft: [0.15, 0.8], taper: [0.3, 0.3], keep }); q.stroke([[l.x - l.a * 0.55, l.y - l.b * 0.2], [l.x - l.a * 0.1, l.y - l.b * 0.55], [l.x + l.a * 0.3, l.y - l.b * 0.4]], l.b * 0.42, T(0.97), { a: 0.95, soft: [0.1, 0.6], taper: [0.3, 0.4], keep }) }
  for (let j = 0; j < (name === 'cushion' ? 60 : 46); j++) { const l = r.pick(lumps), x = l.x + r.s(l.a * 0.8), y = l.y + r.f(-0.7, 0.9) * l.b; q.stroke([[x - D * 0.9, y + D * 0.4], [x, y - D * 0.2], [x + D * 0.9, y + D * 0.4]], D * r.f(0.7, 1.3), y < l.y ? T(r.f(0.7, 1)) : T(r.f(0.02, 0.45)), { a: 0.9, taper: [0.3, 0.3], keep }) }
  for (const l of drips) q.stroke([[l.x - l.a * 0.3, 0.07], [l.x - l.a * 0.25, 0.05 + l.l * 0.75]], l.a * 0.6, T(r.f(0.5, 0.8)), { a: 0.8, taper: [0.1, 0.6], soft: 0.3, keep })
  const X = Math.round(x0 * p.k), Y = Math.round(y0 * p.k)
  for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const s = j * q.w + i, o = ((Y + j) * p.w + X + i) * 4, a = q.a[s]!; p.m[o] = a; p.m[o + 1] = q.m[s * 4 + 1]! * a; p.m[o + 2] = q.m[s * 4]!; p.m[o + 3] = q.m[s * 4 + 2]!; for (let c = 0; c < 3; c++) p.c[(o / 4) * 3 + c] = 0.3 * (1 - a) + q.c[s * 3 + c]! * a }
}

export function leaves(p: Paper) { p.fill(K); for (const name of Object.keys(LEAVES) as LeafName[]) one(p, name); for (const name of Object.keys(MOSS) as (keyof typeof MOSS)[]) moss(p, name) }
