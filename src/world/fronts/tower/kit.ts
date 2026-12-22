// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// The Radio Tower's own building kit, on top of the shapes in build.ts. One unit is one metre: x along the street, y up, z out towards the reader.
// Every piece has a name, a word for what it is made of, and paper whose u runs along the grain, in metres. That is all the painter and the game's own renderer need.
import { pieces, put, Shape, sweep, boardSec, roundSec, along, curve, line, slab, lathe, rod, bolt, beam, type Piece, type V2, type V3, type Station } from './build'
import { plane, type Plane } from './plane'
import { add, sub, mul, mad, mix, norm, cross, dot, len, clamp, smooth, DEG, TAU, dice, wave } from './math'

/** what a piece is made of */
export type Mat = 'painted plank' | 'bare wood' | 'iron' | 'brass' | 'glass' | 'clear glass' | 'cloth' | 'rope' | 'porcelain' | 'plaster' | 'stone' | 'ivory' | 'leather' | 'paper' | 'feather'
export const matOf = new Map<string, Mat>()
const GRAY: Record<Mat, string> = { 'painted plank': '#8f9aa0', 'bare wood': '#a89a86', iron: '#6f7478', brass: '#b3a270', glass: '#c9d2cf', 'clear glass': '#dfe6e2', cloth: '#7d6f66', rope: '#a39a88', porcelain: '#d9d6cc', plaster: '#c4b9a5', stone: '#8d8a84', ivory: '#ddd3bb', paper: '#d8d0bc', feather: '#d5d6d2', leather: '#80604a' }
/** puts one named piece into the tower */
export function part(name: string, mat: Mat, S: Shape, o: Partial<Piece> = {}): Piece {
  if (matOf.has(name)) throw new Error('two pieces are called ' + name)
  matOf.set(name, mat); return put(name, S, GRAY[mat], { ink: .06, crease: /wood|plank|ivory/.test(mat) ? 38 : 50, ...o })
}
/** the same shape somewhere else; its paper stays as it is */
export const moved = (S: Shape, f: (p: V3) => V3): Shape => { const o = new Shape(); o.p = S.p.map(f); o.uv = S.uv.slice(); o.g = S.g.slice(); return o }
export const turnX = (a: number) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return (p: V3): V3 => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c] }
export const turnY = (a: number) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return (p: V3): V3 => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c] }
export const turnZ = (a: number) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return (p: V3): V3 => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]] }
export const shift = (q: V3) => (p: V3): V3 => add(p, q)
/** one after the other, the first one first */
export const chain = (...f: ((p: V3) => V3)[]) => (p: V3): V3 => f.reduce((q, g) => g(q), p)
/** upright plane facing the reader, `z` in front of the wall; its s is x, its t is y */
export const FACE: Plane = plane([0, 0, 1], 0)
/** upright plane facing right (along the street); s runs away from the reader, t is y */
export const RIGHT: Plane = plane([1, 0, 0], 0)
/** the ground, seen from above: corners are [x, -z], so minus is towards the reader */
export const FLOOR: Plane = { n: [0, 1, 0], o: 0, ex: [1, 0, 0], ey: [0, 0, -1] }
/** a flat shape cut out of thick stuff, seen from the front: corners as [x, y] */
export const cut = (pts: V2[], z0: number, z1: number, bevel = .06, grain = 0) => slab(FACE, pts, z0, z1, bevel, { grain })
/** a smooth closed or open line through points in the plane */
export const bendy = (l: V2[], n = 4, closed = false): V2[] => {
  const out: V2[] = [], N = l.length, g = (i: number): V2 => closed ? l[(i + N) % N] : l[Math.max(0, Math.min(N - 1, i))]
  for (let i = 0; i < (closed ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)) as V2) } }
  if (!closed) out.push(l[N - 1]); return out
}
export const oval = (cx: number, cy: number, rx: number, ry: number, n = 24, a0 = 0, a1 = 360): V2[] => Array.from({ length: a1 - a0 === 360 ? n : n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * DEG; return [cx + Math.sin(a) * rx, cy + Math.cos(a) * ry] })
export { pieces, Shape, sweep, boardSec, roundSec, along, curve, line, slab, lathe, rod, bolt, beam, plane, add, sub, mul, mad, mix, norm, cross, dot, len, clamp, smooth, DEG, TAU, dice, wave, type V2, type V3, type Piece, type Plane, type Station }

/** The tower's own sheet (sheet/tower-sheet.png, 1024 x 512): 5.5 metres wide and 2.75 high, so 186 dots to the metre everywhere. Pieces in this list carry paper in metres ON that sheet, from its upper left corner, v downwards. */
export const SHEET = { wide: 5.5, high: 2.75 }
export const own = new Set<string>()
