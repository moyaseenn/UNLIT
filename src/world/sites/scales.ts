// A pair of scales with real weights in its pans (docs/research/real/scales.md). Nothing here knows how it looks.
// The beam's own weight hangs a little below the edge it lies on, and that alone brings it back: so how far it tips says how much more lies on one side.
const G = 9.81

export class Scales {
  /** how far the beam tips, in radians. More than 0: the left side is down */
  tilt = 0
  private v = 0
  /** what lies in the pans, kg */
  left = 0; right = 0
  /** each pan swings on its chains, radians. More than 0: outwards */
  readonly swing: [number, number] = [0, 0]
  private sv: [number, number] = [0, 0]
  constructor(readonly arm: number, /** kg times metres: the beam's weight times how far its middle lies below the edge */ readonly low: number, /** how hard beam and empty pans are to turn, kg m² */ readonly heavy: number, readonly chain: number) {}
  private get turning(): number { return this.heavy + (this.left + this.right) * this.arm ** 2 }
  /** where it comes to rest */
  get rest(): number { return Math.atan(((this.left - this.right) * this.arm) / this.low) }
  /** something of this weight lands in a pan at so many metres a second */
  land(side: 0 | 1, kg: number, speed: number): void {
    if (side) this.right += kg; else this.left += kg
    this.v += ((side ? -1 : 1) * kg * speed * this.arm * Math.cos(this.tilt)) / this.turning; this.sv[side] += (0.25 * kg * speed) / (5 + (side ? this.right : this.left))
  }
  take(side: 0 | 1, kg: number): void { if (side) this.right = Math.max(0, this.right - kg); else this.left = Math.max(0, this.left - kg) }
  still(): void { this.tilt = this.rest; this.v = 0; this.swing[0] = this.swing[1] = this.sv[0] = this.sv[1] = 0 }
  /** how fast it tips, radians a second */
  get speed(): number { return this.v }
  update(dt: number): void {
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n
    for (let i = 0; i < n; i++) {
      const I = this.turning, a = (G * ((this.left - this.right) * this.arm * Math.cos(this.tilt) - this.low * Math.sin(this.tilt)) - 2 * 0.32 * Math.sqrt(I * G * this.low) * this.v) / I // .32: a real one of this size would swing for a minute
      this.v += a * h; this.tilt += this.v * h
      for (const s of [0, 1] as const) { // the hook moves in and out a little while the beam tips, and the pan stays behind
        const out = -this.arm * (Math.sin(this.tilt) * a + Math.cos(this.tilt) * this.v * this.v); this.sv[s] += (-(G * Math.sin(this.swing[s]) + out) / this.chain - 0.9 * this.sv[s]) * h; this.swing[s] += this.sv[s] * h
      }
    }
  }
}
