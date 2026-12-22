// How a gull flies: the pose of its body and wings in the air. The numbers come from measured gulls (docs/research/real/gull.md and docs/pictures/alive/real-world/birds.md):
// the arm leads and the hand follows, on the way up the wing folds until it's a third shorter, on the way down it is long and flat.
import { mix } from './body'
import { REST, type Pose } from './gull-pose'
import type { Wing } from './gull-wing'

/** one wing at this place of its beat (0 = highest, .55 = lowest, 1 = highest again). amp: how hard it beats, 1 = cruising */
export function beat(phase: number, amp: number): Wing {
  const p = phase - Math.floor(phase), q = p < 0.55 ? (p / 0.55) * 0.5 : 0.5 + ((p - 0.55) / 0.45) * 0.5, w = q * 2 * Math.PI, w2 = w - 0.3, s = Math.sin(w2), c = Math.cos(w2) // the way down takes a bit longer than the way up. The hand comes a moment behind the arm
  const down = Math.max(0, Math.sin(w)), rise = Math.max(0, -Math.sin(w)), arm = 6 + 34 * Math.cos(w) - 5 * Math.sin(w), hang = 17.3 - 11 * s - 9.6 * c + 1.3 * Math.sin(2 * w2) - 3 * Math.cos(2 * w2), swept = 38.4 - 28 * s + 0.8 * c - 4.1 * Math.sin(2 * w2) + 3 * Math.cos(2 * w2)
  return { open: 1 - 0.3 * rise * amp, up: mix(8, arm, amp), hand: mix(-10, -hang * 1.25, amp), sweep: mix(8, swept * 0.62, amp), twist: (9 * down - 12 * rise) * amp, reach: mix(2, 6 * Math.sin(w + 0.6), amp), bend: (15 * down - 9 * rise) * amp }
}
/** gliding: the wings are a flat M, arms a little up, hands a little down */
export const GLIDE: Wing = { open: 1, up: 9, hand: -15, sweep: 12, twist: 1, reach: 2, bend: 4 }

export interface Air {
  /** where in the beat, and how hard: 0 gliding .. 1 cruising .. 1.35 getting away */ phase: number; amp: number
  /** nose up, and over into the turn, degrees (more = right wing down) */ up: number; bank: number
  /** 0 flying .. 1 braking: body stands up, tail wide open, feet out */ brake: number
}
const both = (w: Wing): [Wing, Wing] => [w, w]
const blendWing = (a: Wing, b: Wing, t: number): Wing => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, mix(v, b[k as keyof Wing], t)])) as unknown as Wing
/** The whole bird in the air. It is held at the middle of its body, the head stays level whatever the body does. */
export function flying(a: Air): Pose {
  const k = Math.min(1, a.amp), w = k <= 0 ? GLIDE : k >= 1 ? beat(a.phase, a.amp) : blendWing(GLIDE, beat(a.phase, 1), k), b = a.brake, wing = b > 0 ? blendWing(w, { ...w, reach: w.reach + 22, twist: -26, sweep: w.sweep * 0.5 }, b) : w
  return { ...REST, high: 0, lean: mix(-9 + a.up, a.up, b), roll: a.bank, neck: 1, head: [mix(0.1, -0.02, b), mix(-0.2, -0.05, b), 0], look: [0, mix(-3, -14, b) + a.up * 0.25, -a.bank * 0.85], wings: both(wing), fan: mix(0.12, 1, b), tail: mix(2, -22, b), air: 1, legs: [mix(-0.4, 0.2, b), mix(-0.05, -0.42, b)], toes: mix(-168, 6, b), feet: REST.feet.map(f => ({ ...f, spread: mix(0.35, 1.25, b) })) as Pose['feet'] }
}
