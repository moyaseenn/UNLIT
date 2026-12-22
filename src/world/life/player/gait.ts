// How we walk and run, from films of real people (docs/research/real/runner.md). A boot that touches the ground stays where it is until it lets go, the body travels over it.
// Walking, one boot is always down and the hips are highest over the standing leg. Running, both leave the ground and the hips are lowest over it. Faster means longer steps, hardly quicker ones.
import { clamp, mix, mix3, soft, through, type V3 } from '../flesh'
import { stepLength } from '../../../physics/steps'
import { ANKLE, BALL, HIP } from './shape'

export { stepLength }
const rad = Math.PI / 180
/** 0 she walks .. 1 she runs, at this speed */
export const runs = (v: number): number => soft(1.6, 2.6, v)
/** Which part of a whole cycle (two steps) one boot stands on the ground: 62 of 100 in a walk, an eighth in a full run */
export const planted = (v: number): number => mix(0.62, Math.min(0.5, 1.15 * stepLength(v)) / (2 * stepLength(v)), runs(v))

/** Where the ankle is while its boot stands with the ball of the foot at `ball`, and tips by `tip` degrees: more than 0 it stands on its heel, less than 0 on its toes */
export function onGround(ball: number, tip: number): V3 {
  const p = tip * rad, c = Math.cos(p), s = Math.sin(p)
  return tip > 0 ? [ball - 0.18 + 0.08 * c - ANKLE * s, 0.08 * s + ANKLE * c, tip] : [ball - BALL * c - ANKLE * s, -BALL * s + ANKLE * c, tip]
}
/** the other way round: where the ball of the foot stands, or will stand */
export const ballOf = ([x, , tip]: V3): number => { const p = tip * rad, c = Math.cos(p), s = Math.sin(p); return tip > 0 ? x + 0.18 - 0.08 * c + ANKLE * s : x + BALL * c + ANKLE * s }
/** A walk: the heel comes down with the toes up, the whole boot stands, the heel leaves long before the toes do, and then the boot swings through close over the ground. u: 0..1, 0 = heel down */
function walking(u: number, v: number): V3 {
  const s = 0.62, way = 2 * s * stepLength(v), stand = (k: number): V3 => onGround(BALL + way * 0.41 - k * way, k < 0.14 ? 20 * (1 - k / 0.14) : -52 * soft(0.56, 1.06, k)); if (u < s) return stand(u / s)
  const a = stand(1), b = stand(0), h = stepLength(v) / 0.41
  return through([a, [-0.16 * h, 0.185, -46], [0.0, 0.135, -14], [0.14 * h, 0.105, 12], [b[0] + 0.012, b[1] + 0.012, b[2]]], clamp(((u - s) / (1 - s)) * 4, 0, 4)) as V3
}
/** A run: down on the whole foot, off over the toes, the heel comes up to the seat, the knee drives forward, the leg reaches out */
function running(u: number, v: number): V3 {
  const way = Math.min(0.5, 1.15 * stepLength(v)), s = way / (2 * stepLength(v)), stand = (k: number): V3 => onGround(BALL + way * 0.43 - k * way, k < 0.18 ? 13 * (1 - k / 0.18) : -44 * soft(0.55, 1.05, k)); if (u < s) return stand(u / s)
  const r = soft(1.4, 4.4, v), a = stand(1), b = stand(0)
  return through([a, [mix(-0.2, -0.42, r), mix(0.19, 0.36, r), mix(-48, -82, r)], [mix(-0.03, -0.06, r), mix(0.17, 0.42, r), mix(-18, -46, r)], [mix(0.17, 0.27, r), mix(0.14, 0.34, r), mix(8, -4, r)], [b[0] + 0.02, b[1] + 0.01, b[2]]], clamp(((u - s) / (1 - s)) * 4, 0, 4)) as V3
}
/** The ankle at any moment u (0..1) of its cycle, seen from below the hips: ahead, up, and how far the boot tips (degrees, more = toes up) */
export function legAt(u: number, v: number): V3 { const r = runs(v); return r <= 0 ? walking(u, v) : r >= 1 ? running(u, v) : mix3(walking(u, v), running(u, v), r) }

/** a leg that is nearly straight. More would lock the knee */
export const REACH = HIP[0] - ANKLE - 0.006
/** how high the hips can be when an ankle is so far away from below them, and so high */
export const under = (away: number, high: number): number => high + Math.sqrt(Math.max(0.03, REACH * REACH - away * away))
/** the smaller one of two, without a corner where they change places */
export const softMin = (a: number, b: number): number => -Math.log(Math.exp(-a * 70) + Math.exp(-b * 70)) / 70 + 0.0099
/** How high the hips are in a walk: as high as both legs let them, so the body goes over the standing leg like over a stick */
export function vault(u: number, v: number): number { const one = (k: number): number => { const [x, y] = walking(k % 1, Math.max(v, 0.3)); return under(x, y) }; return Math.min(HIP[0] - 0.008, softMin(one(u), one(u + 0.5)) - 0.004) }
/** How high the body is in a run: lowest over the standing boot, highest in the middle of the flight. -1 .. 1 */
export const bounce = (u: number, v: number): number => -Math.cos((u - planted(v) / 2) * Math.PI * 4)
