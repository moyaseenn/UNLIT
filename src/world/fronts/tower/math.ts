// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// Small vector sums, a seeded dice and smooth noise. Everything here gives the same answer every time for the same seed.
export type V3 = [number, number, number]
export type V2 = [number, number]
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
/** a + b*k */
export const mad = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2])
export const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** a value told at a few places, straight lines between them */
export const curve = (...p: V2[]) => (x: number) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return mix(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1] }
export const TAU = Math.PI * 2, DEG = Math.PI / 180

export type Rng = (() => number) & { f: (a: number, b: number) => number; s: (a: number) => number; pick: <T>(l: readonly T[]) => T; int: (a: number, b: number) => number }
/** A seeded dice: r() 0..1, r.f(a,b) between, r.s(a) plus or minus a, r.pick(list) */
export function dice(seed: number | string): Rng {
  let h = 1779033703
  for (const c of String(seed)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19 }
  let a = h >>> 0
  const r = (() => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }) as Rng
  r.f = (x, y) => x + (y - x) * r(); r.s = x => (r() * 2 - 1) * x; r.pick = l => l[Math.floor(r() * l.length)]; r.int = (x, y) => Math.floor(r.f(x, y + 1))
  for (let i = 0; i < 4; i++) r()
  return r
}
/** Smooth noise along a line, about -1..1 */
export function wave(seed: number | string) {
  const r = dice('w' + seed), t = Array.from({ length: 256 }, () => r() * 2 - 1)
  return (x: number) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return t[i & 255] * (1 - s) + t[i + 1 & 255] * s }
}
/** Smooth noise over a plane, about -1..1 */
export function field(seed: number | string) {
  const r = dice('f' + seed), t = Array.from({ length: 4096 }, () => r() * 2 - 1), at = (x: number, y: number) => t[(x & 63) + (y & 63) * 64]
  return (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mix(mix(at(i, j), at(i + 1, j), f), mix(at(i, j + 1), at(i + 1, j + 1), f), g) }
}
