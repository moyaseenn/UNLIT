// The harbour gull at rest, drawn from the side: x to where it looks, y up from what it stands on, z towards us. Metres.
// A ball with a small flat head on it, and a beak that means it. Everything is one skin: no part has an end you could see.
import { clamp, Flesh, mix, through, type Mark, type V2, type V3 } from '../flesh'
import { openWings, PER_WING, type WingPaper } from './wing'
import { INK, LINE } from '../ink'

/** One skin from the rump over belly, breast and neck to the face, drawn over a real gull from the side (docs/research/real/gull.md). Each row: the upper line (x, y), the lower line (x, y), half its width, and how much it goes with the head (0 body, 1 head). */
const SKIN: number[][] = [
  [-0.7, 0.7, -0.69, 0.64, 0.03, 0], [-0.6, 0.765, -0.575, 0.565, 0.13, 0], [-0.46, 0.845, -0.43, 0.475, 0.235, 0], [-0.3, 0.92, -0.25, 0.4, 0.32, 0], [-0.14, 0.98, -0.06, 0.355, 0.375, 0],
  [0.01, 1.022, 0.13, 0.342, 0.4, 0], [0.115, 1.05, 0.32, 0.385, 0.405, 0], [0.19, 1.068, 0.475, 0.475, 0.39, 0.03], [0.238, 1.085, 0.585, 0.605, 0.355, 0.12], [0.262, 1.12, 0.648, 0.755, 0.312, 0.29], [0.266, 1.172, 0.66, 0.895, 0.275, 0.52], [0.262, 1.23, 0.64, 1.01, 0.25, 0.77],
  [0.268, 1.29, 0.61, 1.085, 0.232, 0.95], [0.3, 1.352, 0.592, 1.122, 0.222, 1], [0.362, 1.402, 0.604, 1.14, 0.214, 1], [0.442, 1.424, 0.63, 1.152, 0.2, 1], [0.527, 1.414, 0.657, 1.17, 0.172, 1], [0.602, 1.377, 0.677, 1.195, 0.13, 1], [0.652, 1.32, 0.686, 1.22, 0.08, 1], [0.666, 1.29, 0.684, 1.24, 0.03, 1],
]
/** which rows are drawn: closer together where the outline bends most, at breast, neck and head */
const DRAWN = [0, 0.6, 1.2, 1.9, 2.6, 3.3, 3.9, 4.5, 5.05, 5.55, 6, 6.4, 6.8, 7.2, 7.6, 8, 8.45, 8.9, 9.4, 9.9, 10.45, 11, 11.55, 12.1, 12.75, 13.45, 14.15, 14.85, 15.5, 16.15, 16.8, 17.5, 18.2, 19]
const AROUND = 16
/** the two halves of the beak, rows like above. The upper one bends over at its tip, the lower one has a corner below: that is a gull */
const UPPER = [[0.56, 1.34, 0.6, 1.265, 0.075], [0.66, 1.338, 0.665, 1.262, 0.064], [0.73, 1.332, 0.73, 1.258, 0.052], [0.79, 1.324, 0.79, 1.254, 0.043], [0.845, 1.308, 0.838, 1.246, 0.036], [0.89, 1.278, 0.872, 1.234, 0.028], [0.913, 1.236, 0.892, 1.216, 0.018], [0.912, 1.2, 0.901, 1.196, 0.008], [0.908, 1.182, 0.905, 1.181, 0.002]]
const LOWER = [[0.56, 1.27, 0.6, 1.205, 0.062], [0.66, 1.264, 0.665, 1.208, 0.054], [0.73, 1.26, 0.735, 1.208, 0.045], [0.785, 1.256, 0.79, 1.2, 0.037], [0.83, 1.25, 0.828, 1.212, 0.027], [0.868, 1.236, 0.862, 1.224, 0.008]]
/** Three layers of a folded wing. Each row goes from the back (x, y) down to the lower edge (x, y); the edge runs from feather tip to notch and on to the next tip. How far out it lies comes from the body under it. */
type Row = [number, number, number, number]
export type Layer = 'cover' | 'arm' | 'hand'
export const WING: Record<Layer, Row[]> = {
  cover: [[0.33, 1.02, 0.345, 0.965], [0.3, 1.05, 0.385, 0.9], [0.255, 1.075, 0.395, 0.82], [0.2, 1.092, 0.38, 0.745], [0.13, 1.098, 0.32, 0.69], [0.05, 1.092, 0.15, 0.635], [0, 1.085, 0.2, 0.705], [-0.06, 1.068, -0.02, 0.612], [-0.11, 1.05, 0.04, 0.69], [-0.18, 1.025, -0.2, 0.622], [-0.23, 1, -0.12, 0.705], [-0.3, 0.962, -0.37, 0.655], [-0.35, 0.928, -0.295, 0.735], [-0.42, 0.878, -0.49, 0.712], [-0.47, 0.84, -0.475, 0.785]],
  arm: [[0.1, 1.03, 0.13, 0.61], [-0.06, 1.005, -0.11, 0.535], [-0.14, 0.98, -0.03, 0.61], [-0.23, 0.95, -0.3, 0.525], [-0.3, 0.92, -0.21, 0.612], [-0.38, 0.878, -0.51, 0.555], [-0.44, 0.845, -0.42, 0.65], [-0.5, 0.808, -0.68, 0.602], [-0.55, 0.778, -0.6, 0.69], [-0.63, 0.735, -0.77, 0.672]],
  hand: [[-0.3, 0.9, -0.33, 0.6], [-0.48, 0.815, -0.66, 0.552], [-0.56, 0.79, -0.58, 0.64], [-0.66, 0.752, -0.88, 0.598], [-0.74, 0.732, -0.78, 0.675], [-0.86, 0.722, -1.06, 0.655], [-0.94, 0.718, -0.95, 0.692], [-1.02, 0.706, -1.1, 0.694]],
}
/** which rows are feather tips: there the painter lets a feather end */
export const TIPS: Record<Layer, number[]> = { cover: [5, 7, 9, 11, 13], arm: [1, 3, 5, 7, 9], hand: [1, 3, 5, 7] }
/** how far each layer lies off the body at its edge. Where another one lies over it, it dives down under that, or it would peep through */
const LIES: Record<Layer, number> = { cover: 0.066, arm: 0.04, hand: 0.016 }, OVER: Record<Layer, Layer | null> = { cover: null, arm: 'cover', hand: 'arm' }
/** how deep a point lies under this layer, metres from its nearest edge, 0 = it doesn't */
function under(name: Layer | null, x: number, y: number): number {
  if (!name) return 0; const w = WING[name], l: V2[] = [...w.map(r => [r[2], r[3]] as V2), ...[...w].reverse().map(r => [r[0], r[1] + 0.2] as V2)]; let inside = false, near = 9
  l.forEach((a, i) => { const b = l[(i + 1) % l.length]!, t = clamp(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2)); near = Math.min(near, Math.hypot(x - mix(a[0], b[0], t), y - mix(a[1], b[1], t))); if (a[1] > y !== b[1] > y && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) inside = !inside })
  return inside ? near : 0
}
/** the short tail from above: [x, y, half its width], and its torn end */
const TAIL = [[-0.48, 0.71, 0.1], [-0.64, 0.655, 0.15], [-0.79, 0.61, 0.18]], TAIL_END = [-0.895, -0.86, -0.915, -0.875, -0.925, -0.87, -0.915, -0.865, -0.89]
/** Loose feathers: single corners of the skin pulled out, so they can't come off. [row, which corner (0 = upper line, 0.5 = lower line), how far out: x, y, sideways]. Never at even distances. */
const TUFTS: [row: number, corner: number, x: number, y: number, z: number][] = [
  [25, 0, -0.06, 0.018, 0], [23, 0, -0.07, -0.002, 0.01], // at the back of the head: he slept badly
]

export const HIP: V3 = [0.07, 0.545, 0.15], THIGH = 0.3, SHANK = 0.265
/** The foot, seen from above: places that each find their own hold on the bar, as (angle, distance from the heel). The heel, three toes with three places each, and two in each of the skins between them. */
const TOES = [0.62, 0.04, -0.54], LONG = [0.28, 0.31, 0.26], JOINT = [0.36, 0.68, 0.94], SKINS = [0.5, 0.9]
export const HOLDS: V2[] = [[0, 0], ...TOES.flatMap((a, i) => JOINT.map((q): V2 => [a, LONG[i]! * q])), ...[0, 1].flatMap(i => SKINS.map((q): V2 => [(TOES[i]! + TOES[i + 1]!) / 2, q * 0.3]))]
/** the bones: the first ones are the rows of the skin, then these. After each heel come the other places of its foot */
export const RINGS = DRAWN.length, PER_LEG = 2 + HOLDS.length
export const B = { jaw: RINGS, tail: RINGS + 1, cover: [RINGS + 2, RINGS + 5], arm: [RINGS + 3, RINGS + 6], hand: [RINGS + 4, RINGS + 7], thigh: [RINGS + 8, RINGS + 8 + PER_LEG], shank: [RINGS + 9, RINGS + 9 + PER_LEG], foot: [RINGS + 10, RINGS + 10 + PER_LEG], open: [RINGS + 8 + 2 * PER_LEG, RINGS + 8 + 2 * PER_LEG + PER_WING] } as const
export const BONES = RINGS + 8 + 2 * PER_LEG + 2 * PER_WING
/** things: the pen draws a line where two of them meet */
export const T = { body: 0, beak: 1, wing: 2, far: 3, leg: 4, tail: 5, farLeg: 6 }

export interface Ring { mid: V3; /** the row's own share in the movement of the head */ head: number }
export const rings: Ring[] = DRAWN.map(t => { const q = through(SKIN, t); return { mid: [(q[0]! + q[2]!) / 2, (q[1]! + q[3]!) / 2, 0], head: q[5]! < 0.005 ? 0 : Math.min(1, q[5]!) } })
export const HEAD: V3 = [0.44, 1.28, 0]

/** Where a point of the side view lies on the painted sheet, 0..1. The parts are painted next to each other, see gull-paint.ts. */
export type Paper = (part: 'body' | 'beak' | 'foot' | 'tail' | Layer, x: number, y: number) => V2

const lowness = (t: number): number => (t < 8 ? 0.13 * Math.sin(Math.min(1, t / 6) * Math.PI) : 0)
/** one round row between an upper and a lower point. The brow is a small ledge over each eye: from the front it is a frown */
function hoop(q: number[], around: number, mark: Mark, paper: (p: V3) => V2, belly = 0, brow = 0): { at: V3; paper: V2; mark: Mark }[] {
  const [tx, ty, lx, ly, w] = q as [number, number, number, number, number], c: V2 = [(tx + lx) / 2, (ty + ly) / 2], h: V2 = [(tx - lx) / 2, (ty - ly) / 2]
  return Array.from({ length: around + 1 }, (_, k) => { const a = -(k / around) * Math.PI * 2, up = Math.cos(a), out = Math.sin(a), wide = w * (1 - belly * up) * (1 + brow * Math.exp(-(((Math.abs(out) - 0.72) / 0.2) ** 2)) * (up > 0 ? 1 : 0)), at: V3 = [c[0] + h[0] * up, c[1] + h[1] * up, wide * out]; return { at, paper: paper(at), mark } })
}
/** How far out the skin is at this place of the side view. Behind the rump it narrows on: there the wings lie over the tail. */
function out(x: number, y: number): number {
  const side = (t: number) => { const q = through(SKIN, t); return (q[2]! - q[0]!) * (y - q[1]!) - (q[3]! - q[1]!) * (x - q[0]!) } // which side of the row we are on
  let a = 0, b = 12; if (side(0) < 0) return Math.max(0.05, 0.12 + (x + 0.62) * 0.2); for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (side(m) < 0) b = m; else a = m }
  const q = through(SKIN, a), h = Math.hypot(q[0]! - q[2]!, q[1]! - q[3]!) / 2, up = ((x - (q[0]! + q[2]!) / 2) * (q[0]! - q[2]!) + (y - (q[1]! + q[3]!) / 2) * (q[1]! - q[3]!)) / (2 * h * h)
  return Math.max(0.05, q[4]! * (1 - lowness(a) * up) * Math.sqrt(Math.max(0.02, 1 - up * up)))
}

/** How a wing faces: it is lit like one smooth egg, not like its own zigzag edge, so the border of the light on it is one calm sweep */
const faces = (x: number, y: number, side: number): V3 => { const u = (x + 0.06) / 0.66, v = (y - 0.75) / 0.48; return [u / 0.66, v / 0.5, (side * Math.sqrt(Math.max(0.08, 1 - u * u - v * v))) / 0.47] }

/** The whole gull. few: a light one for birds that are always far away, with the same bones */
export function gullShape(paper: Paper, wing: WingPaper, few = false): Flesh {
  const f = new Flesh(), body = (p: V3) => paper('body', p[0], p[1])
  const some = DRAWN.map((_, j) => j).filter(j => !few || j % 2 === 0 || j === DRAWN.length - 1), skin = some.map(j => { const t = DRAWN[j]!, q = through(SKIN, t), brow = t > 12.4 && t < 16.8 ? 0.17 * Math.sin(((t - 12.4) / 4.4) * Math.PI) : 0; return hoop(q, few ? 10 : AROUND, { bone: j, thing: T.body, line: LINE.full, round: Math.min(q[4]!, 0.42), ink: q[5]! > 0.4 ? INK.head : INK.body }, body, lowness(t), brow) })
  const smooth = skin.map(r => r.map(q => q.at)); for (const r of skin) for (const q of r) { const deep = Math.min(0.075, 0.6 * Math.max(...(['cover', 'arm', 'hand'] as const).map(n => under(n, q.at[0], q.at[1])))); q.at = [q.at[0], q.at[1], q.at[2] - Math.sign(q.at[2]) * Math.min(deep, Math.abs(q.at[2]) * 0.5)] } // under a folded wing the body steps back a little, or it would peep through when he puffs himself up
  if (!few) for (const [row, corner, x, y, z] of TUFTS) { const k = Math.round(corner * AROUND), r = skin[row]!; for (const q of k ? [r[k]!] : [r[0]!, r[AROUND]!]) q.at = [q.at[0] + x, q.at[1] + y, q.at[2] + z] }
  f.sheet(skin, { like: smooth })
  for (const [rows, b] of [[UPPER, RINGS - 1], [LOWER, B.jaw]] as const) f.sheet(rows.map(q => hoop(q, 8, { bone: b, thing: T.beak, line: LINE.soft, round: Math.min(0.034, q[4]!), ink: INK.small }, p => paper('beak', p[0], p[1]))))
  // The wings. We only ever see the outside of the near one and the inside of the far one, so each is one thin sheet. Only its last piece runs out into feathers, above them it is calm, or it would fold over itself
  for (const side of [1, -1] as const) for (const [name, rows] of Object.entries(WING) as [Layer, Row[]][]) {
    const calm = rows.map((r, j) => [2, 3].map(k => (rows[Math.max(0, j - 1)]![k]! + 2 * r[k]! + rows[Math.min(rows.length - 1, j + 1)]![k]!) / 4) as V2)
    f.sheet(rows.map((r, j) => (name === 'cover' ? [0, 0.15, 0.4, 0.72, 1] : [0, 0.4, 0.72, 1]).map(t => {
      const end: V2 = t < 1 ? calm[j]! : [r[2], r[3]], x = mix(r[0], end[0], t), y = mix(r[1], end[1], t) - (side < 0 ? 0.03 * (1 - t) : 0), lift = (LIES[name] + 0.01 * Math.sin(Math.PI * t) - Math.min(0.055, 0.7 * under(OVER[name], x, y))) * (j === 0 && name === 'cover' ? 0.1 : 1), looks = faces(x, y, side)
      return { at: [x, y, (out(x, y) + lift) * side] as V3, paper: paper(name, x, y), looks: side > 0 ? looks : [-looks[0], -looks[1], -looks[2]] as V3, mark: { bone: B[name][side > 0 ? 0 : 1]!, thing: side > 0 ? T.wing : T.far, line: side < 0 || r[2] < -0.62 ? LINE.full : LINE.thin, round: 0.034, ink: INK.wing } } // the long feathers lie against the sky, the others on the body
    })))
  }
  // the tail, a flat fan with a torn end
  for (const under of [false, true]) { const n = TAIL_END.length, mark: Mark = { bone: B.tail, thing: T.tail, line: LINE.full, round: 0.2, ink: INK.small }; f.sheet([...TAIL.map(([x, y, w]) => TAIL_END.map((_, k): V3 => { const s = (k / (n - 1)) * 2 - 1; return [x!, y! + (under ? -0.012 : 0.03 * (1 - s * s)), s * w!] })), TAIL_END.map((x, k): V3 => { const s = (k / (n - 1)) * 2 - 1; return [x, 0.605 - 0.2 * (-x - 0.79), s * 0.195] })].map(r => r.map(at => ({ at, paper: paper('tail', at[0], at[2]), mark }))), { back: under }) }
  openWings(f, B.open, [T.wing, T.far], wing, few)
  for (const s of [0, 1] as const) leg(f, s, paper)
  return f
}

/** One leg hangs from its hip straight down: a knee you can see, a thin shank, and a broad foot with three toes and skin between them. */
function leg(f: Flesh, s: 0 | 1, paper: Paper): void {
  const thing = s ? T.farLeg : T.leg, base = { thing, line: LINE.soft, ink: INK.small }, tube = (rows: [number, number][], b: number) => f.sheet(rows.map(([y, r]) => Array.from({ length: 6 }, (_, k) => { const a = (k / 5) * Math.PI * 2; return { at: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, paper: paper('foot', 0.06 + y * 0.2, 0.2 + r * 0.3), mark: { ...base, bone: b, round: r } } })))
  tube([[-0.06, 0.045], [-0.17, 0.034], [-THIGH + 0.035, 0.02], [-THIGH, 0.019]], B.thigh[s]); tube([[0.028, 0.01], [0.012, 0.03], [-0.02, 0.031], [-0.05, 0.018], [-SHANK + 0.05, 0.0165], [-SHANK + 0.01, 0.028], [-SHANK - 0.02, 0.02]], B.shank[s])
  // The foot. At every place it is a little roof: left side, ridge, right side. A toe is thick, the skin between is thin and its front edge is hollow
  const at = (a: number, d: number, side: number, h: number): V3 => [Math.cos(a) * d - Math.sin(a) * side, h, Math.sin(a) * d + Math.cos(a) * side], heel = B.foot[s], mark = (hold: number): Mark => ({ ...base, bone: heel + hold, round: 0.03 }), corner = (a: number, d: number, side: number, h: number, hold: number) => { const p = at(a, d, side, h); return f.point(p, [Math.sin(-a) * side * 20, 1, Math.cos(a) * side * 20], paper('foot', p[0], p[2]), mark(hold)) }
  const toes = TOES.map((a, i) => [0.03 / LONG[i]!, ...JOINT].map((q, j) => { const w = [0.036, 0.03, 0.027, 0.02][j]!, h = [0.062, 0.048, 0.04, 0.026][j]!; return ([[-w, 0.012], [0, h], [w, 0.012]] as V2[]).map(([side, y]) => corner(a, LONG[i]! * q, side, y, j === 0 ? 0 : i * 3 + j)) }))
  toes.forEach((r, i) => { const back = corner(TOES[i]!, -0.03, 0, 0.012, 0); f.tri(r[0]![0]!, back, r[0]![1]!); f.tri(r[0]![1]!, back, r[0]![2]!) }) // the heel is round
  toes.forEach((r, i) => { for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) f.quad(r[j]![k]!, r[j]![k + 1]!, r[j + 1]![k + 1]!, r[j + 1]![k]!); const claw = corner(TOES[i]!, LONG[i]! * 1.14, 0, 0.008, i * 3 + 3); f.tri(r[3]![0]!, r[3]![1]!, claw); f.tri(r[3]![1]!, r[3]![2]!, claw) })
  for (let i = 0; i < 2; i++) {
    const a = toes[i]!, b = toes[i + 1]!, m = SKINS.map((q, j) => corner((TOES[i]! + TOES[i + 1]!) / 2, q * 0.3, 0, 0.02, 10 + i * 2 + j)) as [number, number], c = corner((TOES[i]! + TOES[i + 1]!) / 2, 0.045, 0, 0.03, 0), [, a1, a2, a3] = a.map(r => r[0]!) as [number, number, number, number], [, b1, b2, b3] = b.map(r => r[2]!) as [number, number, number, number]
    for (const t of [[c, a1, m[0]], [a1, a2, m[0]], [b1, c, m[0]], [b2, b1, m[0]], [m[0], a2, m[1]], [b2, m[0], m[1]], [a2, a3, m[1]], [b3, b2, m[1]]] as [number, number, number][]) f.tri(...t)
  }
}
