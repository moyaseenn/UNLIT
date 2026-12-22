// One moth, built once: a ball of fur with a head and a cone behind, tufts on its outline, two feelers, six legs, two shiny eyes, four wings.
// x is forward, y up, z to its right, and 1 is from wing tip to wing tip. The wings are only a grid here: how each kind's are cut stands in kinds.ts, how they beat in look.ts.
// Every point that isn't on a wing knows two places: in the air, and sitting with its feet on the ground (y = FEET).
import { BufferGeometry, Float32BufferAttribute } from 'three'
import { add, clamp, cross, mix, mix3, soft, through, unit, type V3 } from '../flesh'
import { HINGE, STEPS } from './kinds'

/** what a point belongs to */
export const PART = { body: 0, tuft: 1, eye: 2, feeler: 3, leg: 4, fore: 5, hind: 6 }
/** how high its middle is over its feet when it sits */
export const FEET = -0.082

interface Fine { /** steps along a front wing, a hind wing, and from the front edge to the hem */ fore: number; hind: number; chord: number; /** rows and columns of the body */ rows: number; round: number; tufts: boolean; small: boolean; /** a Great Moth: finer fur, bigger eyes that look at us, and front feet that hold on to an edge */ great?: boolean; /** how many steps the table of its wings has (look.ts, Family) */ table?: number }
/** near: to look at. far: one of hundreds. big: a Great Moth */
export const FINE = { near: { fore: 12, hind: 12, chord: 3, rows: 15, round: 8, tufts: true, small: true }, far: { fore: 4, hind: 4, chord: 1, rows: 5, round: 4, tufts: false, small: false }, big: { fore: 48, hind: 48, chord: 6, rows: 30, round: 20, tufts: true, small: true, great: true, table: 48 } } satisfies Record<string, Fine>

/** the body from its tail to its nose: forward, height of its middle, half as high, half as wide */
const BODY: [number, number, number, number][] = [
  [-0.29, -0.028, 0.004, 0.004], [-0.275, -0.026, 0.019, 0.02], [-0.24, -0.022, 0.031, 0.033], [-0.19, -0.016, 0.042, 0.044], [-0.14, -0.01, 0.048, 0.05], [-0.09, -0.006, 0.05, 0.053], [-0.045, -0.004, 0.051, 0.054], [-0.015, -0.001, 0.057, 0.06], [0.02, 0.002, 0.063, 0.068], [0.052, 0.002, 0.06, 0.066], [0.078, 0, 0.047, 0.05], [0.094, 0, 0.034, 0.037], [0.112, 0.002, 0.032, 0.036], [0.13, 0, 0.025, 0.028], [0.142, -0.005, 0.01, 0.012],
]
/** where the belly begins */

export function mothShape(o: Fine): BufferGeometry {
  const p: number[] = [], sit: number[] = [], n: number[] = [], part: number[] = [], paper: number[] = [], thin: number[] = [], wide: number[] = [], index: number[] = []
  const point = (at: V3, low: V3, looks: V3, what: [number, number, number, number], on: [number, number] = [0, 0], r = 0, comb: V3 = [0, 0, 0]): number => { p.push(...at); sit.push(...low); n.push(...unit(looks)); part.push(...what); paper.push(...on); thin.push(r); wide.push(...comb); return p.length / 3 - 1 }
  const quad = (a: number, b: number, c: number, d: number): void => { index.push(a, b, c, a, c, d) }
  const grid = (ids: number[][]): void => { for (let j = 0; j + 1 < ids.length; j++) for (let k = 0; k + 1 < ids[j]!.length; k++) quad(ids[j]![k]!, ids[j + 1]![k]!, ids[j + 1]![k + 1]!, ids[j]![k + 1]!) }

  // ---- the body. The belly hangs a little when it sits
  const at = (t: number): [number, number, number, number] => through(BODY, t * (BODY.length - 1)) as [number, number, number, number]
  const rest = (q: V3): V3 => { const k = soft(-0.03, -0.29, q[0]); return [q[0], q[1] - 0.03 * k, q[2]] }
  const skin = (t: number, a: number, k = 1): { at: V3; looks: V3 } => { const [x, y, h, w] = at(t), f = at(clamp(t + 0.02)), b = at(clamp(t - 0.02)), slope = -(f[2] - b[2]) / Math.max(f[0] - b[0], 1e-4); return { at: [x, y + Math.cos(a) * h * k, Math.sin(a) * w * k], looks: [clamp(slope, -1.5, 1.5), Math.cos(a), Math.sin(a) * (h / Math.max(w, 1e-4))] } }
  grid(Array.from({ length: o.rows + 1 }, (_, j) => { const t = j / o.rows; return Array.from({ length: o.round + 1 }, (_, k) => { const a = (k / o.round) * Math.PI * 2, q = skin(t, a), [x] = at(t); return point(q.at, rest(q.at), q.looks, [PART.body, t, 0, 0], [x, 1 - Math.abs(k / o.round - 0.5) * 2]) }) }))

  // ---- the fur: pointed tufts that overlap like the leaves of an artichoke. The outline of the moth is their tips, no two alike
  let dice = 7; const rnd = () => { dice = (dice * 16807) % 2147483647; return dice / 2147483647 }
  /** t, a: where on the body it grows. back: how much it lies down, 0 stands up, 1 lies flat to the tail, less than 0 to the nose */
  const tuft = (t: number, a: number, back: number, long: number, wide: number, dark = 0): void => {
    const root = skin(t, a, 0.86), up = unit(root.looks), dir = unit([-back, up[1] * (1 - Math.abs(back) * 0.75), up[2] * (1 - Math.abs(back) * 0.75)]), side = unit(cross(dir, up)), under: [number, number] = [root.at[0] - back * long * 0.35, Math.abs(((a / Math.PI + 9) % 2) - 1)], bend = (s: number): V3 => add(add(root.at, dir, long * s), up, -long * 0.16 * s * s + 0.004)
    const ids: number[] = [], lean = (rnd() - 0.5) * 0.4; for (const [s, w] of [[0, 1], [0.5, 0.86], [0.8, 0.45]] as const) for (const m of [-1, 1]) { const q = add(bend(s), side, (m * w + lean * s) * wide * 0.5); ids.push(point(q, rest(q), add(up, dir, 0.12), [PART.tuft, s, m * w, dark], under)) }
    const tip = add(bend(1), side, lean * wide * 0.6), last = point(tip, rest(tip), add(up, dir, 0.2), [PART.tuft, 1, 0, dark], under); quad(ids[0]!, ids[2]!, ids[3]!, ids[1]!); quad(ids[2]!, ids[4]!, ids[5]!, ids[3]!); index.push(ids[4]!, last, ids[5]!)
  }
  const more = o.great ? 1.6 : 1, thinner = o.great ? 0.68 : 1
  const ring = (t: number, from: number, to: number, few: number, back: number, long: number, wider: number, dark = 0) => { const count = Math.round(few * more), wide = wider * thinner; for (let i = 0; i < count; i++) { const a = ((from + (to - from) * ((i + 0.5 + (rnd() - 0.5) * 0.5) / count)) * Math.PI) / 180; tuft(t + (rnd() - 0.5) * 0.02, a, back + (rnd() - 0.5) * 0.2, long * (0.78 + rnd() * 0.5), wide * (0.85 + rnd() * 0.35), dark) } }
  if (o.great) for (let i = 0; i < 9; i++) ring(0.075 + i * 0.036, -96, 96, 9, 0.93, 0.05, 0.034, i % 2) // the belly of a great one is furry in rings, all the way down
  if (o.tufts) {
    if (o.great) { ring(0.43, -112, 112, 12, 0.87, 0.066, 0.034); ring(0.495, -126, 126, 13, 0.78, 0.06, 0.032); ring(0.565, -142, 142, 15, 0.58, 0.05, 0.03); ring(0.635, -150, 150, 15, 0.3, 0.046, 0.027) }
    ring(0.4, -100, 100, 9, 0.9, 0.07, 0.034, 1)      // the mantle falls over the first ring of the belly
    ring(0.46, -118, 118, 12, 0.84, 0.066, 0.034)
    ring(0.53, -132, 132, 14, 0.7, 0.056, 0.031)      // the shoulders, over the roots of the wings
    ring(0.6, -150, 150, 15, 0.46, 0.048, 0.028)
    ring(0.67, -150, 150, 15, 0.16, 0.044, 0.026)     // the collar stands up like a lion's mane
    ring(0.75, -125, 125, 11, -0.2, 0.034, 0.022)     // and frames the face
    ring(0.9, -55, 55, 4, -0.45, 0.026, 0.018)        // a little fringe over the eyes
    ring(0.5, 140, 220, 5, 0.6, 0.05, 0.034, 1)       // the chest
    ring(0.055, -180, 180, 8, 0.95, 0.042, 0.022, 1)  // the brush at the tail
  }
  if (o.small) {
    // ---- the eyes: two black balls, bigger than real ones, or nobody would ever see a lantern in them
    const E = o.great ? 9 : 5, R = o.great ? 20 : 8
    for (const s of [-1, 1]) grid(Array.from({ length: E + 1 }, (_, j) => Array.from({ length: R + 1 }, (_, k) => { const b = (j / E) * Math.PI * 0.62, a = (k / R) * Math.PI * 2, out = unit(o.great ? [0.34, 0.66, s * 0.66] : [0.42, 0.22, s * 0.88]), e1 = unit(cross(out, [0, 1, 0])), e2 = cross(e1, out), look = add(add(out.map(x => x * Math.cos(b)) as V3, e1, Math.sin(b) * Math.cos(a)), e2, Math.sin(b) * Math.sin(a)), q = add(o.great ? [0.112, 0.014, s * 0.027] : [0.115, 0.005, s * 0.022], look, o.great ? 0.0265 : 0.0185); return point(q, rest(q), look, [PART.eye, Math.cos(b), a, s]) })))
    // ---- the feelers: a quill with a comb on both sides. The teeth are cut in look.ts
    const quill: V3[] = [[0.13, 0.02, 0.011], [0.16, 0.05, 0.032], [0.184, 0.066, 0.066], [0.193, 0.066, 0.104], [0.186, 0.052, 0.14], [0.17, 0.034, 0.166]], low: V3[] = [[0.13, 0.016, 0.012], [0.166, 0.018, 0.036], [0.186, 0.006, 0.072], [0.186, -0.01, 0.108], [0.17, -0.026, 0.14], [0.15, -0.038, 0.16]], N = o.great ? 22 : 9
    for (const s of [-1, 1]) grid(Array.from({ length: N + 1 }, (_, j) => { const t = j / N, on = (l: V3[], u: number): V3 => { const q = through(l, clamp(u) * (l.length - 1)) as V3; return [q[0], q[1], q[2] * s] }, half = (o.great ? 0.029 : 0.0215) * Math.min(1, t * 7 + 0.1) * (1 - t ** 2.4 * 0.95), row = (l: V3[]) => { const c = on(l, t), along = unit(add(on(l, t + 0.05), on(l, t - 0.05), -1)), face = unit(cross(along, cross([0.35, 0.94, 0], along))); return { c, side: cross(along, face), face } }, a = row(quill), b = row(low); return [-1, 0, 1].map(m => point(a.c, b.c, add(a.face, a.side, m * 0.25), [PART.feeler, t, m, s], [half, 0], 0, [a.side[0] * m * half, a.side[1] * m * half, a.side[2] * m * half])) }))
    // ---- the legs: folded under the shoulders in the air, standing when it sits. Three sticks each: thigh, shin, foot
    const legs: [V3[], V3[]][] = [
      [[[0.06, -0.045, 0.02], [0.095, -0.066, 0.036], [0.078, -0.09, 0.03], [0.05, -0.092, 0.026]], [[0.055, -0.03, 0.024], [0.095, -0.022, 0.07], [0.128, FEET + 0.004, 0.096], [0.158, FEET, 0.108]]],
      [[[0.02, -0.05, 0.024], [0.012, -0.084, 0.05], [-0.03, -0.094, 0.044], [-0.062, -0.09, 0.034]], [[0.018, -0.032, 0.028], [0.034, -0.014, 0.096], [0.03, FEET + 0.004, 0.142], [0.022, FEET, 0.17]]],
      [[[-0.012, -0.046, 0.02], [-0.06, -0.074, 0.042], [-0.125, -0.084, 0.046], [-0.178, -0.1, 0.05]], [[-0.014, -0.032, 0.024], [-0.052, -0.016, 0.086], [-0.112, FEET + 0.004, 0.13], [-0.148, FEET, 0.148]]],
    ], fat = [0.0085, 0.0068, 0.0042, 0.0026]
    if (o.great) legs[0]![1] = [[0.055, -0.03, 0.024], [0.075, -0.018, 0.078], [0.07, FEET + 0.03, 0.112], [0.062, FEET - 0.012, 0.118]] // the front feet hold on to the edge of the wall
    for (const [fly, stand] of legs) for (const s of [-1, 1]) {
      const joint = (l: V3[], i: number): V3 => [l[i]![0], l[i]![1], l[i]![2] * s], frame = (l: V3[], i: number): [V3, V3] => { const d = unit(add(joint(l, Math.min(3, i + 1)), joint(l, Math.max(0, i - 1)), -1)), a = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); return [a, cross(a, d)] }
      grid([0, 1, 2, 3].map(i => { const [a, b] = frame(fly, i), [c, d] = frame(stand, i); return [0, 1, 2, 3].map(k => { const w = (k / 3) * Math.PI * 2, u: V3 = add(add([0, 0, 0], a, Math.cos(w)), b, Math.sin(w)), v: V3 = add(add([0, 0, 0], c, Math.cos(w)), d, Math.sin(w)); return point(joint(fly, i), joint(stand, i), mix3(u, v, 0.5), [PART.leg, i / 3, 0, s], [k, i], fat[i]!) }) }))
    }
  } else for (const s of [-1, 1]) index.push(point([0.12, 0.01, s * 0.01], [0.12, 0.01, s * 0.01], [0.3, 1, 0], [PART.feeler, 0, 0, s], [0.02, 0]), point([0.18, 0.05, s * 0.05], [0.18, 0.01, s * 0.05], [0.3, 1, 0], [PART.feeler, 0.5, 1, s], [0.02, 0]), point([0.17, 0.03, s * 0.15], [0.16, -0.02, s * 0.14], [0.3, 1, 0], [PART.feeler, 1, 0, s], [0.02, 0]))

  // ---- the wings: which step from the shoulder, how far from the front edge to the hem, which side
  for (const [what, steps, hinge] of [[PART.hind, o.hind, HINGE.hind], [PART.fore, o.fore, HINGE.fore]] as const) for (const s of [-1, 1]) grid(Array.from({ length: steps + 1 }, (_, i) => Array.from({ length: o.chord + 1 }, (_, k) => point([...hinge] as V3, [...hinge] as V3, [0, 1, 0], [what, Math.round(mix(0, o.table ?? STEPS, i / steps)), k / o.chord, s]))))

  const g = new BufferGeometry(); for (const [name, list, size] of [['position', p, 3], ['aSit', sit, 3], ['normal', n, 3], ['aPart', part, 4], ['aPaper', paper, 2], ['aThin', thin, 1], ['aWide', wide, 3]] as const) g.setAttribute(name, new Float32BufferAttribute(list, size)); g.setIndex(index); return g
}
