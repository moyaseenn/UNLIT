/**
 * The body every street moth has: a fat furry back, a ruff, a small head with
 * two dark eyes, feathered feelers, six legs and four wings. A kind changes its
 * sizes, its fur and its wings, never how it's put together.
 *
 * It lies the way a moth lies: z runs forward to the head, y up, x to its right.
 * One unit is the length of a front wing.
 */
import type { BufferGeometry } from 'three'
import { TAU, clamp, smooth, through, type P2 } from './curve'
import { Clay, Rig, Trunk, add, between, type Fur, type Hoop, type Joint, type Pull, type V3 } from './clay'
import type { Kind } from './kinds'
import { EYE, FUR, SKIN } from './light'
import { STRIP, type WingSheet } from './sheet'

/** Which paint is which, for every moth. */
export const PAINT = { back: 0, ruff: 1, belly: 2, stripe: 3, head: 4, legs: 5, eye: 6, feeler: 7, ground: 8, backPale: 9, spare: 10 } as const
export const LEGS = ['R1', 'R2', 'R3', 'L1', 'L2', 'L3'] as const
export type Leg = (typeof LEGS)[number]
/** hip, knee and foot of the three right legs, standing */
const LEG: Record<1 | 2 | 3, [V3, V3, V3]> = {
  1: [[0.07, -0.05, 0.17], [0.21, 0.02, 0.33], [0.24, -0.20, 0.44]],
  2: [[0.09, -0.06, 0.07], [0.29, 0.02, 0.10], [0.37, -0.20, 0.10]],
  3: [[0.08, -0.05, -0.03], [0.25, 0.01, -0.15], [0.33, -0.20, -0.28]],
}
export const legAt = (leg: Leg): [V3, V3, V3] => LEG[Number(leg[1]) as 1 | 2 | 3].map(([x, y, z]) => [leg[0] === 'L' ? -x : x, y, z]) as [V3, V3, V3]

export interface Body { geometry: BufferGeometry; rig: Rig; triangles: number }

export function streetBody(kind: Kind, sheet: WingSheet): Body {
  const { long = 1, fat = 1, fan = 0, ruff = 1, feeler = 'feather', feelerLong = 1 } = kind.body ?? {}
  const tail = -0.62 * long, joints: Joint[] = [
    { name: 'root', from: null, at: [0, 0, 0] }, { name: 'chest', from: 'root', at: [0, 0, 0.04] }, { name: 'head', from: 'chest', at: [0, 0.01, 0.20] },
    { name: 'tail1', from: 'chest', at: [0, 0, -0.12] }, { name: 'tail2', from: 'tail1', at: [0, -0.01, -0.30 * long] }, { name: 'tail3', from: 'tail2', at: [0, -0.02, -0.45 * long] },
  ]
  for (const [s, k] of [['R', 1], ['L', -1]] as const) {
    joints.push({ name: 'fore' + s, from: 'chest', at: [k * 0.06, 0.05, 0.08] }, { name: 'fore' + s + '2', from: 'fore' + s, at: [k * 0.52, 0.05, 0.22] })
    joints.push({ name: 'hind' + s, from: 'chest', at: [k * 0.06, 0.03, -0.06] }, { name: 'hind' + s + '2', from: 'hind' + s, at: [k * 0.38, 0.03, -0.22] })
    joints.push({ name: 'feel' + s, from: 'head', at: [k * 0.035, 0.065, 0.315] }, { name: 'feel' + s + '2', from: 'feel' + s, at: [k * 0.13, 0.12, 0.42] }, { name: 'feel' + s + '3', from: 'feel' + s + '2', at: [k * 0.27, 0.13, 0.50] })
  }
  for (const l of LEGS) { const [hip, knee, foot] = legAt(l); joints.push({ name: l, from: 'chest', at: hip }, { name: l + 'b', from: l, at: knee }); void foot }
  const rig = new Rig(joints), J = (n: string): number => rig.of(n), clay = new Clay()

  // ---- wings first, they are what you see
  const reach = (out: number, a: string): Pull => { const t = smooth(0.34, 0.78, out); return [[J(a), 1 - t], [J(a + '2'), t]] }
  for (const [s, left] of [['R', false], ['L', true]] as const) {
    clay.wing(sheet, 'hind', left, [4, 4], (o, r) => 0.030 + 0.030 * Math.sin(o * Math.PI) - 0.035 * o * r, o => reach(o, 'hind' + s), PAINT.ground)
    clay.wing(sheet, 'fore', left, [5, 4], (o, r) => 0.058 + 0.045 * Math.sin(o * Math.PI * 0.8) - 0.05 * o * r, o => reach(o, 'fore' + s), PAINT.ground)
  }

  // ---- the body under the fur
  const chain = (z: number): Pull => (z > 0.20 ? between(J('chest'), J('head'), smooth(0.17, 0.25, z)) : z > -0.12 ? [[J('chest'), 1]] : z > -0.30 * long ? between(J('chest'), J('tail1'), smooth(-0.10, -0.22, z)) : z > -0.45 * long ? between(J('tail1'), J('tail2'), smooth(-0.28 * long, -0.38 * long, z)) : between(J('tail2'), J('tail3'), smooth(-0.43 * long, -0.55 * long, z)))
  const hoop = (z: number, w: number, h: number, y = 0, soft = fat): Hoop => ({ k: -z, p: [0, y, z], w: w * soft, h: h * soft, pull: chain(z) })
  const trunk = new Trunk([
    hoop(0.385, 0.004, 0.004, -0.005, 1), hoop(0.355, 0.058, 0.058, 0, 1), hoop(0.29, 0.086, 0.082, 0.004, 1), hoop(0.22, 0.082, 0.080, 0.004),
    hoop(0.14, 0.130, 0.122), hoop(0.04, 0.162, 0.150), hoop(-0.08, 0.142, 0.130), hoop(-0.17, 0.114, 0.108, -0.004), hoop(-0.28 * long, 0.122, 0.114, -0.010), hoop(-0.42 * long, 0.098, 0.093, -0.020), hoop(-0.54 * long, 0.054, 0.052, -0.030), hoop(tail, 0.006, 0.006, -0.036),
  ])
  clay.of(SKIN, PAINT.belly, { line: 0 }); trunk.core(clay, [0.385, 0.35, 0.29, 0.21, 0.12, 0.02, -0.12, -0.30 * long, -0.46 * long, tail].map(z => -z), 7)
  // ---- fur, from the tail up, every row lying over the one behind it
  const row = (z: number, long: number, n: number, paint: number, second: number, o: Partial<Fur> = {}): void => { clay.of(FUR, paint, { second, strip: o.strip ?? STRIP.short, line: 1 }); trunk.fur(clay, { k: -z, long: long * 1.18, n, strip: STRIP.short, parts: 8, lift: 0.30, ...o }) }
  if (fan) row(-0.47 * long, 0.24 * fan, 9, PAINT.stripe, PAINT.ruff, { lift: 0.62, strip: STRIP.long })
  row(-0.40 * long, 0.19 * long, 9, PAINT.stripe, PAINT.belly); row(-0.28 * long, 0.19 * long, 10, PAINT.back, PAINT.belly); row(-0.16, 0.20 * long, 11, PAINT.stripe, PAINT.back)
  row(-0.02, 0.25, 10, PAINT.back, PAINT.backPale, { strip: STRIP.long, lift: 0.42, parts: 9 }); row(0.115, 0.23 * ruff, 11, PAINT.back, PAINT.backPale, { strip: STRIP.long, lift: 0.50, parts: 9 })
  row(0.205, 0.185 * ruff, 9, PAINT.ruff, PAINT.ruff, { strip: STRIP.long, lift: 0.80, parts: 9 }); row(0.295, 0.12, 8, PAINT.head, PAINT.head, { lift: 0.55, parts: 7 })

  for (const s of ['R', 'L'] as const) {
    const k = s === 'R' ? 1 : -1
    // ---- an eye: half a ball on the side of the face
    clay.of(EYE, PAINT.eye, { line: 0.8 })
    const mid: V3 = [k * 0.058, 0.010, 0.330], out: V3 = [k * 0.80, 0.10, 0.60], side: V3 = [k * 0.60, 0, -0.80], up: V3 = [-k * 0.08, 0.99, -0.06], R = 0.047
    clay.net([0, 0.55, 0.9, 1.35].map(t => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU, d = add(add(add([0, 0, 0], out, Math.cos(t)), side, Math.sin(t) * Math.cos(a)), up, Math.sin(t) * Math.sin(a)); return { p: add(mid, d, R), n: d, uv: [0.5 + 0.5 * Math.sin(t) * Math.cos(a), 0.5 + 0.5 * Math.sin(t) * Math.sin(a)] as P2, pull: [[J('head'), 1]] as Pull } })), true)
    // ---- a feeler: a quill with a comb on each side
    const L = feelerLong, way = through([[0, 0], [0.10, 0.10], [0.24, 0.185], [0.42, 0.20]], 6), wide = (t: number): number => feeler === 'thread' ? 0.010 : feeler === 'club' ? 0.012 + 0.030 * smooth(0.55, 0.85, t) * (1 - smooth(0.92, 1, t)) : (feeler === 'comb' ? 0.055 : 0.088) * Math.pow(Math.sin(Math.PI * clamp(0.10 + t * 0.88)), 0.7)
    const quill = way.map(([x, z], i) => ({ p: [k * (0.035 + x * L), 0.065 + 0.075 * Math.sin((i / 6) * 2.2), 0.315 + z * L] as V3, t: i / 6 })), pull = (t: number): Pull => (t < 0.45 ? between(J('feel' + s), J('feel' + s + '2'), smooth(0.12, 0.45, t)) : between(J('feel' + s + '2'), J('feel' + s + '3'), smooth(0.5, 0.85, t)))
    if (feeler === 'thread' || feeler === 'club') { clay.of(SKIN, PAINT.feeler, { line: 0.7 }); clay.tube(quill.map(q => ({ p: q.p, r: wide(q.t), pull: pull(q.t) })), 3) }
    else for (const e of [-1, 1]) {
      clay.of(FUR, PAINT.feeler, { strip: STRIP.comb, line: 0.55 })
      clay.net([0, 1].map(v => quill.map((q, i) => { const a = quill[Math.max(0, i - 1)]!.p, b = quill[Math.min(6, i + 1)]!.p, l = Math.hypot(b[0] - a[0], b[2] - a[2]), n: V3 = [(-(b[2] - a[2]) / l) * e, 0.35, ((b[0] - a[0]) / l) * e]; return { p: add(q.p, n, wide(q.t) * v * 1.22), n: [0, 1, 0] as V3, uv: [q.t * 1.25, v] as P2, pull: pull(q.t) } })))
    }
  }
  // ---- legs: furry down to the knee, then thin as wire
  for (const l of LEGS) {
    const [hip, knee, foot] = legAt(l), up = J(l), low = J(l + 'b')
    clay.of(SKIN, PAINT.legs, { line: 0.8 }).tube([{ p: hip, r: 0.026, pull: [[up, 1]] }, { p: add(hip, [(knee[0] - hip[0]) * 0.6, (knee[1] - hip[1]) * 0.6, (knee[2] - hip[2]) * 0.6]), r: 0.024, pull: [[up, 1]] }, { p: knee, r: 0.012, pull: [[up, 0.5], [low, 0.5]] }, { p: foot, r: 0.007, pull: [[low, 1]] }, { p: add(foot, [Math.sign(foot[0]) * 0.03, -0.004, 0.02]), r: 0.003, pull: [[low, 1]] }], 3)
  }
  return { geometry: clay.build(), rig, triangles: clay.triangles }
}
