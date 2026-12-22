// How people walk and run, from films of real people (docs/research/real/runner.md). A boot that touches the ground stays where it is until it lets go, the body travels over it.
// Walking, one boot is always down and the hips are highest over the standing leg. Running, both leave the ground and the hips are lowest over it. Faster means longer steps, hardly quicker ones.
// Legs k times as long as our girl's take steps k times as long, and √k times as long for each: that's how every pendulum does it, and people too.
import { stepLength as herStep } from '../../../physics/steps'
import { clamp, mix, mix3, soft, through, type V3 } from '../flesh'
import { CHILD, type Frame } from './frame'

const rad = Math.PI / 180, HEEL = 0.08, LEG = CHILD.hip[0] - CHILD.ankle
/** the smaller one of two, without a corner where they change places */
export const softMin = (a: number, b: number): number => Math.min(a, b) - Math.log(1 + Math.exp(-Math.abs(a - b) * 70)) / 70 + 0.0099

export class Gait {
  /** how much longer their legs are than our girl's */
  readonly k: number
  /** the first steps after standing are short and quick: .5 half as long as usual .. 1 */
  short = 1
  private hip: number; private ankle: number; private ball: number; private old: number; private reach: number; private slow: number
  constructor(f: Frame) { this.hip = f.hip[0]; this.ankle = f.ankle; this.ball = f.ball; this.old = f.old; this.k = (this.hip - this.ankle) / LEG; this.slow = Math.sqrt(this.k); this.reach = this.hip - this.ankle - 0.006 }
  /** how fast our girl would be, moving like this */
  private like(v: number): number { return v / this.slow }

  /** 0 they walk .. 1 they run, at this speed */
  runs(v: number): number { return soft(1.6, 2.6, this.like(v)) }
  /** metres from one step to the next. Very old people take shorter ones */
  step(v: number): number { return herStep(this.like(v)) * this.k * (1 - 0.3 * this.old) * this.short }
  /** how long a boot stands, in metres that the body travels over it, when they run */
  private stands(v: number): number { return Math.min(0.5 * this.k, 1.15 * this.step(v)) }
  /** Which part of a whole cycle (two steps) one boot stands on the ground: 62 of 100 in a walk, an eighth in a full run */
  planted(v: number): number { return mix(0.62 + 0.05 * this.old, this.stands(v) / (2 * this.step(v)), this.runs(v)) }

  /** Where the ankle is while its boot stands with the ball of the foot at `ball`, and tips by `tip` degrees: more than 0 it stands on its heel, less than 0 on its toes */
  onGround(ball: number, tip: number): V3 {
    const p = tip * rad, c = Math.cos(p), s = Math.sin(p), A = this.ankle, B = this.ball
    return tip > 0 ? [ball - (B + HEEL) + HEEL * c - A * s, HEEL * s + A * c, tip] : [ball - B * c - A * s, -B * s + A * c, tip]
  }
  /** the other way round: where the ball of the foot stands, or will stand */
  ballOf([x, , tip]: V3): number { const p = tip * rad, c = Math.cos(p), s = Math.sin(p); return tip > 0 ? x + (this.ball + HEEL) - HEEL * c + this.ankle * s : x + this.ball * c + this.ankle * s }
  /** a place in the air, given as our girl's */
  private air(x: number, y: number, tip: number): V3 { return [x * this.k, this.ankle + (y - CHILD.ankle) * this.k * (1 - 0.4 * this.old), tip] }

  /** A walk: the heel comes down with the toes up, the whole boot stands, the heel leaves long before the toes do, and then the boot swings through close over the ground. u: 0..1, 0 = heel down */
  private walking(u: number, v: number): V3 {
    const o = this.old, s = 0.62 + 0.05 * o, step = this.step(v), way = 2 * s * step, stand = (q: number): V3 => this.onGround(this.ball + way * 0.41 - q * way, q < 0.14 ? mix(20, 9, o) * (1 - q / 0.14) : mix(-52, -30, o) * soft(0.56, 1.06, q))
    if (u < s) return stand(u / s)
    const a = stand(1), b = stand(0), h = step / this.k / 0.41
    return through([a, this.air(-0.16 * h, 0.185, mix(-46, -28, o)), this.air(0, 0.135, -14), this.air(0.14 * h, 0.105, mix(12, 6, o)), [b[0] + 0.012, b[1] + 0.012, b[2]]], clamp(((u - s) / (1 - s)) * 4, 0, 4)) as V3
  }
  /** A run: down on the whole foot, off over the toes, the heel comes up to the seat, the knee drives forward, the leg reaches out */
  private running(u: number, v: number): V3 {
    const way = this.stands(v), s = way / (2 * this.step(v)), stand = (q: number): V3 => this.onGround(this.ball + way * 0.43 - q * way, q < 0.18 ? 13 * (1 - q / 0.18) : -44 * soft(0.55, 1.05, q)); if (u < s) return stand(u / s)
    const r = soft(1.4, 4.4, this.like(v)), a = stand(1), b = stand(0)
    return through([a, this.air(mix(-0.2, -0.36, r), mix(0.19, 0.31, r), mix(-48, -76, r)), this.air(mix(-0.03, -0.06, r), mix(0.17, 0.34, r), mix(-18, -40, r)), this.air(mix(0.17, 0.23, r), mix(0.14, 0.25, r), mix(8, 0, r)), [b[0] + 0.02, b[1] + 0.01, b[2]]], clamp(((u - s) / (1 - s)) * 4, 0, 4)) as V3
  }
  /** The ankle at any moment u (0..1) of its cycle, seen from below the hips: ahead, up, and how far the boot tips (degrees, more = toes up) */
  leg(u: number, v: number): V3 { const r = this.runs(v); return r <= 0 ? this.walking(u, v) : r >= 1 ? this.running(u, v) : mix3(this.walking(u, v), this.running(u, v), r) }

  /** how high the hips can be when an ankle is so far away from below them, and so high */
  under(away: number, high: number): number { return high + Math.sqrt(Math.max(0.03, this.reach * this.reach - away * away)) }
  /** Would the hips have to sink a good deal so that the leg still reaches an ankle there? Then the boot lets go */
  tooFar(away: number, high: number): boolean { return this.under(away, high) < this.hip - 0.15 * this.k }
  /** How high the hips are in a walk: as high as both legs let them, so the body goes over the standing leg like over a stick */
  vault(u: number, v: number): number { const one = (q: number): number => { const [x, y] = this.walking(q % 1, Math.max(v, 0.3)); return this.under(x, y) }; return Math.min(this.hip - 0.008, softMin(one(u), one(u + 0.5)) - 0.004) }
  /** How high the body is in a run: lowest over the standing boot, highest in the middle of the flight. -1 .. 1 */
  bounce(u: number, v: number): number { return -Math.cos((u - this.planted(v) / 2) * Math.PI * 4) }
}
