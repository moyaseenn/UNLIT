// One of our two players, alive: the skin (shape.ts), the steps (gait.ts), the cloth (cloth.ts), the hands (../hand.ts) and a head that looks where it matters. It stands in for the old lamplighter, so the game asks it the same things.
// Everything is worked out as if they looked along x (x ahead, y up, z to their right), then turned to where they really look, then put into the street. What we learned from films of real people: docs/research/real/runner.md
import { Group, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { add, aim, bone, chain, clamp, cross, dot, grow, knee, long, mix, mix3, put, shift, soft, stick, sub, turn, unit, type Bone, type V3 } from '../flesh'
import { pose as fingers, seize } from '../hand'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'
import { dice, moment } from '../gull/acts'
import { from, Hanging, lie, type Solid } from './cloth'
import { ballOf, bounce, legAt, onGround, planted, runs, softMin, stepLength, under, vault } from './gait'
import { faceAt, show, type Mood } from '../face'
import { AGAIN, handPaper, playerPaper } from './paper'
import { ANKLE, B, BALL, BEHIND, BEND, bonesFor, bow, CAPE, COLUMNS, ELBOW, ENDS, HANDS, HEAD, HIP, KNEE, LINKS, NECK, playerShape, POLE, SHOULDER, THICK, TIP, WRIST, type Who } from './shape'

export interface Move { /** metres a second along the street, and up */ v: number; vy: number; air: boolean; /** 1 looks to the right */ dir: number; /** 0..1 holds the lamp up */ raise?: number; /** on a rope, riding a line */ rope?: boolean; line?: boolean; /** how the street is turned here */ yaw?: number; /** the wind along the street, metres a second */ wind?: number; /** metres of free street ahead: with a gate or a wall in the way the stick is pulled in */ room?: number }

const THIGH = HIP[0] - KNEE, SHIN = KNEE - ANKLE, UPPER = SHOULDER[0] - ELBOW, FORE = ELBOW - WRIST, FAST = 6.5
/** they stand and run a little turned towards us, so we see their face */
const TOWARDS_US = 0.52
/** how hard the street brakes them (RUN_DOWN in move/body.ts), metres a second, every second */
const BRAKE = 74
/** from the end of the pole to the middle of the lantern */
const HANG = 0.43
/** the first of the numbers that keep the parts apart for the pen */
const NUMBER: Record<Who, number> = { match: 218, drop: 204 }

/** a thing on a spring: it gets there a little too far and comes back */
class Spring { x = 0; v = 0; constructor(private k: number, private d: number) {} to(goal: number, dt: number): number { for (let i = 0; i < 2; i++) { this.v += (-(this.x - goal) * this.k - this.v * this.d) * dt * 0.5; this.x += this.v * dt * 0.5 } return this.x } }
/** A boot that stands in the street. It stays where it is, and gets to another place only by a step: up, over, down. at: along the street, how high the ankle is, towards us, and how it tips */
class Boot { at: number[] = [0, ANKLE, 0, 0]; k = 1; private from: number[] = this.at; private to: V3 = [0, 0, 0]; private long = 0.2; private ball: number | null = null; private over = false; private off: V3 = [0, 0, 0]; private going = false
  /** One moment of a walk or a run. u: where in its cycle this leg is (gait.ts), way: how far along the street the body is, ahead: 1 or -1, aside: how far beside the line the boot comes down */
  go(u: number, v: number, way: number, ahead: number, aside: number, dt: number): void {
    const c = legAt(u, Math.max(v, 0.3)), rel: V3 = [(this.at[0]! - way) * ahead, this.at[1]!, this.at[3]!], down = u < planted(v); let f: V3
    if (down && !this.over) { // it stands: nailed to the street until its time is up or the leg isn't long enough any more
      this.ball ??= way + ahead * (this.going ? ballOf(c) : rel[0] + BALL); f = onGround((this.ball - way) * ahead, c[2]); this.off = sub(f, c); if (Math.abs(f[0]) > 0.42) this.over = true
    } else { if (!down) this.over = false; if (!this.going) this.off = sub(rel, c); this.ball = null; const less = Math.exp(-dt * 13); this.off = [this.off[0] * less, this.off[1] * less, this.off[2] * less]; f = add(c, this.off); f[1] = Math.max(f[1], ANKLE * 0.98) }
    this.at = [way + f[0] * ahead, f[1], down && this.going ? this.at[2]! : mix(this.at[2]!, aside, Math.min(1, dt * 14)), f[2]]; this.going = true; this.k = 1
  }
  /** does it touch the ground right now? The street's ear asks that (game/hear.ts) */
  get stands(): boolean { return this.going ? this.ball !== null || this.over : this.k >= 1 }
  /** it is lifted and hangs somewhere else for a while (a jump, a rope). It will come down here */
  lift(at: V3): void { this.at = [...at, 0]; this.k = 1; this.ball = null; this.going = this.over = false }
  /** standing: a step to a place in the street, if it isn't there yet */
  step(goal: V3, dt: number, mayGo: boolean, quick = 1): void {
    this.going = this.over = false; this.ball = null
    const far = Math.hypot(goal[0] - this.at[0]!, goal[2] - this.at[2]!)
    if (this.k >= 1 && mayGo && (far > 0.035 || this.at[1]! > ANKLE + 0.01)) { this.from = [...this.at]; this.to = goal; this.k = 0; this.long = (0.13 + 0.22 * Math.min(far, 0.5)) / quick }
    if (this.k >= 1) return; this.k = Math.min(1, this.k + dt / this.long); const s = this.k * this.k * (3 - 2 * this.k), up = Math.sin(this.k * Math.PI) * Math.min(0.055, 0.02 + 0.14 * Math.hypot(this.to[0] - this.from[0]!, this.to[2] - this.from[2]!))
    this.at = [mix(this.from[0]!, this.to[0], s), mix(this.from[1]!, ANKLE, s) + up, mix(this.from[2]!, this.to[2], s), mix(this.from[3]!, 0, s) + 14 * Math.sin(this.k * Math.PI * 2 - Math.PI) * (1 - this.k)]
  } }
const half = (a: V3, b: V3): V3 => unit(add(unit(a), unit(b)))
/** a way in the street, as a bone sees it */
const aimBack = (b: Bone, d: V3): V3 => [b[0] * d[0] + b[4] * d[1] + b[8] * d[2], b[1] * d[0] + b[5] * d[1] + b[9] * d[2], b[2] * d[0] + b[6] * d[1] + b[10] * d[2]]
/** only how it is turned, without a place */
const turned = (b: Bone): Bone => [b[0], b[1], b[2], 0, b[4], b[5], b[6], 0, b[8], b[9], b[10], 0]
/** Between two bones that are turned very differently: mixed, then made straight again, so nothing gets thin on the way */
const swing = (a: Bone, b: Bone, k: number): Bone => { if (k <= 0) return a; if (k >= 1) return b; const m = a.map((x, i) => mix(x, b[i]!, k)), x = unit([m[0]!, m[4]!, m[8]!]), y0: V3 = [m[1]!, m[5]!, m[9]!], y = unit(add(y0, x, -dot(x, y0))); return bone(x, y, cross(x, y), [m[3]!, m[7]!, m[11]!]) }

export class Player {
  readonly group = new Group()
  /** where the light is, in the world */
  readonly light = new Vector3()
  /** the lantern in the world, as a bone (flesh.ts): its ring is at 0, y goes up from the glass to the ring */
  lamp: Bone = shift([0, 1, 0])
  /** which of its four glasses the lantern shows: 0 the flame is in, 1 and 2 on its way, 3 dark. The flame itself is alive (../flame-glim.ts) and stands in it by itself */
  pane = 0
  /** 0..1: the lantern swings past in front of the body right now */
  sweep = 0
  /** where in a whole cycle of two steps the legs are: at 0 the right heel comes down, at .5 the left one */
  phase = 0
  /** 0..1: the heavy stick gets hoisted into a better grip right now */
  hoist = 0
  /** which boots touch the ground, the right one and the left one */
  get stands(): boolean[] { return this.boots.map(b => b.stands) }
  private body: Body; private clock = 0; private last = { v: 0, vy: 0, air: false, x: 0, y: 0, grip: 0, rise: 0 }
  // how much of everything they are doing right now, 0..1
  private going = 0; private running = 0; private flying = 0; private up = 0; private climb = 0; private ride = 0; private loose = 0; private tuck = 0; private scared = 0
  private way = 0; private boots = [new Boot(), new Boot()]; private room = HIP[0]; private lead = 0; private airTime = 0; private dir = 1; private turning = 9; private corner: { x: number; dir: number; outer: number } | null = null; private look = 0
  private round = new Spring(420, 37); private lean = new Spring(170, 18); private low = new Spring(210, 17); private nod = new Spring(120, 12); private load = new Spring(150, 6.5)
  private tip: Hanging; private ends: Hanging[]; private cape: Hanging; private rope: Hanging; private capeRest: V3[]; private capeLies: [V3, V3, V3][]; private first = true

  constructor(ink: Ink, readonly who: Who = 'match') {
    const { flesh, cape, hands } = playerShape(who, playerPaper, handPaper), n = bonesFor(who), joints: V3[] = Array.from({ length: n }, () => [0, 0.7, 0])
    joints[B.head] = joints[B.face] = HEAD; joints[B.neck] = [0, NECK, 0]; for (let i = 0; i < 4; i++) joints[B.skirt + i] = [0, 0.5, i < 2 ? 0.07 : -0.07]; for (let i = 0; i < 4; i++) joints[B.tip + i] = [TIP[who][i]![0][0], TIP[who][i]![0][1], 0]; for (const s of [0, 1] as const) { const z = s ? -1 : 1; joints[B.thigh[s]] = [0, 0.45, HIP[1] * z]; joints[B.knee[s]] = [0, KNEE, HIP[1] * z]; joints[B.shin[s]] = [0, 0.2, HIP[1] * z]; joints[B.foot[s]] = [0.04, 0.06, HIP[1] * z]; joints[B.upper[s]] = [0, 0.73, SHOULDER[1] * z]; joints[B.elbow[s]] = [0, ELBOW, SHOULDER[1] * z]; joints[B.fore[s]] = [0, 0.57, SHOULDER[1] * z]; hands[s]!.forEach((j, i) => { joints[B.hand[s] + i] = j }) }
    joints[B.pole] = [0, 0.1, 0]; joints[B.rod] = [0, 0.7, 0]; joints[B.lamp] = [0, -0.35, 0.3]; ENDS[who].forEach((e, i) => { for (let j = 0; j < LINKS; j++) joints[B.end + i * LINKS + j] = add(e.from, [0, -j * e.link, 0]) })
    this.capeRest = cape.flat(); this.capeRest.forEach((p, i) => { joints[B.cape + i] = [p[0] * 0.8, p[1], p[2] * 0.8] }); this.capeLies = this.net(this.capeRest); this.round.x = TOWARDS_US
    this.body = new Body(ink, flesh.geometry(), { bones: n, number: NUMBER[who], sheet: sheetOf(who, [148, 48, 38]), again: AGAIN, black: BLACK, joints, faces: [B.face], dial: 0.2 }); this.group.add(this.body.mesh)
    // the point of the hood is stiff felt, the scarf is loose wool, the cape is heavy cloth, and the lantern hangs on its ring
    this.tip = new Hanging(TIP[who].map(([c]) => [c[0], c[1], 0]), who === 'match' ? [1, 0.2, 0.11, 0.07] : [1, 0.16, 0.07, 0.035], 1.1); for (let i = 0; i < 3; i++) this.tip.tie(i, i + 1)
    this.ends = ENDS[who].map(e => { const h = new Hanging(Array.from({ length: LINKS }, (_, j) => add(e.from, [0, -j * e.link, 0])), Array.from({ length: LINKS }, (_, j) => (j ? 0 : 1)), 3.0, 5); for (let j = 1; j < LINKS; j++) { h.tie(j - 1, j); if (j > 1) h.tie(j - 2, j, 0.75) } return h })
    const rows = CAPE[who].rows.length, stiff = who === 'match' ? [1, 0.55, 0.13, 0.055, 0.032, 0.022, 0.016] : [1, 0.5, 0.1, 0.035, 0.018, 0.011, 0.008, 0.007]
    this.cape = new Hanging(this.capeRest, this.capeRest.map((_, i) => stiff[Math.floor(i / COLUMNS)]!), who === 'match' ? 2.5 : 2.0, 0.55)
    for (let j = 0; j < rows; j++) for (let k = 0; k < COLUMNS; k++) { const i = j * COLUMNS + k; if (j) this.cape.tie(i - COLUMNS, i, 0.9); if (k && j) this.cape.tie(i - 1, i, 0.3); if (j > 1) this.cape.tie(i - 2 * COLUMNS, i, 0.72) }
    this.rope = new Hanging([[0, 0, 0], [0, -HANG, 0]], [1, 0.012], 0.35); this.rope.tie(0, 1)
  }
  /** how every point of the cape lies: across, down, out */
  private net(p: V3[]): [V3, V3, V3][] { const rows = p.length / COLUMNS; return p.map((_, i) => { const j = Math.floor(i / COLUMNS), k = i % COLUMNS, at = (a: number, b: number): V3 => p[Math.min(rows - 1, Math.max(0, a)) * COLUMNS + Math.min(COLUMNS - 1, Math.max(0, b))]!; return lie(sub(at(j, k + 1), at(j, k - 1)), sub(at(j + 1, k), at(j - 1, k))) }) }

  update(dt: number, t: number, o: Move): void {
    this.clock = t; dt = Math.min(dt, 0.05) || 1e-3; const l = this.last, v = Math.abs(o.v), sp = clamp(v / FAST), match = this.who === 'match', ease = (a: number, b: number, k: number): number => a + (b - a) * Math.min(1, dt * k), hangs = !!(o.rope || o.line), air = o.air && !hangs, gain = clamp((o.v - l.v) / dt, -90, 90)
    // ---- what the body does as a whole
    this.way += o.v * dt; this.going = ease(this.going, air || hangs ? 0 : soft(0.1, 0.7, v), 18); this.running = ease(this.running, runs(v), 9); this.flying = ease(this.flying, air ? 1 : 0, air ? 14 : 24); this.climb = ease(this.climb, o.rope ? 1 : 0, 12); this.ride = ease(this.ride, o.line ? 1 : 0, 12); this.up = ease(this.up, o.raise ?? 0, 10)
    if (Math.sign(o.dir || 1) !== this.dir) { // turning round in a run: the outer boot gets planted out ahead, the body sinks over it and is pushed back the other way
      this.dir = Math.sign(o.dir || 1); this.turning = 0; const was = Math.sign(l.v); if (Math.abs(l.v) > 2 && !air && !hangs && was !== this.dir) this.corner = { x: this.way + (was * l.v * l.v) / (2 * BRAKE), dir: was, outer: was > 0 ? 1 : 0 }
    }
    this.turning += dt; if (this.corner && (this.turning > 0.21 || air)) { if (!air) this.phase = (planted(Math.max(v, 1)) * 0.9 + (this.corner.outer ? 0.5 : 0)) % 1; this.corner = null }
    const moves = v > 0.12 && !air && !hangs && !this.corner; if (moves && l.v === 0 && Math.abs(gain) > 20) this.phase = 0.05 // off into a run: the boot under the body pushes first
    if (moves) this.phase = (this.phase + (v * dt) / (2 * stepLength(v))) % 1; else if (v <= 0.12 && !air) this.phase = 0.3
    if (air && !l.air) this.lead = Math.floor(this.phase * 2 + 0.6) % 2; this.airTime = air ? this.airTime + dt : 0
    if (!air && l.air) { this.phase = this.lead ? 0.5 : 0; if (l.vy < -1.5) { this.low.v += Math.min(1.15, -l.vy / 13) * (v > 2 ? 7.5 : 11); this.nod.v -= Math.min(1, -l.vy / 13) * 150 } } // whoever comes down bends the knees, and the head follows a moment later
    if (air && !l.air && o.vy > 2) this.low.v -= 4
    const go = this.going, run = this.running, low = clamp(this.low.to(0, dt), -0.25, 1), crouch = Math.max(0, low), nod = this.nod.to(0, dt), breath = Math.sin(t * 1.75), still = (1 - go) * (1 - this.flying), wave = bounce(this.phase, Math.max(v, 1))
    // along the street: forward in a run, far forward for a moment at the start, back when they brake
    const lean = this.lean.to(Math.sign(o.v) * mix(1.5, 7.5, run) * go + (air || hangs ? 0 : clamp(gain * 0.34, -25, 25)) + this.flying * sp * Math.sign(o.v) * (o.vy > 0 ? 9 : 3), dt)
    const yaw = this.round.to(this.dir > 0 ? TOWARDS_US : Math.PI - TOWARDS_US, dt), cos = Math.cos(yaw), sin = Math.sin(yaw), side = clamp(cos * 1.6, -1, 1), tilt = (k: number): Bone => chain(turn('z', -lean * k * cos), turn('x', -lean * k * sin))
    // two hands for the heavy stick. In a run and in the air the near one lets go and swings
    this.loose = ease(this.loose, air ? 1 : hangs ? 0 : soft(2.2, 3.6, v), 11); const loose = Math.max(this.loose * (1 - this.up), this.tuck) * soft(0.35, 1, Math.abs(side)), heavy = 1 - loose

    // ---- the boots, first those on the ground: in the street, so nothing slides
    const inStreetXZ = (p: V3): V3 => [this.way + p[0] * cos - p[2] * sin, p[1], p[0] * sin + p[2] * cos], inBody = (p: number[]): V3 => { const x = p[0]! - this.way; return [x * cos + p[2]! * sin, p[1]!, -x * sin + p[2]! * cos] }
    const feet = [0, 1].map(s => {
      const z = s ? -1 : 1, b = this.boots[s]!, c = this.corner, way = Math.sign(o.v)
      if (moves) b.go((this.phase + (s ? 0.5 : 0)) % 1, v, this.way, way, z * way * mix(0.062, 0.045, run), dt)
      else if (air || hangs) b.lift(inStreetXZ([s ? -0.075 : 0.065, ANKLE, z * 0.092]))
      else if (c) b.step(c.outer === s ? [c.x + c.dir * 0.2, ANKLE, z * 0.12 * side] : [c.x - c.dir * 0.17, ANKLE, z * 0.1 * side], dt, true, c.outer === s ? 2.6 : 1.3)
      else b.step(inStreetXZ([side * z < 0 ? 0.075 : -0.07, ANKLE, z * 0.092]), dt, this.boots[1 - s]!.k >= 0.75) // the far boot stands a little ahead, under the weight of the lantern
      return b.at
    })
    // ---- the hips: as high as the standing legs let them
    const away = feet.map(f => { const [x, y, z] = inBody(f); return under(Math.hypot(x, z * 0.6), y) }); this.room = ease(this.room, Math.min(HIP[0], softMin(away[0]!, away[1]!)), 26)
    const stand = Math.min(HIP[0] - 0.014 + 0.003 * breath, this.room), walk = vault(this.phase, v), fast = HIP[0] - 0.012 + mix(-0.012, -0.045, sp) + wave * mix(-0.008, 0.034, sp), high = mix(stand, mix(walk, fast, run), go) - crouch * 0.23 + this.flying * 0.01 - this.ride * 0.16
    // the hip goes ahead with its leg, the shoulders go the other way. In a walk the free hip sinks, and the body goes over to the leg that stands
    const astray = go * (this.dir > 0 ? yaw : yaw - Math.PI), deg = astray * 57.3 * soft(1.4, 0.7, Math.abs(astray)) // the body is turned towards us, but legs and boots go along the street
    const step = this.phase * Math.PI * 2, twist = Math.cos(step) * go * mix(1, 0.6, crouch), over = Math.cos(step - 0.3 * Math.PI * 2) * go * (1 - run), aside = still * 0.012 * Math.sin(t * 0.35) + 0.016 * over
    const hipsAt: V3 = [0.012 * still * heavy, high, aside], hips = chain(shift(hipsAt), tilt(0.35), turn('y', deg * 0.6 + twist * mix(6, 8, run)), turn('x', -4 * over), turn('z', -crouch * 12 - 2.5 * still * heavy), shift([0, -HIP[0], 0]))
    const chest = chain(shift(hipsAt), tilt(1), turn('y', -twist * mix(4, 10, run)), turn('z', -crouch * 26 + nod * 0.05 + heavy * (1 - this.flying) * mix(5.5, 1, run)), turn('x', 2 * over + still * 1.4 * Math.sin(t * 0.35)), shift([0, -HIP[0], 0]), shift([0, 0.7, 0]), grow(1 + 0.012 * breath * still, 1 + 0.006 * breath * still, 1 + 0.012 * breath * still), shift([0, -0.7, 0])), waist: Bone = hips.map((x, i) => (x + chest[i]!) / 2) as Bone
    // the eyes go first: standing they look about, every few seconds somewhere else, and running they look ahead
    const idea = moment(t, 3.6, 61), glance = still * (dice(idea.n, 62) - 0.5) * 38 * (dice(idea.n, 63) < 0.6 ? 1 : 0), nodding = still * (dice(idea.n, 64) - 0.5) * 14; this.look = ease(this.look, glance, 7); this.scared = ease(this.scared, air && o.vy < -10 ? 1 : 0, 10)
    const neck = put(chest, [0.004, NECK, 0]), head = chain(shift(neck), tilt(0.25), turn('y', -side * (30 + (match ? 0 : 4)) + this.look), turn('z', nod * 0.09 + nodding + 1.2 * breath * still + go * run * wave * -1.6 + this.up * 9), turn('x', side * (match ? 3 : -2) + still * 2 * Math.sin(t * 0.7)), shift([-0.004, -NECK, 0]))
    const bones: Bone[] = Array.from({ length: bonesFor(this.who) }, () => chest); bones[B.hips] = hips; bones[B.waist] = waist; bones[B.neck] = chain(shift(neck), tilt(0.55), shift([-0.004, -NECK, 0])); bones[B.head] = bones[B.face] = head

    // ---- the legs: from where each boot is to the knee that fits
    const solids: Solid[] = [], lifted = [0, 0], fall = soft(3, -7, o.vy)
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, hip = put(hips, [0, HIP[0], HIP[1] * z]), first = this.lead === s, b = inBody(feet[s]!); let foot: V3 = [b[0], b[1], feet[s]![3]!], out = b[2]
      if (match && still > 0.9 && s === 1 && this.boots[0]!.k >= 1 && this.boots[1]!.k >= 1) { const m = moment(t, 8.5, 65), x = t - m.from - 1, k = soft(0, 0.35, x) * soft(1.9, 1.5, x); if (k > 0) { foot = mix3(foot, [-0.1, 0.2 + 0.035 * Math.sin(x * 19), -38], k); out = mix(out, 0.05, k) } } // the Match scratches one calf with the other boot
      if (this.flying > 0.01) { const a: V3 = match ? (first ? mix3([0.25, high - 0.25, 6], [0.13, high - 0.42, 8], fall) : mix3([-0.31, high - 0.33, -62], [-0.07, high - 0.4, -14], fall)) : first ? mix3([0.1, high - 0.33, -8], [0.12, high - 0.43, 12], fall) : mix3([-0.12, high - 0.32, -40], [-0.02, high - 0.42, -4], fall); foot = mix3(foot, a, this.flying); out = mix(out, z * 0.075, this.flying) }
      if (this.climb > 0.01) { const k = Math.sin(this.last.y * 5 + (s ? Math.PI : 0)); foot = mix3(foot, [0.1, high - 0.27 + 0.07 * k, -25], this.climb); out = mix(out, z * 0.035, this.climb) }
      if (this.ride > 0.01) { foot = mix3(foot, [-0.16 - 0.05 * s + 0.03 * Math.sin(t * 5 + s), high - 0.41, -28], this.ride); out = mix(out, z * 0.05, this.ride) }
      const goal: V3 = [foot[0], foot[1], out], toe = turn('z', foot[2]), ahead: V3 = [Math.cos(deg / 57.3), 0.12, z * (match ? 0.1 : 0.22) - Math.sin(deg / 57.3)], k = knee(hip, goal, THIGH, SHIN, ahead), ankle = add(k, unit(sub(goal, k)), SHIN), front: V3 = [ahead[0], 0, -Math.sin(deg / 57.3)], d = aimBack(hips, sub(k, hip)), swung = Math.atan2(d[0], -d[1]) * 57.3, a = stick(add(hip, [0, -0.052 * soft(15, 85, swung), 0]), k, front), c = stick(k, ankle, front), mid = half(sub(hip, k), sub(k, ankle)), j = stick(k, sub(k, mid), front)
      bones[B.thigh[s]] = chain(a, shift([0, -HIP[0], -HIP[1] * z])); bones[B.knee[s]] = chain(j, shift([0, -KNEE, -HIP[1] * z])); bones[B.shin[s]] = chain(c, shift([0, -KNEE, -HIP[1] * z])); bones[B.foot[s]] = chain(shift(ankle), turn('y', deg * 0.85 - z * mix(16, 4, go)), toe, shift([0, -ANKLE, -HIP[1] * z])); ; lifted[s] = swung; solids.push({ a: hip, b: k, r: 0.088 }, { a: k, b: ankle, r: 0.078 })
    }
    for (const s of [0, 1]) { const own = lifted[s]!, other = lifted[1 - s]!; [Math.max(0, own * 0.55, other * 0.4), Math.min(0, own * 0.75, other * 0.4)].forEach((by, i) => { bones[B.skirt + s * 2 + i] = chain(hips, shift([0, HIP[0], 0]), turn('z', by), shift([0, -HIP[0], 0])) }) } // the skirt of the coat lies over the thighs

    // ---- the stick. It's heavy: it is carried low and close, its end sinks whenever the body goes up, and every few seconds it gets hoisted again. In a turn it swings round low, so the lantern never passes a face
    const rest = moment(t, 6.5, 69), tired = (t - rest.from) / 6.5, sag = still * heavy * (-3.5 * tired + 9 * soft(0, 0.03, tired) * soft(0.11, 0.04, tired)), dip = (this.sweep = this.turning < 0.34 ? Math.sin((this.turning / 0.34) * Math.PI) ** 0.7 : 0), bend = clamp(this.load.to(0, dt), -24, 16)
    this.hoist = still * heavy * soft(0, 0.03, tired) * soft(0.11, 0.04, tired)
    // something in the way: the stick goes up beside the far shoulder in time, before the lantern can touch it
    this.tuck = ease(this.tuck, clamp((Math.acos(clamp(((o.room ?? 9) - v * 0.13 - 0.44) / POLE[1], 0.05, 1)) * 57.3 - 30) / 42), 15)
    let angle = mix(mix(mix(42, 34, run * go) + this.flying * 5 + 1.2 * breath * still + sag - crouch * 10, 80, this.up), 1, dip * (1 - this.up)) + bend, grip = put(chest, mix3(mix3([0.225, 0.672, -0.085 * side], [0.22, 0.655, -0.115 * side], run * go), [0.24, 0.86, -0.075 * side], this.up)), plan = side * mix(23, 8, Math.max(this.up, run * go * 0.7))
    if (this.tuck > 0.005) { angle = mix(angle, 88, this.tuck); grip = mix3(grip, put(chest, [0.1, 0.75, -0.265 * side]), this.tuck); plan = mix(plan, 0, this.tuck) }
    if (this.climb > 0.01) angle = mix(angle, 56, this.climb); if (this.ride > 0.01) { grip = mix3(grip, [0.25, high + 0.46, -0.02], this.ride); angle = mix(angle, 80, this.ride); plan = mix(plan, side * 5, this.ride) } // riding, the end of the pole is hooked over the line, 1.8 m above the boots (move/body.ts), and we hang from it
    const pole = chain(shift(grip), turn('y', plan), turn('z', angle - 90)), rod = chain(pole, shift([bow(BEND), BEND, 0]), turn('z', clamp(bend * 0.3, -5, 5)), shift([-bow(BEND), -BEND, 0])), along: V3 = [pole[1], pole[5], pole[9]]; bones[B.pole] = pole; bones[B.rod] = rod
    { const rise = (grip[1] - l.grip) / dt, jolt = clamp(rise - l.rise, -0.8, 0.8) * 0.5 + clamp(o.vy - l.vy, -14, 14) * (air || l.air ? 0.26 : 0); if (!this.first) this.load.v -= (jolt / POLE[1]) * 57.3; l.grip = grip[1]; l.rise = rise }

    // ---- the arms and the hands that hold it. The far hand carries, the near one holds down the end
    for (const s of [0, 1] as const) {
      const z = s ? -1 : 1, h = HANDS[s], front = 0.5 + 0.5 * (s ? side : -side), free = loose * soft(1, 0.4, front), sh = put(chest, [0, SHOULDER[0], SHOULDER[1] * z]), out = aim(chest, [-0.7, -0.55, z * mix(0.55, 0.35, free)])
      const on = put(pole, [0, -BEHIND * (1 - front), 0]); let e = knee(sh, on, UPPER, FORE, out), held = seize(h, THICK, on, along, e); e = knee(sh, held.wrist, UPPER, FORE, out); held = seize(h, THICK, on, along, e)
      let wrist = held.wrist; const beat = -Math.cos((this.phase + (s ? 0.5 : 0)) * Math.PI * 2)
      if (free > 0.01) wrist = mix3(wrist, mix3(put(chest, [0.03 + 0.2 * beat, 0.605 + 0.075 * beat * beat + 0.03 * beat, 0.15 * z]), put(chest, mix3([-0.13, 0.78, 0.27 * z], [-0.2, 0.9, 0.29 * z], fall)), this.flying), free)
      let climbing = 0; if (front < 0.5 && this.climb > 0.01) { climbing = this.climb; wrist = mix3(wrist, [0.07, high + 0.5 + 0.1 * Math.sin(this.last.y * 5), 0.02], this.climb) }
      e = knee(sh, wrist, UPPER, FORE, out); const w = add(e, unit(sub(wrist, e)), FORE), ahead: V3 = unit(sub(add(sh, sub(w, sh), 0.5), e)), look: V3 = long(ahead) > 0.5 ? ahead : [1, 0, 0], a = stick(sh, e, look), b = stick(e, w, look), j = stick(e, sub(e, half(sub(sh, e), sub(e, w))), look), at: V3 = [0, 0, -SHOULDER[1] * z]
      bones[B.upper[s]] = chain(a, shift([0, -SHOULDER[0], at[2]])); bones[B.elbow[s]] = chain(j, shift([0, -ELBOW, at[2]])); bones[B.fore[s]] = chain(b, shift([0, -ELBOW, at[2]]))
      const hanging = chain(shift(w), turned(b), shift([0, -WRIST, at[2]])), let0 = Math.max(free, climbing), hand = swing(chain(shift(sub(w, wrist)), held.hand), hanging, soft(0.05, 0.6, let0)); fingers(h, { closed: mix(1, 0.45, soft(0, 0.35, let0)), r: mix(THICK, 0.016, let0), flat: this.flying * free * 0.5 }).forEach((q, i) => { bones[B.hand[s] + i] = chain(hand, q) })
      solids.push({ a: sh, b: e, r: 0.082 }, { a: e, b: w, r: 0.08 }, { a: w, b: put(hand, [0.01, WRIST - 0.075, SHOULDER[1] * z]), r: 0.064 })
    }
    solids.push({ a: put(pole, [0, POLE[0], 0]), b: put(pole, [0, 0.12, 0]), r: 0.045 }, { a: put(hips, [0, 0.46, 0]), b: put(chest, [0, 0.72, 0]), r: match ? 0.128 : 0.142 }, { a: put(chest, [0, 0.72, 0.05]), b: put(chest, [0, 0.8, 0.02]), r: 0.12 }, { a: put(chest, [0, 0.72, -0.05]), b: put(chest, [0, 0.8, -0.02]), r: 0.12 }, { a: put(head, [-0.02, 1.09, 0]), b: put(head, [-0.1, 1.11, 0]), r: 0.225 })

    // ---- everything that hangs. It lives in the street, not on the body: when we turn round, it comes after us
    const face = turn('y', (-yaw * 180) / Math.PI), far = Math.hypot(this.group.position.x - l.x, this.group.position.y - l.y) > 2.5, blow = clamp((o.wind ?? 0) - o.v, -7.5, 7.5), airs = { wind: [blow, clamp(-o.vy, -3, 4.3), 0] as V3, push: [clamp((o.v - l.v) * 0.45, -3.4, 3.4), clamp((air || l.air ? o.vy - l.vy : 0) * 0.3, -2.4, 2.4), 0] as V3, floor: air || hangs ? undefined : 0.015, time: t }
    const inStreet = (b: Bone, p: V3): V3 => put(face, put(b, p)), firm = solids.map(q => ({ a: put(face, q.a), b: put(face, q.b), r: q.r })), tipRest = TIP[this.who].map(([c]): V3 => [c[0], c[1], 0]), calm = this.first || far; this.first = false
    const home = { tip: tipRest.map(p => inStreet(head, p)), cape: this.capeRest.map(p => inStreet(chest, p)), ends: ENDS[this.who].map(e => Array.from({ length: LINKS }, (_, j) => (j ? add(inStreet(bones[B.neck]!, e.from), [0, -j * e.link, 0]) : inStreet(bones[B.neck]!, e.from)))), lamp: inStreet(rod, [bow(POLE[1] - 0.03), POLE[1] - 0.03, 0]) }
    if (calm) { this.tip.calm(home.tip); this.cape.calm(home.cape); this.ends.forEach((e, i) => e.calm(home.ends[i]!)); this.rope.calm([home.lamp, add(home.lamp, [0, -HANG, 0])]) }
    this.tip.move(dt, home.tip, airs, []); this.cape.move(dt, home.cape, airs, firm); this.ends.forEach((e, i) => e.move(dt, home.ends[i]!, airs, firm.slice(-4))); this.rope.move(dt, [home.lamp, add(home.lamp, [0, -HANG, 0])], { ...airs, wind: [blow * 0.6, 0, 0], floor: undefined }, [])

    // ---- from here to the street: one matrix for each bone
    this.group.rotation.set(0, o.yaw ?? 0, 0); this.group.updateMatrixWorld(true); const e = this.group.matrixWorld.elements, place: Bone = [e[0]!, e[4]!, e[8]!, e[12]!, e[1]!, e[5]!, e[9]!, e[13]!, e[2]!, e[6]!, e[10]!, e[14]!], body = chain(place, face), all: Bone[] = bones.map((b, i) => (i < B.lamp || (i >= B.face && i < B.end) ? chain(body, b) : b))
    const axes = (b: Bone): [V3, V3, V3] => [[b[0], b[4], b[8]], [b[1], b[5], b[9]], [b[2], b[6], b[10]]], turnedHead = axes(chain(face, head)), q = this.tip.p
    TIP[this.who].forEach(([c], i) => { const was = unit(sub(i < 3 ? tipRest[i + 1]! : tipRest[i]!, i < 3 ? tipRest[i]! : tipRest[i - 1]!)), is = unit(sub(i < 3 ? q[i + 1]! : q[i]!, i < 3 ? q[i]! : q[i - 1]!)), z: V3 = [0, 0, 1], zNow = turnedHead[2], r = lie(z, was), n = lie(zNow, is); all[B.tip + i] = chain(place, from(r, [c[0], c[1], 0], n, q[i]!)) })
    this.ends.forEach((h, n) => { const link = ENDS[this.who][n]!, r = lie([0, 0, 1], [0, -1, 0]), across = turnedHead[2]; h.p.forEach((p, j) => { const d = unit(sub(h.p[Math.min(LINKS - 1, j + 1)]!, h.p[Math.max(0, j - 1)]!)); all[B.end + n * LINKS + j] = chain(place, from(r, add(link.from, [0, -j * link.link, 0]), lie(add([across[0] * 0.5, 1.3 * Math.abs(d[0]), 0.35], across, 1 - Math.abs(d[0]) * 0.8), d), p)) }) })
    const lies = this.net(this.cape.p); this.cape.p.forEach((p, i) => { all[B.cape + i] = chain(place, from(this.capeLies[i]!, this.capeRest[i]!, lies[i]!, p)) })
    // ---- the lantern hangs from the end of the pole and swings like the heavy thing it is
    const [ring, weight] = this.rope.p as [V3, V3], off = sub(weight, ring), d = unit([-clamp(off[0], -0.25, 0.25), Math.max(-off[1], 0.3), -clamp(off[2], -0.07, 0.07)]), wide = unit([d[1], -d[0], 0]); this.lamp = all[B.lamp] = chain(place, bone(wide, d, unit(cross(wide, d)), ring)); this.light.set(...put(place, add(ring, d, -0.38))); this.body.pose(all)
    // ---- the face
    const mood: Mood = this.scared > 0.5 ? 'scared' : this.up > 0.6 ? 'busy' : air && o.vy > 1 && this.airTime > 0.05 ? 'glad' : 'calm'
    show(this.body, faceAt(t, { mood, aside: (glance - this.look) / -14, seed: match ? 1 : 2 })) // the eyes are there first, the head comes after them
    this.body.pick(3, this.pane)
    l.v = o.v; l.vy = o.vy; l.air = air; l.x = this.group.position.x; l.y = this.group.position.y
  }
  /** Works out its light. After the lamps of this picture are known. */
  lit(w: { zone: number; camera: PerspectiveCamera; s?: number; z?: number; ground?: number }): void { const p = this.group.position; this.body.light({ at: MIDDLE.set(p.x, p.y + 0.75, p.z), time: this.clock, ...w }) }
  dispose(): void { this.body.dispose(); this.group.removeFromParent() }
}
const MIDDLE = new Vector3()
