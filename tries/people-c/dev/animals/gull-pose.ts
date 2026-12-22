// From a pose to the gull's bones. A pose is a short list of plain numbers; this file knows how a bird hangs together:
// the feet hold on to a round bar, ankles fold by themselves, the neck runs smoothly from the body to wherever the head is.
import { add, aim, between, bone, chain, clamp, grow, knee, mix, mix3, put, shift, soft, stick, turn, type Bone, type V3 } from './body'
import { B, BONES, HEAD, HIP, HOLDS, rings, SHANK, THIGH } from './gull-shape'
import { SHUT, wingBones, type Wing } from './gull-wing'

/** What it stands on, in the gull's own frame: a round bar. top: how high its upper side lies there, along the bar, round: its radius (a big one is as good as flat) */
export interface Perch { top(along: number): number; round: number }
export const FLAT: Perch = { top: () => 0, round: 9 }

export interface Foot { /** along the bar, metres from the middle */ along: number; /** round the bar, metres from its top, more = towards us */ side: number; /** which way the toes point, degrees, 0 along the bar, more = away from us */ turn: number; /** lifted for a step, metres */ up: number; /** how much the lifted foot hangs down, 0 flat .. 1 */ hang: number; /** toes: 0 closed, 1 normal, 1.3 wide open */ spread: number }
export interface Pose {
  /** where he stands: along the bar and round it, and which way he faces, degrees */
  at: [along: number, side: number]; facing: number
  /** the body, seen from there: forward, how much higher than it stands, nose up, over to its side, turned (degrees) */
  along: number; high: number; lean: number; roll: number; yaw: number
  /** pressed flat like a cushion 0..1, feathers up 0..1, breathed in 0..1 */
  flat: number; puff: number; breath: number
  /** The head: where it is compared to its place at rest, and where it looks. It doesn't follow the small movements of the body: a bird keeps its head still while its body moves. turn: less than 0 = towards us */
  head: V3; look: [turn: number, nod: number, tilt: number]
  /** 0 the head has its own place, 1 it goes along with the body (in the air) */
  neck: number
  beak: number; tail: number; /** how wide the tail is spread, 0..1 */ fan: number
  /** folded wings lifted off the body a little, 0..1 */
  loose: number
  /** the open wings, near and far one */
  wings: [Wing, Wing]
  feet: [Foot, Foot]
  /** in the air: 0 the feet stand, 1 they hang on the body. Then where the ankles are, seen from the hips (forward, up), and how the toes point (degrees, 0 = forward, -170 = back) */
  air: number; legs: [forward: number, up: number]; toes: number
}
/** how he stands: breast out, head pulled in a little, beak down */
export const REST: Pose = { at: [0, 0], facing: 0, along: 0, high: 0, lean: 3, roll: 0, yaw: 0, flat: 0, puff: 0, breath: 0, head: [-0.045, -0.045, 0], look: [0, -5, 0], neck: 0, beak: 0, tail: 0, fan: 0, loose: 0, wings: [SHUT, SHUT], feet: [{ along: 0.13, side: 0.1, turn: 0, up: 0, hang: 0, spread: 1 }, { along: -0.05, side: -0.06, turn: 0, up: 0, hang: 0, spread: 1 }], air: 0, legs: [0, -0.4], toes: 0 }
/** a mixture of two poses */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const m = (x: unknown, y: unknown): unknown => typeof x === 'number' ? mix(x, y as number, t) : Array.isArray(x) ? x.map((q, i) => m(q, (y as unknown[])[i])) : Object.fromEntries(Object.entries(x as object).map(([k, q]) => [k, m(q, (y as Record<string, unknown>)[k])]))
  return t <= 0 ? a : t >= 1 ? b : m(a, b) as Pose
}

const RAD = Math.PI / 180, BELLY: V3 = [0.05, 0.6, 0], ROOT: V3 = [0.26, 1.0, 0.24], CHIN: V3 = [0.58, 1.24, 0], RUMP: V3 = [-0.5, 0.7, 0]
const round = (at: V3, ...how: Bone[]): Bone => chain(shift(at), ...how, shift([-at[0], -at[1], -at[2]])), gone = (body: Bone): Bone => chain(body, shift([0, 0.75, 0]), grow(0))

/** All bones of this pose, one after the other, each from the shape at rest to its place in the gull's own frame. */
export function bonesOf(p: Pose, bar: Perch): Bone[] {
  const out: Bone[] = Array.from({ length: BONES }), press = (k: number): Bone => grow(1 + 0.1 * p.flat * k, 1 - 0.2 * p.flat * k, 1 + 0.14 * p.flat * k)
  const stand = chain(shift([p.at[0], bar.top(p.at[0]), p.at[1]]), turn('y', p.facing)), body = chain(stand, shift([p.along + BELLY[0], p.high + BELLY[1], 0]), turn('y', p.yaw), turn('z', p.lean), turn('x', p.roll), press(1), shift([-BELLY[0], -BELLY[1], 0]))
  const at = add(HEAD, p.head), own = put(stand, at), face = chain(shift(p.neck > 0 ? mix3(own, put(body, at), p.neck) : own), turn('y', p.facing + p.look[0]), turn('z', p.look[1]), turn('x', p.look[2]), shift([-HEAD[0], -HEAD[1], 0]))
  // the skin: every row of it goes partly with the body and partly with the head. Feathers up and breath make it thicker, most of all the breast
  rings.forEach((r, i) => {
    const h = r.head, to = put(face, r.mid), here = put(body, r.mid), chest = Math.exp(-(((r.mid[0] - 0.3) / 0.3) ** 2)) * (1 - h), k = 1 + 0.13 * p.puff * (1 - h * 0.45) + 0.024 * p.breath * chest
    out[i] = chain(shift(mix3(here, to, h)), turn('y', p.facing + mix(p.yaw, p.look[0], h)), turn('z', mix(p.lean, p.look[1], h)), turn('x', mix(p.roll, p.look[2], h)), press(1 - h), grow(1 + (k - 1) * 0.4, k, k), shift([-r.mid[0], -r.mid[1], 0]))
  })
  out[B.jaw] = chain(face, round(CHIN, turn('z', -24 * p.beak))); out[B.tail] = chain(body, round(RUMP, turn('z', p.tail), grow(1, 1, 0.75 + 1.3 * p.fan)))
  for (const s of [0, 1] as const) {
    const side = s ? -1 : 1, open = p.wings[s], w = p.loose, root: V3 = [ROOT[0], ROOT[1], ROOT[2] * side], fat = 1 + 0.14 * p.puff + 0.024 * p.breath
    // folded: three layers that hug the body, lifted a little when he shakes himself. Open: they are gone, and the other wing is there (gull-wing.ts)
    for (const [name, share] of [['cover', 0.8], ['arm', 0.95], ['hand', 1.12]] as const) out[B[name][s]] = open.open > 0 ? gone(body) : chain(body, round(root, turn('x', -30 * w * side), turn('z', -92 * w * share - 3 * p.puff)), round([0.05, 0.75, 0], grow(1 + 0.05 * p.puff, fat, fat)))
    wingBones(open, side, body).forEach((b, i) => { out[B.open[s] + i] = b })
    // The foot. Every place of it lies on the bar by itself, so the toes bend round it. In the air it hangs on the leg
    const f = p.feet[s], r = bar.round, fan = -0.6 * (f.spread - 1), cos = Math.cos(f.turn * RAD), sin = Math.sin(f.turn * RAD), hip = put(body, [HIP[0], HIP[1], HIP[2] * side])
    const on = (fore: number, across: number): Bone => { const x = f.along + fore * cos + across * sin, climb = Math.atan2(bar.top(x + 0.08) - bar.top(x - 0.08), 0.16), T: V3 = [Math.cos(climb), Math.sin(climb), 0], U: V3 = [-T[1], T[0], 0], a = (f.side + across * cos - fore * sin) / r, N: V3 = [U[0] * Math.cos(a), U[1] * Math.cos(a), Math.sin(a)]; return bone(T, N, [-U[0] * Math.sin(a), -U[1] * Math.sin(a), Math.cos(a)], add(add([x, bar.top(x), 0], U, -r), N, r)) }, toe = turn('y', f.turn)
    // a leg is only so long: when the body goes up further than that, the foot has to come along
    const rest = put(on(0, 0), [0, 0.025, 0]), reach = Math.sqrt(Math.max(0, ((THIGH + SHANK) * 0.985) ** 2 - (hip[0] - rest[0]) ** 2 - (hip[2] - rest[2]) ** 2)), up = Math.max(f.up, hip[1] - reach - rest[1])
    const ankle = mix3(add(rest, [0, up, 0]), put(body, [HIP[0] + p.legs[0], HIP[1] + p.legs[1], HIP[2] * side * 0.75]), p.air), heel = add(ankle, [0, -0.025, 0]), free = Math.max(soft(0, 0.09, up), p.air), hang = chain(turn('y', mix(f.turn, p.facing + p.yaw, p.air) - 30 * f.hang * side * (1 - p.air)), turn('z', mix(-62 * f.hang, p.toes + p.lean, p.air)))
    HOLDS.forEach(([a, d], i) => { const b = a - a * fan, fore = Math.cos(b) * d, across = Math.sin(b) * d, held = chain(shift([0, up, 0]), on(fore, across), toe), air = chain(shift(heel), hang, shift([fore, 0, across]), turn('z', -30 * f.hang * Math.min(1, d / 0.3))); out[B.foot[s] + i] = chain(free >= 1 ? air : between(held, air, free), turn('y', (a - b) * 57.3), shift([-Math.cos(a) * d, 0, -Math.sin(a) * d])) })
    const k = knee(hip, ankle, THIGH, SHANK, aim(body, [-1, p.air > 0.5 ? 0.6 : 0.1, 0.12 * side])), front = aim(body, [1, 0, 0]); out[B.thigh[s]] = stick(hip, k, front); out[B.shank[s]] = stick(k, ankle, front)
  }
  return out
}

/** the way of a walk: where the middle of him is after u steps, and which way he faces there */
export type Way = (u: number) => [along: number, side: number, facing: number]
/** He walks n steps along a way and is at step u now. One foot after the other, each stands still until its turn comes, closes and hangs while it is in the air, opens and lands flat. The body rolls a little over the foot that stands. */
export function walk(p: Pose, way: Way, n: number, u: number): Pose {
  const now = clamp(u, 0, n), [x, z, facing] = way(now), moving = soft(0, 0.5, now) * soft(n, n - 0.5, now)
  const plant = (s: 0 | 1, c: number): [number, number, number] => { const [a, b, f] = way(clamp(c, 0, n)), still = c <= 0 || c >= n, fore = still ? REST.feet[s].along : 0.05, across = still ? REST.feet[s].side : s ? -0.085 : 0.085, q = f * RAD; return [a + fore * Math.cos(q) + across * Math.sin(q), b - fore * Math.sin(q) + across * Math.cos(q), f] }
  const feet = ([0, 1] as const).map((s): Foot => {
    const c = s + 2 * Math.round((now - s) / 2), d = now - c, from = d > 0 ? c : c - 2, k = Math.abs(d) <= 0.6 ? 0 : d > 0 ? (d - 0.6) / 0.8 : 0.5 + (d + 1) / 0.8, a = plant(s, Math.abs(d) <= 0.6 ? c : from), b = plant(s, from + 2), g = soft(0, 1, k), air = Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] - b[2]) / 90) > 0.01 ? Math.sin(Math.PI * k) : 0
    return { along: mix(a[0], b[0], g), side: mix(a[1], b[1], g), turn: mix(a[2], b[2], g), up: 0.085 * air, hang: 0.75 * air, spread: 1 - 0.5 * air }
  }) as [Foot, Foot]
  return { ...p, at: [x, z], facing, feet, high: p.high + moving * (0.012 * Math.cos(2 * Math.PI * now) - 0.012), roll: p.roll * (1 - moving) + 3.2 * moving * Math.cos(Math.PI * now) }
}
