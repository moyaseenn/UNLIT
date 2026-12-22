/**
 * What a crane does with something heavy, and what water does when something falls into it. Only numbers, nothing of the picture in here.
 *
 * A winch can't jump: it gets faster, runs, and gets slower before it stops. What hangs on its rope is a pendulum (2 pi times the root of length over
 * gravity), and the rope gives a little when it starts and when it stops. Under water all of that dies much sooner. The surface is a row of springs that
 * pull at each other. Where the numbers come from: docs/research/real/harbor-cut.md. All heights in units of the tide board. The picture hangs there as a
 * model, and one unit of it is about 30 centimetres: that's what G is measured in. So the hook swings fast on a short rope and slowly on a long one.
 */
const G = 9.8 / 0.3

/** fast: the fastest it runs. pull: how quickly it gets there. wheel: how high the wheel is that its rope runs over */
export interface Winch { fast: number; pull: number; wheel: number }
/** Something heavy on a rope. y: where it hangs, its lowest point. */
export class Hoist {
  /** how fast the winch lets it down or pulls it up right now */
  v = 0
  /** how far it swings, as an angle, and how fast */
  angle = 0
  private spin = 0
  /** how far the rope gives, and how fast */
  give = 0
  private bob = 0
  y: number; to: number
  private readonly o: Winch
  constructor(y: number, o: Winch) { this.y = this.to = y; this.o = o }
  /** The winch has stopped. */
  get there(): boolean { return this.y === this.to }
  /** It hangs where it should, and nothing of it moves any more that anybody could see. */
  get still(): boolean { return this.y === this.to && Math.abs(this.give) < 0.02 && Math.abs(this.bob) < 0.12 }
  /** wet: it's under water. hurry: how many times faster, for somebody who doesn't want to wait */
  step(dt: number, wet = false, hurry = 1): void {
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) this.bit(Math.min(left, 1 / 120), wet, hurry)
  }
  private bit(dt: number, wet: boolean, hurry: number): void {
    const { fast, pull, wheel } = this.o, far = this.to - this.y, was = this.v, most = pull * hurry * hurry
    // as fast as it can still stop from, and never faster than the winch runs
    const want = Math.sign(far) * Math.min(fast * hurry, Math.sqrt(2 * most * 0.8 * Math.abs(far)))
    this.v += Math.max(-most * dt, Math.min(most * dt, want - this.v)); this.y += this.v * dt
    if (Math.abs(this.to - this.y) < 0.004 || (far > 0) !== (this.to - this.y > 0)) { this.y = this.to; this.v = 0 }
    const a = (this.v - was) / dt, long = Math.max(1, wheel - this.y)
    this.bob += (-(this.give * 170) - this.bob * (wet ? 16 : 9) - (a * 0.55) / (hurry * hurry)) * dt; this.give += this.bob * dt
    if (!was && this.v) this.spin += 0.28 * Math.sign(this.v) / Math.sqrt(long) // the rope never runs quite over the middle of what hangs on it, so it starts to swing when it's moved
    this.spin += (-(G / long) * this.angle - (2 * -this.v / long) * this.spin - this.spin * (wet ? 2.2 : 0.75)) * dt; this.angle = Math.max(-0.06, Math.min(0.06, this.angle + this.spin * dt))
  }
  /** Somewhere else at once, and nothing swings. */
  put(y: number): void { this.y = this.to = y; this.v = this.angle = this.spin = this.give = this.bob = 0 }
}

/** The surface of the water, as a row of springs from x0 to x1. */
export class Surface {
  readonly high: Float32Array
  private readonly speed: Float32Array
  private clock = 0; private rest = 0
  readonly x0: number; readonly x1: number; readonly n: number
  constructor(x0: number, x1: number, n: number) { this.x0 = x0; this.x1 = x1; this.n = n; this.high = new Float32Array(n); this.speed = new Float32Array(n) }
  /** Something goes through the surface here, from a to b, this fast (down is less than 0). */
  hit(a: number, b: number, v: number): void {
    const at = (x: number): number => ((x - this.x0) / (this.x1 - this.x0)) * (this.n - 1), i0 = Math.max(0, Math.floor(at(a))), i1 = Math.min(this.n - 1, Math.ceil(at(b)))
    for (let i = i0; i <= i1; i++) this.speed[i]! += v
  }
  /** Nothing has fallen in for a while. */
  get calm(): boolean { return this.high.every((h, i) => Math.abs(h) < 0.02 && Math.abs(this.speed[i]!) < 0.02) }
  step(dt: number): void {
    this.rest = Math.min(0.1, this.rest + dt); this.clock += dt
    const { high: h, speed: v, n } = this
    for (; this.rest >= 1 / 60; this.rest -= 1 / 60) {
      for (let i = 0; i < n; i++) v[i]! += -0.012 * h[i]! - 0.03 * v[i]!
      // each one pulls at the one beside it. At the posts the water stands against wood and is thrown back
      for (let pass = 0; pass < 3; pass++) for (let i = 0; i < n; i++) { const l = h[Math.max(0, i - 1)]!, r = h[Math.min(n - 1, i + 1)]!; v[i]! += 0.09 * (l + r - 2 * h[i]!) }
      for (let i = 0; i < n; i++) h[i] = Math.max(-0.8, Math.min(0.8, h[i]! + v[i]!))
    }
  }
  /** How high the water stands at column i, with the small waves that are always there. */
  at(i: number): number { const x = i / (this.n - 1); return this.high[i]! + 0.045 * Math.sin(x * 19 - this.clock * 1.7) + 0.03 * Math.sin(x * 43 + this.clock * 2.6) }
}
