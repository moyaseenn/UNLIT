// What keeps people on the ground: a boot that stands in the street stays where it is, and gets to another place only by a step. And a spring, for everything with weight that gets somewhere a little too far and comes back.
import { add, clamp, dot, mix, soft, sub, type V3 } from '../flesh'
import type { Gait } from './gait'

export class Spring {
  x = 0; v = 0
  constructor(private k: number, private d: number) {}
  to(goal: number, dt: number): number { for (let i = 0; i < 2; i++) { this.v += (-(this.x - goal) * this.k - this.v * this.d) * dt * 0.5; this.x += this.v * dt * 0.5 } return this.x }
}

/** heel and toes, from the ball of the foot (metres) */
const HEEL = 0.18, TOES = 0.075
/** how high something is that changes from one step of a stair to the next while the boot is on its way (k: 0..1): up it goes early, down it comes late, so no toe hits an edge. In a run (0..1) it rises all the way, because the body does too */
const climbs = (from: number, to: number, k: number, run = 0): number => mix(from, to, to > from ? soft(0.12 * run, 0.6 + 0.35 * run, k) : soft(0.4, 1, k))

/** Places are in the street: x and z level, y how high over the ground */
export class Boot {
  /** how high the ground is at every place along the street, on stairs the step one stands on. null: level, and just as high as the body says */
  ground: ((x: number) => number) | null = null
  /** how high the stone under it lies. On stairs each boot has its own step */
  stone = 0
  /** how high the body may stand because of this boot: as high as its stone. Down a stair it sinks as soon as the boot is on its way to the lower step, so the leg reaches it */
  bears = 0
  /** which way along the street the toes point */
  way = 1
  /** the stone it left, and how much further than usual it comes down, so that it stands on one step */
  private left = 0; private moved = 0; /** seconds since it left the ground */ private free = 0
  /** where its ankle is */
  at: V3
  /** how it tips, in degrees: more than 0 it stands on its heel, less on its toes */
  tip = 0
  /** how far it is through a step while they stand: 1 = it is there */
  k = 1
  private from: [V3, number]; private to: V3 = [0, 0, 0]; private long = 0.2; private ball: V3 | null = null; private over = false; private off: V3 = [0, 0, 0]; private going = false
  constructor(private gait: Gait, private ankle: number, private foot: number) { this.at = [0, ankle, 0]; this.from = [this.at, 0] }

  /** One moment of a walk or a run. u: where in its cycle this leg is, body: where the body is and how high it stands, ahead: which way it goes (level, a unit long), aside: how far to the right of its line the boot comes down */
  go(u: number, v: number, body: V3, ahead: V3, aside: number, dt: number): void {
    const g = this.gait, right: V3 = [-ahead[2], 0, ahead[0]], c = g.leg(u, Math.max(v, 0.3 * Math.sqrt(g.k))), from = sub(this.at, body), rel: V3 = [dot(from, ahead), this.at[1], this.tip], down = u < g.planted(v); let f: V3, side = dot(from, right)
    if (!(down && this.going)) side = mix(side, aside, Math.min(1, dt * 14))
    this.free = down && !this.over ? 0 : this.free + dt
    if (this.ground && this.free) { // over stairs it knows where it will come down, and gets there
      const was = this.stone
      const from = g.planted(v), k = clamp((u - from) / (1 - from)), lands = body[0] + this.way * ((1 - u) * 2 * g.step(v) + g.ballOf(g.leg(0, v))), there = this.fits(lands)
      this.moved = (there - lands) * this.way * soft(0, 0.9, k); c[0] += this.moved; const to = this.ground(there); this.stone = climbs(this.left, to, k, g.runs(v))
      c[1] = this.ankle + (c[1] - this.ankle) * (1 - 0.6 * clamp((to - this.left) / 0.25) * soft(0.25, 0.65, k)) // whoever steps up doesn't also swing the boot high: it comes in just over the step
      this.bears = mix(this.left, to, soft(0, 0.85, k))
      // and on its way it never touches an edge: people pass one 5 to 10 cm above it. Every edge reaches out a hand's width towards the boot, so it's lifted before it gets there
      const x = body[0] + this.way * (c[0] + this.off[0]), tip = (c[2] + this.off[2]) / 57.3, sole = c[1] + this.off[1] - this.ankle * Math.cos(tip), near = soft(0, 0.09, this.free) * soft(1, 0.75, k)
      for (const d of [this.foot + TOES, this.foot - HEEL]) for (let e = -6; e <= 6; e++) this.stone = Math.max(this.stone, this.ground(x + this.way * d * Math.cos(tip) + 0.025 * near * e) - Math.abs(e) / 30 + 0.05 * near - sole - d * Math.sin(tip))
      this.stone = Math.min(this.stone, was + dt * Math.max(4, 1.2 * v)) // no leg lifts a boot faster than that
    }
    if (down && !this.over) { // it stands: nailed to the street until its time is up or the leg isn't long enough any more
      this.ball ??= add(add(body, ahead, this.going ? g.ballOf(c) + this.moved : rel[0] + this.foot), right, side); if (this.ground) this.bears = this.left = this.stone = mix(this.stone, this.ground(this.ball[0]), Math.min(1, dt * 40)); const nailed = sub(this.ball, body); f = g.onGround(dot(nailed, ahead), c[2]); side = dot(nailed, right); this.off = sub(f, c); if (Math.abs(f[0]) > 0.42 * g.k || (this.ground && g.tooFar(f[0], this.stone + f[1] - body[1]))) this.over = true
    } else { if (!down) this.over = false; if (!this.going) this.off = sub(rel, c); this.ball = null; const less = Math.exp(-dt * 13); this.off = [this.off[0] * less, this.off[1] * Math.exp(-dt * 30), this.off[2] * less]; f = add(c, this.off); f[1] = Math.max(f[1], this.ankle * 0.98) }
    const at = add(add(body, ahead, f[0]), right, side); this.at = [at[0], f[1], at[2]]; this.tip = f[2]; this.going = true; this.k = 1
  }
  /** does it touch the ground right now? The street's ear asks that (game/hear.ts) */
  get stands(): boolean { return this.going ? this.ball !== null || this.over : this.k >= 1 }
  /** The nearest place to x where the ball of the foot stands and the whole boot is on one step, not too close to the next one. Where steps are too narrow for that the heel hangs over, but no boot is ever inside a step */
  private fits(x: number): number {
    const g = this.ground!, level = (q: number, heel: number, toes: number): [number, number] => [g(q - this.way * heel) - g(q), g(q + this.way * toes) - g(q)]
    for (const [heel, toes, open] of [[HEEL + 0.06, TOES + 0.12, 0], [HEEL + 0.03, TOES + 0.05, 0], [HEEL, TOES, 0], [HEEL, TOES, 1]] as const)
      for (let i = 0; i < 17; i++) { const q = x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.02; if (level(q, heel, toes).every(d => (open ? d : Math.abs(d)) < 0.03)) return q }
    return x
  }
  /** it stands on its ball, on the stone where it came down */
  get nailed(): boolean { return this.going ? this.ball !== null : this.k >= 1 }
  /** is it in the air? Only there a boot turns to where the toes should point */
  get flies(): boolean { return this.going ? this.ball === null : this.k < 1 }
  /** from now on it goes the other way: what it does next starts from where it is right now */
  frees(): void { this.going = this.over = false; this.ball = null; this.k = 1; this.free = 0 }
  /** A turn in a run: it stands on its ball, turns on it, and the heel comes up when the body leaves. toes: which way it points (level, a unit long), tip: in degrees, 0 flat, less on the toes */
  pivot(toes: V3, tip: number, dt: number): void {
    this.ball ??= add(this.at, toes, this.foot); if (this.ground) this.bears = this.left = this.stone = mix(this.stone, this.ground(this.ball[0]), Math.min(1, dt * 40))
    const [x, y] = this.gait.onGround(0, tip); this.at = [this.ball[0] + toes[0] * x, y, this.ball[2] + toes[2] * x]; this.tip = tip
  }
  /** it touches down on something that is so high */
  lands(stone: number): void { this.stone = this.bears = this.left = stone }
  /** it is lifted and hangs somewhere else for a while (a jump, a rope). It will come down here */
  lift(at: V3, tip = 0): void { this.at = [...at]; this.tip = tip; this.k = 1; this.ball = null; this.going = this.over = false }
  /** Standing: a step to a place in the street, if it isn't there yet, or if the toes point too far away from where they should (twisted) */
  step(goal: V3, dt: number, mayGo: boolean, quick = 1, twisted = false): void {
    this.going = this.over = false; this.ball = null; const ball = this.foot * this.way; if (this.ground) goal = [this.fits(goal[0] + ball) - ball, goal[1], goal[2]]
    const far = Math.hypot(goal[0] - this.at[0], goal[2] - this.at[2])
    if (this.k >= 1 && mayGo && (far > 0.035 || twisted || this.at[1] > this.ankle + 0.01)) { this.from = [[...this.at], this.tip]; this.to = goal; this.left = this.stone; this.k = 0; this.long = (0.13 + 0.22 * Math.min(far, 0.5)) / quick }
    if (this.k >= 1) { if (this.ground) this.bears = this.left = this.stone = mix(this.stone, this.ground(this.at[0] + ball), Math.min(1, dt * 40)); return }
    this.k = Math.min(1, this.k + dt / this.long); const s = this.k * this.k * (3 - 2 * this.k), [a, tip] = this.from, up = Math.sin(this.k * Math.PI) * Math.min(0.055, 0.02 + 0.14 * Math.hypot(this.to[0] - a[0], this.to[2] - a[2]))
    this.at = [mix(a[0], this.to[0], s), mix(a[1], this.ankle, s) + up, mix(a[2], this.to[2], s)]; this.tip = mix(tip, 0, s) + 14 * Math.sin(this.k * Math.PI * 2 - Math.PI) * (1 - this.k)
    if (this.ground) { const to = this.ground(this.to[0] + ball); this.stone = climbs(this.left, to, this.k); this.bears = mix(this.left, to, soft(0, 0.85, this.k)) }
  }
}
