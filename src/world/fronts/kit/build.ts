// @ts-nocheck -- see house.ts
/**
 * From a short description (designs.ts) to a whole house. What every house has in common lives here: where its
 * windows may be so that the answers stay readable, which floor sticks out over which, what holds up the ledges.
 * What makes it different is in the description: its outline against the sky first, then walls, wood, roof, and
 * the one thing nobody else has (special, drawn last with the same kit).
 *
 * Nothing that isn't in lot.ts may look like something you can stand on: floors stick out over each other, so no
 * edge looks up, and beams lie flush in the wall and are broken up by posts.
 */
import { FACE, FLOOR, House, OUTLINES, UP, WALLS, WOODS, ROOFS, Z, add, beam, bolt, clamp, cord, curve, cut, dice, fix, lathe, len, loaf, mad, mix, moved, norm, oval, ring, rod, shift, slab, sub, thing, turnY, turnZ, chain, wood, TAU, DEG, cloth, type Pal } from './house'
import { openUmbrella, rivets } from './things'
import type { Front } from '../../front'
import type { Kit } from '../../kit'
import type { V2, V3 } from '../../pen'
import { DOOR } from '../../lot'

export type WallKind = 'boards' | 'plaster' | 'timber' | 'brick' | 'stone' | 'planks' | 'plates' | 'rock'
export type Wall = [WallKind, ...string[]]
export type Outline = 'gable' | 'barrel' | 'bell' | 'steps' | 'witch' | 'twins' | 'slope' | 'gambrel' | 'long'
export interface Design {
  walls: [Wall, Wall, Wall]
  wood: keyof typeof WOODS; wood2?: keyof typeof WOODS; trim: string; roof: keyof typeof ROOFS
  outline: Outline
  /** wall in the gable, if it isn't like the floor below */
  top?: Wall
  /** degrees it leans, metres its walls bulge, metres its floors hang through */
  lean?: number; belly?: number; sag?: number
  shop?: 'big' | 'arches' | 'two' | 'round' | 'gate' | 'none'
  door?: 'arch' | 'square' | 'round' | 'half'
  /** over the door */
  over?: 'arch' | 'double' | 'round' | 'none'
  /** under the high ledge, on the left */
  bay?: 'box' | 'window' | 'round' | 'none'
  mid?: 'two' | 'one' | 'round' | 'none' | 'three'
  high?: 'double' | 'round' | 'arch'
  turret?: 'left' | 'right'; hat?: 'witch' | 'onion' | 'cap' | 'umbrella'
  behind?: number
  chimney?: number[]
  inside?: string[]
  text?: string; signMat?: string
  special?: (h: House, d: Design) => void
}

/** Plates of metal like on a boiler: every second one lies over its neighbours, and rivets hold it along its edges. */
function plates(h: House, x0: number, x1: number, y0: (x: number) => number, y1: (x: number) => number, z: number, c: string[]): void {
  const n = Math.round((x1 - x0) / 2.1), w = (x1 - x0) / n
  for (let i = 0; i < n; i++) { const a = x0 + i * w - (i % 2 ? 0.06 : 0), b = x0 + (i + 1) * w + (i % 2 ? 0.06 : 0), lo = y0((a + b) / 2), hi = y1((a + b) / 2), f = z + (i % 2 ? 0.035 : 0), nails: V2[] = []
    h.put([`${c[i % c.length]} skin`, { wear: 0.8, lines: 0.4, ink: 1.4 }], cut([[a, lo], [b, lo], [b, hi], [a, hi]], z - 0.12, f, 0.02), { name: 'plate', crease: 40 })
    const m = Math.round((hi - lo) / 0.45); if (i % 2) for (let j = 0; j <= m; j++) for (const x of [a + 0.12, b - 0.12]) nails.push([x, mix(lo + 0.14, hi - 0.14, j / m)]); const q = Math.round((b - a) / 0.45); for (let j = 1; j < q; j++) for (const y of [lo + 0.14, hi - 0.14]) nails.push([mix(a + 0.12, b - 0.12, j / q), y])
    // the nails come when the windows are there. Rust runs down from two or three of them, as on a boiler that has stood in the salt wind
    h.after.push(() => { const free = nails.filter(([x, y]) => !h.holes.some(([a, b, c, d]) => x > a - 0.1 && x < b + 0.1 && y > c - 0.1 && y < d + 0.1)); if (!free.length) return
      h.put([`${c[i % c.length]} skin`, { wear: 0.4, lines: 0.3, ink: 1 }], rivets(free, f, 0.05), { name: 'rivets', crease: 60 })
      const rust = free.filter(([, y]) => y > hi - 0.3 || h.r() < 0.12).filter(() => h.r() < 0.4).slice(0, 3).map(([x, y]) => ({ at: h.lean([x, y - 0.03, f + 0.004]), size: h.r.f(0.7, 1.3), flip: h.r() < 0.5, name: h.r() < 0.5 ? 'rust' as const : 'rust2' as const })); h.then(m => { for (const q of rust) m.mark(q.name, q.at, q) }) }) }
}
/** The wall of the well itself, cut straight by whoever dug the room behind it: big crooked stones without mortar, no two alike, every row shifted against the one below, and the joints between them black. */
function rock(h: House, x0: number, x1: number, lo: (x: number) => number, hi: (x: number) => number, z: number, c: string[]): void {
  const r = h.r, tall = Math.max(...Array.from({ length: 17 }, (_, i) => { const x = mix(x0, x1, i / 16); return hi(x) - lo(x) })), rows = Math.max(1, Math.round(tall / 0.88)), w0 = dice(h.id + 'rock' + x0 + tall)() * 9, g = 0.022
  /** the joint under row j. The first is the floor, the last one the edge of the wall, and in between they're as crooked as the stones they had */
  const line = (j: number, x: number): number => (j >= rows ? hi(x) : lo(x) + (tall * j) / rows + (j ? 0.13 * Math.sin(x * 1.1 + j * 2.4 + w0) + 0.05 * Math.sin(x * 3.1 + j * 5 + w0) : 0))
  const rim = Array.from({ length: 33 }, (_, i) => mix(x0, x1, i / 32)); h.put(['soot plain', { ink: 0 }], cut([...rim.map((x): V2 => [x, lo(x)]), ...rim.reverse().map((x): V2 => [x, hi(x)])], z - 0.12, z - 0.09, 0), { name: 'joint' })
  for (let j = 0; j < rows; j++) {
    const n = Math.max(2, Math.round((x1 - x0) / r.f(1.15, 1.6))), at = Array.from({ length: n + 1 }, (_, i): V2 => { if (i === 0 || i === n) return i ? [x1, x1] : [x0, x0]; const x = mix(x0, x1, (i + (j % 2 ? 0.22 : -0.22)) / n) + r.s(0.12); return [x + r.s(0.1), x + r.s(0.1)] })
    for (let i = 0; i < n; i++) {
      const [a, d] = at[i]!, [b, e] = at[i + 1]!, mat = c[(i * 2 + j * 3 + Math.floor(r() * 2)) % c.length], out = r.f(-0.05, 0.015)
      // where the edge of a gable runs through a stone, somebody cut it along there
      const over = [0, 0.25, 0.5, 0.75, 1].some(t => { const x = mix(d, e, t); return hi(x) < line(j + 1, x) }), m = over ? 9 : 2, low: V2[] = [], top: V2[] = []
      for (let q = 0; q <= m; q++) { const xb = mix(a + g, b - g, q / m), xt = mix(d + g, e - g, q / m), yb = line(j, xb) + g, yt = Math.min(line(j + 1, xt), hi(xt)) - g; if (yt - yb < 0.09) continue; low.push([xb, yb]); top.unshift([xt, yt]) }
      if (low.length > 1 && low[low.length - 1]![0] - low[0]![0] > 0.12) h.put([`${mat} stone`, { ink: 1.5, wear: 0.7, lines: 0.6 }], cut([...low, ...top], z - 0.11, z + out, over ? 0.025 : 0.045), { name: 'rock', crease: 38 })
    }
  }
}
/** One floor of wall, from x0 to x1, y0 to y1, front at z. */
export function wall(h: House, w: Wall, x0: number, x1: number, y0: number | ((x: number) => number), y1: number | ((x: number) => number), z: number): void {
  const [kind, ...c] = w, lo = typeof y0 === 'number' ? () => y0 : y0, hi = typeof y1 === 'number' ? () => y1 : y1
  if (kind === 'boards') { h.boards(x0, x1, y0, y1, z, c); return }
  if (kind === 'plates') { plates(h, x0, x1, lo, hi, z, c); return }
  if (kind === 'rock') { rock(h, x0, x1, lo, hi, z, c); return }
  const n = typeof y1 === 'number' && typeof y0 === 'number' ? 1 : 16, xs = Array.from({ length: n + 1 }, (_, i) => mix(x0, x1, i / n)), pts: V2[] = [...xs.map((x): V2 => [x, lo(x)]), ...xs.reverse().map((x): V2 => [x, hi(x)])]
  if (kind === 'planks') h.put([`${c[0]} boards`, { wear: 0.6, lines: 0.5, ink: 1.4 }], cut(pts, z - 0.12, z, 0.02), { name: 'wall' })
  else if (kind === 'brick') h.put([`${c[0]} brick`, { wear: 0.6, lines: 0.6, ink: 1.4 }], cut(pts, z - 0.12, z, 0.02), { name: 'wall' })
  else if (kind === 'stone') h.put([`${c[0]} blocks`, { wear: 0.6, lines: 0.6, ink: 1.4 }], cut(pts, z - 0.12, z, 0.02), { name: 'wall' })
  else h.plaster(pts, z, c[0]!)
}
/** Upright and slanted timbers over plaster: posts where they are asked for, braces between some of them. */
export function frame(h: House, xs: number[], y0: number, y1: number, z: number, o: { brace?: [number, number][]; w?: number; rail?: number; mat?: string } = {}): void {
  const w = o.w ?? 0.36
  for (const x of xs) h.timber([x, y0], [x + h.r.s(0.05), y1], { z: z + 0.1, w: w * h.r.f(0.92, 1.12), d: 0.2, mat: o.mat, ink: 1.7 })
  for (const [a, b] of o.brace ?? []) h.timber([a, y0 + 0.2], [b, y1 - 0.2], { z: z + 0.07, w: w * 0.86, d: 0.16, bow: [(b > a ? 1 : -1) * 0.12, -0.1], mat: o.mat, ink: 1.6 })
}

/** The line of a roof as you see it from the street: from the left eave over the top to the right one, t 0..1. */
type Line = (t: number) => V2
const through = (pts: V2[]): Line => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1])); const all = L[L.length - 1]!; return t => { const s = clamp(t) * all; let i = 1; while (i < pts.length - 1 && L[i]! < s) i++; const q = clamp((s - L[i - 1]!) / (L[i]! - L[i - 1]!)); return [mix(pts[i - 1]![0], pts[i]![0], q), mix(pts[i - 1]![1], pts[i]![1], q)] } }
/** A slope that hangs through in the middle and turns up at the eaves, like an old roof. */
const slope = (a: V2, b: V2, sag: number, flare = 0.2, n = 7): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * Math.sin(t * Math.PI) + flare * (1 - t) ** 3 * 0.6] })
/** inner: at that end (-1 left, 1 right) the next roof begins, so there are no eaves and both lines run down into one valley */
export function lineOf(k: Outline, x0: number, x1: number, y: number, top: number, r: { s: (a: number) => number }, inner = 0): { line: Line; pointed: boolean } {
  const o = 0.55, m = (x0 + x1) / 2, low = y - 0.5 + (o * (top - y + 0.5)) / ((x1 - x0) / 2 + o) - 0.1, a: V2 = inner < 0 ? [x0, low] : [x0 - o, y - 0.5], b: V2 = inner > 0 ? [x1, low] : [x1 + o, y - 0.5 + r.s(0.12)], c: V2 = [m + r.s(0.1), top], both = (l: V2[], q: V2[]): Line => { const L = through(l), R = through(q); return t => (t <= 0.5 ? L(t * 2) : R(2 - t * 2)) }
  if (k === 'barrel') { const w = (x1 - x0) / 2 + 0.42, arc = (s: number) => Array.from({ length: 10 }, (_, i): V2 => { const q = (Math.PI / 2) * (i / 9); return [m + s * Math.cos(q) * w, y - 0.45 + Math.sin(q) ** 0.82 * (top - y + 0.45)] }); return { line: both(arc(-1), arc(1)), pointed: false } }
  if (k === 'bell') { const h = (s: number): V2[] => { const e = s < 0 ? x0 : x1; return [[e + s * o, y - 0.5], [e + s * 0.1, y - 0.12], [e - s * 0.9, y + 0.3], [e - s * 1.7, y + 1.2], [e - s * 2.3, y + 2.35], [e - s * 3.3, top - 0.62], [m + s * 0.7, top - 0.1], [m, top]] }; return { line: both(h(-1), h(1)), pointed: false } }
  if (k === 'gambrel') { const q: V2 = [x0 + 1.15, mix(y, top, 0.62)], p: V2 = [x1 - 1.15, mix(y, top, 0.58)]; return { line: both([...slope(a, q, -0.06, 0.3, 4), ...slope(q, c, 0.08, 0, 3).slice(1)], [...slope(b, p, -0.06, 0.3, 4), ...slope(p, c, 0.08, 0, 3).slice(1)]), pointed: true } }
  if (k === 'slope') return { line: both(slope(a, [0.5, top], 0.2, 0.25), slope([x1 + 0.45, 7.0], [0.5, top], 0.35, 0.4)), pointed: true }
  const sag = k === 'witch' ? 0.62 : 0.26
  return { line: both(slope(a, c, sag, 0.25), slope(b, c, sag, 0.25)), pointed: true }
}
/** How high the line runs above x (the highest place, if it passes there twice). */
export const under = (line: Line, off = 0.1) => { const p = Array.from({ length: 81 }, (_, i) => line(i / 80)); return (x: number): number => { let y = -1e9; for (let i = 0; i < 80; i++) { const [a, b] = p[i]!, [c, d] = p[i + 1]!; if ((x - a) * (x - c) <= 0 && a !== c) y = Math.max(y, mix(b, d, (x - a) / (c - a))) } return y - off } }

/** A roof whose end looks at the street: the wall below its line, a fat bent board along it, and layers of roof on top, thick enough to see each one. */
export function crown(h: House, k: Outline, w: Wall, x0: number, x1: number, y: number, top: number, z: number, o: { deep?: number; barge?: string; wall?: boolean; inner?: -1 | 1 } = {}): (x: number) => number {
  const r = h.r, { line, pointed } = lineOf(k, x0, x1, y, top, r, o.inner), U = under(line, 0.2), mats = h.pal.roof, deep = o.deep ?? 3.6
  if (o.wall !== false) wall(h, w, x0, x1, y, U, z)
  // the board under the roof's edge
  const parts = pointed ? 2 : 4
  for (let i = 0; i < parts; i++) { const a = i / parts + (i ? 0.004 : 0), b = (i + 1) / parts - 0.004, m = 5
    h.put([`${o.barge ?? h.pal.wood2 ?? h.pal.wood} planks`, { wear: 0.3, lines: 0.42, ink: 2 }], wood(Array.from({ length: m + 1 }, (_, j): V3 => { const t = mix(a, b, j / m), p = line(t), e = line(Math.min(1, t + 0.01)), d = line(Math.max(0, t - 0.01)), N = norm([-(e[1] - d[1]), e[0] - d[0], 0]); return [p[0] - N[0] * 0.2, p[1] - N[1] * 0.2, z + 0.12] }), 0.42, 0.2, Z, { seed: `${h.id}g${i}`, m: 1, edge: 0.06, chip: 0.05, crooked: 0.02, belly: 0.015 }), { crease: 38, name: 'barge' }) }
  // the roof itself, laid from the eaves up: every layer lies on the one below it and lifts its lower end
  for (const side of [-1, 1]) { let run = 0; for (let i = 0; i < 12; i++) { const p = line((i / 24) * -side + (side < 0 ? 0 : 1)), q = line(((i + 1) / 24) * -side + (side < 0 ? 0 : 1)); run += Math.hypot(p[0] - q[0], p[1] - q[1]) } const half = Math.max(3, Math.round(run / 1.02)); for (let j = 0; j < half; j++) {
    const t = (q: number) => (side < 0 ? q : 1 - q), t0 = (j / half) * 0.5 - (j ? 0.012 : 0), t1 = Math.min(0.5, ((j + 1) / half) * 0.5 + 0.022), P = line(t(t0)), Q = line(t(t1)), M = line(t((t0 + t1) / 2)), d = norm([Q[0] - P[0], Q[1] - P[1], 0]), N: V3 = side < 0 ? [-d[1], d[0], 0] : [d[1], -d[0], 0]
    const cutz = [z + 0.24 + r.f(0, 0.04), z - 0.6 + r.s(0.2), z - 1.6 + r.s(0.3), z - deep], th = 0.15
    for (let c = 0; c < 3; c++) { const lift = 0.14 + r.f(-0.02, 0.05), a: V3 = [P[0] + N[0] * lift, P[1] + N[1] * lift, 0], b: V3 = [Q[0] + N[0] * 0.05, Q[1] + N[1] * 0.05, 0], m: V3 = [M[0] + N[0] * (lift * 0.5 + 0.05), M[1] + N[1] * (lift * 0.5 + 0.05), 0], zz = (cutz[c]! + cutz[c + 1]!) / 2, wd = cutz[c]! - cutz[c + 1]! - 0.012
      h.put([`${r.pick(mats)} board`, { wear: r.f(0.5, 1.1), lines: 0.5, ink: c ? 1.2 : 1.7 }], wood([[a[0], a[1], zz], [m[0], m[1], zz], [b[0], b[1], zz]], wd, th, N, { seed: `${h.id}${side}${j}${c}`, m: c ? 1 : 2, edge: 0.04, chip: 0.05, crooked: 0.012, belly: 0 }), { crease: 38, name: 'roof' }) }
  } }
  // what closes it at the top
  if (pointed) { const p = line(0.5); h.put([`${mats[1]} board`, { wear: 0.8, lines: 0.5, ink: 1.8 }], wood([[p[0], p[1] + 0.2, z + 0.29], [p[0], p[1] + 0.2, z - 0.8], [p[0], p[1] + 0.16, z - deep]], 0.5, 0.2, UP, { seed: `${h.id}ridge`, m: 2, edge: 0.07, chip: 0.05 }), { crease: 38, name: 'roof' }) }
  // wherever a roof is nearly level somebody will want to stand on it, and may (it holds from the moment the roof is lit)
  const N = 48; let from: V2 | undefined; for (let i = 0; i <= N; i++) { const p = h.lean([...line(i / N), 0]), q = h.lean([...line(Math.min(1, (i + 1) / N)), 0]), flat = i < N && Math.abs(q[1] - p[1]) < Math.abs(q[0] - p[0]) * 0.36 && (p[1] > y + 0.4 || Math.abs(p[0] + q[0]) > 6.3); if (flat && !from) from = [p[0], p[1]]; const high = p[1] + (pointed ? 0.3 : 0.24); if (from && (!flat || p[0] - from[0] > 0.6)) { if (p[0] - from[0] > 0.05) h.holds.push([from[0], p[0], Math.max(from[1] + (pointed ? 0.3 : 0.24), high)]); from = flat ? [p[0], p[1]] : undefined } }
  // the dark behind it, so nobody looks through between the layers
  h.put(['dark planks', { ink: 0 }], cloth((u, v) => { const p = line(u); return [p[0] * 0.985, p[1] - 0.06, mix(z + 0.1, z - deep, v)] }, 16, 1, 0.04, [12, deep]), { name: 'under' })
  return U
}
/** A roof whose long side looks at the street: big shingles, the ridge a little low in the middle. */
export function longRoof(h: House, x0: number, x1: number, y: number, top: number, z: number, o: { cols?: number; rows?: number; back?: number; hip?: number; skip?: (u: number, v: number) => boolean; /** from where to where one can see the eaves: a turret hides the rest, and nobody stands on what nobody sees */ free?: [number, number] } = {}): (u: number, v: number) => V3 {
  const r = h.r, sag = r.f(0.16, 0.32), hip = o.hip ?? 0.9, back = o.back ?? -2.6, P = (u: number, v: number): V3 => { const q = 1 - (1 - v) ** 1.0, x = mix(x0 - 0.42 + hip * v, x1 + 0.42 - hip * v, u); return [x, mix(y, top, q) - sag * Math.sin(u * Math.PI) * v + 0.14 * (1 - v) ** 4, mix(z + 0.42, back, v) - 0.12 * Math.sin(v * Math.PI)] }
  h.under(P, 'dark', 8, 3, 0.05); h.shingles(P, o.cols ?? 12, o.rows ?? 6, { skip: o.skip, t: 0.12 })
  const m = 7; for (let i = 0; i < m; i++) { const a = P(i / m, 1), b = P((i + 1) / m, 1), j = r.f(0.0, 0.05); h.put([`${r.pick(h.pal.roof)} board`, { wear: 0.8, lines: 0.5, ink: 1.6 }], wood([[a[0] - 0.08, a[1] + 0.06 + j, a[2]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.08 + j, a[2]], [b[0] + 0.04, b[1] + 0.03, b[2]]], 0.46, 0.2, [0, 0.75, 0.66], { seed: `${h.id}r${i}`, m: 1, edge: 0.07 }), { crease: 38, name: 'roof' }) }
  // the eaves are wide enough for two feet
  for (let i = 0; i < 12; i++) { const a = h.lean(P(i / 12, 0)), b = h.lean(P((i + 1) / 12, 0)), m0 = Math.max(a[0], o.free?.[0] ?? -99), m1 = Math.min(b[0], o.free?.[1] ?? 99); if (m1 - m0 > 0.05) h.holds.push([m0, m1, (a[1] + b[1]) / 2 + 0.13]) }
  // its ends
  for (const s of [-1, 1]) { const e = s < 0 ? 0 : 1, a = P(e, 0), b = P(e, 1); h.put([`${h.pal.wood} planks`, { wear: 0.4, ink: 1.8 }], wood([[a[0] + s * 0.05, a[1] - 0.05, a[2] + 0.05], [(a[0] + b[0]) / 2 + s * 0.05, (a[1] + b[1]) / 2 - 0.02, (a[2] + b[2]) / 2], [b[0] + s * 0.05, b[1] + 0.05, b[2]]], 0.3, 0.2, norm([s, 0.4, 0.4]), { seed: `${h.id}e${s}`, m: 1, edge: 0.05 }), { crease: 38, name: 'barge' }) }
  return P
}
/** A little house that looks out of a roof. */
export function dormer(h: House, x: number, y: number, z: number, w: number, hi: number, o: { round?: boolean; inside?: string[]; wall?: string; lamp?: boolean } = {}): void {
  const r = h.r, a = x - w / 2, b = x + w / 2, mat = o.wall ?? h.pal.trim, s = r.s(0.05)
  h.plaster([[a, y], [b, y], [b + s, y + hi], [x + s, y + hi + (o.round ? 0.2 : w * 0.42)], [a + s, y + hi]], z, mat, { t: 0.1 })
  for (const k of [-1, 1]) h.put([`${mat} planks`, { ink: 1 }], cut([[0, 0], [1.6, 0], [1.6, hi], [0, hi]], 0, 0.06, 0).p.length ? moved(cut([[0, 0], [1.5, 0.0], [1.5, hi], [0, hi]], -0.05, 0, 0.0), (p): V3 => [x + k * (w / 2 - 0.02) + s * (p[1] / hi), y + p[1], z - p[0]]) : cut([[0, 0], [1, 0], [0, 1]], 0, 0.1), { name: 'cheek', twoSided: true })
  h.window(x + s * 0.5, y + hi * 0.2, w * 0.5, hi * (o.round ? 0.62 : 0.72), { z, kind: o.round ? 'round' : 'square', fat: 0.15, inside: o.inside, lamp: o.lamp === false ? false : 2.1, sill: !o.round })
  const T = o.round ? through(Array.from({ length: 9 }, (_, i): V2 => { const q = Math.PI * (1 - i / 8); return [x + s + Math.cos(q) * (w / 2 + 0.22), y + hi - 0.12 + Math.sin(q) * 0.62] })) : through([...slope([a - 0.28, y + hi - 0.18], [x + s, y + hi + w * 0.52], 0.05, 0.12, 3), ...slope([b + 0.28, y + hi - 0.18], [x + s, y + hi + w * 0.52], 0.05, 0.12, 3).reverse().slice(1)])
  const n = 3; for (const side of [0, 1]) for (let j = 0; j < n; j++) { const t0 = (j / n) * 0.5, t1 = Math.min(0.5, ((j + 1) / n) * 0.5 + 0.03), p = T(side ? 1 - t0 : t0), q = T(side ? 1 - t1 : t1), d = norm([q[0] - p[0], q[1] - p[1], 0]), N: V3 = side ? [d[1], -d[0], 0] : [-d[1], d[0], 0]; h.put([`${r.pick(h.pal.roof)} board`, { wear: 0.8, lines: 0.5, ink: 1.5 }], wood([[p[0] + N[0] * 0.13, p[1] + N[1] * 0.13, z - 0.55], [q[0] + N[0] * 0.05, q[1] + N[1] * 0.05, z - 0.55]], 1.85, 0.12, N, { seed: `${h.id}dm${x}${side}${j}`, m: 1, edge: 0.035, n: 1 }), { crease: 38, name: 'roof' }) }
}
/** A round tower room on a corner, with a hat. */
export function turret(h: House, x: number, z: number, R: number, y0: number, y1: number, o: { hat?: number; kind?: 'witch' | 'onion' | 'cap' | 'umbrella'; wall?: string; windows?: number[]; bend?: number } = {}): void {
  h.bars.push([x - R - 0.15, x + R + 0.15, y0 - 0.6, y1 + 0.5]) // the eaves run past in front of it, and so does she
  const r = h.r, wallMat = o.wall ?? h.pal.trim, n = 9
  for (let i = 0; i < n; i++) { const a0 = -100 + (i * 200) / n, a1 = -100 + ((i + 1) * 200) / n, am = ((a0 + a1) / 2) * DEG, half = R * Math.sin(((a1 - a0) / 2) * DEG) + 0.01; h.put([`${wallMat} board`, { wear: r.f(0.6, 1.3), lines: 0.4, ink: 1.1 }], moved(cut([[-half, y0 - r.f(0, 0.08)], [half, y0 - r.f(0, 0.08)], [half * 1.04, y1], [-half * 1.04, y1]], -0.08, r.f(0, 0.025), 0.02, 90), chain((p): V3 => [p[0], p[1], p[2] + R * Math.cos(((a1 - a0) / 2) * DEG)], turnY(am / DEG), shift([x, 0, z]))), { crease: 38, name: 'board' }) }
  // the cone it stands on, down to the wall
  h.put([`${h.pal.wood} planks`, { ink: 1.8, wear: 0.3 }], lathe([[R * 0.12, y0 - R * 1.15], [R * 0.52, y0 - R * 0.72], [R * 0.95, y0 - 0.26], [R + 0.07, y0 - 0.14], [R + 0.08, y0 - 0.02], [R - 0.05, y0 + 0.0]], 14, 0, x, z), { crease: 40, name: 'corbel' })
  for (const a of o.windows ?? [0]) { const F = chain(turnY(a), shift([x, 0, z])), at = (S) => moved(S, F), f = R + 0.02, w = 0.62, y = mix(y0, y1, 0.22), hh = (y1 - y0) * 0.56
    h.put([`${h.pal.glass ?? 'glass'} skin`, { lines: 0, ink: 0.6 }], at(cut([[-w / 2, y], [w / 2, y], [w / 2, y + hh], [-w / 2, y + hh]], f, f + 0.04, 0)), { name: 'pane' })
    for (const q of [[[-w / 2 - 0.08, y - 0.02], [-w / 2 - 0.08, y + hh]], [[w / 2 + 0.08, y - 0.02], [w / 2 + 0.08, y + hh]]]) h.put([`${h.pal.wood2 ?? h.pal.wood} planks`, { ink: 1.5 }], at(beam([q[0]![0], q[0]![1], f + 0.05], [q[1]![0], q[1]![1], f + 0.05], 0.17, 0.2, Z, { bevel: 0.03 })), { crease: 38, name: 'bar' })
    h.put([`${h.pal.wood2 ?? h.pal.wood} planks`, { ink: 1.5 }], at(beam([-w / 2 - 0.24, y + hh + 0.08, f + 0.06], [w / 2 + 0.24, y + hh + 0.1, f + 0.06], 0.2, 0.24, Z, { bevel: 0.03 })), { crease: 38, name: 'bar' })
    h.put([`${h.pal.wood2 ?? h.pal.wood} planks`, { ink: 1 }], at(beam([0, y, f + 0.05], [0, y + hh, f + 0.05], 0.07, 0.07, Z, { bevel: 0.015 })), { crease: 38, name: 'bar' }) }
  const a = (o.windows ?? [0])[0]! * DEG; h.lamp(x + Math.sin(a) * (R + 0.9), mix(y0, y1, 0.5), z + Math.cos(a) * (R + 0.9), 2.6)
  h.put([`${h.pal.wood} planks`, { ink: 1.7 }], lathe([[R - 0.02, y1 - 0.16], [R + 0.16, y1 - 0.12], [R + 0.2, y1 + 0.04], [R - 0.02, y1 + 0.06]], 16, 0, x, z), { crease: 40, name: 'corbel' })
  if (o.kind === 'umbrella') { openUmbrella(h, x, y1 + 0.16, z, 1.95, 1.5, x > 0 ? -7 : 7); return }
  const kind = o.kind ?? 'witch', H = o.hat ?? R * (kind === 'witch' ? 2.6 : kind === 'onion' ? 2.3 : 1.5), b = kind === 'witch' ? (o.bend ?? 0.35) : 0; h.hat(x, z, kind === 'onion' ? [[R + 0.3, y1], [R * 1.16, y1 + H * 0.16], [R * 1.1, y1 + H * 0.36], [R * 0.76, y1 + H * 0.56], [R * 0.3, y1 + H * 0.74], [0.04, y1 + H * 1.05]] : kind === 'cap' ? [[R + 0.45, y1], [R * 0.95, y1 + H * 0.34], [R * 0.6, y1 + H * 0.68], [0.05, y1 + H * 1.05]] : [[R + 0.42, y1], [R * 0.98, y1 + H * 0.2], [R * 0.68, y1 + H * 0.42], [R * 0.42, y1 + H * 0.66], [R * 0.18, y1 + H * 0.88], [0.03, y1 + H * 1.05]], { bend: [b, -0.05], teeth: 0.05, flare: kind === 'onion' ? 0.02 : 0.08 })
  const brim = h.lean([x, y1, z]); for (let i = 0, w = (R + 0.3) / 2.5; i < 5; i++) h.holds.push([brim[0] - R - 0.3 + i * w, brim[0] - R - 0.3 + (i + 1) * w, y1 + 0.03]) // (in five pieces, because it's round: every piece lies at its own depth)
  if (kind === 'onion') h.holds.push([brim[0] - R * 1.1, brim[0] + R * 1.1, y1 + H * 0.16 + 0.03])
  h.put(['brass metal', { wear: 0.3, ink: 1.4 }], lathe([[0.02, y1 + H * 1.0], [0.05, y1 + H * 1.05], [0.11, y1 + H * 1.05 + 0.1], [0.04, y1 + H * 1.05 + 0.2], [0.01, y1 + H * 1.05 + 0.42]], 8, 0, x + b, z), { crease: 70, name: 'tip' })
}

/** A gable that goes up in steps, with a flat stone on each. A step is a step: every one of them holds, once the roof is lit. */
export function steps(h: House, w: Wall, x0: number, x1: number, y: number, top: number, z: number, n = 4): void {
  const r = h.r, W = (x1 - x0) / 2 - 0.85, xs = Array.from({ length: n + 1 }, (_, i) => (i === n ? 0.85 : (x1 - x0) / 2 - (W * i) / n)), ys = Array.from({ length: n + 1 }, (_, i) => mix(y, top, i / n) + (i && i < n ? r.s(0.06) : 0)), pts: V2[] = []
  for (let i = 0; i < n; i++) pts.push([xs[i]!, ys[i]!], [xs[i]!, ys[i + 1]!])
  wall(h, [w[0] === 'boards' || w[0] === 'timber' ? 'plaster' : w[0], ...w.slice(1)] as Wall, -xs[0]!, xs[0]!, y, x => { let k = 0; while (k < n - 1 && Math.abs(x) < xs[k + 1]! + 1e-6) k++; return ys[k + 1]! }, z)
  void pts
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const a = xs[i]!, b = xs[i + 1]!, t = ys[i + 1]!; if (i === n - 1) break
    h.put(['#8f8465 stone', { ink: 1.8, wear: 0.6, lines: 0.5, holds: 'lit' }], loaf(FLOOR, [[s * (a + 0.1), -(z + 0.14)], [s * (b - 0.06), -(z + 0.14)], [s * (b - 0.06), -(z - 0.55)], [s * (a + 0.1), -(z - 0.55)]], t - 0.02, t + 0.17, 0.05, { steps: 1 }), { still: true, crease: 40, name: 'step' })
    h.holds.push([Math.min(s * (a + 0.1), s * (b - 0.06)), Math.max(s * (a + 0.1), s * (b - 0.06)), t + 0.17])
  }
  crown(h, 'gable', w, x0 + 0.5, x1 - 0.5, y - 0.1, top - 0.75, z - 1.0, { wall: false, deep: 2.4 })
}

const HOME = ['cat', 'plant', 'books', 'lamp', 'clock', 'curtain', 'sleeper', 'hat', 'cups', 'ship', 'globe', 'shelf', 'woman', 'jars']
/** A house, a floor at a time. */
export function* build(id: string, name: string, d: Design, mirrored = false): Generator<void, House> {
  const pal: Pal = { wood: WOODS[d.wood], wood2: d.wood2 ? WOODS[d.wood2] : undefined, trim: WALLS[d.trim] ?? d.trim, roof: ROOFS[d.roof] }, r0 = dice(id + 'bend')
  const h = new House(id, pal, { lean: d.lean ?? r0.pick([-1, 1]) * r0.f(1.7, 2.9), belly: d.belly ?? r0.pick([1, 1, -1]) * r0.f(0.1, 0.24), sag: d.sag ?? r0.f(0.12, 0.3) }), r = h.r; h.mirrored = mirrored
  const paints = (w: Wall): Wall => [w[0], ...w.slice(1).map(c => WALLS[c] ?? WOODS[c] ?? c)] as Wall, W = d.walls.map(paints)
  // nothing stands in two windows of one house: first what belongs to the trade, then what people have at home
  const trade = [...(d.inside ?? [])], home = HOME.filter(q => !trade.includes(q)).sort(() => r() - 0.5), next = (): string[] => { const q = trade.shift() ?? home.shift(); return q && OUTLINES[q] ? [q] : [] }, athome = (): string[] => { const q = home.shift() ?? trade.shift(); return q ? [q] : [] }
  const [z0, z1, z2] = [0, 0.24, 0.4], z3 = z2 + 0.03, y2 = d.outline === 'long' ? 10.3 : d.outline === 'steps' ? 9.9 : r.f(9.35, 9.85)
  /** one floor sticks out over the other: the plate on top of the lower wall, the ends of the beams on it, and on them the lowest beam of the upper wall. Its shadow lies on the wall below. */
  const jetty = (a: number, b: number, y: number, za: number, zb: number) => { h.shade(a, b, y - 0.3, za + 0.11, 0.75); h.timber([a, y - 0.48], [b, y - 0.48 + r.s(0.03)], { z: za + 0.1, w: 0.3, d: 0.24, n: 4, ink: 1.6 }); h.teeth(a + 0.4, b - 0.35, y - 0.075, zb, { out: 0.14, s: 0.26, every: 0.82 }); h.timber([a - 0.05, y + 0.2], [b + 0.05, y + 0.2 + r.s(0.04)], { z: zb + 0.06, w: 0.36, d: 0.24, n: 4 }) }
  // ---- the street floor
  const fh = r.f(0.5, 0.85); wall(h, W[0]!, -5.08, 5.08, 0.1, 3.5, z0); if (d.shop === 'gate') { h.foot(-5.25, -4.2, fh); h.foot(-4.2, -0.8, 0.07); h.foot(-0.8, 2.5, fh) } else h.foot(-5.25, 2.5, fh); h.foot(4.38, 5.25, fh) // (a gate that carts go through has only a low sill)
  for (const s of [-1, 1]) { h.side(s * 5.08, 0, 3.5, z0, [`${W[0]![1]} ${W[0]![0] === 'brick' ? 'brick' : 'plaster'}`, { ink: 1.2 }]); h.side(s * 5.1, 3.5, 7.1, z1, [`${W[1]![1]} plaster`, { ink: 1.2 }]); if (d.outline !== 'slope' || s < 0) h.side(s * 5.12, 7.1, y2, z2, [`${W[2]![1]} plaster`, { ink: 1.2 }]) }
  h.timber([-4.93, 0.1], [-4.9, 3.2], { z: 0.17, w: 0.5, d: 0.3 }); h.timber([4.95, 0.1], [4.92, 3.3], { z: 0.17, w: 0.42, d: 0.3 })
  h.shade(1.7, 5.15, 3.3, z0 + 0.02, 1.1)
  jetty(-5.1, 1.62, 3.48, z0, z1)
  const shop = d.shop ?? 'big'
  if (shop === 'big') { const a = -4.1, b = 0.75, y = 0.98, hh = 1.66, z = 0.03, n = 3; h.window((a + b) / 2, y, b - a, hh, { z, fat: 0.25, bars: 'none', lamp: false }); for (let i = 1; i < n; i++) { const x = mix(a, b, i / n); h.timber([x, y], [x + r.s(0.03), y + hh], { z: z + 0.11, w: 0.16, d: 0.12, ink: 1.3, n: 2, mat: pal.wood2 }) } h.timber([a, y + hh * 0.74], [b, y + hh * 0.74 + r.s(0.03)], { z: z + 0.1, w: 0.12, d: 0.1, ink: 1.2, n: 2, mat: pal.wood2 })
    for (let i = 0; i < 3; i++) { const x = mix(a, b, (i + 0.5) / n), q = next()[0]; if (q) thing(q, x, y, (b - a) / n - 0.1, q === 'lamp' ? hh : hh * 0.78, mirrored).forEach(([m, l], j) => h.put([`${m} plain`, { ink: 0 }], cut(l, z + 0.032, z + 0.038 + j * 0.002, 0), { name: 'thing' })) } }
  else if (shop === 'arches') for (let i = 0; i < 3; i++) h.window(-3.55 + i * 1.85, 0.95, 1.12, 1.78, { z: 0.02, kind: 'arch', fat: 0.23, inside: next(), lamp: false })
  else if (shop === 'two') for (let i = 0; i < 2; i++) h.window(-3.35 + i * 2.75, 1.0, 1.35, 1.5, { z: 0.02, fat: 0.24, inside: next(), shut: pal.trim, bars: 'cross', lamp: false })
  else if (shop === 'round') { h.window(-2.9, 0.78, 1.95, 1.95, { z: 0.02, kind: 'round', fat: 0.27, inside: next(), lamp: false }); h.window(-0.05, 1.15, 0.95, 1.3, { z: 0.02, kind: 'arch', fat: 0.2, inside: next(), lamp: false }) }
  else if (shop === 'gate') { h.put(['soot plain', { ink: 0 }], cut([[-4.1, 0.05], [-0.9, 0.05], [-0.9, 2.5], [-4.1, 2.5]], 0.01, 0.03, 0)); for (const k of [0, 1]) { const a = -4.05 + k * 1.58, b = a + 1.5; for (let i = 0; i < 3; i++) h.put([`${pal.trim} board`, { wear: 1, lines: 0.4, ink: 1.2 }], cut([[a + i * 0.5 + 0.01, 0.1], [a + (i + 1) * 0.5 - 0.01, 0.1], [a + (i + 1) * 0.5 - 0.01, 2.46], [a + i * 0.5 + 0.01, 2.46]], 0.03, 0.1 + r.f(0, 0.02), 0.02, 90), { crease: 38, name: 'leaf' }); h.timber(k ? [b - 0.05, 0.5] : [a + 0.05, 0.5], k ? [a + 0.05, 2.1] : [b - 0.05, 2.1], { z: 0.165, w: 0.2, d: 0.1, ink: 1.3 }); for (const y of [0.42, 2.2]) h.timber([a, y], [b, y], { z: 0.16, w: 0.2, d: 0.1, ink: 1.3 }) } h.timber([-4.4, 2.68], [-0.6, 2.72], { z: 0.19, w: 0.34, d: 0.3 }); h.window(0.35, 1.2, 0.8, 1.1, { z: 0.02, inside: next(), lamp: false }) }
  h.lamp(-1.7, 1.9, 2.4, 3.9)
  h.door({ kind: d.door ?? 'arch' }); h.sign(name, { mat: d.signMat, text: d.text, y: 2.98 })
  h.then((_, k) => k.wallLamp(2.36, 2.14, 0.02, 0.7, 4.0))
  yield
  // ---- the ledge over the door, on two bent struts
  h.deck(1.7, 5.2, 3.6); for (const x of [1.98, 4.94]) h.strut(x, 3.6)
  yield
  // ---- the first floor
  wall(h, W[1]!, -5.1, 5.1, 3.46, 7.08, z1)
  if (W[1]![0] === 'timber' || W[1]![0] === 'plaster') frame(h, W[1]![0] === 'timber' ? [-4.9, -3.12, 0.05, 3.15, 4.92] : [-4.9, 4.92], 3.5, 6.78, z1, { brace: W[1]![0] === 'timber' ? [r() < 0.5 ? [-2.85, -0.25] : [-0.2, -2.85], r() < 0.5 ? [0.4, 2.85] : [2.85, 0.4]] : [] })
  else for (const s of [-1, 1]) h.timber([s * 4.93, 3.5], [s * 4.92, 6.78], { z: z1 + 0.14, w: 0.44, d: 0.28 })
  const over = d.over ?? 'arch'; if (over === 'arch') h.window(4.12, 3.82, 1.0, 2.15, { z: z1, kind: 'arch', bars: 'cross', sill: false, inside: next(), fat: 0.22 }); else if (over === 'round') h.window(4.1, 4.5, 1.25, 1.25, { z: z1, kind: 'round', inside: next(), fat: 0.22 }); else if (over !== 'none') h.window(4.05, 4.3, 1.15, 1.5, { z: z1, bars: 'cross', box: true, inside: next(), fat: 0.22 })
  const mid = d.mid ?? 'two', shut = W[1]![0] === 'timber' ? undefined : pal.trim; if (mid === 'two') for (const x of [-1.55, 1.6]) h.window(x, 4.75, 0.86, 1.2, { z: z1, inside: athome(), lamp: false, fat: 0.18, shut }); else if (mid === 'one') h.window(0, 4.55, 1.5, 1.4, { z: z1, bars: 'cross', inside: athome(), lamp: false, shut }); else if (mid === 'round') h.window(0.05, 4.45, 1.55, 1.55, { z: z1, kind: 'round', inside: athome(), lamp: false, fat: 0.24 }); else if (mid === 'three') for (const x of [-2.0, 0, 2.0]) h.window(x, 4.6, 0.76, 1.45, { z: z1, kind: 'arch', inside: athome(), lamp: false, fat: 0.17 })
  yield
  h.lamp(-0.2, 5.2, 3.0, 4.0)
  const bay = d.bay ?? 'box'
  if (bay === 'box') { const a = -5.06, b = -3.42, z = 1.02, y = 4.35, hh = 2.4; for (let i = 0; i < 2; i++) h.put([`${pal.trim} board`, { wear: 0.9, lines: 0.4, ink: 1.3 }], cut([[mix(a, b, i / 2) + 0.01, y], [mix(a, b, (i + 1) / 2) - 0.01, y], [mix(a, b, (i + 1) / 2) - 0.01, y + 0.8], [mix(a, b, i / 2) + 0.01, y + 0.8]], z - 0.08, z + r.f(0, 0.02), 0.02, 90), { crease: 38, name: 'board' })
    h.window((a + b) / 2, y + 0.86, b - a - 0.42, hh - 0.98, { z: z - 0.05, bars: 'cross', fat: 0.2, inside: next(), lamp: 2.6 })
    for (const s of [-1, 1]) h.put([`${pal.trim} boards`, { ink: 1.2, wear: 0.5 }], fix(moved(cut([[0, y], [z - z1, y], [z - z1, y + hh], [0, y + hh]], -0.05, 0, 0.01), (p): V3 => [(s < 0 ? a : b) + s * p[2], p[1], z - p[0]]), s < 0), { name: 'side', twoSided: true })
    h.put([`${pal.wood} planks`, { ink: 1.6 }], wood([[a - 0.06, y - 0.06, (z + z1) / 2 - 0.02], [b + 0.06, y - 0.06, (z + z1) / 2 - 0.02]], z - z1 + 0.1, 0.2, UP, { m: 1, n: 1, edge: 0.05, seed: id + 'bay' }), { crease: 38, name: 'sill' })
    for (const x of [a + 0.24, b - 0.24]) h.strut(x, y - 0.02, { z0: z1 + 0.02, out: 0.62, down: 0.7, w: 0.2 }); h.shade(a, b, y - 0.1, z1 + 0.03, 0.8) }
  else if (bay === 'round') h.window(-4.24, 4.75, 1.12, 1.12, { z: z1, kind: 'round', inside: next(), fat: 0.21 }); else if (bay !== 'none') h.window(-4.16, 4.35, 0.95, 1.6, { z: z1, bars: 'cross', box: true, inside: next(), fat: 0.2 })
  h.shade(-5.2, -1.7, 6.9, z1 + 0.12, 1.0)
  yield
  // ---- the ledge on the left, and the second floor
  h.deck(-5.2, -1.7, 7.2); if (bay !== 'box') h.strut(-4.98, 7.2, { z0: z1 }); h.strut(-3.5, 7.2, { z0: z1, down: bay === 'box' ? 0.5 : 0.85 }); h.teeth(-2.9, -1.95, 6.93, 0.95, { every: 0.8, out: 0.12, s: 0.2, still: true })
  jetty(-1.6, 5.1, 7.1, z1, z2)
  const line = d.outline === 'slope' ? lineOf('slope', -5.12, 5.12, y2, 14.15, dice(id + 'slope')).line : undefined, cap = line ? under(line, 0.25) : () => y2
  const T: Wall = d.top ? paints(d.top) : W[2]!
  if (line) wall(h, W[2]!, -5.12, 5.05, 7.04, x => Math.max(7.1, cap(x)), z2); else wall(h, W[2]!, -5.12, 5.12, 7.04, y2 + 0.05, z2)
  if (W[2]![0] === 'timber' || W[2]![0] === 'plaster') { const xs = (W[2]![0] === 'timber' ? [-4.93, -1.62, 1.75, 4.93] : [-4.93, 4.93]).filter(x => !line || x < 4); for (const x of xs) frame(h, [x], 7.08, Math.min(y2, cap(x) - 0.1), z2); if (W[2]![0] === 'timber') frame(h, [], 7.2, y2, z2, { brace: [r() < 0.5 ? [-1.3, 1.45] : [1.5, -1.3]] }) }
  else for (const s of [-1, 1]) if (!line || s < 0) h.timber([s * 4.95, 7.08], [s * 4.94, y2], { z: z2 + 0.14, w: 0.42, d: 0.28 })
  const wx = W[2]![0] === 'timber' && !line ? 3.35 : 2.45; h.window(wx, 8.0, 0.95, 1.2, { z: z2, inside: athome(), lamp: false, shut: line ? undefined : pal.trim, fat: 0.19 })
  const high = d.high ?? 'double'; if (high === 'round') h.window(-3.4, 7.62, 1.6, 1.6, { z: z2, kind: 'round', inside: athome(), fat: 0.25 }); else if (high === 'arch') h.window(-3.35, 7.42, 1.3, 1.85, { z: z2, kind: 'arch', sill: false, inside: athome(), fat: 0.23, bars: 'cross' }); else h.window(-3.35, 7.75, 1.4, 1.35, { z: z2, bars: 'cross', inside: athome(), shut: pal.trim, fat: 0.21 })
  yield
  h.lamp(2.0, 8.9, 3.0, 3.9)
  // ---- the roof
  if (!line) { h.shade(-5.1, 5.1, y2 - 0.12, z2 + 0.12, 0.5, 0.7); h.timber([-5.2, y2 + 0.02], [5.2, y2 + 0.02 + r.s(0.05)], { z: z2 + 0.1, w: 0.38, d: 0.28, n: 4 }) }
  const eye = (y: number, w: number, hh: number, z = z3) => h.window(0, y, w, hh, { z, kind: r() < 0.45 ? 'round' : 'arch', inside: athome(), fat: 0.23, bars: 'cross', lamp: 3.2 })
  if (d.outline === 'long') { const P = longRoof(h, -5.12, 5.12, y2 + 0.2, 13.75, z2, { rows: 6, cols: 12, back: -3.0, free: d.turret ? (d.turret === 'left' ? [-3.95, 99] : [-99, 3.95]) : undefined, skip: (u, v) => Math.abs(u - 0.5) < 0.12 + 0.03 * (1 - v) && v < 0.75 }); void P
    // from below nobody looks out under the roof at the sky: the wall goes on behind the eaves until it meets the boards, and one long board covers their ends
    h.put([`${pal.wood} planks`, { wear: 0.2, lines: 0.4, ink: 1.2 }], cut([[-5.08, y2 - 0.1], [5.08, y2 - 0.1], [5.08, y2 + 0.68], [-5.08, y2 + 0.68]], z2 - 0.14, z2 - 0.06, 0), { name: 'loft' })
    h.timber([d.turret === 'left' ? -4.2 : -5.46, y2 + 0.19], [d.turret === 'right' ? 4.2 : 5.46, y2 + 0.19], { z: z2 + 0.47, w: 0.2, d: 0.11, n: 4, bow: [0, 0.01] })
    for (const x of [-3.75 + r.s(0.15), 3.75 + r.s(0.15)]) dormer(h, x, 11.05, -0.15, r.f(1.15, 1.4), r.f(1.0, 1.25), { inside: athome(), round: r() < 0.5 }); wall(h, T, -1.7, 1.7, y2, 11.9, z3); crown(h, 'gable', T, -1.72, 1.72, 11.9, 14.1, z3, { deep: 3 }); eye(11.35, 1.15, 1.5) }
  else if (d.outline === 'twins') { crown(h, 'gable', T, -5.12, 0, y2, 13.1 + r.f(0, 0.4), z3, { inner: 1 }); crown(h, 'gable', T, 0, 5.12, y2, 13.1 + r.f(0, 0.4), z3, { inner: -1 });
    // where the two roofs meet hangs a carved post, and the last beam of each one ends in it
    h.put([`${pal.wood} planks`, { wear: 0.3, lines: 0.42, ink: 2 }], wood([[0, y2 - 1.02, z3 + 0.22], [0.01, y2 - 0.4, z3 + 0.25], [0, y2 + 0.36, z3 + 0.24]], 0.44, 0.34, Z, { seed: `${id}valley`, m: 2, edge: 0.07, chip: 0.05, belly: 0.03 }), { crease: 38, name: 'timber' }); h.put([`${pal.wood} planks`, { wear: 0.3, lines: 0.3, ink: 1.8 }], moved(lathe([[0.03, -0.34], [0.15, -0.24], [0.19, -0.12], [0.12, -0.02], [0.22, 0.04]], 8, 0, 0, 0, { capBottom: true }), shift([0, y2 - 1.04, z3 + 0.22])), { crease: 45, name: 'timber' });
    for (const x of [-2.56, 2.56]) h.window(x, 11.1, 0.86, 0.86, { z: z3, kind: 'round', inside: athome(), fat: 0.18, lamp: 2.4 }); for (let i = 0; i < 6; i++) h.put([`${['#8f8465', '#857a5c', '#988c6c'][i % 3]} blocks`, { ink: 1.7, wear: 0.6 }], beam([r.s(0.03), 10.3 + i * 0.64, -0.75], [r.s(0.03), 10.93 + i * 0.64, -0.75], 1.5 * r.f(0.97, 1.05) - i * 0.03, 1.2, Z, { bevel: 0.05 }), { crease: 38, name: 'stack' }) }
  else if (d.outline === 'steps') { steps(h, T, -5.12, 5.12, y2, 13.95, z3); eye(11.4, 1.5, 1.8) }
  else { const U = crown(h, d.outline, T, -5.12, 5.12, y2, 14.15, z3, { wall: !line }); void U; eye(d.outline === 'witch' ? 11.35 : 11.5, 1.3, 1.6) }
  yield
  h.shade(-3, 3, 10.5, z3 + 0.03, 0.75); h.deck(-3, 3, 10.8); for (const x of [-2.8, -1.65]) h.strut(x, 10.8, { z0: z2, down: 0.9 }); h.teeth(-0.6, 2.75, 10.53, 0.95, { every: 1.1, out: 0.15, s: 0.22, still: true })
  if (d.turret) turret(h, d.turret === 'left' ? -4.55 : 4.55, 0.15, 1.05, 10.9, 13.0, { kind: d.hat, wall: pal.trim, windows: [d.turret === 'left' ? -8 : 8], bend: d.turret === 'left' ? -0.3 : 0.35 })
  for (const x of d.chimney ?? []) h.chimney(x, d.outline === 'long' ? 11.0 : 9.3, 14.7 + r.s(0.5), -1.5, { w: r.f(0.72, 0.95), lean: r.s(0.22), bend: r.s(0.12), smoke: 0.5 })
  h.beacon({ z: -0.72 }); if (d.outline !== 'twins') h.put([`${pal.wood} planks`, { ink: 1.8, wear: 0.3 }], wood([[0, 13.98, -1.4], [0, 13.99, 0.2], [0, 14.0, 1.2]], 0.36, 0.3, UP, { m: 2, edge: 0.07, seed: id + 'hoist' }), { crease: 38, still: true, name: 'timber' })
  h.lamp(0, 9.0, 10, 21, 0, [-7.6, 7.6]) // it thins out over the last two metres, in the gap
  d.special?.(h, d); for (const f of h.after) f()
  return h
}
/** A front for the game out of a description. */
export const front = (id: string, d: Design, bare: Front): Front => ({ draw(k, name) { if (!k.p.paint) return bare.draw(k, name); return drawing(k, id, name, d) } })
function* drawing(k: Kit, id: string, name: string, d: Design): Generator<void> { const h = yield* build(id, name, d, k.p.mirrored); yield* h.draw(k) }
/** The whole house at once, for tools. */
export const whole = (id: string, name: string, d: Design): House => { const g = build(id, name, d); for (;;) { const r = g.next(); if (r.done) return r.value } }
void FLOOR; void add; void bolt; void cord; void curve; void dice; void len; void loaf; void mad; void oval; void ring; void rod; void slab; void sub; void turnZ; void TAU; void DOOR; void FACE
