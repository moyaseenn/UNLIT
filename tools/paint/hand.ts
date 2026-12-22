// The hand that paints our strips: long lines that run side by side like real grain, calm broad pulls between them, torn borders, smoke.
// How it is meant to be used, always in this order: 1. calm tones (Field), 2. lines (veins), 3. what happens at one place (wedge, sliver). docs/ART.md section 5 says what each material needs.
// Everything meets itself after 5 m, so a strip has no beginning and no end. Lengths are metres, widths of marks are dots of the strip (PX): 1.5 of them are one dot of the writing camera, 3 one dot from the street.
import { Paper, clamp, dice, grit, mix, step, type Dab, type Dice, type V2 } from './paper.ts'

/** one dot of a strip, in metres */
export const PX = 1 / 204.8
/** six plain colours, only to compare a strip with a picture: dark, own, light, worn, line, cool. The game brings its own. */
export type Family = readonly [string, string, string, string, string, string]
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
/** the real colour of what the masks say, worked out like in the shader */
export function shown(F: Family): (t: number, line: number, worn: number, cool: number) => [number, number, number] {
  const [d, a, l, w, k, c] = F.map(rgb) as number[][]
  return (t, g, b, q) => [0, 1, 2].map(i => { let x = t < 0.5 ? mix(d![i]!, a![i]!, t * 2) : mix(a![i]!, l![i]!, t * 2 - 1); x = mix(x, c![i]! * (0.55 + 0.9 * t), q * 0.8); x = mix(x, w![i]! * (0.6 + 0.8 * t), b); return clamp(mix(x, k![i]!, g)) }) as [number, number, number]
}

/** Noise that meets itself after the length of the paper. along: metres from one swell to the next. across: the same the other way. Three sizes on top of each other, -1..1. */
export function swell(p: Paper, seed: string, along: number, across: number): (u: number, v: number) => number {
  const n = Math.max(1, Math.round(p.long / along)), s = n / p.long, m = p.both ? Math.max(1, Math.round(p.wide / across)) : 128, q = p.both ? m / p.wide : 1 / across, A = grit(seed + 'A', n, m), B = grit(seed + 'B', n * 2, p.both ? m * 2 : 128), C = grit(seed + 'C', n * 4, p.both ? m * 4 : 128)
  return (u, v) => A(u * s, v * q) * 0.66 + B(u * s * 2, v * q * 2) * 0.32 + C(u * s * 4, v * q * 4) * 0.16
}

// ------------------------------------------------------------------ lines that run like grain
/** One line of the grain. y: where it runs at every dot along the strip (metres across). ink: how hard the hand presses there, 0 (gone) to 1. w: how wide, in dots. g: how important it is: 1 is always drawn, .7 only on busy boards, .55 only on the busiest. */
export interface Vein { y: Float32Array; ink: Float32Array; w: number; g: number; /** a soft dark that leans against it from below */ lean: number; /** a pale splinter right above it */ glint: number }
export interface Knot { u: number; v: number; r: number }
export interface VeinOpt {
  /** how far apart, on average */ gap: number
  /** how far each one wanders on its own, and how many metres it takes from bend to bend. Two that meet run on as one and part again */ wave: number; turn: number
  /** how far they all sway together */ sway?: number
  /** thinnest and widest, in dots */ w: [number, number]
  /** how long one pull of the brush is, and the pause after it */ long: [number, number]; rest: [number, number]
  /** how important they are, dealt out in this order */ g?: number[]
  lean?: number; glint?: number; knots?: Knot[]
}
const curve = (l: number[], t: number): number => { const x = clamp(t) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(x)), f = x - i; return mix(l[i]!, l[i + 1]!, f * f * (3 - 2 * f)) }
export function veins(p: Paper, seed: string, o: VeinOpt): Vein[] {
  const r = dice('vein' + seed), n = p.w, L = p.long, t1 = Math.max(2, Math.round(L / o.turn)), N = grit('v1' + seed, t1), M = grit('v2' + seed, t1 * 3), t2 = Math.max(1, Math.round(L / 1.6)), S = grit('v3' + seed, t2), g = o.g ?? [1, 0.72, 1, 0.58, 0.85], out: Vein[] = []
  for (let b = o.gap * r.f(-0.3, 0.6), k = 0; b < p.wide + o.gap * 0.6; b += o.gap * r.f(0.5, 1.6), k++) {
    const y = new Float32Array(n), ink = new Float32Array(n), last = out[k - 1]?.y
    for (let x = 0; x < n; x++) {
      const t = x / n; let v = b + (o.sway ?? 0) * S(t * t2, b * 2.4) + o.wave * (1.5 * N(t * t1, k * 7.3) + 0.35 * M(t * t1 * 3, k * 7.3 + 40))
      for (const K of o.knots ?? []) { const du = ((x / p.k - K.u + L * 1.5) % L) - L / 2, q = du / (K.r * 3.2), z = v - K.v; v += (z < 0 ? -1 : 1) * K.r * Math.exp(-q * q - Math.abs(z) / (K.r * 2.4)) }
      y[x] = last ? Math.max(v, last[x]! + 0.1 * PX) : v
    }
    // pull after pull of the brush: each starts in nothing, swells and thins, ends in nothing
    for (let u = r.f(0, L), end = u + L; u < end - 0.7;) { let l = r.f(...o.long); if (end - u - l < 0.6) l = end - u - 0.04; const P = [0, r.f(0.3, 0.8), r.f(0.5, 1), r.f(0.25, 0.7), r.f(0.7, 1), r.f(0.3, 0.8), 0], a = Math.round(u * p.k), m = Math.round(l * p.k); for (let i = 0; i < m; i++) ink[(a + i) % n] = curve(P, i / m); u += l + r.f(...o.rest) }
    out.push({ y, ink, w: r.f(...o.w), g: g[k % g.length]!, lean: (o.lean ?? 0.14) * (r() < 0.62 ? r.f(0.6, 1.2) : 0), glint: (o.glint ?? 0.12) * (r() < 0.4 ? r.f(0.6, 1.3) : 0) })
  }
  return out
}

/** What a whole board is made of: a tone for every dot, and how cool it is. Everything is added up here first, then laid down at once. */
export class Field {
  t: Float32Array; g: Float32Array; b: Float32Array; a: Float32Array; p: Paper
  constructor(p: Paper, tone = 0.5) { const n = p.w * p.h; this.p = p; this.t = new Float32Array(n).fill(tone); this.g = new Float32Array(n); this.b = new Float32Array(n); this.a = new Float32Array(n) }
  /** f gives how much is added at every place */
  add(what: 't' | 'g' | 'b' | 'a', f: (u: number, v: number, i: number) => number): this { const { w, h, k } = this.p, q = this[what]; for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i++) q[i]! += f((x + 0.5) / k, (j + 0.5) / k, i); return this }
  /** soft swells of light and dark: along and across say how big they are */
  swells(seed: string, along: number, across: number, amount: number): this { const N = swell(this.p, seed, along, across); return this.add('t', (u, v) => N(u, v) * amount) }
  /** hairs of the brush: long, thin, only where a second noise lets them (the rest stays calm) */
  hairs(seed: string, amount: number, o: { long?: number; wide?: number; calm?: number } = {}): this {
    const N = grit(seed + 'h', Math.round(this.p.long / (o.long ?? 0.5))), s = Math.round(this.p.long / (o.long ?? 0.5)) / this.p.long, w = (o.wide ?? 2) * PX, C = swell(this.p, seed + 'c', 0.9, 0.12), calm = o.calm ?? 0.1
    return this.add('t', (u, v) => { const k = step(calm - 0.15, calm + 0.35, C(u, v)); return k ? N(u * s + Math.floor(v / w / 64) * 3, v / w) * amount * k : 0 })
  }
  /** Every strip between two lines gets a tone of its own that changes slowly along it. Where the line is pressed two tones meet at a sharp border, where it fades they melt into each other. `cool` of the strips take a bluish gray instead. */
  between(V: Vein[], seed: string, amount: number, o: { melt?: number; cool?: number; bright?: number; every?: number } = {}): this {
    const { p, t, a } = this, { w, h } = p, r = dice('bt' + seed), n = Math.max(2, Math.round(p.long / (o.every ?? 1.3))), N = grit('bt' + seed, n), melt = o.melt ?? 9, own = V.map(() => (r() < 0.16 ? (o.bright ?? 1.6) : r() < 0.2 ? -1.5 : r.s(0.9))), cold = V.map(() => (r() < (o.cool ?? 0.2) ? r.f(0.5, 1) : 0)); own.push(r.s(0.8)); cold.push(0)
    for (let x = 0; x < w; x++) {
      const s = own.map((q, k) => amount * (q * 0.6 + 0.8 * N((x / w) * n, k * 5.7) + (q > 1 ? 0.3 : 0))), c = cold.map((q, k) => q * step(-0.1, 0.5, N((x / w) * n + 3, k * 3.9 + 60)))
      for (let j = 0; j < h; j++) { let T = s[0]!, A = c[0]!; for (let k = 0; k < V.length; k++) { const l = V[k]!, i = l.ink[x]!, m = mix(melt, 0.9, Math.min(1, i * 1.7)), q = j + 0.5 - l.y[x]! * p.k; if (q < -m) break; const f = q > m ? 1 : step(-m, m, q); T += (s[k + 1]! - s[k]!) * f; A += (c[k + 1]! - c[k]!) * f } t[j * w + x]! += T; a[j * w + x]! += A }
    }
    return this
  }
  /** The lines themselves, with the soft dark that leans against them and the splinter above. rough: how much their border shakes */
  lines(V: Vein[], seed: string, o: { rough?: number; dark?: number } = {}): this {
    const { p, t, g } = this, { w, h, k } = p, R = grit('ro' + seed, 70), Q = grit('rq' + seed, 128), rough = o.rough ?? 0.3
    V.forEach((l, n) => { for (let x = 0; x < w; x++) {
      const i = l.ink[x]!; if (i < 0.02) continue; const y = l.y[x]! * k, half = (l.w / 2) * (0.3 + 0.7 * i) * (1 + rough * (R((x / w) * 70, n * 3.1) + 0.4 * Q((x / w) * 384, n * 5.3))), reach = Math.ceil(half + (l.lean ? 11 : 2) + 2), slope = Math.abs(l.y[(x + 1) % w]! - l.y[(x + w - 1) % w]!) * k * 0.5, c = 1 / Math.hypot(1, slope), strong = l.g * Math.min(1, i * 2.4)
      for (let j = Math.max(0, Math.floor(y - half - 6)); j <= Math.min(h - 1, Math.ceil(y + reach)); j++) { const q = (j + 0.5 - y) * c, e = Math.abs(q), z = j * w + x, m = step(half + 0.75, half - 0.55, e) * strong; if (m > g[z]!) g[z] = m; if (l.lean && q > 0) t[z]! -= l.lean * i * Math.exp(-(q * q) / 42); if (l.glint && q < 0) t[z]! += l.glint * i * step(half + 4.5, half + 0.8, e) }
    } }); return this
  }
  /** a pull of the brush along a path: one sure side, the other runs out. wide in dots, side: which one is sure, sure: how many dots its border takes (else a fifth of the width) */
  pull(path: V2[], wide: number, amount: number, o: { side?: 1 | -1 | 0; ends?: [number, number]; what?: 't' | 'b' | 'a' | 'g'; max?: boolean; sure?: number; corners?: boolean } = {}): this {
    const q = this[o.what ?? 't'], s = o.side ?? 1, [e0, e1] = o.ends ?? [0.25, 0.45]
    const line = o.what === 'g' // a black line never fades out, it gets thinner until it's gone
    near(this.p, path, wide * PX * (line ? 0.55 : 1) + (line ? PX : 0), (i, t, d) => {
      const e = step(0, e0, t) * (1 - step(1 - e1, 1, t)), x = d / (wide * PX), h = wide * 0.55 * Math.pow(e, 0.7), y = Math.abs(d) / PX
      const m = line ? step(h + 0.8, h - 0.5, y) * Math.min(1, h * 1.8) : (s ? (x * s < 0 ? (o.sure ? step(-o.sure, 0, (d * s) / PX) : step(-0.22, -0.02, x * s)) : 1 - step(0.1, 1, x * s)) : 1 - step(0.15, 1, Math.abs(x))) * e
      if (m > 0) { if (o.max) q[i] = Math.max(q[i]!, amount * m); else q[i]! += amount * m } }, o.corners); return this
  }
  /** Along both long borders of the paper everything gets calm: no line, no change of tone. So a board that is wider than a row can go on with the next row, and nobody sees where */
  calm(dots = 9, tone = 0.5): this { const { w, h } = this.p; for (let j = 0; j < h; j++) { const e = Math.min(j, h - 1 - j) + 0.5; if (e > dots) continue; const k = step(0, dots, e), g = step(0.5, 3.5, e); for (let x = 0; x < w; x++) { const i = j * w + x; this.t[i] = tone + (this.t[i]! - tone) * k; this.g[i]! *= g; this.b[i]! *= k; this.a[i]! *= k } } return this }
  /** Lays it all on the paper. F: the colours to compare with */
  lay(F: Family): Paper { const { p, t, g, b, a } = this, c = shown(F); for (let i = 0; i < p.w * p.h; i++) { const T = clamp(t[i]!), G = clamp(g[i]!), B = clamp(b[i]!), A = clamp(a[i]!), q = c(T, G, B, A); p.c.set(q, i * 3); p.m.set([T, G, B, A], i * 4); p.a[i] = 1 } return p }
}

/** All dots near a path: how far along it (0..1), how far beside it (metres, + = right hand of its way when v grows downwards). It runs over the end of the paper and comes in again at the front. corners: go straight from point to point, else the path is a smooth curve through them. */
export function near(p: Paper, path: V2[], reach: number, f: (i: number, t: number, d: number) => void, corners = false): void {
  const { w, h, k } = p, P = path.length > 2 && !corners ? Paper.flow(path, 6) : path, at = [0]; for (let i = 1; i < P.length; i++) at.push(at[i - 1]! + Math.hypot(P[i]![0] - P[i - 1]![0], P[i]![1] - P[i - 1]![1]))
  const long = at[at.length - 1]! || 1, x0 = Math.floor((Math.min(...P.map(q => q[0])) - reach) * k), x1 = Math.ceil((Math.max(...P.map(q => q[0])) + reach) * k), y0 = Math.floor((Math.min(...P.map(q => q[1])) - reach) * k), y1 = Math.ceil((Math.max(...P.map(q => q[1])) + reach) * k)
  for (let j = p.both ? y0 : Math.max(0, y0); j <= (p.both ? y1 : Math.min(h - 1, y1)); j++) for (let x = p.round ? x0 : Math.max(0, x0); x <= (p.round ? x1 : Math.min(w - 1, x1)); x++) {
    const u = (x + 0.5) / k, v = (j + 0.5) / k; let best = 1e9, T = 0, D = 0
    for (let s = 0; s + 1 < P.length; s++) { const [ax, ay] = P[s]!, bx = P[s + 1]![0] - ax, by = P[s + 1]![1] - ay, l2 = bx * bx + by * by; if (l2 < 1e-12) continue; const t = clamp(((u - ax) * bx + (v - ay) * by) / l2), qx = u - ax - bx * t, qy = v - ay - by * t, d = Math.hypot(qx, qy); if (d < best) { best = d; T = (at[s]! + Math.sqrt(l2) * t) / long; D = bx * qy - by * qx < 0 ? -d : d } }
    if (best < reach) f((((j % h) + h) % h) * w + (((x % w) + w) % w), T, D)
  }
}

/** A patch of smoke: 1 inside, 0 outside. Its border is soft over a few dots and eaten at by small bites, so it's neither a blend nor a cut. along, across: how big such patches are. more: how much of the paper they cover (0 = half) */
export function smoke(p: Paper, seed: string, along: number, across: number, more: number, soft = 0.1): (u: number, v: number) => number {
  const N = swell(p, seed, along, across), B = swell(p, seed + 'bite', along * 0.16, across * 0.14), S = swell(p, seed + 'soft', along * 0.7, across * 0.7)
  return (u, v) => { const w = soft * (0.45 + 1.2 * clamp(0.5 + S(u, v))); return step(-w, w, N(u, v) + more + 0.2 * B(u, v)) } // the border is sharper here and softer there
}
/** Many small frayed clouds, long and flat, as every calm place needs them. Gives back how much of them lies at a place, 0..1. */
export const flecks = (p: Paper, seed: string, along: number, across: number, from = 0.12, soft = 0.3) => { const N = swell(p, seed, along, across); return (u: number, v: number) => step(from, from + soft, N(u, v)) }
export type { Dab, Dice }
