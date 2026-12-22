// Letters like a sign painter's: every one is a few strokes of a flat brush that is always held at the same slant. So what goes down gets fat, what goes across stays thin.
// They follow any line: at(x, y) says where a dot lies that is x along the line and y above it, both in metres.
import { Paper, clamp, dice, grit, type Dab, type V2 } from './paper.ts'

/** strokes in a box one letter high, x to the right, y down (0 the top, 1 the line it stands on), and how wide the letter is */
const L: Record<string, [number, V2[][]]> = {
  A: [0.86, [[[0.02, 1], [0.42, 0]], [[0.42, 0], [0.86, 1]], [[0.18, 0.66], [0.68, 0.66]]]],
  B: [0.7, [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.42, 0.01], [0.6, 0.13], [0.58, 0.36], [0.4, 0.47], [0.1, 0.48]], [[0.34, 0.48], [0.6, 0.56], [0.69, 0.74], [0.6, 0.93], [0.4, 1], [0.1, 1]]]],
  C: [0.78, [[[0.74, 0.17], [0.6, 0.03], [0.38, 0], [0.14, 0.16], [0.05, 0.5], [0.14, 0.84], [0.38, 1], [0.62, 0.96], [0.76, 0.8]]]],
  D: [0.84, [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.4, 0.01], [0.7, 0.17], [0.8, 0.5], [0.7, 0.83], [0.4, 0.99], [0.1, 1]]]],
  E: [0.62, [[[0.1, 0], [0.1, 1]], [[0.1, 0.01], [0.58, 0]], [[0.1, 0.49], [0.48, 0.48]], [[0.1, 1], [0.6, 0.99]]]],
  F: [0.58, [[[0.1, 0], [0.1, 1]], [[0.1, 0.01], [0.57, 0]], [[0.1, 0.5], [0.46, 0.49]]]],
  G: [0.84, [[[0.76, 0.16], [0.6, 0.02], [0.38, 0], [0.14, 0.16], [0.05, 0.5], [0.14, 0.84], [0.38, 1], [0.62, 0.97], [0.78, 0.86]], [[0.5, 0.57], [0.79, 0.57]], [[0.78, 0.57], [0.78, 0.97]]]],
  H: [0.82, [[[0.1, 0], [0.1, 1]], [[0.72, 0], [0.72, 1]], [[0.1, 0.5], [0.72, 0.49]]]],
  I: [0.2, [[[0.1, 0], [0.1, 1]]]],
  J: [0.46, [[[0.36, 0], [0.36, 0.72], [0.26, 0.96], [0.04, 0.96]]]],
  K: [0.74, [[[0.1, 0], [0.1, 1]], [[0.68, 0], [0.1, 0.58]], [[0.3, 0.42], [0.72, 1]]]],
  L: [0.6, [[[0.1, 0], [0.1, 1]], [[0.1, 1], [0.58, 0.99]]]],
  M: [1, [[[0.06, 1], [0.15, 0]], [[0.15, 0], [0.5, 0.82]], [[0.5, 0.82], [0.85, 0]], [[0.85, 0], [0.94, 1]]]],
  N: [0.84, [[[0.1, 1], [0.1, 0]], [[0.1, 0], [0.74, 1]], [[0.74, 1], [0.74, 0]]]],
  O: [0.92, [[[0.46, 0], [0.17, 0.13], [0.05, 0.5], [0.17, 0.87], [0.46, 1], [0.75, 0.87], [0.87, 0.5], [0.75, 0.13], [0.46, 0]]]],
  P: [0.68, [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.42, 0.01], [0.64, 0.14], [0.63, 0.41], [0.42, 0.54], [0.1, 0.55]]]],
  Q: [0.92, [[[0.46, 0], [0.17, 0.13], [0.05, 0.5], [0.17, 0.87], [0.46, 1], [0.75, 0.87], [0.87, 0.5], [0.75, 0.13], [0.46, 0]], [[0.52, 0.72], [0.9, 1.1]]]],
  R: [0.74, [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.42, 0.01], [0.63, 0.13], [0.62, 0.4], [0.42, 0.52], [0.1, 0.53]], [[0.38, 0.52], [0.74, 1]]]],
  S: [0.66, [[[0.58, 0.14], [0.4, 0], [0.18, 0.05], [0.08, 0.24], [0.22, 0.42], [0.45, 0.55], [0.6, 0.75], [0.5, 0.95], [0.27, 1], [0.05, 0.86]]]],
  T: [0.74, [[[0.02, 0.01], [0.72, 0]], [[0.37, 0], [0.37, 1]]]],
  U: [0.82, [[[0.1, 0], [0.1, 0.64], [0.2, 0.92], [0.42, 1], [0.62, 0.92], [0.72, 0.64], [0.72, 0]]]],
  V: [0.8, [[[0.02, 0], [0.4, 1]], [[0.4, 1], [0.78, 0]]]],
  W: [1.1, [[[0.02, 0], [0.29, 1]], [[0.29, 1], [0.55, 0.14]], [[0.55, 0.14], [0.81, 1]], [[0.81, 1], [1.08, 0]]]],
  X: [0.76, [[[0.04, 0], [0.72, 1]], [[0.7, 0], [0.04, 1]]]],
  Y: [0.74, [[[0.02, 0], [0.37, 0.52]], [[0.72, 0], [0.37, 0.52]], [[0.37, 0.52], [0.37, 1]]]],
  Z: [0.68, [[[0.06, 0], [0.64, 0]], [[0.64, 0], [0.04, 1]], [[0.04, 1], [0.66, 1]]]],
  '&': [0.86, [[[0.82, 1], [0.24, 0.36], [0.2, 0.12], [0.38, 0], [0.55, 0.1], [0.5, 0.3], [0.14, 0.6], [0.07, 0.84], [0.28, 1], [0.56, 0.92], [0.78, 0.56]]]],
  0: [0.64, [[[0.32, 0], [0.12, 0.14], [0.05, 0.5], [0.12, 0.86], [0.32, 1], [0.52, 0.86], [0.59, 0.5], [0.52, 0.14], [0.32, 0]]]],
  1: [0.36, [[[0.04, 0.2], [0.24, 0]], [[0.24, 0], [0.24, 1]]]],
  2: [0.62, [[[0.06, 0.2], [0.2, 0.02], [0.44, 0.02], [0.56, 0.2], [0.46, 0.46], [0.04, 1]], [[0.04, 1], [0.6, 0.99]]]],
  3: [0.6, [[[0.06, 0.12], [0.26, 0], [0.5, 0.08], [0.52, 0.32], [0.26, 0.46]], [[0.26, 0.46], [0.54, 0.58], [0.54, 0.86], [0.28, 1], [0.04, 0.9]]]],
  4: [0.66, [[[0.42, 0], [0.03, 0.7]], [[0.03, 0.7], [0.64, 0.69]], [[0.45, 0.02], [0.45, 1]]]],
  5: [0.62, [[[0.14, 0], [0.55, 0]], [[0.15, 0], [0.1, 0.43]], [[0.1, 0.43], [0.36, 0.38], [0.57, 0.56], [0.54, 0.86], [0.3, 1], [0.04, 0.9]]]],
  6: [0.62, [[[0.5, 0.03], [0.22, 0.24], [0.07, 0.62], [0.18, 0.94], [0.4, 0.98], [0.56, 0.78], [0.46, 0.54], [0.24, 0.52], [0.08, 0.7]]]],
  7: [0.6, [[[0.04, 0], [0.58, 0]], [[0.58, 0], [0.24, 1]]]],
  8: [0.62, [[[0.31, 0.46], [0.1, 0.32], [0.12, 0.08], [0.32, 0], [0.52, 0.1], [0.51, 0.32], [0.31, 0.46], [0.07, 0.66], [0.09, 0.92], [0.32, 1], [0.55, 0.9], [0.56, 0.66], [0.31, 0.46]]]],
  9: [0.62, [[[0.12, 0.97], [0.4, 0.76], [0.55, 0.38], [0.44, 0.06], [0.22, 0.02], [0.06, 0.22], [0.16, 0.46], [0.38, 0.48], [0.54, 0.3]]]],
  '.': [0.2, [[[0.09, 0.95], [0.11, 0.98]]]], "'": [0.2, [[[0.12, 0], [0.08, 0.22]]]], '!': [0.22, [[[0.11, 0], [0.1, 0.66]], [[0.1, 0.94], [0.11, 0.98]]]], '-': [0.44, [[[0.06, 0.55], [0.38, 0.54]]]], ' ': [0.36, []],
}
export interface Words { /** how high a letter is, metres */ high: number; /** narrow letters: .8 */ narrow?: number; /** room between two, in parts of the height */ gap?: number; /** how fat the brush is, in parts of the height */ fat?: number; /** how thin a stroke can get, in parts of the brush */ thin?: number; seed?: string; rough?: number; keep?: (i: number) => number; a?: number; /** moves the whole word, on the sheet */ off?: V2; shake?: number }
export const wideOf = (text: string, o: Words) => [...text].reduce((s, c, i) => s + (L[c]?.[0] ?? 0.4) * (o.narrow ?? 1) * o.high + (i ? (o.gap ?? 0.13) * o.high : 0), 0)
/** Writes a line, its middle at x = 0. */
export function write(p: Paper, text: string, at: (x: number, y: number) => V2, d: Dab, o: Words): void {
  const r = dice('wr' + (o.seed ?? text)), N = grit('wr' + (o.seed ?? text)), nar = o.narrow ?? 1, fat = (o.fat ?? 0.17) * o.high, slim = (o.thin ?? 0.16) * fat, ro = o.rough ?? 0.0035, S = (24 * Math.PI) / 180, nib: V2 = [Math.cos(S) * fat * 0.5, Math.sin(S) * fat * 0.5], shake = o.shake ?? 0.012, off = o.off ?? [0, 0]
  let x = -wideOf(text, o) / 2
  for (const c of text) {
    const [w, S1] = L[c] ?? L[' ']!, dy = r.s(shake) * o.high, turn = r.s(shake * 1.6), big = 1 + r.s(shake * 1.5)
    const put = (q: V2): V2 => { const a = (q[0] - w / 2) * nar * o.high * big, b = (1 - q[1]) * o.high * big; return [x + (w / 2) * nar * o.high + a * Math.cos(turn) - (b - o.high / 2) * Math.sin(turn), dy + o.high / 2 + (b - o.high / 2) * Math.cos(turn) + a * Math.sin(turn)] }
    // the brush is held at a slant to the letter, so its two ends move with the line the word stands on
    const quads: V2[][] = []
    for (const s of S1) { const P = Paper.flow(s, 7).map(put), e = P.map(([a, b]) => [at(a + nib[0], b + nib[1]), at(a - nib[0], b - nib[1])] as const); for (let i = 0; i + 1 < P.length; i++) quads.push([e[i]![0], e[i + 1]![0], e[i + 1]![1], e[i]![1]].map(q => [q[0] + off[0], q[1] + off[1]] as V2)) }
    fill(p, quads, slim, d, (a, b) => (N(a * 38, b * 38) * 0.7 + N(a * 95 + 7, b * 95) * 0.3) * ro, o.keep, o.a ?? 1)
    x += w * nar * o.high + (o.gap ?? 0.13) * o.high
  }
}
/** All dots that lie in one of these (four corners each), or closer to it than `r`. */
function fill(p: Paper, Q: V2[][], r: number, d: Dab, noise: (x: number, y: number) => number, keep?: (i: number) => number, a = 1) {
  if (!Q.length) return; const all = Q.flat(), R = r + 0.02, x0 = Math.max(0, Math.floor((Math.min(...all.map(q => q[0])) - R) * p.k)), x1 = Math.min(p.w - 1, Math.ceil((Math.max(...all.map(q => q[0])) + R) * p.k)), y0 = Math.max(0, Math.floor((Math.min(...all.map(q => q[1])) - R) * p.k)), y1 = Math.min(p.h - 1, Math.ceil((Math.max(...all.map(q => q[1])) + R) * p.k))
  const E = Q.map(q => { let A = 0; for (let i = 0; i < 4; i++) { const u = q[i]!, v = q[(i + 1) % 4]!; A += u[0] * v[1] - v[0] * u[1] } const c = A < 0 ? [...q].reverse() : q; return c.map((u, i) => { const v = c[(i + 1) % 4]!, dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy); return { u, dx, dy, l } }) })
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    const x = (i + 0.5) / p.k, y = (j + 0.5) / p.k; let far = 1e9
    for (const e of E) { let out = 1e9, on = true; for (const s of e) { const px = x - s.u[0], py = y - s.u[1]; if (s.l > 1e-7 && (s.dx * py - s.dy * px) / s.l < 0) on = false; const t = s.l > 1e-7 ? clamp((px * s.dx + py * s.dy) / (s.l * s.l)) : 0, h = Math.hypot(px - s.dx * t, py - s.dy * t); if (h < out) out = h } const q = on ? -out : out; if (q < far) far = q }
    let m = clamp((r + noise(x, y) - far) * p.k + 0.5) * a; const q = j * p.w + i; if (keep) m *= keep(q); if (m > 0) p.put(q, d, m)
  }
}
