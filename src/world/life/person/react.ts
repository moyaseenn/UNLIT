// What goes through a whole body when something happens. Something flies at their face and they flinch, a light goes on and they jump for joy, somebody talks and they listen.
// It is the same for our two players and the whole town, and it comes on top of whatever they are doing: `now` says how much of everything there is at this moment. Lengths are meant for our girl (1.25 m) and fitted to everybody else.
// From films and from what was measured (docs/research/real/people-react.md): the eyes are first, then the head, the shoulders, the arms, and the knees are last. Old people are a little later and do less, heavy ones hardly leave the ground, nobody does it twice in the same way, and whoever was startled a moment ago flinches less.
import { clamp, mix, soft, type V3 } from '../flesh'
import { dice, moment } from '../gull/acts'
import type { Mood } from '../face'
import type { Frame } from './frame'

export interface Extra {
  /** the upper body: bent forward, leaning to their right, turned to their right, in degrees */
  lean: number; aside: number; twist: number
  /** the head: nose up, turned to their right, tilted to their right, in degrees */
  nod: number; turn: number; tilt: number
  /** the hips so much lower, the boots so high off the ground, the shoulders pulled up, in metres */
  low: number; hop: number; shrug: number
  /** right and left: where the wrist goes (a point of our girl's resting body), which way the elbow points, and how much of that, 0..1 */
  hands: [Lift, Lift]
  /** what they look at because of it, in the world */
  look: V3 | null
  /** 0..1 eyes squeezed shut, and what the face feels. null: whatever it felt before */
  flinch: number; mood: Mood | null
  /** 0..1 how far the body shrinks back, and how high what they carry goes up for joy */
  fear: number; joy: number
}
/** up: 0..1 the arm goes up and out beside the head instead, never in front of the face, however long it is */
export interface Lift { at: V3; elbow: V3; much: number; up: number }

/** up from a to b, stays, down again from c to d */
const wave = (x: number, a: number, b: number, c: number, d: number): number => soft(a, b, x) * soft(d, c, x)
const G = 9.8

export class Reacts {
  private t: number; /** at: where it came from when it started, seen from their own body. Whoever runs past it doesn't change their mind halfway */ private scare: { t: number; from: V3; at?: V3; much: number; side: number } | null = null; private joy: { t: number; at: V3; much: number; kind: number } | null = null
  private to: V3 | null = null; private hears = 0; private used = 0; private old: number; private round: number; private child: number; private times = 0
  constructor(f: Pick<Frame, 'old' | 'weight' | 'size'>, private seed = 0) { this.old = f.old; this.round = Math.max(0, f.weight - 0.3); this.child = soft(1.45, 1.15, f.size.leg); this.t = seed * 3.7 }

  /** Something flies at their face from here (a place in the world). toUs: which side of them we look from, 1 their right, so that the face stays seen. later: so many seconds after everybody else */
  startle(from: V3, toUs = 0, later = 0): void { if (this.scare && this.scare.t < 1.4) return; this.used += 1; this.scare = { t: -later, from, much: (1.25 - 0.4 * this.old) / (1 + 0.55 * (this.used - 1)), side: toUs } }
  /** Something wonderful happens here (a place in the world). much: 1 a light goes on, more for a whole house. later: so many seconds after everybody else */
  cheer(at: V3, much = 1, later = 0): void { if (this.joy && this.joy.t < 1.2) return; this.times++; this.joy = { t: -later, at, much, kind: dice(this.times + this.seed, 31) } }
  /** Somebody talks to them (where the mouth is, in the world). null: nobody does any more */
  listen(to: V3 | null): void { this.to = to }
  /** is there anything going on? Whoever is far away and calm doesn't have to be worked out in every picture */
  get busy(): boolean { return !!this.scare || !!this.joy || this.hears > 0.02 || !!this.to }

  /** @param own takes a place in the world to where they see it: x ahead, y up from the street, z to their right */
  now(dt: number, own: (p: V3) => V3): Extra {
    this.t += dt; this.used = Math.max(0, this.used - dt / 25); const o: Extra = { lean: 0, aside: 0, twist: 0, nod: 0, turn: 0, tilt: 0, low: 0, hop: 0, shrug: 0, hands: [0, 1].map(s => ({ at: [0.1, 0.6, s ? -0.14 : 0.14] as V3, elbow: [-0.6, -0.6, s ? -0.5 : 0.5] as V3, much: 0, up: 0 })) as [Lift, Lift], look: null, flinch: 0, mood: null, fear: 0, joy: 0 }
    this.hears += ((this.to ? 1 : 0) - this.hears) * Math.min(1, dt * 5); if (this.hears > 0.02) this.listening(o)
    if (this.joy) { this.joy.t += dt; if (this.joy.t > 3.6) this.joy = null; else this.jumping(o, this.joy) }
    if (this.scare) { this.scare.t += dt; if (this.scare.t > 2.4) this.scare = null; else if (this.scare.t >= 0) this.ducking(o, this.scare, (this.scare.at ??= own(this.scare.from))) }
    return o
  }

  /** Away from it, all at once but not all together: lids .03 s, head .05, shoulders .09, arms .12, knees .15 */
  private ducking(o: Extra, q: { t: number; from: V3; much: number; side: number }, at: V3): void {
    const x = q.t / (1 + 0.35 * this.old), k = Math.min(1.2, q.much), far = Math.hypot(at[0], at[2]) || 1, ahead = at[0] / far, right = at[2] / far, away = q.side ? (right * q.side > 0.45 ? 0 : q.side) : right >= 0 ? -1 : 1 // it comes from their right: they turn to their left. Whoever we look at closely never turns the face away from us, and when it comes from our side they only pull back
    const head = k * wave(x, 0.05, 0.17, 0.42, 1), neck = k * wave(x, 0.09, 0.22, 0.45, 0.95), arms = Math.min(1, k * 1.1) * wave(x, 0.12, 0.31, 0.6, 1.2), back = k * wave(x, 0.1, 0.3, 0.5, 1.15), knees = k * wave(x, 0.15, 0.38, 0.55, 1.2)
    o.flinch = x > 0.03 && x < 0.34 ? 1 : 0; o.mood = x < 0.34 ? null : x < 1.05 ? 'scared' : 'glad' // and then nearly everybody laughs about it
    if (x > 0.62) o.look = q.from // now they want to know what it was
    const less = 1 - Math.min(1, head); o.nod = o.nod * less - 17 * head; o.turn = o.turn * less + away * 24 * head; o.tilt = o.tilt * less + away * 9 * head; o.shrug += 0.024 * neck
    o.lean += -13 * ahead * back; o.aside += -9 * right * back + 3 * away * back; o.twist += away * 12 * back; o.low += 0.06 * knees; o.hop = 0
    const near = right >= 0 ? 0 : 1; for (const s of [0, 1] as const) { const z = s ? -1 : 1, first = Math.abs(right) < 0.45 || s === near; o.hands[s] = over(o.hands[s], { at: first ? [0.21, 0.885, 0.15 * z] : [0.16, 0.77, 0.05 * z], elbow: [0.1, -0.75, z * 0.75], much: arms, up: 0 }) }
    o.fear = back; o.joy *= 1 - back
  }

  /** Eyes to the light, a moment of wonder, down into the knees, and up with everything. Whoever is old or heavy stays on the ground and claps */
  private jumping(o: Extra, q: { t: number; at: V3; much: number; kind: number }): void {
    const x = q.t / (1 + 0.3 * this.old), light = clamp(1 - this.round * 0.9 - this.old * 1.6 - (1 - this.child) * 0.35); if (x < 2.2) o.look = q.at
    o.mood = x < 0.12 ? null : x < 0.42 ? 'surprised' : 'glad'
    if (light > 0.35) {
      const v1 = 1.45 * Math.sqrt(light * Math.min(1.3, q.much)), up1 = 0.6, long1 = (2 * v1) / G, up2 = up1 + long1 + 0.2, v2 = v1 * 0.72, long2 = (2 * v2) / G, down2 = up2 + long2, fly = (at: number, v: number): number => Math.max(0, v * (x - at) - (G / 2) * (x - at) ** 2)
      o.hop += (x > up1 ? fly(up1, v1) : 0) + (x > up2 ? fly(up2, v2) : 0)
      const load = wave(x, 0.3, 0.5, 0.53, 0.61), land1 = wave(x, up1 + long1 - 0.02, up1 + long1 + 0.07, up1 + long1 + 0.1, up2), land2 = wave(x, down2 - 0.02, down2 + 0.08, down2 + 0.1, down2 + 0.32); o.low += 0.095 * load + 0.055 * land1 + 0.045 * land2
      const arms = wave(x, 0.5, 0.67, down2 + 0.05, down2 + 0.6), swung = wave(x, 0.3, 0.46, 0.5, 0.6), pump = 0.5 + 0.5 * Math.cos((x - up1) * 13), one = q.kind < 0.45 ? 0 : 1
      o.lean += 13 * load + 5 * land1 - 7 * arms; o.nod += 4 * arms - 7 * load; o.twist += (q.kind - 0.5) * 16 * arms; o.shrug += 0.014 * arms; o.tilt += (q.kind - 0.5) * 12 * wave(x, 0.6, 0.9, 2.6, 3.4)
      for (const s of [0, 1] as const) { const z = s ? -1 : 1, both = q.kind > 0.3 || s === one; o.hands[s] = over(over(o.hands[s], { at: [-0.11, 0.55, 0.2 * z], elbow: [-0.9, -0.2, 0.3 * z], much: swung * 0.8, up: 0 }), { at: [0.14, 0.8 + 0.05 * pump, 0.15 * z], elbow: both ? [-0.2, 0.1, z] : [-0.3, -0.8, 0.6 * z], much: arms * (both ? 0.92 + 0.08 * pump : 1), up: both ? 1 : 0 }) }
      o.joy = arms
    } else {
      const joy = wave(x, 0.35, 0.62, 2.3, 3.1), beat = Math.sin((x - 0.4) * Math.PI * 2 * (this.old > 0.4 ? 1.9 : 2.4)), claps = q.kind < 0.6, hands = claps ? 0.028 + 0.045 * (0.5 + 0.5 * Math.cos((x - 0.4) * Math.PI * 2 * 3.7)) : 0.012 // four claps in a second
      o.low += joy * (0.018 + 0.016 * beat); o.lean += joy * (-5 - 2 * beat); o.nod += joy * (5 + 2.5 * beat); o.tilt += joy * (q.kind < 0.5 ? 6 : -6); o.shrug += joy * (0.012 + 0.006 * beat); o.aside += joy * 2.2 * Math.sin(x * 4.2)
      for (const s of [0, 1] as const) { const z = s ? -1 : 1; o.hands[s] = over(o.hands[s], { at: [0.2, (claps ? 0.77 : 0.815) + 0.01 * beat, hands * z + 0.02 * z], elbow: [-0.15, -0.7, 0.85 * z], much: joy, up: 0 }) }
      o.joy = joy * 0.4
    }
  }

  /** They turn to whoever talks, lean in a little, hold the head to one side, and every few seconds they nod: two or three small ones, or a slow one */
  private listening(o: Extra): void {
    const k = this.hears, m = moment(this.t, 3.3, 41 + this.seed), x = this.t - m.from - 0.2, slow = dice(m.n, 42) < 0.35, rate = slow ? 1.2 : 2.7, times = slow ? 1 : 2 + Math.floor(dice(m.n, 43) * 2), u = x * rate, dip = u > 0 && u < times ? (0.5 - 0.5 * Math.cos(u * Math.PI * 2)) * (slow ? 9 : 6.5 * (1 - (0.35 * u) / times)) : 0
    if (this.to) o.look = this.to; o.lean += 3.2 * k; o.nod -= dip * k; o.tilt += (dice(Math.floor(this.t / 7), 44 + this.seed) < 0.5 ? -1 : 1) * 5 * k
  }
}
/** the second one lies over the first */
function over(a: Lift, b: Lift): Lift { const much = a.much + b.much - a.much * b.much, q = much > 1e-4 ? b.much / much : 1, m = (p: V3, r: V3): V3 => [mix(p[0], r[0], q), mix(p[1], r[1], q), mix(p[2], r[2], q)]; return { at: m(a.at, b.at), elbow: m(a.elbow, b.elbow), much, up: mix(a.up, b.up, q) } }
/** where the wrist of such an arm is, on a resting body with these joints */
export const lifted = (f: Pick<Frame, 'shoulder' | 'wrist'>, l: Lift, at: V3, z: 1 | -1): V3 => { const arm = f.shoulder[0] - f.wrist, up: V3 = [-0.3 * arm, f.shoulder[0] + 0.78 * arm, z * (f.shoulder[1] + 0.5 * arm)]; return [mix(at[0], up[0], l.up), mix(at[1], up[1], l.up), mix(at[2], up[2], l.up)] }
