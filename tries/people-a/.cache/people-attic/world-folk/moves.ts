/**
 * How people move. Poses ask, this file answers: springs carry the hips first, then belly, chest,
 * head and hands, each a little later and a little looser, so there is a windup, an overshoot and
 * a settling in everything. Feet are planted in the street and stay there until they take a step.
 * People breathe, blink, look around, and keep their face where the reader can see it.
 */
import { MAT } from '../palette'
import { hangOn, Skirt, turnAbout, turnX, turnY, turnZ, type String3 } from './cloth'
import type { Looks, Ways } from './make'
import { side, type Sizes } from './parts'
import { GRIP, POSES, THINGS, type Grip, type Pose, type Rest } from './poses'
import { B, qeuler, type Rig } from './rig'
import { add, clamp, cross, dot, feel, len, lerp, mul, smooth, sub, touch, unit, type V3 } from './skin'
import { pose as setBones, stand, type RestOn, type Stance } from './stance'

/** Where every number of a pose lies in one long row, so that springs can run over all of them. */
const K = { hips: 0, roll: 3, belly: 6, chest: 9, neck: 12, head: 15, jut: 18, shrug: 21, hop: 22, arm: 23, lids: 59, cheeks: 60, raise: 61, slant: 62, smile: 63, skew: 64, open: 65, round: 66, gaze: 67, n: 69 } as const
/** One arm: place, fingers, palm, elbow, curl, spread, stick. */
const A = { at: 0, fingers: 3, palm: 6, elbow: 9, curl: 12, spread: 16, stick: 17, n: 18 } as const
/** How fast and how loose: [first number, how quick, how damped]. Loose things swing past and come back. */
const SPRINGS: [number, number, number][] = [
  [K.hips, 13, 0.74], [K.roll, 12, 0.70], [K.belly, 11, 0.62], [K.chest, 11.5, 0.60], [K.neck, 12.5, 0.66], [K.head, 13, 0.56], [K.jut, 12, 0.55], [K.shrug, 17, 0.7], [K.hop, 60, 1],
  ...[0, A.n].flatMap((o): [number, number, number][] => [[K.arm + o + A.at, 15, 0.58], [K.arm + o + A.fingers, 13.5, 0.60], [K.arm + o + A.palm, 15, 0.72], [K.arm + o + A.elbow, 11, 0.9], [K.arm + o + A.curl, 24, 0.8], [K.arm + o + A.spread, 18, 0.9], [K.arm + o + A.stick, 13, 1]]),
  [K.lids, 42, 1], [K.cheeks, 24, 0.9], [K.raise, 24, 0.65], [K.slant, 22, 0.8], [K.smile, 20, 0.85], [K.skew, 16, 0.9], [K.open, 58, 1], [K.round, 40, 1], [K.gaze, 46, 1],
]
const QUICK = new Float32Array(K.n), LOOSE = new Float32Array(K.n)
SPRINGS.forEach(([from, q, z], i) => { for (let k = from; k < (SPRINGS[i + 1]?.[0] ?? K.n); k++) { QUICK[k] = q; LOOSE[k] = 2 * z * q } })

/** How somebody walks: step length and height, how much hips and shoulders roll, how far they sway, how much they bounce, how much the arms swing, how far the toes point out. And how soft the belly is, and how far they may nod before a hat hides the face. */
export interface Gait { step: number; lift: number; roll: number; sway: number; bob: number; arms: number; toes: number; soft: number; nod: number }
export const GAIT: Gait = { step: 1, lift: 0.10, roll: 0.05, sway: 0.4, bob: 0.018, arms: 1, toes: 0.25, soft: 0.3, nod: 0.26 }

interface Foot { at: V3; yaw: number; from: V3; fromYaw: number; swing: number; air: boolean }
interface Ground { wide: number; toes: number; ahead: number; heel: number }

export class Actor {
  pose: Pose = 'idle'
  t: number; u = 0
  things: [string | null, string | null]
  rests: [Rest, Rest]
  /** the direction of whatever they point at, seen from the chest */
  aim: V3 = [0.80, 0.25, 0.55]
  voice = 0
  moment: { k: number; u: number } | null = null
  gesture = { k: 0, u: 0 }
  /** which leg they'd rather stand on just now: above zero the left one */
  shift = 0
  readonly belt: number; readonly armLong: number; readonly legWide: number; readonly legLong: number

  private to = new Float32Array(K.n); private x = new Float32Array(K.n); private v = new Float32Array(K.n); private bonus = new Float32Array(K.n)
  private on: (RestOn | null)[] = [null, null]
  private st: Stance; private gait: Gait
  // the ground
  private feet: Foot[]; private ground: Ground = { wide: 1, toes: 0, ahead: 0, heel: 0 }
  private load = 0; private crossed = -1; private stepping = 0; private sits = false; private phase = 0; private going = 0
  // luck
  private nextMoment = 1.5; private momentLong = 1; private nextGesture = 0; private gestureLong = 1; private shiftTo = 0.8; private nextShift = 2
  private blink = 0; private nextBlink = 1.2; private glance: [number, number] = [0, 0]; private nextGlance = 0.6
  private vowel: readonly [number, number, number] = [0.3, 1, 0]; private nextVowel = 0; private n: number
  // what follows late
  private hopV = 0; private hop = 0; private was: V3 = [0, 0, 0]; private wasYaw = 0; private fresh = true; private last: Pose = 'idle'; private vel: V3 = [0, 0, 0]
  private skirt: Skirt; private belly: V3 = [0, 0, 0]; private bellyV: V3 = [0, 0, 0]; private hipWas: V3 | null = null; private hipV: V3 = [0, 0, 0]
  private tails: String3[] = []; private wheel = 0; private wheelV = 0; private petLook = 0; private dangling: V3 = [0, 0, 0]; private danglingV: V3 = [0, 0, 0]; private hangWas: V3 | null = null
  /** from the head to whoever looks at them */
  private seen: V3 = [0, 0.1, 1]; private busy = false

  constructor(readonly rig: Rig, readonly d: Sizes, readonly looks: Looks, readonly ways: Ways, readonly seed: number) {
    this.gait = ways.gait; this.skirt = new Skirt(rig, d); this.things = [...ways.things]; this.rests = [...ways.rests]
    this.t = seed * 3.7; this.n = (Math.imul(seed * 977 + 13, 2654435761) >>> 0) || 1; this.st = stand(d)
    this.belt = lerp(d.hips[1], d.chest[1], 0.25); this.armLong = d.arm[0] + d.arm[1]; this.legWide = d.leg.x; this.legLong = d.leg.hip - d.leg.ankle
    for (const [b0, from] of ways.tails) { const at = rig.at, l = len(sub(at[b0]!, at[b0 + 1]!)); this.tails.push({ b0, from, p: [], v: [], long: [l, l, l] }) }
    this.feet = [0, 1].map(i => ({ at: [side(i as 0 | 1) * d.leg.x, 0, d.leg.z], yaw: 0, from: [0, 0, 0], fromYaw: 0, swing: 0, air: false }))
    if (this.luck() < 0.5) this.shiftTo *= -1
  }
  /** The next number of this person's own luck. */
  private luck(): number { this.n = Math.imul(this.n ^ (this.n >>> 15), 2246822519) >>> 0; this.n = (this.n ^ (this.n >>> 13)) >>> 0; return this.n / 4294967296 }

  // ---------------------------------------------------------------- what a pose can say
  private plus(k: number, x: number, y: number, z: number): void { const o = this.to; o[k]! += x; o[k + 1]! += y; o[k + 2]! += z }
  /** Move the hips: metres to the left, up, to the front. */
  hips(x: number, y: number, z: number): void { this.plus(K.hips, x, y, z) }
  /** Bow, turn to the left, lean to the right. The back does it, a little at the belly and more at the chest. */
  chest(x: number, y: number, z: number): void { this.plus(K.belly, x * 0.45, y * 0.4, z * 0.45); this.plus(K.chest, x * 0.55, y * 0.6, z * 0.55) }
  head(x: number, y: number, z: number): void { this.plus(K.neck, x * 0.35, y * 0.35, z * 0.35); this.plus(K.head, x * 0.65, y * 0.65, z * 0.65) }
  /** Push the head out: sideways, up, to the front, in head sizes. */
  jut(x: number, y: number, z: number): void { this.plus(K.jut, x, y, z) }
  /** Put the weight on one leg, above zero the left one: that hip goes up, the shoulder over it comes down, the head balances. */
  weight(w: number, k = 1): void {
    this.load = clamp(this.load + w, -1, 1); this.hips(w * this.legWide * 0.80, 0, 0); this.to[K.roll + 2]! += 0.13 * w * k; this.chest(0, 0, -0.27 * w * k); this.head(0, 0, 0.12 * w * k); this.jut(-0.05 * w * k, 0, 0)
  }
  /** Where the feet go: how wide apart, toes out, the left one so many shoes ahead of the right one, the free heel up. */
  plant(o: Partial<Ground>): void { Object.assign(this.ground, o) }
  twist(y: number): void { this.chest(0, y, 0) }
  sway(z: number): void { this.to[K.roll + 2]! += z }
  shrug(v: number): void { this.to[K.shrug]! += v }
  jumpTo(h: number): void { this.to[K.hop] = h }
  lids(v: number): void { this.to[K.lids] = v * this.looks.rest[0] + (this.looks.rest[0] < 0.2 && v > 1 ? 0.9 : 0) }
  cheeks(v: number): void { this.to[K.cheeks]! = Math.max(this.to[K.cheeks]!, v) }
  brows(up: number, slant: number): void { this.to[K.raise]! += up * 0.11; this.to[K.slant]! += slant * 1.3 }
  smile(v: number, skew = 0): void { this.to[K.smile] = v; this.to[K.skew]! += skew }
  say(open: number, round: number): void { this.to[K.open] = Math.max(this.to[K.open]!, open); this.to[K.round] = Math.max(this.to[K.round]!, round) }
  gaze(x: number, y: number): void { this.to[K.gaze]! += x; this.to[K.gaze + 1]! += y }
  cross(i: 0 | 1): void { this.crossed = 1 - i }
  steps(g: number): void { this.stepping = g }
  seat(): void { this.sits = true; const k = this.d.leg; this.hips(0, -(k.hip - k.knee * 1.06), -(k.hip - k.knee) * 0.35) }

  /** A hand somewhere in the air, in arm lengths from its own shoulder: out, up, to the front. Whatever it holds keeps its own way of being held. */
  hand(i: 0 | 1, out: number, up: number, front: number, grip: Grip, fingers: V3, palm: V3, elbow: V3 = [0.8, -0.8, -0.3]): void {
    const T = this.things[i] ? THINGS[this.things[i]!] : undefined; if (T && !this.busy) { grip = T.grip; fingers = T.fingers; palm = T.palm }
    const q = side(i), d = this.d, l = this.armLong; this.put(i, [q * (d.shoulder[0] + out * l), d.shoulder[1] + up * l, d.shoulder[2] + front * l], grip, [fingers[0] * q, fingers[1], fingers[2]], [palm[0] * q, palm[1], palm[2]], elbow)
  }
  /** A hand at a point of the bind pose. */
  put(i: 0 | 1, p: V3, grip: Grip, fingers: V3, palm: V3, elbow: V3): void {
    const d = this.d, o = K.arm + i * A.n, t = this.to, f = feel(d.shape, p), clear = 0.045 + 0.02 * d.hand; if (f.d < clear) p = add(p, f.n, clear - f.d) // never inside the coat
    t.set(p, o); t.set(fingers, o + A.fingers); t.set(palm, o + A.palm); t.set(elbow, o + A.elbow); t[o + A.stick] = 0; this.on[i] = null; this.close(i, grip)
  }
  /** Use what they hold, the way it's meant to be used. */
  use(i: 0 | 1, t: number): boolean { const T = this.things[i] ? THINGS[this.things[i]!] : undefined; if (!T?.work) return false; this.busy = true; T.work(this, i, t); this.busy = false; return true }
  /** Where the thing in a hand is right now: the middle of the closed fist, up through it, out of the palm. */
  fist(i: 0 | 1, now = true): { o: V3; up: V3; out: V3 } {
    const s = now ? this.x : this.to, o = K.arm + i * A.n, g = (n: number): V3 => [s[o + n]!, s[o + n + 1]!, s[o + n + 2]!], y = unit(g(A.fingers)), p = g(A.palm), z = unit(add(p, y, -dot(p, y))), k = this.d.hand, up = i ? cross(y, z) : cross(z, y)
    return { o: add(add(g(A.at), y, 0.062 * k), z, 0.034 * k), up, out: z }
  }
  private close(i: 0 | 1, grip: Grip): void { const g = GRIP[grip]; for (let k = 0; k < 5; k++) this.to[K.arm + i * A.n + A.curl + k] = g[k]! }
  /** A hand resting on the clothes: at an angle round the body (0 is in front) and a height. */
  lay(i: 0 | 1, th: number, y: number, fingers: V3, grip: Grip, elbow: V3, off = 0.028): void {
    const q = side(i), t = touch(this.d.shape, th * q, y), o = K.arm + i * A.n; this.to.set(add(t.p, t.n, off), o); this.to.set([fingers[0] * q, fingers[1], fingers[2]], o + A.fingers); this.to.set([-t.n[0], -t.n[1], -t.n[2]], o + A.palm); this.to.set(elbow, o + A.elbow)
    this.to[o + A.stick] = 1; this.on[i] = { th: th * q, y, off }; this.close(i, grip)
  }
  private stickTo(i: 0 | 1, bone: number, p: V3, fingers: V3, palm: V3, elbow: V3, grip: Grip): void { const q = side(i), o = K.arm + i * A.n; this.to.set(p, o); this.to.set([fingers[0] * q, fingers[1], fingers[2]], o + A.fingers); this.to.set([palm[0] * q, palm[1], palm[2]], o + A.palm); this.to.set(elbow, o + A.elbow); this.to[o + A.stick] = 1; this.on[i] = { bone, p }; this.close(i, grip) }
  /** A hand at the chin, beside the mouth and never over it. */
  chin(i: 0 | 1): void { const d = this.d, q = side(i); this.stickTo(i, B.head, add(d.skull, [q * d.face * 0.50, -d.chin - 0.082 * d.hand, d.face * 0.98 + 0.012 * d.hand]), [-0.30, 0.94, -0.08], [-0.45, 0.05, -0.9], [0.55, -1, 0.1], 'curl') }
  /** A hand on its own knee. */
  knee(i: 0 | 1, grip: Grip = 'hug'): void { const d = this.d; this.stickTo(i, B.thigh + i, [side(i) * d.leg.x * 1.1, d.leg.knee + 0.05, d.leg.z + 0.12 + d.shape[0]!.f * 0.2], [-0.1, -0.35, 1], [0, -1, -0.2], [1, -0.4, -0.3], grip) }

  // ---------------------------------------------------------------- one frame
  /** at and yaw say where they stand, pace how fast they go along their own nose, look what they look at, reader where the camera is. */
  update(dt: number, at: V3, yaw: number, pace: number, look: V3 | null, reader: V3 | null): void {
    dt = Math.min(dt, 1 / 20); this.t += dt; this.u += dt
    const s = Math.sin(yaw), c = Math.cos(yaw), local = (p: V3): V3 => { const x = p[0] - at[0], z = p[2] - at[2]; return [x * c - z * s, p[1] - at[1], x * s + z * c] }, world = (p: V3): V3 => [at[0] + p[0] * c + p[2] * s, at[1] + p[1], at[2] - p[0] * s + p[2] * c]
    if (this.fresh || len(sub(at, this.was)) > 1) { this.fresh = true; this.was = [...at]; this.wasYaw = yaw }
    const vel = mul(sub(at, this.was), 1 / dt), spin = Math.atan2(Math.sin(yaw - this.wasYaw), Math.cos(yaw - this.wasYaw)) / dt, push: V3 = [(vel[0] - this.vel[0]) / dt, 0, (vel[2] - this.vel[2]) / dt]
    this.was = [...at]; this.wasYaw = yaw; this.vel = [lerp(this.vel[0], vel[0], 0.3), vel[1], lerp(this.vel[2], vel[2], 0.3)]
    if (reader) this.seen = unit(sub(local(reader), this.d.skull))
    this.wish(dt); this.watch(dt, local, look, reader); this.clear()
    this.spring(dt); this.walk(dt, pace, local, world, yaw)
    this.toBones(dt); setBones(this.rig, this.d, this.st)
    const own = (q: V3, k: number): V3 => [(q[0] * c - q[2] * s) * k, 0, (q[0] * s + q[2] * c) * k]; this.skirt.update(dt, add(own(push, 0.012), own(this.vel, 0.075)), spin)
    for (const t of this.tails) hangOn(this.rig, this.d, t, dt, this.fresh, local, world)
    this.friends(dt, pace); this.fresh = false
  }
  /** Joy, or a fright: up in the air for a beat. */
  jump(k: number): void { this.hopV += 2.5 * k }

  private wish(dt: number): void {
    const o = this.to, t = this.t, r = this.looks.rest; o.fill(0); this.on = [null, null]; this.sits = false; this.crossed = -1; this.stepping = 0; this.load = 0; this.ground = { wide: 1, toes: 0, ahead: 0, heel: 0 }
    o[K.lids] = r[0]; o[K.cheeks] = r[1]; o[K.raise] = r[2]; o[K.slant] = r[3]; o[K.smile] = 0.2
    const changed = this.pose !== this.last; if (changed) { this.u = 0; this.last = this.pose; this.nextGesture = 0; this.moment = null; this.nextMoment = 2 + 3 * this.luck() }
    // small things to do, at odd times
    if (this.moment) { this.moment.u += dt / this.momentLong; if (this.moment.u >= 1) { this.moment = null; this.nextMoment = 1.2 + 4 * this.luck() } } else if ((this.nextMoment -= dt) < 0) { this.moment = { k: Math.floor(this.luck() * 60), u: 0 }; this.momentLong = 1.2 + 1.6 * this.luck() }
    this.gesture.u += dt / this.gestureLong; if ((this.nextGesture -= dt) < 0) { this.gesture = { k: this.gesture.k + 1 + Math.floor(this.luck() * 4), u: 0 }; this.gestureLong = 0.8 + 1.0 * this.luck(); this.nextGesture = this.gestureLong + 0.15 * this.luck() }
    // standing on one leg more than the other, and changing over now and then
    if ((this.nextShift -= dt) < 0) { this.shiftTo = (this.shiftTo > 0 ? -1 : 1) * (0.55 + 0.45 * this.luck()); this.nextShift = 3.5 + 6 * this.luck() } this.shift += (this.shiftTo - this.shift) * Math.min(1, dt * 3.2)
    const br = Math.sin(t * 1.75); this.chest(-0.016 * br, 0, 0); this.head(0.010 * br, 0, 0); this.shrug(0.024 * br)
    POSES[this.pose](this, t, this.u)
    // everything big winds up the other way first
    if (changed && !this.fresh && this.pose !== 'startle') for (let k = 0; k < K.arm + 2 * A.n; k++) if (k < K.shrug || (k >= K.arm && (k - K.arm) % A.n < 3)) this.v[k]! -= (o[k]! - this.x[k]!) * 2.4
    // a voice moves the mouth: open, wide and round by turns, shut in between
    if (this.voice > 0.03) { if ((this.nextVowel -= dt) < 0) { const v = this.luck(); this.vowel = v < 0.28 ? [0.46, 0, 1] : v < 0.52 ? [0.26, 0, 1] : v < 0.74 ? [0.36, 0.9, 1] : v < 0.9 ? [0.14, 0.3, 1] : [0.02, 0, 1]; this.nextVowel = 0.07 + 0.08 * this.luck() } const v = Math.min(1, this.voice * 1.25); this.say(this.vowel[0] * v, this.vowel[1]) }
  }

  /** Eyes first, then the head, then a little of the shoulders. And never away from the reader. */
  private watch(dt: number, local: (p: V3) => V3, look: V3 | null, reader: V3 | null): void {
    const o = this.to, d = this.d, wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
    if ((this.nextBlink -= dt) < 0) { this.blink = 1; this.nextBlink = this.luck() < 0.16 ? 0.22 : 1.6 + 3.6 * this.luck() } this.blink = Math.max(0, this.blink - dt / 0.16)
    if ((this.nextGlance -= dt) < 0) { this.glance = this.luck() < 0.45 ? [0, 0] : [(this.luck() - 0.5) * 1.5, (this.luck() - 0.5) * 0.7]; this.nextGlance = 0.5 + 2.4 * this.luck() }
    const asleep = this.pose === 'asleep', to = look && !asleep ? sub(local(look), d.skull) : null, R = reader ? local(reader) : [0, 1.2, 9] as V3, cam = Math.atan2(R[0], R[2]), own = o[K.neck + 1]! + o[K.head + 1]!, bodyTurn = o[K.belly + 1]! + o[K.chest + 1]!
    let a = own + bodyTurn, e = 0, eye = 0
    if (to) { eye = Math.atan2(to[0], to[2]); if (Math.abs(eye) > 2.2) eye = Math.sign(eye) * 0.9; e = clamp(Math.atan2(to[1], Math.hypot(to[0], to[2])), -0.7, 0.8); a = eye * 0.74 + own }
    // at most three quarters away from whoever reads this
    const face = clamp(cam + clamp(wrap(a - cam), -0.72, 0.72), -1.5, 1.5), body = clamp(face, -1, 1) * (to ? 0.16 : 0) + Math.sign(face) * Math.max(0, Math.abs(face) - 1.0) * 0.8; this.twist(body)
    const turn = face - body - bodyTurn; o[K.neck + 1] = turn * 0.38; o[K.head + 1] = turn * 0.62
    if (to) { o[K.neck]! -= e * 0.22; o[K.head]! -= e * 0.38; o[K.gaze] = clamp(o[K.gaze]! + wrap(eye - face) / 0.62 + this.glance[0] * 0.10, -1, 1); o[K.gaze + 1] = clamp(o[K.gaze + 1]! + e * 0.9 + this.glance[1] * 0.10, -1, 1) } else if (!o[K.gaze] && !o[K.gaze + 1]) { o[K.gaze] = this.glance[0]; o[K.gaze + 1] = this.glance[1] * 0.6 }
    // a hat or a bowed head never hides the face: the eyes look down instead
    const nod = o[K.belly]! + o[K.chest]! + o[K.neck]! + o[K.head]!, up = Math.atan2(R[1] - d.skull[1], Math.hypot(R[0], R[2])), most = this.gait.nod - up; if (nod > most) { o[K.neck]! -= (nod - most) * 0.4; o[K.head]! -= (nod - most) * 0.6 }
  }
  /** Nothing anybody carries may hide their face from whoever looks at them. */
  private clear(): void {
    const d = this.d, w = this.seen, H = add(add(d.skull, [0, 0, 0]), w, d.face * 0.5), o = this.to
    for (const i of [0, 1] as const) {
      const r = this.on[i]; if (r && 'bone' in r) continue
      const T = this.things[i] ? THINGS[this.things[i]!] : undefined, [along, out, big] = T?.big ?? [0, 0, 0.055 * d.hand], f = this.fist(i, false), C = add(add(f.o, f.up, along), f.out, out), D = sub(C, H), far = dot(D, w); if (far < -d.face) continue
      const P = add(D, w, -far), need = d.face * 1.02 + big, dist = len(P); if (dist >= need) continue
      const down = unit(add(P, [side(i) * need * 0.35, -need * 0.75, 0])), k = K.arm + i * A.n; for (let q = 0; q < 3; q++) o[k + q]! += down[q]! * (need - dist)
    }
  }

  private spring(dt: number): void {
    const { to, x, v } = this
    if (this.fresh) { x.set(to); v.fill(0); return }
    const quick = this.pose === 'startle' && this.u < 0.5 ? 1.7 : 1
    for (let left = dt; left > 1e-5; left -= 1 / 90) { const h = Math.min(left, 1 / 90); for (let i = 0; i < K.n; i++) { const q = QUICK[i]! * (i < K.lids ? quick : 1); v[i]! += ((to[i]! - x[i]!) * q * q - LOOSE[i]! * v[i]! * (i < K.lids ? quick : 1)) * h; x[i]! += v[i]! * h } }
    this.hopV += (-this.hop * 170 - this.hopV * 8) * dt; this.hop += this.hopV * dt
  }

  /** Feet are planted in the world. While walking the street carries them back; standing, they step when they have to. */
  private walk(dt: number, pace: number, local: (p: V3) => V3, world: (p: V3) => V3, yaw: number): void {
    const d = this.d, g = this.gait, v = Math.abs(pace), k = d.leg, L = this.legLong, go = v > 0.04, wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a)); this.going += ((go ? 1 : 0) - this.going) * Math.min(1, dt * 9)
    const stride = L * (0.80 + 0.62 * Math.min(1.6, v / (L * 1.6))) * g.step, down = v > L * 4.2 ? 0.40 : 0.58, st = this.st, x = this.x, air = Math.max(0, x[K.hop]! + Math.max(0, this.hop) * 0.3)
    if (go) this.phase = (this.phase + (dt * v) / stride) % 1
    for (const i of [0, 1] as const) {
      const f = this.feet[i]!, q = side(i), F = st.foot[i], p = (this.phase + i * 0.5) % 1, G = this.ground, bears = clamp(q * this.load), free = clamp(-q * this.load)
      // the leg without the weight goes out a little, turns its toes and may lift its heel
      let rest: V3 = [q * k.x * (G.wide + 0.55 * free - 0.10 * bears), 0, k.z + d.sole * (0.22 * free + q * G.ahead * 0.5)], turn = q * (g.toes + G.toes + 0.25 * free), heel = G.heel * free
      if (this.crossed === i) { rest = [-q * k.x * 0.75, 0, k.z + d.sole * 0.62]; turn = q * 0.15; heel = 0.5 }
      if (this.sits) { rest = [q * k.x * (1.15 + 0.3 * free), 0, k.z + (k.hip - k.knee) * (0.62 + 0.25 * bears)]; heel = 0 }
      if (this.stepping && !go) { const l = smooth(0.25, 1, -q * this.stepping); F.at = [q * k.x * 1.15, 0.12 * l * L, k.z + 0.02]; F.yaw = turn; F.pitch = 0.35 * l; f.at = world([F.at[0], 0, F.at[2]]); f.yaw = yaw + turn; f.air = false; continue }
      if (go) {
        const from: V3 = [q * k.x * 0.62, 0, k.z + (stride * down) / 2]
        if (p < down) { // on the ground: heel first, then flat, then off the toes
          if (f.air || this.fresh) { f.at = world(from); f.yaw = yaw + turn * 0.5; f.air = false }
          let l = local(f.at); if (Math.abs(l[2] - k.z) > stride * 0.75) { f.at = world([from[0], 0, k.z + stride * (down / 2 - p)]); l = local(f.at) }
          F.at = [l[0], 0, l[2]]; F.pitch = p < 0.09 ? -0.34 * (1 - p / 0.09) * Math.min(1, v / 0.8) : 0.72 * smooth(down * 0.62, down, p); F.yaw = f.yaw - yaw
        } else { // through the air
          const s = (p - down) / (1 - down), e = s * s * (3 - 2 * s); if (!f.air) { f.air = true; f.from = [...F.at]; f.fromYaw = F.yaw }
          F.at = [lerp(f.from[0], from[0], e), L * (g.lift + (v > L * 4 ? 0.14 : 0)) * Math.sin(Math.PI * Math.min(1, s * 1.08)) ** 1.2, lerp(f.from[2], from[2], e)]; F.pitch = s < 0.55 ? lerp(0.72, 0.10, s / 0.55) : lerp(0.10, -0.34 * Math.min(1, v / 0.8), (s - 0.55) / 0.45); F.yaw = lerp(f.fromYaw, turn * 0.5, e)
        }
        continue
      }
      // standing: a step only when the foot is in the wrong place, one foot at a time
      if (this.fresh) { f.at = world(rest); f.yaw = yaw + turn; f.swing = 0; f.air = false }
      if (f.air && !f.swing) { f.from = [...F.at]; f.fromYaw = F.yaw; f.swing = 0.01; f.air = false }
      const l = local(f.at), off = Math.hypot(l[0] - rest[0], l[2] - rest[2]), bent = Math.abs(wrap(f.yaw - yaw - turn))
      if (!f.swing && !this.feet[1 - i]!.swing && (off > d.sole * 0.13 || bent > 0.22)) { f.from = [l[0], 0, l[2]]; f.fromYaw = wrap(f.yaw - yaw); f.swing = 0.01 }
      if (f.swing) { f.swing = Math.min(1, f.swing + dt / 0.25); const s = f.swing, e = s * s * (3 - 2 * s); F.at = [lerp(f.from[0], rest[0], e), 0.09 * Math.sin(Math.PI * s) * L, lerp(f.from[2], rest[2], e)]; F.pitch = Math.max(heel * e, 0.40 * Math.sin(Math.PI * s) * (1 - s)); F.yaw = lerp(f.fromYaw, turn, e); if (s >= 1) { f.swing = 0; f.at = world(rest); f.yaw = yaw + turn } } else { F.at = [l[0], 0, l[2]]; F.yaw = wrap(f.yaw - yaw); F.pitch += (heel - F.pitch) * Math.min(1, dt * 14) }
    }
    if (air > 0.002) for (const i of [0, 1] as const) { const F = st.foot[i], h = smooth(0, 0.10, air); F.at = [F.at[0], F.at[1] + air + (i ? 0.16 : 0.02) * h * L, F.at[2] - (i ? 0.24 : 0.02) * h * L]; F.pitch += (i ? 1.0 : 0.55) * h }
    this.stroll(v, x, air)
  }
  /** What walking does to everything above the legs. */
  private stroll(v: number, x: Float32Array, air: number): void {
    const o = this.bonus, w = this.going, d = this.d, g = this.gait; o.fill(0); if (air > 0.002) o[K.hips + 1]! += air; if (w < 0.01) return
    const a = this.phase * Math.PI * 2, amp = w * Math.min(1, 0.45 + v / 1.4), L = this.legLong
    o[K.hips] = g.sway * d.leg.x * Math.sin(a - 0.25) * amp; o[K.hips + 1]! += (-g.bob * L * 2.2 * Math.cos(2 * a - 0.75) - 0.05 * L) * amp; o[K.roll + 1] = -0.18 * Math.cos(a) * amp; o[K.roll + 2] = g.roll * Math.sin(a - 0.25) * amp
    o[K.belly + 1] = 0.12 * Math.cos(a) * amp; o[K.chest + 1] = 0.22 * Math.cos(a - 0.2) * amp; o[K.chest + 2] = -g.roll * 1.35 * Math.sin(a - 0.4) * amp; o[K.chest] = (0.06 + 0.03 * Math.min(3, v)) * amp; o[K.neck + 1] = -0.16 * Math.cos(a - 0.2) * amp; o[K.neck] = -(0.03 + 0.02 * Math.min(3, v)) * amp; o[K.head + 2] = 0.05 * Math.sin(a - 1.0) * amp; o[K.jut + 2] = 0.10 * amp
    for (const i of [0, 1] as const) if (!this.things[i] && (this.pose === 'walk' || this.pose === 'idle')) { // a free arm swings against the leg
      const s = -Math.cos(a + i * Math.PI - 0.35) * g.arms * Math.min(1.25, 0.55 + v * 0.35), q = side(i), A0 = K.arm + i * A.n, up = -Math.cos(s * 0.75) * 0.93 + 0.16 * Math.max(0, s), fr = Math.sin(s * 0.75) * 0.95 + 0.06; let p: V3 = [q * (d.shoulder[0] + 0.24 * this.armLong), d.shoulder[1] + up * this.armLong, d.shoulder[2] + fr * this.armLong]; const f = feel(d.shape, p); if (f.d < 0.06) p = add(p, f.n, 0.06 - f.d)
      const lean = (n: number, to: V3): void => { for (let k = 0; k < 3; k++) o[A0 + n + k] = (to[k]! - x[A0 + n + k]!) * w }; lean(A.at, p); lean(A.fingers, [q * 0.12, up, fr + 0.10]); lean(A.palm, [-q, 0, 0.25]); lean(A.elbow, [0.35, -0.2, -1]); o[A0 + A.stick] = -x[A0 + A.stick]! * w
    }
  }

  /** Springs and steps together, written into the stance the bones are set from. */
  private toBones(dt: number): void {
    const x = this.x, b = this.bonus, st = this.st, d = this.d, g = (k: number): number => x[k]! + b[k]!, v3 = (k: number): V3 => [g(k), g(k + 1), g(k + 2)]
    st.hips = v3(K.hips); st.hipTurn = v3(K.roll); st.belly = v3(K.belly); st.chest = v3(K.chest); st.neck = v3(K.neck); st.head = v3(K.head); st.jut = mul(v3(K.jut), d.face)
    for (const i of [0, 1] as const) {
      const o = K.arm + i * A.n, a = st.arm[i]; a.at = v3(o); a.fingers = v3(o + A.fingers); a.palm = v3(o + A.palm); a.elbow = v3(o + A.elbow); a.curl = [x[o + A.curl]!, x[o + A.curl + 1]!, x[o + A.curl + 2]!, x[o + A.curl + 3]!]; a.spread = x[o + A.spread]!; if (this.on[i]) a.on = this.on[i]!; a.stick = clamp(g(o + A.stick))
      st.shrug[i] = [x[K.shrug]! + 0.34 * smooth(-0.1, 1, (a.at[1] - d.shoulder[1]) / this.armLong), 0.20 * smooth(0.5, 1, (a.at[2] - d.shoulder[2]) / this.armLong)] // a shoulder goes along with its arm
    }
    // legs only reach so far, so the hips come down until both feet stand
    let low = 0; const [, ry, rz] = st.hipTurn; for (const i of [0, 1] as const) { const F = st.foot[i]; if (F.at[1] > 0.02) continue; const q = side(i), hx = st.hips[0] + q * d.leg.x * Math.cos(rz) * Math.cos(ry), hz = st.hips[2] + d.leg.z - q * d.leg.x * Math.sin(ry), hy = d.leg.hip + st.hips[1] + q * d.leg.x * Math.sin(rz), up = d.leg.ankle + Math.max(0, F.pitch) * d.sole * 0.32, flat = Math.hypot(F.at[0] - hx, F.at[2] - hz); low = Math.max(low, hy - up - Math.sqrt(Math.max(0.0004, (this.legLong * 0.997) ** 2 - flat * flat))) }
    st.hips[1] -= low
    // a round belly comes along a moment later
    const h = st.hips, was = this.hipWas ?? h, hv = mul(sub(h, was), 1 / Math.max(dt, 1e-3)), acc = mul(sub(hv, this.hipV), 1 / Math.max(dt, 1e-3)), soft = this.gait.soft; this.hipWas = [...h]; this.hipV = hv
    for (let k = 0; k < 3; k++) { this.bellyV[k]! += (-clamp(acc[k]!, -30, 30) * 0.55 * soft - this.belly[k]! * 210 - this.bellyV[k]! * 8.5) * dt; this.belly[k] = clamp(this.belly[k]! + this.bellyV[k]! * dt, -0.05, 0.05) } st.soft = this.fresh ? [0, 0, 0] : this.belly
  }

  /** Hats, beards, whoever sits on a shoulder, the wheel of a windmill, and what dangles from a hand. */
  private friends(dt: number, pace: number): void {
    const r = this.rig, t = this.t, s = this.seed, x = this.x, talk = x[K.open]! * 0.5
    r.hang(B.hat, B.head, turnX(-0.10 * clamp(this.v[K.head]! * 0.2, -1, 1)))
    for (const i of [0, 1]) { const q = i ? -1 : 1; r.hang(B.beard + i, B.head, turnZ(q * (0.20 * talk + 0.16 * clamp(x[K.smile]!, 0, 1) - 0.03 + 0.03 * Math.sin(t * 2.2 + s))), [0, -talk * this.d.face * 0.30, 0]) }
    r.hang(B.apron, B.belly)
    const look = Math.sin(t * 0.31 + s) > 0.2 ? 0.45 * Math.sign(Math.sin(t * 0.17 + s)) : 0; this.petLook += (look - this.petLook) * Math.min(1, dt * 6)
    r.hang(B.pet, B.clav, turnX(0.02 * Math.sin(t * 2.4))); r.hang(B.pet + 1, B.pet, turnY(this.petLook)); const w = Math.sin(t * 1.9 + s) * (0.5 + 0.5 * Math.sin(t * 0.37 + s)); r.hang(B.pet + 2, B.pet, turnZ(0.20 * w)); r.hang(B.pet + 3, B.pet + 2, turnZ(0.45 * Math.sin(t * 1.9 + s - 1.1)))
    const blow = this.pose === 'work' ? 16 : 1.6 + 1.4 * Math.sin(t * 0.4 + s); this.wheelV += (Math.abs(pace) * 9 + blow + 6 * Math.abs(this.v[K.arm + A.n]!) - this.wheelV) * dt * 1.6; this.wheel += this.wheelV * dt; r.hang(B.wheel, B.prop + 1, turnAbout(this.d, this.wheel))
    // a lamp, a watch on its chain: hangs straight down, swings after the hand, shows its face to the front
    const i = this.ways.hangs; if (i === undefined) return
    const at = r.apply(B.prop + i, r.at[B.dangle]!), was = this.hangWas ?? at, D = this.dangling, V = this.danglingV; this.hangWas = at
    for (const q of [0, 2] as const) { V[q] += (-clamp((at[q] - was[q]) / Math.max(dt, 1e-3) / 0.16, -8, 8) * 3 - D[q] * 60 - V[q] * 3.2) * dt; D[q] = clamp(D[q] + V[q] * dt, -0.6, 0.6) }
    r.set(B.dangle, qeuler(-D[2], clamp(Math.atan2(this.seen[0], this.seen[2]), -1, 1) * 0.7, D[0]), at)
  }

  /** The numbers the face is drawn from. */
  drawFace(): void {
    const { rig: r, looks: l, x } = this, k = this.blink, shut = this.pose === 'asleep' ? 1 : k > 0 ? Math.sin(Math.min(1, (1 - k) * 1.5) * Math.PI * 0.5) * (k > 0.3 ? 1 : k / 0.3) : 0, up = Math.max(0, x[K.lids]! * (1 - shut)), lo = x[K.cheeks]! * (1 - 0.6 * (l.rest[1] < 0.5 ? shut : 0)), smile = clamp(x[K.smile]!), sad = Math.max(0, -x[K.smile]!), curve = l.mouth[2] * lerp(0.75, 1.7, smile) + 0.05 * smile - sad * (l.mouth[2] + 0.13)
    r.face(0, ...l.eye); r.face(1, l.iris, l.tall, l.style, l.round); r.face(2, up, up, lo, lo); r.face(3, clamp(x[K.gaze]!, -1, 1), clamp(x[K.gaze + 1]!, -1, 1), l.tilt, l.lash); r.face(4, ...l.brow); r.face(5, x[K.raise]!, x[K.raise]!, x[K.slant]!, x[K.slant]!)
    r.face(6, l.mouth[0], l.mouth[1] * lerp(1, 1.24, smile) * lerp(1, 0.86, sad), curve, Math.max(0, x[K.open]!)); r.face(7, clamp(x[K.round]!), x[K.skew]!, l.teeth, 0); r.face(8, l.blush, l.freckles, l.age, l.deep); r.face(9, MAT[l.irisMat]!, MAT[l.browMat]!, l.chin, l.lens ? 1 : 0); r.face(10, l.lens, l.shade, this.d.nose[0], this.d.nose[1])
  }
  /** How much they are squeezed and stretched while hopping: sideways, upwards. */
  get squash(): [number, number] { const k = clamp(this.hop * 0.9 + this.hopV * 0.02 + this.v[K.hop]! * 0.035 + this.v[K.hips + 1]! * 0.05, -0.12, 0.10); return [1 - k * 0.5, 1 + k] }
}
