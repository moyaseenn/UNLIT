/**
 * A ship under way. It has weight, so it answers late: the rudder goes over, nothing seems to happen, then the stern swings out,
 * it leans, it gets slower, and only then it really goes somewhere else.
 *
 * What it copies (docs/research/real/deeds.md): a small steamer of 20 metres. It turns by the steersman's rule T r' + r = K rudder, in a
 * circle of about three times its own length. It turns round a point a quarter behind its bow, so its middle slides outwards. Pushing all that water
 * sideways costs it a third of its speed. The rudder sits low, so first it leans into the turn, and then its own weight throws it over to the outside.
 *
 * yaw 0 looks along +x and grows to its left (seen from above, z to the reader), like everything in the world: forward is (cos yaw, -sin yaw).
 */
import { sea } from './sea'

const G = 9.81
/** The tightest circle in lengths of the ship is 2 / (TURN · rudder), and it takes LATE lengths of way until it is in it. */
const TURN = 1.05, LATE = 0.72
/** the point it turns round, in lengths in front of its middle */
const PIVOT = 0.22
/** hard over, and how fast the wheel gets it there, radians and radians a second */
export const HARD = (35 * Math.PI) / 180
const WHEEL = (9 * Math.PI) / 180

export class Ship {
  /** forwards, metres a second */
  speed: number
  /** how far the rudder is over. More than 0: to the right. */
  rudder = 0
  /** how it leans (right side down is more than 0), how its bow stands, and how high it floats */
  roll = 0; pitch = 0; y = 0
  /** radians a second. More than 0: to the right. */
  turn = 0
  private vRoll = 0; private vPitch = 0
  constructor(public x: number, public z: number, public yaw: number, readonly long: number, readonly wide: number, readonly full: number) { this.speed = full; this.settle() }

  /** how fast it slides sideways, to its left when it turns right */
  get slide(): number { return PIVOT * this.long * this.turn }
  settle(): void { this.under(); this.y = water.mean; this.roll = -water.across * 0.5; this.pitch = water.along * 0.5; this.vRoll = this.vPitch = 0 }

  /** order: where the rudder should go, radians, to the right is more than 0. power: 0 the engine stands, 1 full ahead. */
  step(dt: number, order: number, power = 1): void { for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 60) this.one(Math.min(left, 1 / 60), order, power) }
  private one(dt: number, order: number, power: number): void {
    const U = Math.max(0.2, this.speed), L = this.long
    this.rudder += Math.max(-WHEEL * dt, Math.min(WHEEL * dt, Math.max(-HARD, Math.min(HARD, order)) - this.rudder))
    // T r' + r = K rudder
    this.turn += (dt / ((LATE * L) / U)) * (((TURN * U) / L) * this.rudder - this.turn)
    // the engine pushes, the water holds, and to swing its own weight round costs way
    const q = this.speed / this.full; this.speed += dt * (0.14 * (power - q * Math.abs(q)) - 1.8 * Math.abs(this.slide * this.turn))
    this.yaw -= this.turn * dt
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), out = this.slide // out: to its left
    this.x += (c * this.speed - s * out) * dt; this.z += (-s * this.speed - c * out) * dt
    // it leans: in while only the rudder pulls, out as soon as it really turns
    this.under()
    const low = 0.42, want = -(this.speed * this.turn * 1.15) / (G * low) + 0.020 * (this.rudder / HARD) * q * q / low - water.across * 0.55, w = (2 * Math.PI * Math.sqrt(low)) / (0.78 * this.wide)
    this.vRoll += dt * (w * w * (want - this.roll) - 2 * 0.16 * w * this.vRoll); this.roll += dt * this.vRoll
    this.vPitch += dt * (4 * (water.along * 0.6 - this.pitch) - 1.6 * this.vPitch); this.pitch += dt * this.vPitch
    this.y += (water.mean * 0.7 - this.y) * (1 - Math.exp(-dt * 2.5))
  }
  /** The water at ten places under the hull. Waves shorter than the ship cancel themselves out. */
  private under(): void {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), L = this.long * 0.4, W = this.wide * 0.4
    water.mean = water.across = water.along = 0
    for (const f of [-1, -0.5, 0, 0.5, 1]) for (const q of [-1, 1]) { const h = sea.height(this.x + c * L * f - s * W * q, this.z - s * L * f - c * W * q); water.mean += h / 10; water.across += (h * q) / (10 * W); water.along += (h * f) / (5 * L) }
  }
}
const water = { mean: 0, across: 0, along: 0 }
