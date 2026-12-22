// How we run, from films of real runners (docs/research/real/runner.md). A boot that touches the ground stays where it is until it lets go, the body travels over it.
// Faster means longer steps, hardly quicker ones: about 3.7 steps a second in a full run, never five.
import { clamp, mix, soft, through, type V3 } from '../flesh'
import { ANKLE, BALL } from './shape'

const rad = Math.PI / 180
/** steps a second at this speed (metres a second) */
export const cadence = (v: number): number => 3.75 * (1 - Math.exp(-v / 1.15))
/** metres from one step to the next. The sound of the steps counts with it too (move/body.ts) */
export const stepLength = (v: number): number => (v < 0.05 ? 0.16 : v / cadence(v))
/** how far the body travels over a boot that stands */
const contact = (v: number): number => Math.min(0.5, 1.15 * stepLength(v))
/** which part of a whole cycle (two steps) one boot stands on the ground: more than half in a walk, an eighth in a full run */
export const planted = (v: number): number => contact(v) / (2 * stepLength(v))

/** The ankle while the boot stands, k = 0 heel down .. 1 toes let go: ahead of the hip, over the ground, and the tip of the boot in degrees (more = toes up) */
function standing(k: number, v: number): V3 {
  const way = contact(v), ball = BALL + way * 0.43 - k * way, tip = k < 0.18 ? 13 * (1 - k / 0.18) : -44 * soft(0.55, 1.05, k), p = tip * rad, c = Math.cos(p), s = Math.sin(p)
  if (tip > 0) return [ball - 0.18 + 0.08 * c - ANKLE * s, 0.08 * s + ANKLE * c, tip] // it rolls over the heel
  return [ball - BALL * c - ANKLE * s, -BALL * s + ANKLE * c, tip]                    // and leaves over the ball of the foot
}
/** The ankle at any moment u (0..1) of its cycle */
export function legAt(u: number, v: number): V3 {
  const s = planted(v); if (u < s) return standing(u / s, v)
  const r = soft(1.4, 4.4, v), t = ((u - s) / (1 - s)) * 4, a = standing(1, v), b = standing(0, v)
  // the heel comes up to the seat, the knee drives forward, the leg reaches out
  return through([a, [mix(-0.2, -0.42, r), mix(0.19, 0.36, r), mix(-48, -82, r)], [mix(-0.03, -0.06, r), mix(0.17, 0.42, r), mix(-18, -46, r)], [mix(0.17, 0.27, r), mix(0.14, 0.34, r), mix(8, -4, r)], [b[0] + 0.02, b[1] + 0.01, b[2]]], clamp(t, 0, 4)) as V3
}
/** How high the body is: lowest over the standing boot, highest in the middle of the flight. -1 .. 1 */
export const bounce = (u: number, v: number): number => -Math.cos((u - planted(v) / 2) * Math.PI * 4)
