/**
 * The gulls of the town. They sit where they like, look about, walk a few steps, and leave in a hurry when somebody comes running.
 * Looks and movements come from life/gull, taken from films of real ones (docs/research/real/gull.md). Here is only what a flock on a street does:
 * they look first, fly when you get close, each with its own courage, make a round in front of the houses, never through one, and come back to their spot.
 */
import { Group, Vector3, type BufferGeometry, type PerspectiveCamera } from 'three'
import { noise } from '../audio/noise'
import type { Ink } from '../render/ink'
import { Body } from '../render/paint/body'
import { chain, clamp, grow, mix, shift, soft, turn, type Bone, type V3 } from './life/flesh'
import { asleep, blink, dice, glance, moment, shake, type Look } from './life/gull/acts'
import { beat, flying, GLIDE } from './life/gull/fly'
import { AGAIN, EYE, gullPaper, wingPaper } from './life/gull/paper'
import { blend, bonesOf, FLAT, REST, walk, type Pose, type Way } from './life/gull/pose'
import { BONES, gullShape } from './life/gull/shape'
import { BLACK } from './life/ink'
import { sheetOf } from './life/paper'
import type { Passer } from '../render/paint/passers'

/** a real herring gull is .6 m long and 1.4 m wide with open wings. Ours are a bit bigger, or nobody would see their faces from across the street */
const SIZE = 0.38
/** The street near their homes: metres along it, height, and metres in front of the houses, as a place in the world */
export type Street = (along: number, high: number, front: number) => Vector3
export interface Home { along: number; high: number; front: number }

/** speeds in metres a second, metres a second faster every second, seconds */
const CRUISE = 7, LEAVE = 2.4, FASTER = 3.2, BRAKE = 3.6, TOUCH = 0.7
/** the way off a rail: crouch, push with the legs, and the wings beat down as the feet leave. The way back on: wings stay up for a moment, then fold */
const CROUCH = 0.13, PUSH = 0.1, STAND = 0.5, FOLD = 0.22
/** how near we may come before they look, and before they fly */
const LOOKS_AT = 6.5, FLIES = 3.4

const LOOKS: Look[] = [{ often: 0.3, look: [0, -6, 0], head: [-0.04, -0.04, 0] }, { often: 0.2, look: [-46, -8, 4], head: [-0.06, -0.04, 0.02] }, { often: 0.2, look: [44, -8, -4], head: [-0.06, -0.04, -0.02] }, { often: 0.18, look: [10, -26, 6], head: [0.01, -0.09, 0] }, { often: 0.12, look: [-112, -5, 0], head: [-0.09, -0.03, 0.02] }]

/** One flight: a round line through the air as a row of points a hand's breadth apart, with how fast he is at each of them. Made once, when he leaves. */
interface Flight { at: Vector3[]; far: number[]; fast: number[]; all: number }
const STEP = 0.15

class Gull {
  readonly body: Body
  private state: 'sit' | 'fear' | 'off' | 'air' | 'down' = 'sit'
  private t = 0; private clock: number; private flight: Flight | null = null; private gone = 0
  private phase = 0; private heard = 0; private amp = 0; private bank = 0; private heading = 0; private brake = 0
  /** where he stands on his ledge right now, metres from his home, and which way he faces, degrees from along the street */
  private spot = 0; private faces: number; private from = 0; private fromFaces = 0; private walks = 0; private steps = 0; private stroll = 0
  private seen = -9; private look = 0
  readonly at = new Vector3()
  /** seconds since he was last worked out: a bird that only sits there gets his turn every third picture */
  waited = 0
  constructor(ink: Ink, skin: BufferGeometry, private street: Street, private home: Home, private seed: number, private zone: number, private free: number) {
    this.body = new Body(ink, skin, { bones: BONES, number: 232, sheet: sheetOf('gull'), again: AGAIN, black: BLACK }); this.clock = seed * 3.7; this.faces = dice(seed, 1) < 0.5 ? 0 : 180
    this.at.copy(street(home.along, home.high, home.front))
  }
  get sits(): boolean { return this.state === 'sit' }
  scare(from: Vector3): void { if (this.state !== 'sit') return; this.state = 'fear'; this.t = -0.08 - 0.45 * dice(this.seed, 2); this.away = this.at.x === from.x ? 1 : this.side(from) }
  private away = 1
  /** which way along the street leads away from this place */
  private side(from: Vector3): number { const a = this.street(this.home.along + 1, this.home.high, this.home.front), b = this.street(this.home.along - 1, this.home.high, this.home.front); return a.distanceTo(from) > b.distanceTo(from) ? 1 : -1 }

  /** A round trip: up and away from whoever came, a wide turn in front of the houses, past his home, another turn, and home against the way he left. */
  private plan(): Flight {
    const { along: x, high: y, front: z } = this.home, d = this.away, r = (n: number, a: number, b: number): number => mix(a, b, dice(this.seed + n, 5 + this.gone)), up = y + r(1, 4, 6.5), at0 = x + this.spot
    const way: V3[] = [[at0, y, z], [at0 + d * 1.4, y + 0.35, z + 0.7], [at0 + d * 5, y + 2, z + 2.4], [x + d * r(2, 11, 15), up - 0.6, z + r(3, 3.4, 5)], [x + d * r(4, 17, 22), up, z + r(5, 5.5, 7)], [x + d * r(6, 15, 18), up + 0.7, z + r(7, 8, 9.5)], [x + d * r(8, 3, 6), up + 0.5, z + r(9, 6.5, 8.5)], [x - d * r(10, 6, 9), up - 0.4, z + r(11, 5, 7)], [x - d * r(12, 12, 15), up - 1.2, z + r(13, 3.6, 5)], [x - d * r(14, 10, 12), y + 2.4, z + 2.2], [x - d * 5, y + 0.55, z + 1.3], [x - d * 1.7, y - 0.28, z + 0.55], [x, y, z]]
    this.gone++; const at: Vector3[] = [], g = (i: number): V3 => way[clamp(i, 0, way.length - 1)]!
    for (let i = 0; i < way.length - 1; i++) { const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)], n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / STEP)); for (let k = 0; k < n; k++) { const f = k / n, q = [0, 1, 2].map(j => 0.5 * (2 * b[j]! + (c[j]! - a[j]!) * f + (2 * a[j]! - 5 * b[j]! + 4 * c[j]! - e[j]!) * f * f + (3 * b[j]! - a[j]! - 3 * c[j]! + e[j]!) * f * f * f)); at.push(this.street(q[0]!, Math.min(q[1]!, y + this.free), q[2]!)) } }
    at.push(this.street(x, y, z)); const far = [0]; for (let i = 1; i < at.length; i++) far.push(far[i - 1]! + at[i]!.distanceTo(at[i - 1]!))
    const all = far[far.length - 1]!; return { at, far, all, fast: far.map(q => Math.min(CRUISE, Math.sqrt(LEAVE ** 2 + 2 * FASTER * q), Math.sqrt(TOUCH ** 2 + 2 * BRAKE * (all - q)))) }
  }
  /** a place on the flight, and how fast he is there */
  private on(d: number, out: Vector3): number { const f = this.flight!, q = clamp(d, 0, f.all); let a = 0, b = f.far.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (f.far[m]! <= q) a = m; else b = m } const k = (q - f.far[a]!) / Math.max(1e-6, f.far[b]! - f.far[a]!); out.lerpVectors(f.at[a]!, f.at[b]!, k); return mix(f.fast[a]!, f.fast[b]!, k) }
  private yawAt(d: number): number { this.on(d - 0.25, A); this.on(d + 0.25, B); return Math.atan2(-(B.z - A.z), B.x - A.x) }

  update(dt: number, who: Vector3, camera: PerspectiveCamera, lit: boolean): void {
    this.clock += dt; this.t += dt; const t = this.clock, h = this.home, tilt = this.street(h.along + 1, h.high, h.front).sub(this.street(h.along - 1, h.high, h.front)), base = (Math.atan2(-tilt.z, tilt.x) * 180) / Math.PI
    let pose: Pose, eye = EYE.open as number, world: Bone
    if (this.state === 'sit' || this.state === 'fear') {
      const g = glance(t, LOOKS, 2.3, this.seed), breath = 0.5 + 0.5 * Math.sin(t * 2.9 + this.seed)
      pose = { ...REST, breath, head: g.head, look: g.look }; if (g.eye >= 0) eye = g.eye
      // now and then a short walk along the ledge
      if (this.walks <= 0 && this.state === 'sit') { const m = moment(t, 9, 20 + this.seed); if (m.n !== this.stroll) { this.stroll = m.n; const to = (dice(m.n, 21 + this.seed) - 0.5) * 0.55, far = to - this.spot; if (Math.abs(far) > 0.25 && dice(m.n, 22) < 0.7) { this.from = this.spot; this.fromFaces = this.faces; this.spot = to; this.faces = far > 0 ? 0 : 180; this.steps = (this.faces === this.fromFaces ? 0 : 3) + Math.max(2, Math.round(Math.abs(far) / SIZE / 0.27)); this.walks = this.steps } } }
      if (this.walks > 0) {
        const turns = this.faces === this.fromFaces ? 0 : 3, u = this.steps - this.walks, go = this.steps - turns, d = this.faces === 0 ? 1 : -1, long = (Math.abs(this.spot - this.from)) / SIZE
        const way: Way = n => (n < turns ? [0, 0, mix(this.fromFaces, this.faces, n / turns)] : [((n - turns) / go) * long * d, 0, this.faces]); pose = walk({ ...pose, look: [pose.look[0] * 0.3, pose.look[1], 0] }, way, this.steps, u); this.walks -= dt * 3; world = this.ground(this.from, base)
      } else { pose = { ...pose, facing: this.faces, feet: this.planted() }; world = this.ground(this.spot, base) }
      const r = t - moment(t, 34, 7 + this.seed).from; pose = shake(pose, r); if (r > 0.2 && r < 1) eye = EYE.shut
      // somebody comes: the head jumps round to them, long neck, and he holds still
      const near = this.at.distanceTo(who); if (near < LOOKS_AT) { if (this.seen < 0) { this.seen = 0; const a = (Math.atan2(-(who.z - this.at.z), who.x - this.at.x) * 180) / Math.PI - base - this.faces; this.look = clamp(((((a + 180) % 360) + 360) % 360) - 180, -125, 125) } this.seen += dt } else if (this.seen >= 0) this.seen = near > LOOKS_AT + 1 ? -9 : this.seen + dt
      if (this.seen > 0.15) { const k = soft(0, 0.1, this.seen - 0.15); pose = { ...pose, high: pose.high + 0.03 * k, head: [mix(pose.head[0], 0, k), mix(pose.head[1], 0.03, k), 0], look: [mix(pose.look[0], this.look, k), mix(pose.look[1], -4, k), 0] }; eye = Math.max(blink(this.seen - 0.17), this.seen > 0.3 ? EYE.wide : EYE.open) }
      if (!lit && this.seen < 0 && this.walks <= 0) { pose = { ...asleep(t), facing: this.faces, feet: this.planted() }; eye = EYE.shut }
      if (this.state === 'fear' && this.t > 0) { this.state = 'off'; this.t = 0; this.flight = null; this.from = this.walks > 0 ? this.from : this.spot; this.walks = 0; this.turnTo = this.away > 0 ? 0 : 180 }
    } else if (this.state === 'off') {
      // crouch, push, wings
      const c = soft(0, CROUCH, this.t) * soft(CROUCH + PUSH, CROUCH, this.t), p = soft(CROUCH, CROUCH + PUSH, this.t), open = clamp((this.t - 0.08) / 0.15), w = { ...beat(0, 1.2), open }
      pose = { ...REST, facing: mix(this.faces, this.turnTo, soft(0, 0.2, this.t)), feet: this.planted(), high: -0.2 * c + 0.12 * p, along: 0.1 * p, lean: 3 + 6 * c + 24 * p, head: [0.02 + 0.08 * p, -0.08 * c, 0], look: [0, -2, 0], wings: [w, w], neck: p }; world = this.ground(this.spot, base); eye = EYE.wide
      if (this.t >= CROUCH + PUSH) { this.flight = this.plan(); this.state = 'air'; this.t = 0; this.gone0 = 0; this.phase = 0.02; this.heard = -1; if (dice(this.seed + this.gone, 9) < 0.5) noise('cry', { at: this.at }); this.amp = 1.3; this.bank = 0; this.brake = 0; this.heading = this.yawAt(0.3); this.faces = this.turnTo }
    } else if (this.state === 'air') {
      const f = this.flight!, fast = this.on(this.gone0, P); this.gone0 = Math.min(f.all, this.gone0 + Math.max(0.3, fast) * dt); this.on(this.gone0, P); this.on(this.gone0 + 0.6, A); const climb = (A.y - P.y) / 0.6, left = f.all - this.gone0
      // which way he looks follows the path; he leans into the turn a moment before the path bends
      const yaw = this.yawAt(this.gone0), ahead = this.yawAt(this.gone0 + fast * 0.15), later = this.yawAt(this.gone0 + fast * 0.35), rate = near0(later - ahead) / 0.2, want = clamp((Math.atan((fast * rate) / 9.81) * 180) / Math.PI, -45, 45); this.heading = yaw; this.bank += (want - this.bank) * Math.min(1, dt * 5)
      // he beats his wings when he has to climb or is slow, three to five beats at a time, and glides whenever he can
      const must = climb > 0.06 || fast < 5.4 || this.t < 2.2, rest = !must && (climb < -0.05 || dice(moment(this.t, 2.6, 30 + this.seed).n, 31 + this.seed) < 0.55), hard = this.t < 1.2 ? 1.3 : 1, level = this.phase % 1 > 0.2 && this.phase % 1 < 0.36
      this.brake += ((left < 3.4 ? soft(4.6, 2, fast) : 0) - this.brake) * Math.min(1, dt * 9); if (!rest) this.amp = Math.min(this.amp + dt * 5, hard); else if (this.amp > 0 && (level || this.amp < 0.95)) this.amp = Math.max(0, this.amp - dt * 4)
      this.phase += dt * (this.t < 1.2 ? 3.3 : this.brake > 0.3 ? 3.1 : 2.75); const down = Math.floor(this.phase - 0.1); if (down !== this.heard) { this.heard = down; if (this.amp > 0.3) noise('flap', { at: this.at, force: this.amp * 0.65, size: 0.4 }) } // the way down begins at 0 and is fastest at .27
      const p = this.phase, up = clamp((Math.atan(climb) * 180) / Math.PI, -30, 40) * 0.7 + 5 * soft(6, 4, fast) + this.brake * 52
      const air = flying({ phase: p, amp: this.amp, up, bank: -this.bank, brake: this.brake }), k = soft(0, 0.3, this.t); pose = k < 1 ? { ...air, lean: mix(27, air.lean, k), legs: [mix(-0.1, air.legs[0], k), mix(-0.42, air.legs[1], k)], toes: mix(-60, air.toes, k) } : air
      world = chain(shift([P.x, P.y - 0.05 * this.amp * Math.cos(p * 2 * Math.PI) * SIZE, P.z]), turn('y', (this.heading * 180) / Math.PI), grow(SIZE)); this.at.copy(P)
      if (this.gone0 >= f.all - 0.005) { this.state = 'down'; this.t = 0; this.spot = 0; this.from = 0; this.faces = Math.abs(near0(this.heading - (base * Math.PI) / 180)) < Math.PI / 2 ? 0 : 180; this.seen = -9 }
    } else {
      // the feet hold on, the wings stay up for half a second, then they fold, and he shrugs twice until they lie right
      const s = this.t, stand = soft(0, 0.16, s), up = { ...GLIDE, up: 46, hand: -4, twist: -14, reach: 12, open: 1 - soft(STAND, STAND + FOLD, s) }, shrug = 0.09 * (Math.sin(clamp((s - STAND - FOLD - 0.12) / 0.2) * Math.PI) + 0.7 * Math.sin(clamp((s - STAND - FOLD - 0.42) / 0.18) * Math.PI))
      const still: Pose = { ...REST, facing: this.faces, feet: this.planted(), high: -0.09 * Math.sin(clamp(s / 0.4) * Math.PI) }, air = { ...flying({ phase: 0, amp: 0, up: 52, bank: 0, brake: 1 }), facing: this.faces, feet: this.planted() }
      pose = { ...blend(air, still, stand), wings: [up, up], loose: shrug, fan: soft(STAND, 0.1, s) }; world = this.ground(0, base); if (s > STAND + FOLD + 0.7) { this.state = 'sit'; this.walks = 0; this.stroll = moment(t, 9, 20 + this.seed).n }
    }
    this.body.pick(0, eye); this.body.pick(1, pose.wings[0].open > 0 || pose.loose > 0.13 ? 0 : -1); this.body.pose(bonesOf(pose, FLAT).map(b => chain(world, b)))
    const mid = P.set(world[3], world[7] + 0.7 * SIZE, world[11]); this.body.light({ at: mid, time: t, zone: this.zone, camera })
    const warm = this.body.material.uniforms.uWarm!.value as Vector3; if (lit && warm.x < 0.85) warm.set(0.85, 0.79, 0.68) // the whole town shines up at them, so they never turn into black rags against the sky
  }
  private gone0 = 0; private turnTo = 0
  /** his feet where he stands, turned the way he faces */
  private planted(): Pose['feet'] { const q = (this.faces * Math.PI) / 180; return REST.feet.map(f => ({ ...f, along: f.along * Math.cos(q) + f.side * Math.sin(q), side: -f.along * Math.sin(q) + f.side * Math.cos(q), turn: this.faces })) as Pose['feet'] }
  /** his place on the ledge, `off` metres from home, as a bone */
  private ground(off: number, base: number): Bone { const p = this.street(this.home.along + off, this.home.high, this.home.front); this.at.copy(p); return chain(shift([p.x, p.y, p.z]), turn('y', base), grow(SIZE)) }
}
const A = new Vector3(), B = new Vector3(), P = new Vector3()
/** an angle as the short way round */
const near0 = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))

let skin: { geometry: BufferGeometry; used: number } | null = null
export class Gulls {
  readonly mesh = new Group()
  private birds: Gull[]; private turn = 0
  /** free: how high above their home they may fly */
  constructor(ink: Ink, homes: Home[], street: Street, zone: number, free = 9) {
    skin ??= { geometry: gullShape(gullPaper, wingPaper, true).geometry(), used: 0 }; skin.used++; const g = skin.geometry
    this.birds = homes.map((h, i) => new Gull(ink, g, street, h, i * 7 + Math.round(Math.abs(h.along)) % 97, zone, free)); this.mesh.add(...this.birds.map(b => b.body.mesh))
  }
  /** Off they go, whoever is nearer than this. True when somebody left. */
  scare(from: Vector3, near = FLIES): boolean { let any = false; for (const b of this.birds) if (b.sits && b.at.distanceTo(from) < near) { b.scare(from); any = true } return any }
  update(dt: number, from: Vector3, camera: PerspectiveCamera, lit = true): boolean { const scared = this.scare(from); this.birds.forEach((b, i) => { const calm = b.sits && (this.turn + i) % 3 !== 0; b.waited += Math.min(dt, 0.05); if (calm) return; b.update(b.waited, from, camera, lit); b.waited = 0 }); this.turn++; return scared }
  /** those near enough that somebody sees their shadow */
  near(p: Vector3): Omit<Passer, 's'>[] { return this.birds.filter(b => b.at.distanceToSquared(p) < 90).map(b => ({ body: b.body.mesh, at: new Vector3(b.at.x, b.at.y + 0.24, b.at.z), r: b.sits ? 0.42 : 0.95, feet: b.at, wide: b.sits ? 0.4 : 0 })) }
  dispose(): void { for (const b of this.birds) b.body.dispose(); this.mesh.removeFromParent() }
}
