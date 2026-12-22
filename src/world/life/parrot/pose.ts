// From a pose to the Admiral's bones. A pose is a short list of plain numbers; this file knows how he hangs together:
// his feet hold the bar wherever it goes, his body stays over them, and the neck runs smoothly from the body to wherever the head is.
import { add, bone, chain, clamp, grow, mix, mix3, put, shift, turn, type Bone, type V3 } from '../flesh'
import { B, BONES, HEAD, HINGE, HIPS, rings, STANCE, TAIL_FROM, TALL } from './shape'
import { SHUT, wingBones, type Wing } from './wing'

export interface Foot { /** out to his left or right from where it stands at rest, metres */ side: number; /** lifted off the bar, metres */ up: number; /** forward, metres */ fore: number }
export interface Pose {
  /** the body over his feet: forward, up, out to his side (metres), then nose down, over to his side, turned (degrees) */
  fore: number; high: number; side: number; bow: number; roll: number; yaw: number
  /** how fat he is, 0 thin .. 1 twenty biscuits. Feathers up 0..1. Breathed in 0..1 */
  fat: number; puff: number; breath: number
  /** The head: where it is compared to its place at rest (metres), and where it looks (degrees): turn (more = to his left), nod (more = up), tilt. A bird keeps its head still while its body moves, so it doesn't follow the small movements of the body */
  head: V3; look: [turn: number, nod: number, tilt: number]
  /** 0 the head has its own place, 1 it goes along with the body */ neck: number
  /** how far his beak is open, 0..1 */ beak: number
  /** the tail swung forward or back, and to the side, degrees */ tail: number; wag: number
  /** folded wings held off the body, 0..1 */ loose: number
  /** the open wings, his left (towards z) and his right one */ wings: [Wing, Wing]
  feet: [Foot, Foot]
}
const FOOT: Foot = { side: 0, up: 0, fore: 0 }
export const REST: Pose = { fore: 0, high: 0, side: 0, bow: 0, roll: 0, yaw: 0, fat: 0, puff: 0, breath: 0, head: [0, 0, 0], look: [0, 0, 0], neck: 0, beak: 0, tail: 0, wag: 0, loose: 0, wings: [SHUT, SHUT], feet: [FOOT, FOOT] }
/** a mixture of two poses */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const m = (x: unknown, y: unknown): unknown => typeof x === 'number' ? mix(x, y as number, t) : Array.isArray(x) ? x.map((q, i) => m(q, (y as unknown[])[i])) : Object.fromEntries(Object.entries(x as object).map(([k, q]) => [k, m(q, (y as Record<string, unknown>)[k])]))
  return t <= 0 ? a : t >= 1 ? b : m(a, b) as Pose
}

const S = TALL, big = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S], head0 = big(HEAD), hips = big(HIPS), hinge = big(HINGE), tail0 = big(TAIL_FROM), knees: V3 = big([0.02, 0.12, 0]), belly: V3 = big([-0.02, 0.33, 0])
const round = (at: V3, ...how: Bone[]): Bone => chain(shift(at), ...how, shift([-at[0], -at[1], -at[2]]))
const gone = (body: Bone): Bone => chain(body, shift(belly), grow(0))

/** All bones of this pose. tip: how far the bar tips to his left (z), degrees. The bar turns under him, he stays upright on it: only his feet go with it. */
export function bonesOf(p: Pose, tip = 0): Bone[] {
  const out: Bone[] = Array.from({ length: BONES }), bar = turn('x', -tip)
  // one leg gets longer and the other shorter while the bar tips, so the body only goes along a little
  const lean = clamp(tip, -40, 40) * 0.16, body = chain(shift([p.fore, p.high, p.side]), round(hips, turn('y', p.yaw), turn('z', -p.bow), turn('x', p.roll - lean)))
  const own = add(head0, p.head), at = p.neck > 0 ? mix3(own, put(body, add(head0, p.head)), p.neck) : own, face = chain(shift(at), turn('y', -p.look[0]), turn('z', p.look[1]), turn('x', p.look[2]), shift([-head0[0], -head0[1], 0]))
  rings.forEach((r, i) => {
    // the skin: every row goes partly with the body and partly with the head. Feathers up, breath and biscuits make it rounder, the biscuits most of all low down
    const h = r.head, chest = Math.exp(-(((r.mid[1] / S - 0.44) / 0.2) ** 2)) * (1 - h), low = Math.exp(-(((r.mid[1] / S - 0.24) / 0.2) ** 2)) * (1 - h), k = 1 + 0.12 * p.puff * (1 - h * 0.35) + 0.022 * p.breath * chest + 0.3 * p.fat * low
    out[i] = chain(shift(mix3(put(body, r.mid), put(face, r.mid), h)), turn('y', mix(p.yaw, -p.look[0], h)), turn('z', mix(-p.bow, p.look[1], h)), turn('x', mix(p.roll - lean, p.look[2], h)), grow(1 + (k - 1) * 0.95, 1 + (k - 1) * 0.25, k), shift([-r.mid[0], -r.mid[1], 0]))
  })
  out[B.upper] = chain(face, round(hinge, turn('z', 5 * p.beak))); out[B.jaw] = chain(face, round(hinge, turn('z', -27 * p.beak)))
  // the tail hangs, so it swings a little behind everything the body does. Three pieces, each goes on a bit further
  let t = chain(body, round(tail0, turn('z', p.tail * 0.5 + p.bow * 0.5), turn('y', p.wag * 0.3), turn('x', p.wag * 0.4))); B.tail.forEach((b, i) => { const j: V3 = [tail0[0] - 0.24 * i * S * 0.3, tail0[1] - 0.97 * i * S * 0.3, 0]; if (i) t = chain(t, round(j, turn('z', p.tail * 0.3), turn('x', p.wag * 0.35))); out[b] = t })
  for (const s of [0, 1] as const) {
    const sign = s ? -1 : 1, open = p.wings[s], shoulder: V3 = big([-0.04, 0.66, 0.17 * sign]), wide = 1 + 0.1 * p.puff + 0.24 * p.fat + 0.02 * p.breath
    const shield = chain(body, round(shoulder, turn('x', -26 * p.loose * sign), turn('z', -5 * p.loose)), round(belly, grow(1 + (wide - 1) * 0.8, 1, wide)))
    out[B.wing[s]!] = open.open > 0 ? gone(body) : shield; out[B.tip[s]!] = open.open > 0 ? gone(body) : chain(shield, round(big([-0.12, 0.25, 0.27 * sign]), turn('x', -5 * p.loose * sign)))
    wingBones(open, sign, body).forEach((b, i) => { out[B.open[s] + i] = b })
    // the foot: it holds the bar, and the bar may tip. Lifted, it comes up and forward and its toes hang
    const f = p.feet[s], z = STANCE * S * sign, on = chain(bar, shift([0, 0, f.side])), free = clamp(f.up / 0.06); out[B.foot[s]!] = chain(on, shift([f.fore, f.up, 0]), round([0, 0.02, z], turn('z', -38 * free), grow(1 - 0.12 * free)))
    // the yellow feathers of the leg reach from the body to the foot
    const top = put(body, big([0, 0.2, 0.115 * sign])), foot = put(out[B.foot[s]!]!, big([0.024, 0.035, STANCE * sign])), was = big([0, 0.2, 0.115 * sign]), wasFoot = big([0.024, 0.035, STANCE * sign])
    const d: V3 = [foot[0] - top[0], foot[1] - top[1], foot[2] - top[2]], e: V3 = [wasFoot[0] - was[0], wasFoot[1] - was[1], wasFoot[2] - was[2]] // it's sheared, so its ends stay flat on body and foot
    const k = d[1] / e[1]; out[B.thigh[s]!] = bone([1, 0, 0], [(d[0] - e[0]) / e[1], k, (d[2] - e[2]) / e[1]], [0, 0, 1], [top[0] - was[0] - (was[1] * (d[0] - e[0])) / e[1], top[1] - was[1] * k, top[2] - was[2] - (was[1] * (d[2] - e[2])) / e[1]])
  }
  void knees; return out
}
