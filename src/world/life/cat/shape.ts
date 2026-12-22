// The cat of the Radio Tower, asleep on her shelf. Drawn over photos of real ginger cats that sleep like this (docs/research/real/cat.md): chin on the front paws, the back in two hills,
// the highest over the hip, the big thigh behind, the hind foot poking out from under it, and the tail hanging over the end of the shelf. x to her rump, y up from the shelf, z to us, metres.
import { add, clamp, cross, Flesh, through, unit, type Mark, type V2, type V3 } from '../flesh'
import { INK, LINE } from '../ink'

export type Part = 'body' | 'face' | 'ear' | 'paw' | 'tail'
/** where a place lies on her painted sheet. body and tail: seen from the side. face: seen from in front. ear: across, up (inside), or across, -up (outside). paw: along, round */
export type CatPaper = (part: Part, x: number, y: number) => V2

/** The body from the rump to the neck: x, upper edge, lower edge, half as wide as this */
const BODY: number[][] = [[0.835, 0.17, 0.1, 0.012], [0.825, 0.25, 0.03, 0.075], [0.79, 0.345, 0.0, 0.135], [0.71, 0.432, 0, 0.183], [0.6, 0.487, 0, 0.21], [0.47, 0.51, 0, 0.222], [0.33, 0.497, 0, 0.218], [0.19, 0.448, 0, 0.202], [0.05, 0.418, 0, 0.19], [-0.08, 0.425, 0, 0.19], [-0.2, 0.432, 0, 0.184], [-0.3, 0.408, 0.01, 0.165], [-0.39, 0.365, 0.05, 0.135], [-0.46, 0.32, 0.1, 0.08]]
const ROWS = 22, AROUND = 18
/** the tail: her place, and how thick */
export const TAIL: number[][] = [[0.72, 0.12, 0.1, 0.05], [0.82, 0.095, 0.15, 0.055], [0.905, 0.035, 0.18, 0.052], [0.945, -0.07, 0.19, 0.049], [0.955, -0.19, 0.195, 0.047], [0.95, -0.31, 0.2, 0.046], [0.955, -0.42, 0.205, 0.045], [0.985, -0.51, 0.21, 0.042], [1.035, -0.555, 0.215, 0.036], [1.075, -0.56, 0.22, 0.012]]
/** Her head: its middle, how big (to the nose, up, to the side), and which way it lies, degrees: turned to us, chin down, cheek on the paw */
export const HEAD: V3 = [-0.49, 0.235, 0.075], SKULL: V3 = [0.152, 0.162, 0.19], LIES: [turn: number, nod: number, tilt: number] = [-128, -12, 7]
const HEAD_ROWS = [0, 0.16, 0.32, 0.5, 0.7, 0.92, 1.15, 1.4, 1.7, 2.05, 2.45, 2.85, Math.PI], HEAD_AROUND = 20
/** the ears stand on the upper corners of the skull: how far to the side, how high, how far back */
export const EAR: V3 = [-0.012, 0.118, 0.112], EAR_HIGH = 0.155, EAR_WIDE = 0.092
/** the legs one can see, from the body to the toes: near and far front leg, near hind foot */
const LEGS: number[][][] = [
  [[-0.04, 0.1, 0.06, 0.04], [-0.16, 0.075, 0.125, 0.056], [-0.3, 0.058, 0.165, 0.054], [-0.46, 0.05, 0.17, 0.048], [-0.57, 0.053, 0.155, 0.056], [-0.64, 0.051, 0.142, 0.055], [-0.685, 0.045, 0.134, 0.022]],
  [[-0.2, 0.07, -0.04, 0.045], [-0.34, 0.06, -0.02, 0.05], [-0.52, 0.05, 0.0, 0.047], [-0.65, 0.052, 0.02, 0.054], [-0.715, 0.049, 0.03, 0.052], [-0.75, 0.044, 0.035, 0.02]],
  [[0.38, 0.07, 0.1, 0.045], [0.27, 0.058, 0.165, 0.05], [0.16, 0.05, 0.213, 0.052], [0.05, 0.051, 0.23, 0.057], [-0.02, 0.049, 0.228, 0.053], [-0.062, 0.044, 0.222, 0.02]],
]
/** where the toes of each leg end, so all three can lie beside each other on the sheet */
const TOES = LEGS.map(l => l[l.length - 1]![0]!)

export const B = { body: 0, head: ROWS, ears: [ROWS + 1, ROWS + 2], legs: [ROWS + 3, ROWS + 4, ROWS + 5], tail: ROWS + 6 } as const, BONES = ROWS + 6 + TAIL.length
const T = { body: 1, head: 2, ear: 2, far: 3, near: 4, hind: 5 }
export const rows = Array.from({ length: ROWS }, (_, i) => through(BODY, (i / (ROWS - 1)) * (BODY.length - 1)))

/** the skin of the head, a hand's breadth round the skull with a muzzle in front, cheeks at the sides and a small chin */
function skull(a: number, b: number): V3 {
  const d: V3 = [Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b)], r = 1 / Math.hypot(d[0] / SKULL[0], d[1] / SKULL[1], d[2] / SKULL[2]), near = (to: V3, wide: number): number => { const u = unit(to); return Math.exp(-((Math.acos(clamp(d[0] * u[0] + d[1] * u[1] + d[2] * u[2], -1, 1)) / wide) ** 2)) }
  return [0, 1, 2].map(i => d[i]! * (r + 0.05 * near([1, -0.42, 0], 0.4) + 0.012 * near([0.8, -0.35, 0.45], 0.35) + 0.012 * near([0.8, -0.35, -0.45], 0.35) + 0.016 * near([0.35, -0.55, 0.8], 0.45) + 0.016 * near([0.35, -0.55, -0.8], 0.45) - 0.016 * near([1, 0.12, 0.42], 0.24) - 0.016 * near([1, 0.12, -0.42], 0.24))) as V3
}
/** a round limb along these places */
function limb(f: Flesh, way: number[][], n: number, mark: (j: number) => Mark, paper: (j: number, k: number, at: V3) => V2, around = 8): void {
  f.sheet(way.map((q, j) => { const a = way[Math.max(0, j - 1)]!, b = way[Math.min(n - 1, j + 1)]!, along = unit([b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!]), side = unit(cross(along, Math.abs(along[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), up = cross(side, along); return Array.from({ length: around + 1 }, (_, k) => { const w = (k / around) * Math.PI * 2, at = add(add([q[0]!, q[1]!, q[2]!], side, Math.cos(w) * q[3]!), up, Math.sin(w) * q[3]!); return { at, paper: paper(j, k, at), mark: mark(j) } }) }))
}

export function catShape(paper: CatPaper): Flesh {
  const f = new Flesh(), swell = (x: number, y: number, at: V2, r: V2, k: number): number => k * Math.exp(-(((x - at[0]) / r[0]) ** 2) - ((y - at[1]) / r[1]) ** 2)
  // the body: flat where she lies, round above, with a thigh and a shoulder under the skin
  f.sheet(rows.map((q, j) => { const [x, top, low, w] = q as [number, number, number, number], c = (top + low) / 2, h = (top - low) / 2; return Array.from({ length: AROUND + 1 }, (_, k) => {
    const a = (k / AROUND) * Math.PI * 2, up = Math.cos(a), out = Math.sin(a), flat = up < 0 ? 0.55 : 1, y = c + h * Math.sign(up) * Math.abs(up) ** flat, z = w * Math.sign(out) * Math.abs(out) ** (up < 0 ? 0.7 : 1), near = out > 0 ? 1 : 0, more = near * out * (swell(x, y, [0.5, 0.17], [0.19, 0.19], 0.075) + swell(x, y, [-0.17, 0.2], [0.11, 0.17], 0.025) - swell(x, y, [0.17, 0.2], [0.1, 0.2], 0.018))
    return { at: [x, y, z + more] as V3, paper: paper('body', x, y), mark: { bone: B.body + j, thing: T.body, line: LINE.full, round: 0.2, ink: INK.wing } } }) }))
  // the head is one closed form of its own that sinks into the neck
  const head: Mark = { bone: B.head, thing: T.head, line: LINE.full, round: 0.16, ink: INK.head }
  f.sheet(HEAD_ROWS.map(a => Array.from({ length: HEAD_AROUND + 1 }, (_, k) => { const p = skull(a, (k / HEAD_AROUND) * Math.PI * 2); return { at: p, paper: paper('face', p[2] / 1.13, p[1] / 1.13), mark: head } })))
  for (const s of [0, 1] as const) {
    // an ear: a cup, pink inside, fur outside, wide where it stands on the head
    const side = s ? -1 : 1, mark: Mark = { bone: B.ears[s], thing: T.ear + 0, line: LINE.full, round: 0.04, ink: INK.small }
    for (const back of [false, true]) f.sheet([0, 0.3, 0.58, 0.82, 1].map(t => [-1, -0.5, 0, 0.5, 1].map(u => { const w = EAR_WIDE * (1 - t ** 1.6), deep = (1 - u * u) * (1 - t) * (back ? 0.055 : 0.03); return { at: [-deep + 0.012 * t, EAR_HIGH * t - 0.03 * (1 - t), side * (u * w + 0.03 * t)] as V3, paper: paper('ear', u * w, (back ? -1 : 1) * EAR_HIGH * t), mark } })), { back: back === (side > 0) })
  }
  LEGS.forEach((way, i) => limb(f, way, way.length, () => ({ bone: B.legs[i]!, thing: [T.near, T.far, T.hind][i]!, line: LINE.soft, round: 0.05, ink: INK.small }), (_, __, at) => paper('paw', at[0] - TOES[i]! + i * 0.56, at[1]), 8))
  const fine = Array.from({ length: 19 }, (_, i) => through(TAIL, i / 2)); limb(f, fine, 19, j => ({ bone: B.tail + Math.min(TAIL.length - 1, Math.round(j / 2)), thing: T.body, line: LINE.full, round: 0.05, ink: INK.small }), (j, k) => paper('tail', j / 18, k / 8), 8)
  return f
}
