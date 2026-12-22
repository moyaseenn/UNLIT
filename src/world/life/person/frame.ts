// How somebody is built: a few plain numbers, and from them every joint of the resting body.
// Our girl with the red hood is the measure for everybody (1.25 m, seven years old). Whoever has longer legs takes longer and slower steps, and that comes all by itself (gait.ts).
// At rest a body stands straight with its arms down: x to where it looks, y up from the street, z to its own right, in metres.
import { clamp, mix, type V2, type V3 } from '../flesh'

export interface Build {
  /** metres from the street to the crown, standing straight */
  tall: number
  /** how many of their own heads they are tall: 3.5 our girl, 4.4 somebody grown up, 5 somebody long and thin */
  heads?: number
  /** how much of what's below the chin is legs: .5 short ones .. .68 long ones, our girl .62 */
  legs?: number
  /** how wide shoulders and hips are, 1 = normal */
  shoulders?: number; hips?: number
  /** 0 thin, .3 our girl, 1 very round. It makes the belly, and how thick arms and legs are */
  weight?: number
  /** in years. It says how quickly they move, how far feet come off the ground, how straight they stand */
  age?: number
  /** how far the back is bent forward, in degrees. Without it, it comes from the age */
  stoop?: number
}

export interface Frame {
  /** joints: [how high, how far to the side] */
  hip: V2; shoulder: V2
  /** how high these are */
  knee: number; ankle: number; elbow: number; wrist: number; neck: number; waist: number
  /** how far in front of the ankle the ball of the foot is */
  ball: number
  /** the middle of the head */
  head: V3
  /** each 1 = as big as our girl's: the head, a hand, a foot, the legs, and how thick arms and legs are */
  size: { head: number; hand: number; foot: number; leg: number; thick: number }
  weight: number; stoop: number
  /** 0 young .. 1 very old */
  old: number
}

/** our two players: these joints are drawn by hand (player/shape.ts), everybody else's are worked out from them */
export const CHILD: Frame = {
  hip: [0.545, 0.068], shoulder: [0.8, 0.118], knee: 0.31, ankle: 0.075, elbow: 0.65, wrist: 0.505, neck: 0.885, waist: 0.6, ball: 0.1, head: [0.015, 1.072, 0],
  size: { head: 1, hand: 1.16, foot: 1, leg: 1, thick: 1 }, weight: 0.3, stoop: 0, old: 0,
}
/** from the hip to the ankle of our girl, and how tall she is without her hood */
const LEG = CHILD.hip[0] - CHILD.ankle, TALL = 1.248, HEAD = 0.352

export function frameOf(b: Build): Frame {
  const heads = b.heads ?? mix(3.5, 4.4, clamp((b.tall - 1.2) / 0.45)), weight = b.weight ?? 0.3, old = clamp(((b.age ?? 30) - 50) / 35), stoop = b.stoop ?? 18 * old, big = b.tall / TALL, grown = clamp((b.tall - 1.25) / 0.35)
  const headHigh = b.tall / heads, head = headHigh / HEAD, neck = b.tall - headHigh - 0.011 - 0.03 * grown, hip = neck * (b.legs ?? 0.615), shoulder = neck - 0.085 * (neck / 0.885) ** 0.8
  const foot = (hip / CHILD.hip[0]) ** 0.55, ankle = CHILD.ankle * foot, arm = shoulder - hip + 0.04 * big
  return {
    hip: [hip, 0.054 * b.tall * (b.hips ?? 1) * (1 + 0.25 * Math.max(0, weight - 0.3))], shoulder: [shoulder, b.tall * (0.0945 + 0.013 * grown) * (b.shoulders ?? 1) * (1 + 0.12 * (weight - 0.3))],
    knee: ankle + (hip - ankle) * 0.5, ankle, elbow: shoulder - arm * 0.508, wrist: shoulder - arm, neck, waist: hip + (shoulder - hip) * 0.216, ball: CHILD.ball * foot, head: [0.015 * head, neck + 0.187 * head, 0],
    size: { head, hand: CHILD.size.hand * big ** 0.35, foot, leg: (hip - ankle) / LEG, thick: big ** 0.6 * (0.8 + 0.67 * weight) }, weight, stoop, old,
  }
}

/** Takes a point of our girl's resting body to the same place on somebody else's: whatever was drawn for her (a coat, trousers, a sleeve) fits everybody. `belly`: how much further out it goes round the middle */
export function fit(f: Frame): (p: V3) => V3 {
  const c = CHILD, ys = [0, c.ankle, c.knee, c.hip[0], c.waist, c.shoulder[0], c.neck, c.head[1]], to = [0, f.ankle, f.knee, f.hip[0], f.waist, f.shoulder[0], f.neck, f.head[1]]
  const high = (y: number): number => { let i = 1; while (i < ys.length - 1 && ys[i]! < y) i++; return mix(to[i - 1]!, to[i]!, (y - ys[i - 1]!) / (ys[i]! - ys[i - 1]!)) }
  const hips = f.hip[1] / c.hip[1], shoulders = f.shoulder[1] / c.shoulder[1], round = Math.max(0, f.weight - 0.3)
  return ([x, y, z]) => { const up = clamp((y - 0.5) / 0.3), wide = mix(hips, shoulders, up), belly = 1 + round * 1.15 * Math.exp(-(((y - 0.57) / 0.13) ** 2)); return [x * mix(hips, shoulders * 0.96, up) * (belly + (x > 0 ? round * 0.35 * Math.exp(-(((y - 0.58) / 0.1) ** 2)) : 0)), high(y), z * wide * (1 + (belly - 1) * 0.8)] }
}
