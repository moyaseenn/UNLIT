/**
 * How loud something is to a person, the way broadcasters measure it (ITU-R
 * BS.1770): weighted like a head and an ear, in windows of 400 ms, and, over a
 * whole recording, leaving out the silences. For sound at 48 kHz.
 */

/** Seconds from one reading to the next. */
const HOP = 0.02
const WINDOW = 20

export class Ear {
  /** weighted power of every fiftieth of a second, both sides together */
  private readonly power: Float64Array

  constructor(channels: readonly Float32Array[], rate = 48_000) {
    const hop = Math.round(rate * HOP)
    this.power = new Float64Array(Math.floor(channels[0]!.length / hop))
    for (const c of channels) {
      // Two filters: a lift for the head, then a cut for the lows.
      let [x1, x2, y1, y2, z1, z2] = [0, 0, 0, 0, 0, 0]
      for (let i = 0; i < this.power.length * hop; i++) {
        const x = c[i]!
        const y = 1.53512485958697 * x - 2.69169618940638 * x1 + 1.19839281085285 * x2 + 1.69065929318241 * y1 - 0.73248077421585 * y2
        const z = y - 2 * y1 + y2 + 1.99004745483398 * z1 - 0.99007225036621 * z2
        x2 = x1
        x1 = x
        y2 = y1
        y1 = y
        z2 = z1
        z1 = z
        this.power[Math.floor(i / hop)]! += (z * z) / hop
      }
    }
  }

  /** The loudest 400 ms between two moments, in LUFS. */
  moment(from = 0, to = this.power.length * HOP): number {
    let most = 0
    for (const p of this.windows(Math.round(from / HOP), Math.min(this.power.length, Math.round(to / HOP)), 1)) most = Math.max(most, p)
    return db(most)
  }

  /** The whole of it, in LUFS. */
  whole(): number {
    const heard = [...this.windows(0, this.power.length, 5)].filter(p => db(p) > -70)
    const floor = db(mean(heard)) - 10
    return db(mean(heard.filter(p => db(p) > floor)))
  }

  private *windows(from: number, to: number, step: number): Generator<number> {
    for (let i = from; i + WINDOW <= to; i += step) {
      let sum = 0
      for (let j = i; j < i + WINDOW; j++) sum += this.power[j]!
      yield sum / WINDOW
    }
  }
}

const db = (power: number): number => -0.691 + 10 * Math.log10(power + 1e-20)
const mean = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length)
