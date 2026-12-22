/**
 * A boat that lies in the water at a rope. It has weight, so it answers late, and only to waves that are big enough for it.
 *
 * What it copies (docs/research/real/water.md): a boat of four to six metres rolls over and back in 2 to 4 seconds, always in its own
 * time, whatever the waves do. Change `beat` and it rolls slower or faster, change a rope's length and it wanders further. The rope does
 * nothing while it hangs. When it gets tight it pulls hard, and the boat turns round there faster than it does out on the slack side.
 */
import { sea } from './sea'

export interface Tie {
  /** where it is made fast on the boat: metres forward of the middle, metres to the left side, metres over the water */
  on: [number, number, number]
  /** the ring, the post or the buoy at its other end, a place in the world */
  to: [number, number, number]
  /** metres of rope */
  long: number
}

export class Afloat {
  /** metres over the middle of the sea, and how it leans: over to the left, bow up */
  y = 0; roll = 0; pitch = 0
  /** how hard each rope pulls, metres a second squared. 0: it hangs. */
  readonly pull: number[]
  /** how much the water round it is disturbed, 0 to 1 */
  stir = 0
  private vx = 0; private vz = 0; private turn = 0; private vRoll = 0; private vPitch = 0; private last = 0
  constructor(public x: number, public z: number, public yaw: number, readonly long: number, readonly wide: number, readonly beat: number, readonly ties: Tie[]) { this.pull = ties.map(() => 0); this.y = this.last = sea.height(x, z) }

  /** wx, wz: how the wind pushes, metres a second squared */
  step(dt: number, wx = 0, wz = 0): void {
    for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 60) this.one(Math.min(left, 1 / 60), wx, wz)
  }
  /** Nobody looked for a while: lie down on the water as it is now, without a jerk. */
  settle(): void { this.under(); this.y = this.last = water.mean; this.roll = water.across; this.pitch = water.along; this.vRoll = this.vPitch = this.vx = this.vz = this.turn = 0 }
  /** The water under the hull at six places. What is shorter than the boat cancels itself out here, so the boat never feels it. */
  private under(): void {
    const fx = Math.cos(this.yaw), fz = -Math.sin(this.yaw), sx = fz, sz = -fx, L = this.long * 0.36, W = this.wide * 0.42 // forward, and to the left side
    water.mean = water.across = water.along = 0
    for (const f of [-1, 0, 1]) for (const s of [-1, 1]) { const h = sea.height(this.x + fx * L * f + sx * W * s, this.z + fz * L * f + sz * W * s); water.mean += h / 6; water.across += (h * s) / (6 * W); water.along += (h * f) / (4 * L) }
  }
  private one(dt: number, wx: number, wz: number): void {
    this.under(); const fx = Math.cos(this.yaw), fz = -Math.sin(this.yaw), sx = fz, sz = -fx, { mean, across, along } = water
    const was = this.y; this.y += (mean - this.y) * (1 - Math.exp(-dt * 7))
    const w0 = (Math.PI * 2) / this.beat, w1 = w0 * 1.5
    this.vRoll += dt * (-w0 * w0 * (this.roll - across) - 2 * 0.21 * w0 * this.vRoll); this.roll += dt * this.vRoll
    this.vPitch += dt * (-w1 * w1 * (this.pitch - along) - 2 * 0.4 * w1 * this.vPitch); this.pitch += dt * this.vPitch
    // sideways it slides down every wave, the wind leans on it, and the water holds it back
    let ax = -9.81 * 0.55 * (along * fx + across * sx) + wx, az = -9.81 * 0.55 * (along * fz + across * sz) + wz, spin = 0
    const I = (this.long * this.long) / 9
    this.ties.forEach((t, i) => {
      const ox = fx * t.on[0] + sx * t.on[1], oz = fz * t.on[0] + sz * t.on[1], dx = t.to[0] - this.x - ox, dz = t.to[2] - this.z - oz, dy = t.to[1] - this.y - t.on[2], d = Math.hypot(dx, dy, dz) || 1, over = d - t.long
      this.pull[i] = 0; if (over <= 0) return
      const nx = dx / d, nz = dz / d, away = -(nx * (this.vx + this.turn * oz) + nz * (this.vz - this.turn * ox)), a = Math.min(6, Math.max(0, over * 11 + away * 1.6)); this.pull[i] = a
      ax += nx * a; az += nz * a; spin += (oz * nx * a - ox * nz * a) / I
    })
    const ahead = this.vx * fx + this.vz * fz, aside = this.vx * sx + this.vz * sz, c0 = Math.exp(-dt * 0.35), c1 = Math.exp(-dt * 1.1) // a hull goes forward easily and sideways hardly
    this.vx = fx * ahead * c0 + sx * aside * c1 + ax * dt; this.vz = fz * ahead * c0 + sz * aside * c1 + az * dt
    this.turn = (this.turn + spin * dt) * Math.exp(-dt * 0.8)
    this.x += this.vx * dt; this.z += this.vz * dt; this.yaw += this.turn * dt
    const rush = Math.abs((this.y - was) / dt - (mean - this.last) / dt) + Math.abs(this.vRoll) * this.wide * 0.5 + Math.hypot(this.vx, this.vz) * 0.6; this.last = mean
    this.stir += (Math.min(1, rush * 2.2) - this.stir) * (1 - Math.exp(-dt * 2.5))
  }
}
const water = { mean: 0, across: 0, along: 0 }
