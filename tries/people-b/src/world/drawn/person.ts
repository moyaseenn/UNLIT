/**
 * What everybody has: a body, a face, two hands with a mind of their own, and a few things that
 * swing. A design (cast/…) says what somebody looks like and draws itself from front to back
 * with the pieces in clothes.ts, head.ts and things.ts.
 */
import type { Act, Manner } from './act'
import { AUTO, BEFORE, BEHIND, C } from './act'
import { handAngle, inside, skinArm, sleeve, type SleeveLook } from './clothes'
import type { Head, Mood } from './face'
import type { Figure, Frame, Stance } from './figure'
import { grip, hand, thumb, type HandShape } from './hands'
import { LEVEL, type Paper } from './paper'
import { clamp, mix } from './way'

/** Something that hangs or stands on somebody and moves a moment later: an angle on a spring. */
export class Sway {
  a = 0; private v = 0
  /** `pull` is how far it trails behind for every metre a second, `f` how quickly it swings, `z` how soon it's quiet again */
  constructor(readonly pull: number, readonly f = 1.5, readonly z = 0.22, readonly most = 1.1) {}
  to(dt: number, speed: number, rest = 0): void {
    const q = this.f * 6.283, h = Math.min(dt, 0.033), want = rest - Math.max(-this.most, Math.min(this.most, speed * this.pull))
    this.v += (q * q * (want - this.a) - 2 * this.z * q * this.v) * h; this.a += this.v * h
  }
}

/** Everything a drawing needs to know about somebody at this moment. */
export interface Who {
  F: Figure; q: Stance; H: Head; M: Mood; A: Act
  /** the things that swing, in the order the design made them */
  S: Sway[]
  t: number
  /** how fast the head and the hem move over the paper, in metres a second */
  vx: number; vy: number; hv: number
  /** is the wrist behind the body? kept from drawing to drawing, so it doesn't flicker */
  hidden: [boolean, boolean]
}

/** What somebody looks like. */
export interface Design {
  frame: Frame; manner: Manner
  /** half the height of the face, and where its middle sits over the neck: up, forward */
  R: number; up: number; ahead: number
  /** How far the body is turned to the side when they face the reader. Nobody stands there like on a passport photo. */
  turn: number
  /** the things that swing, and how they are moved */
  sways(): Sway[]
  swing(W: Who, dt: number): void
  draw(P: Paper, W: Who): void
}

/** What goes into a hand: drawn between the fingers and the thumb. x, y is the middle of the grip, `a` where the hand points. */
export type Held = (x: number, y: number, a: number, flip: number) => void
export interface ArmLook { sleeve: SleeveLook; skin: string; hand: number; /** bare arms: half thickness above the elbow, at it, on the forearm, at the wrist */ bare?: readonly [number, number, number, number]; /** a glove or mitten in another colour */ glove?: string }

/**
 * One arm with its hand and whatever is in it. Where it lies in the pile follows from where it really
 * is: a far shoulder starts behind the body, a hand on somebody's back ends there. The near shoulder lies below
 * whatever the far hand holds in front of the chest, the near hand above it. With `wrap` the whole
 * hand closes round the thing, otherwise only the thumb lies on top of it.
 */
export function arm(P: Paper, W: Who, k: number, o: ArmLook, held?: Held, shape?: HandShape, wrap = false): void {
  const { F, A } = W, r = A.R[k]!, near = k === F.near, wide = Math.abs(F.s) > 0.5, mid = F.mid, z = F.wz[k]!
  W.hidden[k] = r.layer === BEHIND ? true : r.layer === BEFORE ? false : W.hidden[k] ? z < mid + 0.05 : z < mid - 0.06
  const low = !near && wide ? LEVEL.behind : LEVEL.arms, high = r.layer === BEFORE ? LEVEL.front + (near ? 0.02 : 0) : W.hidden[k] ? LEVEL.behind - 0.02 : LEVEL.arms + (near ? 0.036 : 0.014)
  const fore = handAngle(F, k), a = fore + clamp(A.now[C.wrist + k]!, -1.1, 1.1) * (near === F.s >= 0 ? 1 : -1), skin = o.glove ?? o.skin, s = o.hand, form = shape ?? r.shape
  // nobody points with the thumb down
  const flip = (k && form !== 'point' ? -1 : 1) * (F.s >= 0 ? 1 : -1)
  const x = F.wx[k]! - Math.cos(a) * s * 0.04, y = F.wy[k]! - Math.sin(a) * s * 0.04
  P.level(high); inside(P, F, k, o.sleeve); P.group()
  const [gx, gy] = grip(form, x, y, a, s, flip); if (held && wrap) { held(gx, gy, a, flip); P.group() }
  if (o.bare) skinArm(P, F, k, o.skin, o.bare)
  hand(P, form, x, y, a, s, flip, skin, fore)
  if (held && !wrap) { held(gx, gy, a, flip); thumb(P, form, x, y, a, s, flip, skin) }
  sleeve(P, F, k, o.sleeve, low, high + 0.012)
  // and the arm stands in the light of the coat
  if (!W.hidden[k]) {
    const R = o.bare && o.sleeve.end < 0.6 ? o.bare : o.sleeve.r.slice(1), ex = F.ex[k]!, ey = F.ey[k]!
    P.shade(ex, ey, F.wx[k]! + Math.cos(a) * s * 0.55, F.wy[k]! + Math.sin(a) * s * 0.55, R[1]! * 0.92, s * 0.24, 0.055, high - 0.004)
    if (P.fine) P.shade(mix(F.sx[k]!, ex, 0.62), mix(F.sy[k]!, ey, 0.62), ex, ey, R[0]! * 0.55, R[1]! * 0.92, 0.05, Math.min(low, high) - 0.004)
  }
}
export { AUTO, BEFORE, BEHIND }
