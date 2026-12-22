/**
 * How people hold themselves and move.
 *
 * A pose is a small function that says where everything should be at this very moment: how
 * far the back is bent, what each hand is doing, what the face means. Nobody blends poses
 * by hand. When the pose changes, the difference between how somebody stands and how they
 * should stand is handed to springs, and the springs let it fade with a little overshoot. So
 * every pose flows into every other one, and a hand that rests on a hip really rests there.
 */
import type { Mood } from './face'
import type { Figure } from './figure'
import type { HandShape } from './hands'
import { clamp, mix, step } from './way'

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'cheer' | 'work' | 'asleep' | 'sit' | 'walk' | 'cold' | 'think' | 'dance' | 'startle' | 'carry' | 'lean' | 'beckon'

/** Everything that can move, by number. Hands and feet are in metres in body space (see figure.ts), right side first. */
export const C = {
  fold: 0, side: 1, twist: 2, hipX: 3, hipY: 4, hipZ: 5, shrug: 6, hand: 8, elbow: 14, wrist: 16, foot: 18,
  turn: 26, nod: 27, tilt: 28, rise: 29, reach: 30,
  lid: 31, lean: 32, squint: 33, gx: 34, gy: 35, brow: 36, frown: 37, smile: 38, jaw: 39, round: 40, wide: 41, skew: 42, puff: 43, tip: 44, hips: 46, chest: 47, n: 48,
} as const

const enumKinds = { air: 0, body: 1, head: 2, ear: 3, paper: 4 } as const
/** how much of a hand lies beyond the wrist when it touches something, for every drawing of it */
const TIP: Record<HandShape, number> = { rest: 0.55, open: 0.5, splay: 0.55, fist: 0.4, point: 1.05, two: 1, three: 1, flat: 0.62, pinch: 0.78, press: 0.55 }
/** below AUTO: always behind the body, wherever it is, always in front of the face */
export const BEHIND = -1, AUTO = 0, BEFORE = 1

/** What one hand is doing. */
export class Reach {
  kind: number = enumKinds.air; a = 0; b = 0; c = 0
  shape: HandShape = 'rest'
  layer: number = AUTO
  /** Free in the air: out from the shoulder, up and forward, in arm lengths. */
  air(out: number, up: number, fwd: number, shape: HandShape = 'rest', layer = AUTO): this { return this.set(enumKinds.air, out, up, fwd, shape, layer) }
  /** On the paper: from the shoulder towards the side they look to, and up, in arm lengths. For gestures that have to read from far away. The near arm goes lower, or it would cross the face. */
  aim(ahead: number, up: number, depth: number, shape: HandShape = 'point', layer = BEFORE): this { return this.set(enumKinds.paper, ahead, up, depth, shape, layer) }
  /** Resting on the body: which slice, at which angle from the middle of the front to their left, how far off it. */
  on(slice: number, phi: number, shape: HandShape = 'press', layer = AUTO, lift = 0.02): this { return this.set(enumKinds.body, slice, phi, lift, shape, layer) }
  /** At the head: in head units, x towards where the face looks. */
  head(x: number, y: number, shape: HandShape = 'press', layer = BEFORE): this { return this.set(enumKinds.head, x, y, 0, shape, layer) }
  /** At their ear on the side of this hand. */
  ear(x = 0, y = 0, shape: HandShape = 'press', layer = BEFORE): this { return this.set(enumKinds.ear, x, y, 0, shape, layer) }
  private set(kind: number, a: number, b: number, c: number, shape: HandShape, layer: number): this { this.kind = kind; this.a = a; this.b = b; this.c = c; this.shape = shape; this.layer = layer; return this }
}

/** How somebody moves, whatever they are doing. */
export interface Manner {
  /** how far they bend forward when nothing's the matter */
  fold: number
  /** how far the head hangs in front of that */
  poke: number
  /** feet: apart, and one in front of the other, in metres */
  stand: number; stagger: number
  /** 0.7 for somebody old and slow, 1.3 for a child */
  pep: number
  /** the hand they talk with: 0 right, 1 left, -1 whichever is easier to see. And how long a hand is */
  lead: number; hand: number
  /** one step, how high the feet come up, how much they rock from side to side, how much they bounce */
  stride: number; lift: number; rock: number; bounce: number
  /** the face when nothing's the matter */
  smile: number
  /** What the hands do when no pose needs them. Nobody stands there with their arms down. */
  busy: (A: Act, t: number) => void
  /** Their own version of a pose. Says true when it took care of it. */
  own?: (A: Act, pose: Pose, t: number) => boolean
}

/** a number between 0 and 1 that's always the same for the same two numbers */
export const chance = (i: number, seed: number): number => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s) }
/** slow wandering between -1 and 1 */
export const drift = (t: number, seed: number): number => (Math.sin(t * 0.61 + seed) + Math.sin(t * 0.37 + seed * 2.3)) * 0.5

// how quickly each thing settles (turns a second) and how much it swings past (1 not at all)
const PACE = new Float64Array(C.n).fill(2.1), DAMP = new Float64Array(C.n).fill(0.62)
for (let i = C.hand; i < C.hand + 6; i++) { PACE[i] = 2.7; DAMP[i] = 0.6 }
for (let i = C.foot; i < C.foot + 8; i++) { PACE[i] = 3.6; DAMP[i] = 0.9 }
for (let i = C.turn; i <= C.reach; i++) { PACE[i] = 2.4; DAMP[i] = 0.58 }
for (let i = C.lid; i < C.hips; i++) { PACE[i] = 5; DAMP[i] = 0.8 }
PACE[C.hips] = PACE[C.chest] = 1.7; DAMP[C.hips] = DAMP[C.chest] = 0.5

export class Act {
  /** where everything is right now, and where it should be */
  readonly now = new Float64Array(C.n); readonly want = new Float64Array(C.n)
  private off = new Float64Array(C.n); private vel = new Float64Array(C.n); private old = new Float64Array(C.n)
  readonly R: [Reach, Reach] = [new Reach(), new Reach()]
  /** which key of the pose we are in. When it changes, springs take over the difference. */
  key = 0; private lastKey = -1; private fresh = true
  t = 0
  /** 0 to 1 through two steps */
  phase = 0; walking = 0
  private blink = 1; private lidNow = 1
  /** how loud a voice is, 0 to 1 */
  voice = 0
  /** the side of the body on the reader's side: 0 right, 1 left. Whoever draws says so before every step. */
  near = 0
  /** The free hand. An arm on the far side reads best: it never crosses the body or the face. */
  get lead(): number { return this.who.lead < 0 ? 1 - this.near : this.who.lead }
  constructor(readonly who: Manner, readonly seed: number) { this.t = seed * 3.7; this.blink = 0.5 + 3 * chance(1, seed) }

  // ---------------------------------------------------------------- one step in time
  /** Decide where everything should be, except for the hands, which have to wait for the body. */
  begin(pose: Pose, dt: number, pace: number, glide: number): void {
    this.t += dt; const w = this.want, m = this.who, t = this.t
    w.fill(0); w[C.lid] = 1; w[C.wide] = 1; w[C.smile] = m.smile; w[C.fold] = m.fold; w[C.reach] = m.poke
    // the near foot a little back, the far one a little forward, so the feet never cross on the paper
    const s = m.stand / 2; w[C.foot] = -s; w[C.foot + 4] = s; w[C.foot + this.near * 4 + 2] = -m.stagger / 2; w[C.foot + (1 - this.near) * 4 + 2] = m.stagger / 2
    this.key = pose.length * 31 + pose.charCodeAt(0) + pose.charCodeAt(1) * 7 + this.near * 100003
    // alive even when nothing happens: breath, and the weight going from one leg to the other
    const b = Math.sin(t * 1.9 * m.pep), leg = Math.tanh(2.4 * Math.sin(t * 0.36 + this.seed * 2.1))
    w[C.fold]! += 0.014 * b; w[C.shrug] = w[C.shrug + 1] = 0.006 * b; w[C.puff] = 0.012 * b
    // the weight rests on one leg: that hip is up, the shoulders tip the other way, the head evens it out
    this.stand(leg, 1); w[C.tilt] = 0.06 * leg + 0.04 * drift(t * 0.8, this.seed + 5)
    m.busy(this, t)
    if (!m.own?.(this, pose, t)) POSES[pose]?.(this, t, m)
    if (this.voice > 0.02 && pose !== 'asleep') speak(this, t)
    this.walk(dt, pace, glide, pose)
    this.eyes(dt, pose)
    for (let k = 0; k < 2; k++) { const r = this.R[k]!; w[C.tip + k] = r.kind && r.kind !== enumKinds.paper ? this.who.hand * TIP[r.shape] : 0 }
    if (this.key !== this.lastKey) this.change()
    this.settle(0, C.hand, dt); this.settle(C.elbow, C.n, dt)
  }
  /** Put the weight on a leg: -1 the left one, 1 the right one, and how much that shows. */
  stand(leg: number, much: number): void {
    const w = this.want, k = leg * much, size = this.who.stand; w[C.hipX] = -0.26 * size * k; w[C.hips] = 0.13 * k; w[C.chest] = -0.1 * k; w[C.side] = 0.07 * k
    w[C.foot + (leg > 0 ? 4 : 0)]! += Math.abs(k) * 0.16 * size * (leg > 0 ? 1 : -1)
  }
  /** The hands, once the body has been bent and the head put on it. `to` gives the place of a hand's reach. */
  hands(F: Figure, headAt: (x: number, y: number, ear: number, out: Float64Array, o: number) => void, dt: number): void {
    const w = this.want, len = F.frame.upper + F.frame.fore
    for (let k = 0; k < 2; k++) {
      const r = this.R[k]!, o = C.hand + k * 3, d = k ? 1 : -1
      if (r.kind === enumKinds.body) F.skin(r.a, r.b, r.c, w, o)
      else if (r.kind === enumKinds.head || r.kind === enumKinds.ear) headAt(r.a, r.b, r.kind === enumKinds.ear ? k : -1, w, o)
      else if (r.kind === enumKinds.paper) { const X = F.root[k * 3]!, Y = F.root[k * 3 + 1]!, Z = F.root[k * 3 + 2]!; F.lift(F.px(X, Z) + (F.s >= 0 ? 1 : -1) * r.a * len, F.py(X, Y, Z) + (r.b - (k === F.near ? 0.36 : 0)) * len, F.pz(X, Z) + r.c * len, w, o) }
      else { w[o] = F.root[k * 3]! + d * r.a * len; w[o + 1] = F.root[k * 3 + 1]! + r.b * len; w[o + 2] = F.root[k * 3 + 2]! + r.c * len }
    }
    if (this.key !== this.lastKey) { for (let i = C.hand; i < C.hand + 6; i++) this.hold(i, 1.3); this.lastKey = this.key; this.fresh = false }
    this.settle(C.hand, C.hand + 6, dt)
  }
  /** Something new begins: whatever is different now is given to the springs, and first goes the other way for a moment. */
  private change(): void { for (let i = 0; i < C.n; i++) if (i < C.hand || i >= C.hand + 6) this.hold(i, i >= C.lid || (i >= C.foot && i < C.turn) ? 0 : 1.1) }
  private hold(i: number, wind: number): void {
    if (this.fresh) { this.off[i] = this.vel[i] = 0; return }
    const d = this.now[i]! - this.want[i]!; this.off[i] = d; this.vel[i] = clamp(this.old[i]! * 0.6, -6, 6) + d * wind
  }
  private settle(a: number, b: number, dt: number): void {
    const h = Math.min(dt, 0.05), steps = h > 0.02 ? 2 : 1, g = h / steps, now = this.now, off = this.off, vel = this.vel
    for (let i = a; i < b; i++) {
      let x = off[i]!, v = vel[i]!
      if (x !== 0 || v !== 0) { const q = PACE[i]! * (0.75 + 0.25 * this.who.pep) * 6.283, z = DAMP[i]!; for (let s = 0; s < steps; s++) { v += (-q * q * x - 2 * z * q * v) * g; x += v * g } if (Math.abs(x) < 1e-5 && Math.abs(v) < 1e-4) x = v = 0; off[i] = x; vel[i] = v }
      const next = this.want[i]! + x; if (dt > 0) this.old[i] = (next - now[i]!) / dt; now[i] = next
    }
  }

  // ---------------------------------------------------------------- what everybody does
  private eyes(dt: number, pose: Pose): void {
    this.blink -= dt; if (this.blink < -0.16) this.blink = chance(Math.floor(this.t * 3), this.seed) < 0.2 ? 0.12 : 1.4 + 3.6 * chance(Math.floor(this.t * 7), this.seed + 1)
    const shut = pose === 'asleep' ? 0 : this.blink < 0 ? Math.abs(this.blink + 0.08) / 0.08 : 1
    this.lidNow = clamp(shut)
  }
  /** the face as it is now, for drawing */
  mood(out: Mood): Mood {
    const n = this.now
    out.lid = n[C.lid]! * this.lidNow; out.lean = n[C.lean]!; out.squint = clamp(n[C.squint]!); out.gx = clamp(n[C.gx]!, -1, 1); out.gy = clamp(n[C.gy]!, -1, 1); out.brow = n[C.brow]!; out.frown = n[C.frown]!
    out.smile = clamp(n[C.smile]!, -1, 1.1); out.jaw = clamp(n[C.jaw]!, 0, 1.1); out.round = clamp(n[C.round]!); out.wide = clamp(n[C.wide]!, 0.6, 1.4); out.skew = n[C.skew]!
    return out
  }
  /** Legs that carry somebody along, and what the rest of the body makes of it. */
  private walk(dt: number, pace: number, glide: number, pose: Pose): void {
    const v = Math.abs(pace), m = this.who, w = this.want
    this.walking += (Math.min(1, v / 0.45) - this.walking) * Math.min(1, dt * 7); const g = this.walking; if (g < 0.02) return
    const quick = clamp(v / 1.6, 0.5, 1.8), S = 2 * m.stride * (0.62 + 0.38 * quick); this.phase = (this.phase + (v * dt) / S) % 1
    const p0 = this.phase, stance = 0.6, reach = S * stance * 0.5 * glide
    for (let k = 0; k < 2; k++) {
      const p = (p0 + k * 0.5) % 1, o = C.foot + k * 4; let z, y = 0, a
      if (p < stance) { const u = p / stance; z = mix(reach, -reach, u); a = u < 0.16 ? -0.42 * (1 - u / 0.16) : 0.85 * step(0.68, 1, u) } else { const u = (p - stance) / (1 - stance); z = mix(-reach, reach, u * u * (3 - 2 * u)); y = m.lift * Math.sin(Math.PI * Math.pow(u, 0.85)); a = mix(0.85, -0.42, step(0, 0.75, u)) }
      w[o] = mix(w[o]!, w[o]! * 0.45, g); w[o + 1] = y * g; w[o + 2] = mix(w[o + 2]!, z, g); w[o + 3] = a * g
    }
    const two = Math.PI * 4 * p0, one = Math.PI * 2 * p0
    w[C.hipY]! += g * (m.bounce * 0.4 + m.bounce * Math.cos(two - 0.55)); w[C.hipX]! += g * -m.rock * Math.cos(one - 0.5); w[C.side]! += g * m.rock * 2.2 * Math.cos(one - 0.5); w[C.twist]! += g * 0.16 * Math.sin(one + 0.6); w[C.hips] = mix(w[C.hips]!, 0.11 * Math.cos(one - 0.5), g); w[C.chest] = mix(w[C.chest]!, -0.09 * Math.cos(one - 0.5), g)
    w[C.fold]! += g * 0.05 * quick; w[C.nod]! += g * (0.02 + 0.045 * Math.cos(two - 1.4)); w[C.tilt]! += g * -m.rock * 1.4 * Math.cos(one - 0.9)
    if (pose === 'walk' || pose === 'idle') for (let k = 0; k < 2; k++) { const r = this.R[k]!; if (r.kind === enumKinds.air && r.b < -0.55) { const f = Math.sin(one + (k ? 0 : Math.PI) + 0.35); r.air(0.14, -0.9 + 0.12 * Math.max(0, f), 0.36 * f * Math.min(1.2, quick), 'rest', r.layer) } }
  }
}

// ---------------------------------------------------------------- talking
/** Mouth shapes that come and go like syllables: how open, how round, how wide. */
const SAID: [number, number, number][] = [[0.02, 0, 1], [0.5, 0.05, 1.02], [0.26, 0, 1.16], [0.44, 0.75, 0.9], [0.14, 0.1, 1], [0.62, 0.15, 1], [0.2, 0.9, 0.85], [0.34, 0, 1.1]]
function speak(A: Act, t: number): void {
  const w = A.want, rate = 7.2, f = t * rate, i = Math.floor(f), u = f - i, now = SAID[Math.floor(chance(i, A.seed) * SAID.length)]!, next = SAID[Math.floor(chance(i + 1, A.seed) * SAID.length)]!, e = step(0.45, 1, u), loud = 0.45 + 0.75 * A.voice
  w[C.jaw] = Math.max(w[C.jaw]! * 0.3, mix(now[0], next[0], e) * loud); w[C.round] = mix(now[1], next[1], e); w[C.wide] = mix(now[2], next[2], e); w[C.smile]! *= 0.75
}

// ---------------------------------------------------------------- the poses
type Doing = (A: Act, t: number, m: Manner) => void
/** the hand somebody talks with, and the other one. `out` is where outside is for it. */
const both = (A: Act): [Reach, Reach, number, number, number] => { const k = A.lead; return [A.R[k]!, A.R[1 - k]!, k ? 1 : -1, k ? -1 : 1, k] }
/** A new key: the springs take it from where things are now. */
const beat = (A: Act, i: number): number => { A.key += (i + 1) * 1009; return i }

export const POSES: Record<Pose, Doing> = {
  idle: (A, t) => { const w = A.want, i = beat(A, Math.floor(t / 2.7 + A.seed)), c = chance(i, A.seed); w[C.turn] = c < 0.3 ? -0.35 : c < 0.55 ? 0.2 : 0; w[C.nod] = c > 0.8 ? 0.12 : 0; w[C.gx] = c < 0.3 ? -0.5 : c < 0.55 ? 0.55 : 0.1; w[C.tilt]! += (chance(i, A.seed + 3) - 0.5) * 0.16 },
  talk: (A, t, m) => {
    const w = A.want, [r, , out, , k] = both(A), i = beat(A, Math.floor(t * 1.05 * m.pep + A.seed)), c = chance(i, A.seed), pulse = Math.sin(((t * 1.05 * m.pep + A.seed) % 1) * Math.PI), wob = Math.sin(t * 5.1) * 0.02
    if (c < 0.34) r.air(0.42, -0.28 + 0.06 * pulse + wob, 0.62, 'open'); else if (c < 0.6) r.air(0.26, -0.02 + 0.08 * pulse, 0.6, 'pinch'); else if (c < 0.8) r.air(0.5, 0.12 + 0.05 * pulse, 0.42, 'splay'); else r.on(1.7, out * 0.35, 'flat')
    w[C.nod] = 0.1 * pulse - 0.02; w[C.brow] = c > 0.5 ? 0.7 : 0.15; w[C.tilt]! += (chance(i, A.seed + 9) - 0.5) * 0.28; w[C.fold]! += 0.05 * pulse; w[C.twist] = out * -0.08 * pulse; w[C.elbow + k] = 0.2; w[C.gx] = 0.25
  },
  point: (A, t, m) => {
    const w = A.want, [r, , out, , k] = both(A), i = beat(A, Math.floor(t * 0.55)), jab = Math.max(0, Math.sin(t * 6.6)) * (i % 2 ? 0 : 0.05)
    r.aim(0.96 + jab, 0.14, 0.2); A.stand(out, 1.1); w[C.chest] = -out * 0.13; w[C.shrug + k] = 0.03; w[C.elbow + k] = 0.3; w[C.fold]! -= 0.07; w[C.twist] = out * -0.22; w[C.brow] = 0.75; w[C.turn] = i % 2 ? 0.12 : -0.12; w[C.gx] = 0.5; w[C.smile] = Math.max(0.5, m.smile); w[C.jaw] = i % 2 ? 0.22 : 0; w[C.side]! += out * -0.06
  },
  beckon: (A, t) => {
    const w = A.want, [r, , out, , k] = both(A), curl = 0.5 + 0.5 * Math.sin(t * 6.2)
    r.air(0.36 - 0.1 * curl, 0.12 + 0.24 * curl, 0.66 - 0.2 * curl, 'open'); w[C.wrist + k] = 0.7 * curl - 0.1; w[C.elbow + k] = 0.15; w[C.fold]! += 0.09; w[C.brow] = 0.8; w[C.smile] = 0.85; w[C.jaw] = 0.16 + 0.12 * curl; w[C.nod] = -0.05 + 0.08 * curl; w[C.tilt]! += out * 0.1
  },
  wave: (A, t, m) => {
    const w = A.want, [r, , out, , k] = both(A), s = Math.sin(t * 8.4 * m.pep)
    r.air(0.62 + 0.2 * s, 0.74 - 0.05 * Math.abs(s), 0.12, 'splay'); w[C.wrist + k] = -0.42 * Math.sin(t * 8.4 * m.pep - 0.9); w[C.elbow + k] = 0.55; w[C.shrug + k] = 0.04
    A.stand(out, 1.2); w[C.chest] = -out * 0.17; w[C.side] = out * -0.05; w[C.smile] = 0.95; w[C.jaw] = 0.42 + 0.06 * s; w[C.brow] = 0.9; w[C.squint] = 0.25; w[C.nod] = -0.08; w[C.tilt] = out * -0.1 + 0.03 * s; w[C.gx] = 0.2
  },
  cheer: (A, t, m) => {
    const w = A.want, f = (t * 1.55 * m.pep) % 1, up = f < 0.62 ? Math.sin((f / 0.62) * Math.PI) : 0, land = f >= 0.62 ? Math.sin(((f - 0.62) / 0.38) * Math.PI) : 0, high = 0.17 * (0.5 + 0.5 * m.pep) * up
    for (let k = 0; k < 2; k++) { A.R[k]!.air(0.52 + 0.1 * up - 0.06 * land, 0.8 + 0.08 * up - 0.18 * land, 0.12, k ? 'splay' : 'fist'); w[C.elbow + k] = 0.7; w[C.foot + k * 4 + 1] = high; w[C.foot + k * 4 + 3] = 0.6 * up; w[C.shrug + k]! += 0.03; w[C.foot + k * 4]! *= 1 + 0.4 * up }
    w[C.hipY] = -high + 0.075 * land; w[C.fold]! += 0.1 * land - 0.1 * up; w[C.smile] = 1; w[C.jaw] = 0.72 + 0.15 * up; w[C.squint] = 0.75; w[C.lid] = 0.1; w[C.brow] = 1; w[C.nod] = -0.12 + 0.12 * land; w[C.rise] = 0.03 * up - 0.03 * land
  },
  work: (A, t) => {
    const w = A.want, [r, o, out, , k] = both(A), s = Math.sin(t * 3.4), c = Math.cos(t * 3.4)
    o.air(-0.1, -0.36, 0.66, 'flat'); r.air(-0.02 + 0.12 * c, -0.26 + 0.07 * s, 0.7, 'pinch'); w[C.elbow + k] = 0.4; w[C.fold]! += 0.1; w[C.nod] = 0.24; w[C.gy] = -0.7; w[C.lid] = 0.8; w[C.frown] = 0.3; w[C.smile]! *= 0.5; w[C.twist] = out * 0.05 * c
  },
  think: (A, t) => {
    const w = A.want, [r, o, out, , k] = both(A), i = beat(A, Math.floor(t * 0.42 + A.seed))
    r.head(0.26, -1.0, 'pinch'); o.on(2.05, -out * -0.5, 'fist'); A.stand(-out, 1.3); w[C.tilt] = out * (i % 2 ? 0.17 : 0.08); w[C.nod] = -0.1; w[C.gy] = 0.75; w[C.gx] = i % 2 ? 0.65 : -0.45; w[C.brow] = 0.45; w[C.frown] = 0.25; w[C.skew] = 0.7; w[C.smile] = 0.1; w[C.wide] = 0.8; w[C.foot + (1 - k) * 4 + 3] = -0.3 * Math.max(0, Math.sin(t * 7)); w[C.turn] = i % 2 ? 0.12 : -0.18
  },
  cold: (A, t) => {
    const w = A.want, sh = Math.sin(t * 38) * 0.008 * (0.6 + 0.4 * Math.sin(t * 1.3))
    A.R[0]!.on(2.3, 1.05, 'press', BEFORE); A.R[1]!.on(2.8, -1.05, 'press', BEFORE); w[C.shrug] = w[C.shrug + 1] = 0.05; w[C.fold]! += 0.14; w[C.hipY] = 0.035; w[C.hipX]! += sh; w[C.nod] = 0.14 + sh * 4
    w[C.foot] = -0.055; w[C.foot + 4] = 0.055; w[C.foot + 2]! *= 0.4; w[C.foot + 6]! *= 0.4; w[C.rise] = -0.03; w[C.frown] = -0.75; w[C.brow] = 0.35; w[C.lean] = -0.5; w[C.lid] = 0.78; w[C.smile] = -0.5; w[C.wide] = 1.05 + sh * 8; w[C.jaw] = 0.09 + Math.max(0, Math.sin(t * 38)) * 0.03; w[C.side]! *= 0.3
  },
  lean: (A, t) => {
    const w = A.want, [r, o, out, , k] = both(A)
    A.stand(-out, 1.7); r.on(3.0, out * 1.3, 'fist'); o.on(2.4, -out * -0.2, 'flat'); w[C.elbow + k] = 0.35; w[C.foot + (1 - k) * 4] = out * 0.12; w[C.foot + (1 - k) * 4 + 2] = 0.09; w[C.foot + (1 - k) * 4 + 3] = 0.75; w[C.tilt] = out * -0.12; w[C.lid] = 0.72; w[C.skew] = 0.6; w[C.smile] = 0.6; w[C.nod] = 0.03 * Math.sin(t * 0.9); w[C.fold]! -= 0.04
  },
  carry: (A, t, m) => { const w = A.want, b = 0.01 * Math.sin(t * 1.9); A.R[0]!.air(-0.16, -0.42 + b, 0.72, 'flat', BEFORE); A.R[1]!.air(-0.16, -0.42 + b, 0.72, 'flat', BEFORE); w[C.elbow] = w[C.elbow + 1] = 0.35; w[C.fold] = Math.min(m.fold, 0.1) - 0.1; w[C.nod] = 0.05; w[C.shrug]! -= 0.01; w[C.shrug + 1]! -= 0.01 },
  sit: (A, _t, m) => { const w = A.want; w[C.hipY] = 0.2; for (let k = 0; k < 2; k++) { w[C.foot + k * 4 + 2] = 0.2 + 0.03 * k; w[C.foot + k * 4]! *= 1.25; A.R[k]!.on(4, k ? 0.5 : -0.5, 'rest') } w[C.fold] = m.fold + 0.05 },
  asleep: (A, t, m) => {
    const w = A.want, f = (t * 0.16 + A.seed * 0.3) % 1, down = f < 0.86 ? step(0, 0.86, f) : 1 - step(0.86, 0.93, f)
    w[C.lid] = 0; w[C.nod] = 0.1 + 0.46 * down; w[C.fold]! += 0.08 + 0.09 * down; w[C.tilt] = 0.16 * down; w[C.jaw] = 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.5)); w[C.round] = 0.7; w[C.smile] = 0.1; w[C.brow] = -0.2 + 0.7 * (f > 0.86 ? 1 - down : 0); w[C.hipY] = 0.02; w[C.shrug] = w[C.shrug + 1] = -0.012 + 0.016 * Math.sin(t * 1.5); void m
  },
  walk: (A, t) => { const w = A.want; w[C.gx] = 0.35; w[C.turn] = 0.12 * drift(t, A.seed) },
  dance: (A, t, m) => {
    const w = A.want, b = t * 1.02 * m.pep, s = Math.sin(b * Math.PI * 2), h = Math.abs(Math.sin(b * Math.PI * 2)), q = Math.sin(b * Math.PI)
    A.R[0]!.air(0.5, 0.28 + 0.42 * s, 0.3, s > 0 ? 'splay' : 'fist'); A.R[1]!.air(0.5, 0.28 - 0.42 * s, 0.3, s > 0 ? 'fist' : 'splay'); w[C.elbow] = w[C.elbow + 1] = 0.6; w[C.hipX] = 0.07 * s; w[C.side] = -0.16 * s; w[C.hips] = -0.2 * s; w[C.chest] = 0.16 * s; w[C.hipY] = 0.05 - 0.05 * h; w[C.twist] = 0.2 * q; w[C.tilt] = 0.17 * s
    w[C.foot + 1] = 0.09 * Math.max(0, s); w[C.foot + 5] = 0.09 * Math.max(0, -s); w[C.foot + 3] = 0.5 * Math.max(0, s); w[C.foot + 7] = 0.5 * Math.max(0, -s); w[C.foot]! -= 0.05 * Math.max(0, s); w[C.foot + 4]! += 0.05 * Math.max(0, -s); w[C.turn] = 0.3 * q; w[C.smile] = 1; w[C.jaw] = 0.34; w[C.squint] = 0.7; w[C.lid] = 0.12; w[C.brow] = 0.8
  },
  startle: (A, t) => {
    const w = A.want, sh = 0.012 * Math.sin(t * 27)
    A.R[0]!.air(0.52, 0.34 + sh, 0.5, 'splay'); A.R[1]!.air(0.55, 0.42 - sh, 0.45, 'splay'); w[C.elbow] = w[C.elbow + 1] = 0.35; w[C.fold]! -= 0.26; w[C.hipZ] = -0.05; w[C.hipY] = 0.03; w[C.foot + A.near * 4 + 2] = -0.13; w[C.foot + (1 - A.near) * 4 + 2] = 0.1; w[C.foot + (1 - A.near) * 4 + 3] = -0.35; w[C.shrug] = w[C.shrug + 1] = 0.045; w[C.lid] = 1.3; w[C.brow] = 1.6; w[C.frown] = -0.5; w[C.jaw] = 0.5; w[C.round] = 1; w[C.smile] = -0.1; w[C.nod] = -0.12; w[C.reach] = -0.02
  },
}
