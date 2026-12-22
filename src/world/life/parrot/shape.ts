// The Admiral at rest: a blue-and-yellow macaw, drawn from the side over photos (docs/research/real/parrot.md). x to where he looks, y up from the bar he sits on, z to his side.
// Every number in the tables is a share of his height, from the bar to the top of his head. The bar runs along z, under his feet.
import { clamp, Flesh, mix, through, type Mark, type V2, type V3 } from '../flesh'
import { INK, LINE } from '../ink'
import { openWings, PER_WING, type WingPaper } from './wing'

/** how tall he sits, in metres: 2.6 times as big as a real one. The biscuits did that */
export const TALL = 1.1

/** One skin from the vent over belly, chest and neck to the crown. Each row is a ring round him: its front (x, y), its back (x, y), half its width, and how much it goes with the head (0 body, 1 head). */
const SKIN: number[][] = [
  [0.0, 0.05, -0.12, 0.0, 0.05, 0], [0.085, 0.068, -0.2, 0.045, 0.145, 0], [0.155, 0.145, -0.248, 0.15, 0.212, 0], [0.2, 0.265, -0.265, 0.29, 0.247, 0], [0.213, 0.395, -0.255, 0.44, 0.25, 0], [0.198, 0.51, -0.222, 0.585, 0.226, 0.04],
  [0.178, 0.6, -0.18, 0.71, 0.196, 0.22], [0.18, 0.668, -0.147, 0.805, 0.182, 0.55], [0.202, 0.722, -0.11, 0.878, 0.176, 0.86], [0.24, 0.775, -0.066, 0.935, 0.17, 1], [0.287, 0.828, -0.015, 0.974, 0.16, 1], [0.32, 0.874, 0.046, 0.996, 0.142, 1], [0.328, 0.912, 0.116, 1.003, 0.112, 1], [0.305, 0.945, 0.186, 0.996, 0.07, 1], [0.27, 0.966, 0.236, 0.98, 0.022, 1],
]
/** which rows are drawn: closer together at the neck and round the face */
const DRAWN = [0, 0.5, 1, 1.6, 2.3, 3, 3.7, 4.4, 5, 5.5, 6, 6.4, 6.8, 7.2, 7.6, 8, 8.4, 8.8, 9.2, 9.6, 10, 10.4, 10.8, 11.25, 11.7, 12.2, 12.7, 13.3, 14]
const AROUND = 24
/** the beak: the ridge (x, y), the underside (x, y), half the width. The upper one starts at the forehead and hooks far over the lower one */
const UPPER = [[0.292, 0.928, 0.222, 0.795, 0.07], [0.342, 0.91, 0.262, 0.79, 0.071], [0.386, 0.866, 0.29, 0.774, 0.066], [0.41, 0.807, 0.31, 0.748, 0.057], [0.412, 0.744, 0.318, 0.715, 0.046], [0.394, 0.682, 0.322, 0.676, 0.034], [0.362, 0.63, 0.312, 0.637, 0.021], [0.324, 0.594, 0.302, 0.603, 0.01], [0.294, 0.576, 0.29, 0.58, 0.002]]
const LOWER = [[0.215, 0.812, 0.15, 0.72, 0.066], [0.262, 0.782, 0.19, 0.676, 0.064], [0.294, 0.746, 0.234, 0.648, 0.055], [0.31, 0.712, 0.274, 0.64, 0.04], [0.314, 0.682, 0.302, 0.656, 0.014]]
/** where the lower beak hangs */
export const HINGE: V3 = [0.2, 0.805, 0]
/** where the head turns, where the body leans */
export const HEAD: V3 = [0.09, 0.86, 0], HIPS: V3 = [-0.02, 0.1, 0]

/** The folded wing lies round his side like a shield. Each row: its front edge, its middle, its back edge near his spine (x, y, z each), from the shoulder down to the tip. */
type Row = [V3, V3, V3]
const WING: Row[] = [
  [[0.045, 0.672, 0.172], [-0.075, 0.7, 0.178], [-0.142, 0.735, 0.105]], [[0.088, 0.618, 0.228], [-0.085, 0.62, 0.252], [-0.2, 0.645, 0.098]], [[0.103, 0.53, 0.27], [-0.095, 0.52, 0.29], [-0.247, 0.53, 0.078]], [[0.092, 0.42, 0.29], [-0.11, 0.405, 0.302], [-0.275, 0.405, 0.06]], [[0.062, 0.3, 0.29], [-0.135, 0.285, 0.292], [-0.288, 0.28, 0.05]],
  [[0.018, 0.18, 0.268], [-0.16, 0.165, 0.258], [-0.29, 0.155, 0.045]], [[-0.036, 0.062, 0.226], [-0.185, 0.045, 0.206], [-0.284, 0.035, 0.044]], [[-0.1, -0.05, 0.166], [-0.21, -0.065, 0.146], [-0.276, -0.075, 0.046]], [[-0.17, -0.155, 0.098], [-0.236, -0.165, 0.09], [-0.27, -0.17, 0.052]], [[-0.236, -0.225, 0.058], [-0.254, -0.228, 0.062], [-0.268, -0.225, 0.056]],
]
/** the short feathers of the shoulder lie over it: how far down they reach at each column, and their torn edge */
const COVER = [0, 0.09, 0.2, 0.32, 0.45, 0.57, 0.68, 0.8]
const HEM = [0.02, -0.05, 0.035, -0.045, 0.04, -0.06, 0.03, -0.03, 0.045]

/** The tail from behind: how far down it (0..1), half its width there. Every step is the end of an outer pair of feathers */
const TAIL = [[0, 0.055], [0.14, 0.082], [0.36, 0.086], [0.4, 0.068], [0.56, 0.066], [0.6, 0.048], [0.74, 0.044], [0.78, 0.026], [0.92, 0.018], [1, 0.003]] as const
export const TAIL_FROM: V3 = [-0.175, 0.045, 0], TAIL_LONG = 0.96, TAIL_WAY = -104

/** the feet: how far out they stand, and the toes: two in front, two behind. [how far to the side, how far round the bar in degrees, how thick] */
export const STANCE = 0.135, BAR = 0.05
const TOES = [[0.028, 116, 0.0205], [-0.03, 104, 0.021], [0.026, -96, 0.018], [-0.028, -104, 0.018]] as const

// ---- the bones: the rows of the skin come first, then these
export const RINGS = DRAWN.length
export const B = { upper: RINGS, jaw: RINGS + 1, tail: [RINGS + 2, RINGS + 3, RINGS + 4], wing: [RINGS + 5, RINGS + 7], tip: [RINGS + 6, RINGS + 8], foot: [RINGS + 9, RINGS + 11], thigh: [RINGS + 10, RINGS + 12], open: [RINGS + 13, RINGS + 13 + PER_WING] } as const
export const BONES = RINGS + 13 + 2 * PER_WING
/** things: the pen draws a line where two of them meet */
export const T = { body: 0, beak: 1, jaw: 2, wing: 3, cover: 4, tail: 5, foot: 6, farWing: 7, farCover: 8, open: 9, farOpen: 10 }

export interface Ring { mid: V3; /** the row's own share in the movement of the head */ head: number }
const S = TALL
const up = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S]
export const rings: Ring[] = DRAWN.map(t => { const q = through(SKIN, t); return { mid: up([(q[0]! + q[2]!) / 2, (q[1]! + q[3]!) / 2, 0]), head: clamp(q[5]!) } })

// ---- his skin, cut open at the back and laid flat. Half of it is enough, the other side is the same: x = how far round from the middle of his front, y = how high
const flat = Array.from({ length: 141 }, (_, i) => through(SKIN, i / 10))
const heights = (at: 0 | 2): number[] => { const l = [0]; for (let i = 1; i < flat.length; i++) l.push(l[i - 1]! + Math.hypot(flat[i]![at]! - flat[i - 1]![at]!, flat[i]![at + 1]! - flat[i - 1]![at + 1]!)); const zero = flat[40]![at + 1]! - l[40]!; return l.map(x => x + zero) }
const front = heights(0), behind = heights(2), read = (l: number[], t: number): number => { const k = clamp(t, 0, 14) * 10, i = Math.min(139, Math.floor(k)); return mix(l[i]!, l[i + 1]!, k - i) }
/** a point of the skin: row t, a = how far round, 0 the middle of his front .. pi the middle of his back */
export function skin(t: number, a: number, out = 0): V3 { const q = through(SKIN, t), c = Math.cos(a), s = Math.sin(a), w = q[4]! + out; return [(q[0]! + q[2]!) / 2 + ((q[0]! - q[2]!) / 2 + out) * c, (q[1]! + q[3]!) / 2 + ((q[1]! - q[3]!) / 2) * c, w * s] }
/** the same point on the flat sheet */
export function unroll(t: number, a: number): V2 {
  const q = through(SKIN, t), deep = Math.hypot(q[0]! - q[2]!, q[1]! - q[3]!) / 2, n = 12; let run = 0
  for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n) * a; run += Math.hypot(deep * Math.sin(m), q[4]! * Math.cos(m)) * (a / n) }
  return [run, mix(read(front, t), read(behind, t), (1 - Math.cos(a)) / 2)]
}
/** the place on the flat sheet of what a photo from the side shows at (x, y). For the painter */
export function seen(x: number, y: number): V2 {
  const side = (t: number): number => { const q = through(SKIN, t); return (q[0]! - q[2]!) * (y - q[3]!) - (q[1]! - q[3]!) * (x - q[2]!) }
  let lo = 0, hi = 14; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (side(m) > 0) lo = m; else hi = m }
  const q = through(SKIN, lo), l2 = (q[0]! - q[2]!) ** 2 + (q[1]! - q[3]!) ** 2, c = clamp((2 * ((x - (q[0]! + q[2]!) / 2) * (q[0]! - q[2]!) + (y - (q[1]! + q[3]!) / 2) * (q[1]! - q[3]!))) / l2, -1, 1)
  return unroll(lo, Math.acos(c))
}

/** Where a point lies on the painted sheet, 0..1. The parts are painted next to each other, see paper.ts */
export type Paper = (part: 'skin' | 'beak' | 'wing' | 'cover' | 'under' | 'over' | 'foot', x: number, y: number) => V2

/** how much his brow sticks out over the eye */
const BROW = 0.13

export function parrotShape(paper: Paper, open: WingPaper): Flesh {
  const f = new Flesh(), skinRows = DRAWN.map((t, j) => Array.from({ length: AROUND + 1 }, (_, k) => {
    const a = (k / AROUND) * Math.PI * 2, half = a <= Math.PI ? a : 2 * Math.PI - a, q = through(SKIN, t), brow = t > 10.2 && t < 12.6 ? BROW * Math.sin(((t - 10.2) / 2.4) * Math.PI) * Math.exp(-(((half - 1.05) / 0.42) ** 2)) : 0, p = skin(t, half, 0.17 * brow)
    // under a folded wing the body steps back a little, or it would peep through when he gets fat
    const under = t < 6.4 && half > 1.25 && half < 2.9 ? 0.02 : 0, at: V3 = [p[0], p[1], (p[2] - under) * (a <= Math.PI ? 1 : -1)]
    return { at: up(at), paper: paper('skin', ...unroll(t, half)), mark: { bone: j, thing: T.body, line: LINE.full, round: Math.min(q[4]! * S, 0.3), ink: q[5]! > 0.4 ? INK.head : INK.body } satisfies Mark }
  }))
  f.sheet(skinRows)

  // ---- the beak: a ridge on top, broad at the cheeks
  const beak = (rows: number[][], bone: number, thing: number): void => { f.sheet(rows.map(q => Array.from({ length: 13 }, (_, k) => {
    const a = (k / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), ridge = c > 0 ? 1 - 0.24 * c : 1, at: V3 = [(q[0]! + q[2]!) / 2 + ((q[0]! - q[2]!) / 2) * c, (q[1]! + q[3]!) / 2 + ((q[1]! - q[3]!) / 2) * c, -q[4]! * s * ridge]
    return { at: up(at), paper: paper('beak', at[0], at[1]), mark: { bone, thing, line: LINE.full, round: Math.max(0.02, q[4]! * S), ink: INK.small } satisfies Mark }
  }))) }
  beak(UPPER, B.upper, T.beak); beak(LOWER, B.jaw, T.jaw)

  // ---- the folded wings: a shield, and the short feathers of the shoulder over it
  for (const side of [1, -1] as const) {
    const s = side > 0 ? 0 : 1, wing = (t: number, u: number, out: number): V3 => {
      const i = clamp(t, 0, 1) * (WING.length - 1), row = through(WING.map(r => r.flat()), i), [A, M, C] = [row.slice(0, 3), row.slice(3, 6), row.slice(6, 9)] as [V3, V3, V3], v = 2 * u, p = (v < 1 ? [0, 1, 2].map(k => mix(A[k]!, M[k]!, v) + 0.5 * Math.sin(Math.PI * v) * 0.06 * (M[k]! - mix(A[k]!, C[k]!, 0.5))) : [0, 1, 2].map(k => mix(M[k]!, C[k]!, v - 1) + 0.5 * Math.sin(Math.PI * (v - 1)) * 0.3 * (M[k]! - mix(A[k]!, C[k]!, 0.5)))) as V3
      const l = Math.hypot(p[0] + 0.05, p[2]) || 1; return [p[0] + ((p[0] + 0.05) / l) * out, p[1], (p[2] + (p[2] / l) * out) * side]
    }
    const cols = [0, 0.06, 0.18, 0.34, 0.5, 0.66, 0.82, 1], rows = Array.from({ length: 13 }, (_, i) => i / 12)
    // the front edge is round: its first column lies under it, against the body
    f.sheet(rows.map(t => cols.map((u, k) => { const at = wing(t, u, k === 0 ? -0.02 : 0.012 - 0.004 * k * 0.2); return { at: up(at), paper: paper('wing', u, t), mark: { bone: t < 0.62 ? B.wing[s]! : B.tip[s]!, thing: side > 0 ? T.wing : T.farWing, line: LINE.full, round: 0.09, ink: INK.wing } satisfies Mark } })), { back: side < 0 })
    const hem = COVER.length - 1
    f.sheet(COVER.map((t, i) => Array.from({ length: 9 }, (_, k) => { const u = (k / 8) * 0.97, down = i === hem ? 0.62 + HEM[k]! : t * 0.78, at = wing(down, u, (i === 0 ? 0.006 : i === hem ? 0.02 : 0.03) * (k === 0 ? 0.2 : 1)); return { at: up(at), paper: paper('cover', u, down), mark: { bone: B.wing[s]!, thing: side > 0 ? T.cover : T.farCover, line: LINE.thin, round: 0.1, ink: INK.wing } satisfies Mark } })), { back: side < 0 })
  }

  // ---- the tail: gold below, blue on top. It hangs behind the bar
  const way = (TAIL_WAY * Math.PI) / 180, along: V3 = [Math.cos(way), Math.sin(way), 0], out: V3 = [Math.sin(way), -Math.cos(way), 0]
  for (const blue of [false, true]) f.sheet(TAIL.map(([t, w], i) => [-1, -0.5, 0, 0.5, 1].map(u => {
    const roof = 0.02 * (1 - u * u) * (1 - 0.6 * t), at: V3 = [TAIL_FROM[0] + along[0] * t * TAIL_LONG + out[0] * (roof + (blue ? 0.006 : 0)), TAIL_FROM[1] + along[1] * t * TAIL_LONG + out[1] * (roof + (blue ? 0.006 : 0)), u * w]
    return { at: up(at), paper: paper(blue ? 'over' : 'under', u * w, -t * TAIL_LONG), mark: { bone: B.tail[t < 0.3 ? 0 : t < 0.65 ? 1 : 2]!, thing: T.tail, line: LINE.full, round: 0.2, ink: i ? INK.small : INK.small } satisfies Mark }
  })), { back: blue })

  // ---- the legs: yellow feathers down to the ankle, then the foot that holds the bar
  for (const side of [1, -1] as const) {
    const s = side > 0 ? 0 : 1, thigh: [V3, number][] = [[[0.0, 0.2, 0.115], 0.06], [[0.03, 0.14, 0.125], 0.073], [[0.036, 0.085, 0.133], 0.062], [[0.03, 0.045, STANCE], 0.04], [[0.02, 0.03, STANCE], 0.02]]
    f.sheet(thigh.map(([c, r], j) => Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return { at: up([c[0] + Math.cos(a) * r, c[1], (c[2] + Math.sin(a) * r) * side]), paper: paper('skin', 0.1 + 0.05 * Math.abs(Math.sin(a / 2)), 0.17 - j * 0.022), mark: { bone: B.thigh[s]!, thing: T.body, line: LINE.soft, round: 0.07, ink: INK.small } satisfies Mark } })), { back: side < 0 })
    const ankle: [number, number][] = [[0.05, 0.02], [0.034, 0.028], [0.014, 0.031], [-0.004, 0.026]]
    f.sheet(ankle.map(([y, r]) => Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return { at: up([0.008 + Math.cos(a) * r, y, (STANCE + Math.sin(a) * r * 1.5) * side]), paper: paper('foot', 0.02 + y, 0.02 + (k / 8) * 0.05), mark: { bone: B.foot[s]!, thing: T.foot, line: LINE.soft, round: 0.03, ink: INK.small } satisfies Mark } })), { back: side < 0 })
    for (const [z, deg, r] of TOES) {
      const n = 7, rows = Array.from({ length: n + 1 }, (_, i) => { // round the bar, a knuckle in the middle, and a claw at the end
        const k = i / n, a = (deg * Math.PI * k) / 180, thick = i === n ? 0.002 : i === n - 1 ? r * 0.62 : r * (1 + 0.12 * Math.sin(k * Math.PI * 4)), R = BAR + thick * 0.8 + (i === n ? 0.006 : 0), c: V3 = [Math.sin(a) * R, Math.cos(a) * R - BAR, STANCE + z * (1 + 0.35 * k)], o: V3 = [Math.sin(a), Math.cos(a), 0]
        return Array.from({ length: 7 }, (_, q) => { const b = (q / 6) * Math.PI * 2, p: V3 = [c[0] + o[0] * Math.cos(b) * thick, c[1] + o[1] * Math.cos(b) * thick, (c[2] + Math.sin(b) * thick * 1.05) * side]; return { at: up(p), paper: paper('foot', 0.1 + k * 0.2, (q / 6) * 0.09), mark: { bone: B.foot[s]!, thing: T.foot, line: LINE.soft, round: 0.025, ink: INK.small } satisfies Mark } })
      })
      f.sheet(rows, { back: (deg < 0) !== (side < 0) })
    }
  }
  openWings(f, B.open, [T.open, T.farOpen], open)
  return f
}
