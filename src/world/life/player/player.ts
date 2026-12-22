// One of our two players, alive: the skin (shape.ts), the run (gait.ts), the cloth (cloth.ts) and a head that looks where it matters. It stands in for the old lamplighter, so the game asks it the same things.
// Everything is worked out as if they looked along x (x ahead, y up, z to their right), then turned to where they really look, then put into the street.
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { add, bone, chain, clamp, cross, grow, knee, long, mix, mix3, put, shift, soft, stick, sub, turn, unit, type Bone, type V3 } from '../flesh'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'
import { dice, moment } from '../gull/acts'
import { from, Hanging, lie, type Solid } from './cloth'
import { bounce, legAt, stepLength } from './gait'
import { AGAIN, LOOKS, playerPaper } from './paper'
import { ANKLE, B, bonesFor, CAPE, COLUMNS, ELBOW, ENDS, HEAD, HIP, KNEE, LINKS, NECK, playerShape, POLE, SHOULDER, TIP, WRIST, type Who } from './shape'

export interface Move { /** metres a second along the street, and up */ v: number; vy: number; air: boolean; /** 1 looks to the right */ dir: number; /** 0..1 holds the lamp up */ raise?: number; /** on a rope, riding a line */ rope?: boolean; line?: boolean; /** how the street is turned here */ yaw?: number; /** the wind along the street, metres a second */ wind?: number }

const THIGH = HIP[0] - KNEE, SHIN = KNEE - ANKLE, UPPER = SHOULDER[0] - ELBOW, FORE = ELBOW - WRIST, FAST = 6.5
/** from the end of the pole to the middle of the lantern */
const HANG = 0.43
/** the first of the numbers that keep the parts apart for the pen */
const NUMBER: Record<Who, number> = { match: 218, drop: 204 }
/** a thing on a spring: it gets there a little too far and comes back */
class Spring { x = 0; v = 0; constructor(private k: number, private d: number) {} to(goal: number, dt: number): number { for (let i = 0; i < 2; i++) { this.v += (-(this.x - goal) * this.k - this.v * this.d) * dt * 0.5; this.x += this.v * dt * 0.5 } return this.x } }
const half = (a: V3, b: V3): V3 => unit(add(unit(a), unit(b)))

export class Player {
  readonly group = new Group()
  /** where the light is, in the world */
  readonly light = new Vector3()
  /** where in a whole cycle of two steps the legs are */
  phase = 0
  private body: Body; private who: Who; private clock = 0; private yaw = 0.52; private last = { v: 0, vy: 0, air: false, x: 0, y: 0 }; private going = 0; private flying = 0; private up = 0; private climb = 0; private ride = 0; private airTime = 0; private lead = 0
  private lean = new Spring(150, 17); private low = new Spring(210, 17); private nod = new Spring(120, 12); private look = 0; private scared = 0
  private tip: Hanging; private ends: Hanging[]; private cape: Hanging; private lamp: Hanging; private capeRest: V3[]; private capeLies: [V3, V3, V3][]; private first = true

  constructor(ink: Ink, who: Who = 'match') {
    this.who = who; const { flesh, cape } = playerShape(who, playerPaper), n = bonesFor(who), joints: V3[] = Array.from({ length: n }, () => [0, 0.7, 0])
    joints[B.head] = HEAD; joints[B.neck] = [0, NECK, 0]; for (let i = 0; i < 4; i++) joints[B.tip + i] = [TIP[who][i]![0][0], TIP[who][i]![0][1], 0]; for (const s of [0, 1] as const) { const z = s ? -1 : 1; joints[B.thigh[s]] = [0, 0.45, HIP[1] * z]; joints[B.knee[s]] = [0, KNEE, HIP[1] * z]; joints[B.shin[s]] = [0, 0.2, HIP[1] * z]; joints[B.foot[s]] = [0.04, 0.06, HIP[1] * z]; joints[B.upper[s]] = [0, 0.73, SHOULDER[1] * z]; joints[B.elbow[s]] = [0, ELBOW, SHOULDER[1] * z]; joints[B.fore[s]] = [0, 0.57, SHOULDER[1] * z]; joints[B.hand[s]] = [0, 0.45, SHOULDER[1] * z] }
    joints[B.pole] = [0, 0.3, 0]; joints[B.lamp] = [0, -0.35, 0.3]; ENDS[who].forEach((e, i) => { for (let j = 0; j < LINKS; j++) joints[B.end + i * LINKS + j] = add(e.from, [0, -j * e.link, 0]) })
    this.capeRest = cape.flat(); this.capeRest.forEach((p, i) => { joints[B.cape + i] = [p[0] * 0.8, p[1], p[2] * 0.8] }); this.capeLies = this.net(this.capeRest)
    this.body = new Body(ink, flesh.geometry(), { bones: n, number: NUMBER[who], sheet: sheetOf(who, [148, 48, 38]), again: AGAIN, black: BLACK, joints, dial: 0.2 }); this.group.add(this.body.mesh)
    // the point of the hood is stiff felt, the scarf is loose wool, the cape is heavy cloth, and the lantern hangs on its ring
    this.tip = new Hanging(TIP[who].map(([c]) => [c[0], c[1], 0]), who === 'match' ? [1, 0.2, 0.11, 0.07] : [1, 0.16, 0.07, 0.035], 1.1); for (let i = 0; i < 3; i++) this.tip.tie(i, i + 1)
    this.ends = ENDS[who].map(e => { const h = new Hanging(Array.from({ length: LINKS }, (_, j) => add(e.from, [0, -j * e.link, 0])), Array.from({ length: LINKS }, (_, j) => (j ? 0 : 1)), 3.0, 5); for (let j = 1; j < LINKS; j++) { h.tie(j - 1, j); if (j > 1) h.tie(j - 2, j, 0.75) } return h })
    const rows = CAPE[who].rows.length, stiff = who === 'match' ? [1, 0.55, 0.13, 0.055, 0.032, 0.022, 0.016] : [1, 0.5, 0.1, 0.035, 0.018, 0.011, 0.008, 0.007]
    this.cape = new Hanging(this.capeRest, this.capeRest.map((_, i) => stiff[Math.floor(i / COLUMNS)]!), who === 'match' ? 2.5 : 2.0, 0.55)
    for (let j = 0; j < rows; j++) for (let k = 0; k < COLUMNS; k++) { const i = j * COLUMNS + k; if (j) this.cape.tie(i - COLUMNS, i, 0.9); if (k && j) this.cape.tie(i - 1, i, 0.3); if (j > 1) this.cape.tie(i - 2 * COLUMNS, i, 0.72) }
    this.lamp = new Hanging([[0, 0, 0], [0, -HANG, 0]], [1, 0.012], 0.35); this.lamp.tie(0, 1)
  }
  /** how every point of the cape lies: across, down, out */
  private net(p: V3[]): [V3, V3, V3][] { const rows = p.length / COLUMNS; return p.map((_, i) => { const j = Math.floor(i / COLUMNS), k = i % COLUMNS, at = (a: number, b: number): V3 => p[Math.min(rows - 1, Math.max(0, a)) * COLUMNS + Math.min(COLUMNS - 1, Math.max(0, b))]!; return lie(sub(at(j, k + 1), at(j, k - 1)), sub(at(j + 1, k), at(j - 1, k))) }) }

  update(dt: number, t: number, o: Move): void {
    this.clock = t; dt = Math.min(dt, 0.05) || 1e-3; const l = this.last, v = Math.abs(o.v), sp = clamp(v / FAST), match = this.who === 'match', ease = (a: number, b: number, k: number): number => a + (b - a) * Math.min(1, dt * k), hangs = !!(o.rope || o.line), air = o.air && !hangs
    // ---- what the body does as a whole
    const forward = (o.v - l.v) / dt * Math.sign(o.dir || 1); this.going = ease(this.going, air || hangs ? 0 : soft(0.25, 1.6, v), 16); this.flying = ease(this.flying, air ? 1 : 0, air ? 14 : 24); this.climb = ease(this.climb, o.rope ? 1 : 0, 12); this.ride = ease(this.ride, o.line ? 1 : 0, 12); this.up = ease(this.up, o.raise ?? 0, 10)
    if (v < 0.1 && !air) this.phase = 0.3; else if (!air) this.phase = (this.phase + (v * dt) / (2 * stepLength(v))) % 1
    if (air && !l.air) this.lead = Math.floor(this.phase * 2 + 0.6) % 2; this.airTime = air ? this.airTime + dt : 0
    if (!air && l.air && l.vy < -1.5) { this.low.v += Math.min(1.15, -l.vy / 13) * (v > 2 ? 7.5 : 11); this.nod.v -= Math.min(1, -l.vy / 13) * 150 } // whoever comes down bends the knees, and the head follows a moment later
    if (air && !l.air && o.vy > 2) this.low.v -= 4
    const run = this.going, low = clamp(this.low.to(0, dt), -0.25, 1), lean = this.lean.to(17 * sp * run * (match ? 1 : 1.25) + clamp(forward * 0.3, -15, 11) * (1 - this.flying) + this.flying * (o.vy > 0 ? 9 : 4), dt), want = o.dir > 0 ? 0.52 : Math.PI - 0.52; this.yaw = ease(this.yaw, want, 12)
    const nod = this.nod.to(0, dt), breath = Math.sin(t * 1.75), still = (1 - run) * (1 - this.flying), wave = bounce(this.phase, Math.max(v, 1)), side = clamp(Math.cos(this.yaw) * 1.6, -1, 1)
    // ---- hips, chest and head
    const high = HIP[0] - 0.012 + still * 0.003 * breath + run * (mix(-0.012, -0.045, sp) + wave * mix(-0.008, 0.034, sp)) - Math.max(0, low) * 0.23 + this.flying * 0.01 - this.ride * 0.16, twist = Math.cos(this.phase * Math.PI * 2) * 9 * run, shiftZ = still * 0.02 * Math.sin(t * 0.35)
    const hips = chain(shift([0, high, shiftZ]), turn('y', -twist * 0.8), turn('z', -lean * 0.35 - Math.max(0, low) * 12), shift([0, -HIP[0], 0])), chest = chain(shift([0, high, shiftZ]), turn('y', twist * (match ? 1.1 : 0.4)), turn('z', -lean - Math.max(0, low) * 26 + nod * 0.05), turn('x', still * 1.6 * Math.sin(t * 0.35)), shift([0, -HIP[0], 0]), shift([0, 0.7, 0]), grow(1 + 0.012 * breath * still, 1 + 0.006 * breath * still, 1 + 0.012 * breath * still), shift([0, -0.7, 0])), waist: Bone = hips.map((x, i) => (x + chest[i]!) / 2) as Bone
    // the eyes go first: standing they look about, every few seconds somewhere else, and running they look ahead
    const idea = moment(t, 3.6, 61), aside = still * (dice(idea.n, 62) - 0.5) * 38 * (dice(idea.n, 63) < 0.6 ? 1 : 0), nodding = still * (dice(idea.n, 64) - 0.5) * 14; this.look = ease(this.look, aside, 7); this.scared = ease(this.scared, air && o.vy < -10 ? 1 : 0, 10)
    const neck = put(chest, [0.004, NECK, 0]), head = chain(shift(neck), turn('y', -side * (30 + (match ? 0 : 4)) + this.look), turn('z', -lean * 0.3 + nod * 0.09 + nodding + 1.2 * breath * still + run * wave * -1.6 + this.up * 9), turn('x', side * (match ? 3 : -2) + still * 2 * Math.sin(t * 0.7)), shift([-0.004, -NECK, 0]))
    const bones: Bone[] = Array.from({ length: bonesFor(this.who) }, () => chest); bones[B.hips] = hips; bones[B.waist] = waist; bones[B.neck] = chain(shift(neck), turn('z', -lean * 0.6), shift([-0.004, -NECK, 0])); bones[B.head] = head
    // ---- the legs: where each boot is, then the knee that fits
    const solids: Solid[] = [], fall = soft(3, -7, o.vy)
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, u = (this.phase + (s ? 0.5 : 0)) % 1, hip = put(hips, [0, HIP[0], HIP[1] * z]), first = this.lead === s, stand: V3 = [s ? -0.075 : 0.065, ANKLE, 0]
      let foot = mix3(stand, legAt(u, Math.max(v, 0.4)), run), out = mix(z * 0.092, z * 0.05, run) // running, the boots come down nearly in one line
      if (match && still > 0.9 && s === 1) { const m = moment(t, 8.5, 65), x = t - m.from - 1, k = soft(0, 0.35, x) * soft(1.9, 1.5, x); if (k > 0) { foot = mix3(foot, [-0.1, 0.2 + 0.035 * Math.sin(x * 19), -38], k); out = mix(out, 0.05, k) } } // the Match scratches one calf with the other boot
      if (this.flying > 0.01) { const a: V3 = match ? (first ? mix3([0.25, high - 0.25, 6], [0.13, high - 0.42, 8], fall) : mix3([-0.31, high - 0.33, -62], [-0.07, high - 0.4, -14], fall)) : first ? mix3([0.1, high - 0.33, -8], [0.12, high - 0.43, 12], fall) : mix3([-0.12, high - 0.32, -40], [-0.02, high - 0.42, -4], fall); foot = mix3(foot, a, this.flying); out = mix(out, z * 0.075, this.flying) }
      if (this.climb > 0.01) { const k = Math.sin(this.last.y * 5 + (s ? Math.PI : 0)); foot = mix3(foot, [0.1, high - 0.27 + 0.07 * k, -25], this.climb); out = mix(out, z * 0.035, this.climb) }
      if (this.ride > 0.01) { foot = mix3(foot, [-0.16 - 0.05 * s + 0.03 * Math.sin(t * 5 + s), high - 0.41, -28], this.ride); out = mix(out, z * 0.05, this.ride) }
      const goal: V3 = [foot[0], foot[1], out], toe = turn('z', foot[2]), ahead: V3 = [1, 0.12, z * (match ? 0.1 : 0.22)], k = knee(hip, goal, THIGH, SHIN, ahead), ankle = add(k, unit(sub(goal, k)), SHIN), a = stick(hip, k, [1, 0, 0]), b = stick(k, ankle, [1, 0, 0]), mid = half(sub(hip, k), sub(k, ankle)), j = stick(k, sub(k, mid), [1, 0, 0])
      bones[B.thigh[s]] = chain(a, shift([0, -HIP[0], -HIP[1] * z])); bones[B.knee[s]] = chain(j, shift([0, -KNEE, -HIP[1] * z])); bones[B.shin[s]] = chain(b, shift([0, -KNEE, -HIP[1] * z])); bones[B.foot[s]] = chain(shift(ankle), turn('y', -z * mix(16, 4, run)), toe, shift([0, -ANKLE, -HIP[1] * z])); solids.push({ a: hip, b: k, r: 0.088 }, { a: k, b: ankle, r: 0.078 })
    }
    // ---- the pole, and the hands that hold it: the Match with the far hand like a fishing rod, the Drop with both fists, as if a dog were on a lead
    const steep = mix(mix(match ? 41 : 33, match ? 34 : 27, run) + this.flying * 9 + 1.5 * breath * still - Math.max(0, low) * 16, 80, this.up), hold = put(chest, mix3(match ? [0.225, 0.715, -0.125] : [0.262, 0.72, -0.01], [0.25, 0.87, match ? -0.1 : -0.02], this.up)); let grip = hold, angle = steep
    if (this.climb > 0.01) angle = mix(angle, 56, this.climb); if (this.ride > 0.01) { grip = mix3(grip, [0.25, high + 0.46, -0.02], this.ride); angle = mix(angle, 80, this.ride) } // riding, the end of the pole is hooked over the line, 1.8 m above the boots (move/body.ts), and we hang from it
    const pole = chain(shift(grip), turn('y', side * 5), turn('z', angle - 90)); bones[B.pole] = pole
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, sh = put(chest, [0, SHOULDER[0], SHOULDER[1] * z]), swing = -Math.cos((this.phase + (s ? 0.5 : 0)) * Math.PI * 2); let goal: V3
      if (match && s === 0) {
        const rest = put(chest, [0.115, 0.525, 0.172]), go = put(chest, [0.03 + 0.2 * swing, 0.605 + 0.075 * swing * swing + 0.03 * swing, 0.15]), fly = put(chest, mix3([-0.13, 0.78, 0.27], [-0.2, 0.93, 0.3], fall)); goal = mix3(mix3(rest, go, run), fly, this.flying); if (this.up > 0.02) goal = mix3(goal, put(pole, [0, -0.15, 0]), this.up)
      } else goal = match || s === 1 ? put(pole, [0, 0, 0]) : put(pole, [0, -0.19, 0])
      if (s === 0) { if (this.climb > 0.01) goal = mix3(goal, [0.07, high + 0.5 + 0.1 * Math.sin(this.last.y * 5), 0.02], this.climb); if (this.ride > 0.01) goal = mix3(goal, put(pole, [0, 0.12, 0]), this.ride) }
      const fist = add(goal, unit(sub(goal, sh)), -0.05), e = knee(sh, fist, UPPER, FORE, put([...chest.slice(0, 3), 0, ...chest.slice(4, 7), 0, ...chest.slice(8, 11), 0] as Bone, [-0.7, -0.55, z * (match && s === 0 ? 0.35 : 0.5)])), w = add(e, unit(sub(fist, e)), FORE), front: V3 = unit(sub(add(sh, sub(w, sh), 0.5), e)), a = stick(sh, e, long(front) > 0.5 ? front : [1, 0, 0]), b = stick(e, w, long(front) > 0.5 ? front : [1, 0, 0]), j = stick(e, sub(e, half(sub(sh, e), sub(e, w))), front), at: V3 = [0, 0, -SHOULDER[1] * z]
      bones[B.upper[s]] = chain(a, shift([0, -SHOULDER[0], at[2]])); bones[B.elbow[s]] = chain(j, shift([0, -ELBOW, at[2]])); bones[B.fore[s]] = chain(b, shift([0, -ELBOW, at[2]])); bones[B.hand[s]] = chain(shift(w), [b[0], b[1], b[2], 0, b[4], b[5], b[6], 0, b[8], b[9], b[10], 0] as Bone, shift([0, -WRIST, at[2]])); solids.push({ a: sh, b: e, r: 0.086 }, { a: e, b: w, r: 0.088 })
    }
    solids.push({ a: put(hips, [0, 0.46, 0]), b: put(chest, [0, 0.72, 0]), r: match ? 0.128 : 0.142 }, { a: put(chest, [0, 0.72, 0.05]), b: put(chest, [0, 0.8, 0.02]), r: 0.12 }, { a: put(chest, [0, 0.72, -0.05]), b: put(chest, [0, 0.8, -0.02]), r: 0.12 }, { a: put(head, [-0.02, 1.09, 0]), b: put(head, [-0.1, 1.11, 0]), r: 0.225 })

    // ---- everything that hangs. It lives in the street, not on the body: when we turn round, it comes after us
    const face = turn('y', (-this.yaw * 180) / Math.PI), far = Math.hypot(this.group.position.x - l.x, this.group.position.y - l.y) > 2.5, blow = clamp((o.wind ?? 0) - o.v, -7.5, 7.5), airs = { wind: [blow, clamp(-o.vy, -3, 4.3), 0] as V3, push: [clamp((o.v - l.v) * 0.45, -3.4, 3.4), clamp((air || l.air ? o.vy - l.vy : 0) * 0.3, -2.4, 2.4), 0] as V3, floor: air || hangs ? undefined : 0.015, time: t }
    const inStreet = (b: Bone, p: V3): V3 => put(face, put(b, p)), firm = solids.map(q => ({ a: put(face, q.a), b: put(face, q.b), r: q.r })), tipRest = TIP[this.who].map(([c]): V3 => [c[0], c[1], 0]), calm = this.first || far; this.first = false
    const home = { tip: tipRest.map(p => inStreet(head, p)), cape: this.capeRest.map(p => inStreet(chest, p)), ends: ENDS[this.who].map(e => Array.from({ length: LINKS }, (_, j) => (j ? add(inStreet(bones[B.neck]!, e.from), [0, -j * e.link, 0]) : inStreet(bones[B.neck]!, e.from)))), lamp: inStreet(pole, [0, POLE[1] - 0.03, 0]) }
    if (calm) { this.tip.calm(home.tip); this.cape.calm(home.cape); this.ends.forEach((e, i) => e.calm(home.ends[i]!)); this.lamp.calm([home.lamp, add(home.lamp, [0, -HANG, 0])]) }
    this.tip.move(dt, home.tip, airs, []); this.cape.move(dt, home.cape, airs, firm); this.ends.forEach((e, i) => e.move(dt, home.ends[i]!, airs, firm.slice(-4))); this.lamp.move(dt, [home.lamp, add(home.lamp, [0, -HANG, 0])], { ...airs, wind: [blow * 0.6, 0, 0], floor: undefined }, [])

    // ---- from here to the street: one matrix for each bone
    this.group.rotation.set(0, o.yaw ?? 0, 0); this.group.updateMatrixWorld(true); const e = this.group.matrixWorld.elements, place: Bone = [e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!], body = chain(place, face), all: Bone[] = bones.map((b, i) => (i < B.lamp ? chain(body, b) : b))
    const axes = (b: Bone): [V3, V3, V3] => [[b[0], b[4], b[8]], [b[1], b[5], b[9]], [b[2], b[6], b[10]]], turnedHead = axes(chain(face, head)), q = this.tip.p
    TIP[this.who].forEach(([c], i) => { const was = unit(sub(i < 3 ? tipRest[i + 1]! : tipRest[i]!, i < 3 ? tipRest[i]! : tipRest[i - 1]!)), is = unit(sub(i < 3 ? q[i + 1]! : q[i]!, i < 3 ? q[i]! : q[i - 1]!)), z: V3 = [0, 0, 1], zNow = turnedHead[2], r = lie(z, was), n = lie(zNow, is); all[B.tip + i] = chain(place, from(r, [c[0], c[1], 0], n, q[i]!)) })
    this.ends.forEach((h, n) => { const link = ENDS[this.who][n]!, r = lie([0, 0, 1], [0, -1, 0]), across = turnedHead[2]; h.p.forEach((p, j) => { const d = unit(sub(h.p[Math.min(LINKS - 1, j + 1)]!, h.p[Math.max(0, j - 1)]!)); all[B.end + n * LINKS + j] = chain(place, from(r, add(link.from, [0, -j * link.link, 0]), lie(add([across[0] * 0.5, 1.3 * Math.abs(d[0]), 0.35], across, 1 - Math.abs(d[0]) * 0.8), d), p)) }) })
    const lies = this.net(this.cape.p); this.cape.p.forEach((p, i) => { all[B.cape + i] = chain(place, from(this.capeLies[i]!, this.capeRest[i]!, lies[i]!, p)) })
    // ---- the lantern hangs from the end of the pole and swings like the heavy thing it is
    const [ring, weight] = this.lamp.p as [V3, V3], off = sub(weight, ring), d = unit([-clamp(off[0], -0.25, 0.25), Math.max(-off[1], 0.3), -clamp(off[2], -0.07, 0.07)]), wide = unit([d[1], -d[0], 0]); all[B.lamp] = chain(place, bone(wide, d, unit(cross(wide, d)), ring)); this.light.set(...put(place, add(ring, d, -0.38))); this.body.pose(all)
    // ---- the face
    const b = t - moment(t, 3.3, 66).from, blinks = b > 0 && b < 0.11; this.body.pick(0, this.scared > 0.5 ? LOOKS.wide : blinks ? LOOKS.shut : this.up > 0.6 ? LOOKS.work : air && o.vy > 1 && this.airTime > 0.05 ? LOOKS.glad : LOOKS.open)
    const g = t - moment(t, 4.7, 67).from; this.body.pick(1, g > 0 && g < 0.12 ? 3 : Math.floor(t * 8.5 + Math.sin(t * 3.1)) % 3)
    this.last = { v: o.v, vy: o.vy, air, x: this.group.position.x, y: this.group.position.y }
  }
  /** Works out its light. After the lamps of this picture are known. */
  lit(w: { zone: number; camera: PerspectiveCamera; s?: number; z?: number; ground?: number }): void { const p = this.group.position; this.body.light({ at: MIDDLE.set(p.x, p.y + 0.75, p.z), time: this.clock, ...w }) }
  dispose(): void { this.body.dispose(); this.group.removeFromParent() }
}
const MIDDLE = new Vector3()
