/**
 * What a person would notice, as numbers.
 *
 * How loud something is, the way broadcasters measure it (ITU-R BS.1770):
 * weighted like a head and an ear, in windows of 400 ms, and, over a whole
 * recording, leaving out the silences. For sound at 48 kHz. And what is wrong
 * with it: clicks, steps, a push to one side.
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

export interface Wave {
  rate: number
  left: Float32Array
  right: Float32Array
}

export interface Health {
  /** share of full scale */
  dc: number
  first: number
  last: number
  top: number
  /** seconds at which something clicks */
  clicks: number[]
  broken: boolean
}

/**
 * Looks for faults that ears hear at once: a constant push to one side, a step
 * at the start or the end, and clicks.
 */
export function health({ rate, left, right }: Wave): Health {
  const n = left.length
  let dc = 0
  let top = 0
  let broken = false
  for (const c of [left, right]) {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const x = c[i]!
      if (!Number.isFinite(x)) broken = true
      sum += x
      top = Math.max(top, Math.abs(x))
    }
    dc = Math.max(dc, Math.abs(sum / n))
  }
  return { dc, first: Math.max(Math.abs(left[0]!), Math.abs(right[0]!)), last: Math.max(Math.abs(left[n - 1]!), Math.abs(right[n - 1]!)), top, clicks: clicks(rate, left, right), broken }
}

/** Below this share of full scale nobody hears one. */
const FAINT = 1e-3

/**
 * A click is one sample, or one step, that its neighbours do not explain, in a
 * place where they explain all the others. The stroke of a drum is not one:
 * what follows it is as rough as its beginning.
 */
function clicks(rate: number, ...channels: readonly Float32Array[]): number[] {
  const found: number[] = []
  const span = Math.round(rate / 1000)
  for (const c of channels) {
    const n = c.length
    const odd = new Float32Array(n)
    for (let i = 2; i < n - 2; i++) odd[i] = Math.abs(c[i]! - (4 * (c[i - 1]! + c[i + 1]!) - c[i - 2]! - c[i + 2]!) / 6)
    for (let i = 2; i < n - 2; i++) {
      const it = odd[i]!
      if (it < FAINT || it < odd[i - 1]! || it < odd[i + 1]!) continue
      const limit = it / 8
      let lonely = true
      // The three on either side take part in the same misfit.
      for (let k = 4; k <= span && lonely; k++) lonely = (odd[i - k] ?? 0) < limit && (odd[i + k] ?? 0) < limit
      if (lonely && !found.some(t => Math.abs(t - i / rate) < 2e-4)) found.push(i / rate)
    }
  }
  return found.sort((a, b) => a - b)
}
