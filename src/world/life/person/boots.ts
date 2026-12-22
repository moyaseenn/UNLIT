// What keeps people on the ground: a boot that stands in the street stays where it is, and gets to another place only by a step. And a spring, for everything with weight that gets somewhere a little too far and comes back.
import { add, dot, mix, sub, type V3 } from '../flesh'
import type { Gait } from './gait'

export class Spring {
  x = 0; v = 0
  constructor(private k: number, private d: number) {}
  to(goal: number, dt: number): number { for (let i = 0; i < 2; i++) { this.v += (-(this.x - goal) * this.k - this.v * this.d) * dt * 0.5; this.x += this.v * dt * 0.5 } return this.x }
}

/** Places are in the street: x and z level, y how high over the ground */
export class Boot {
  /** where its ankle is */
  at: V3
  /** how it tips, in degrees: more than 0 it stands on its heel, less on its toes */
  tip = 0
  /** how far it is through a step while they stand: 1 = it is there */
  k = 1
  private from: [V3, number]; private to: V3 = [0, 0, 0]; private long = 0.2; private ball: V3 | null = null; private over = false; private off: V3 = [0, 0, 0]; private going = false
  constructor(private gait: Gait, private ankle: number, private foot: number) { this.at = [0, ankle, 0]; this.from = [this.at, 0] }

  /** One moment of a walk or a run. u: where in its cycle this leg is, body: where the body is, ahead: which way it goes (level, a unit long), aside: how far to the right of its line the boot comes down */
  go(u: number, v: number, body: V3, ahead: V3, aside: number, dt: number): void {
    const g = this.gait, right: V3 = [-ahead[2], 0, ahead[0]], c = g.leg(u, Math.max(v, 0.3 * Math.sqrt(g.k))), from = sub(this.at, body), rel: V3 = [dot(from, ahead), this.at[1], this.tip], down = u < g.planted(v); let f: V3, side = dot(from, right)
    if (!(down && this.going)) side = mix(side, aside, Math.min(1, dt * 14))
    if (down && !this.over) { // it stands: nailed to the street until its time is up or the leg isn't long enough any more
      this.ball ??= add(add(body, ahead, this.going ? g.ballOf(c) : rel[0] + this.foot), right, side); const nailed = sub(this.ball, body); f = g.onGround(dot(nailed, ahead), c[2]); side = dot(nailed, right); this.off = sub(f, c); if (Math.abs(f[0]) > 0.42 * g.k) this.over = true
    } else { if (!down) this.over = false; if (!this.going) this.off = sub(rel, c); this.ball = null; const less = Math.exp(-dt * 13); this.off = [this.off[0] * less, this.off[1] * less, this.off[2] * less]; f = add(c, this.off); f[1] = Math.max(f[1], this.ankle * 0.98) }
    const at = add(add(body, ahead, f[0]), right, side); this.at = [at[0], f[1], at[2]]; this.tip = f[2]; this.going = true; this.k = 1
  }
  /** does it touch the ground right now? The street's ear asks that (game/hear.ts) */
  get stands(): boolean { return this.going ? this.ball !== null || this.over : this.k >= 1 }
  /** it is lifted and hangs somewhere else for a while (a jump, a rope). It will come down here */
  lift(at: V3): void { this.at = [...at]; this.tip = 0; this.k = 1; this.ball = null; this.going = this.over = false }
  /** Standing: a step to a place in the street, if it isn't there yet, or if the toes point too far away from where they should (twisted) */
  step(goal: V3, dt: number, mayGo: boolean, quick = 1, twisted = false): void {
    this.going = this.over = false; this.ball = null
    const far = Math.hypot(goal[0] - this.at[0], goal[2] - this.at[2])
    if (this.k >= 1 && mayGo && (far > 0.035 || twisted || this.at[1] > this.ankle + 0.01)) { this.from = [[...this.at], this.tip]; this.to = goal; this.k = 0; this.long = (0.13 + 0.22 * Math.min(far, 0.5)) / quick }
    if (this.k >= 1) return; this.k = Math.min(1, this.k + dt / this.long); const s = this.k * this.k * (3 - 2 * this.k), [a, tip] = this.from, up = Math.sin(this.k * Math.PI) * Math.min(0.055, 0.02 + 0.14 * Math.hypot(this.to[0] - a[0], this.to[2] - a[2]))
    this.at = [mix(a[0], this.to[0], s), mix(a[1], this.ankle, s) + up, mix(a[2], this.to[2], s)]; this.tip = mix(tip, 0, s) + 14 * Math.sin(this.k * Math.PI * 2 - Math.PI) * (1 - this.k)
  }
}
