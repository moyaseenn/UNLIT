/**
 * The places the music sounds in, as the echo of one hand clap.
 *
 * Stone keeps low sound longer than high sound, so the tail is noise split into
 * four bands that each die at their own speed, after a few separate first
 * reflections off the nearest walls. Only the first second is drawn here; the
 * rest of a long tail is carried on by the desk, which is far cheaper than
 * folding every note into five seconds of noise.
 */
import { dice } from '../random'
import { Sweep, blank, ease, fading, type Buf } from './dsp'

export type RoomName = 'alley' | 'well' | 'foundry' | 'fair' | 'sky' | 'summit'

export interface RoomMake {
  /** seconds for the middle of the sound to die away */
  lasts: number
  /** the same for deep, bright and very bright sound, as a share of `lasts` */
  deep: number
  bright: number
  glint: number
  /** how strongly the drawn part is handed on to the tail that carries it further */
  carry: number
  /** seconds before anything comes back, and before the tail is full */
  before: number
  bloom: number
  /** first reflections: seconds, strength, side */
  walls: readonly (readonly [at: number, level: number, side: number])[]
}

/** The longest echo that is folded in sample by sample. */
export const DRAWN = 0.95

export const rooms: Record<RoomName, RoomMake> = {
  alley: {
    lasts: 1.9, deep: 1.05, bright: 0.62, glint: 0.32, carry: 0.78, before: 0.011, bloom: 0.02,
    walls: [[0.013, 0.5, -0.7], [0.021, 0.42, 0.8], [0.034, 0.3, -0.3], [0.047, 0.26, 0.5], [0.071, 0.18, -0.8]],
  },
  well: {
    lasts: 4.4, deep: 1.25, bright: 0.45, glint: 0.18, carry: 0.8, before: 0.032, bloom: 0.09,
    walls: [[0.041, 0.36, 0.9], [0.083, 0.34, -0.9], [0.129, 0.28, 0.6], [0.187, 0.22, -0.5], [0.262, 0.16, 0.3]],
  },
  foundry: {
    lasts: 2.1, deep: 0.85, bright: 0.85, glint: 0.5, carry: 0.76, before: 0.016, bloom: 0.03,
    walls: [[0.018, 0.5, 0.8], [0.027, 0.46, -0.8], [0.039, 0.4, 0.4], [0.052, 0.36, -0.4], [0.066, 0.28, 0.9], [0.081, 0.24, -0.9]],
  },
  fair: {
    lasts: 1.25, deep: 0.9, bright: 0.6, glint: 0.3, carry: 0.62, before: 0.014, bloom: 0.025,
    walls: [[0.019, 0.36, -0.9], [0.043, 0.3, 0.9], [0.088, 0.2, -0.4]],
  },
  sky: {
    lasts: 5.2, deep: 0.8, bright: 0.8, glint: 0.45, carry: 0.56, before: 0.04, bloom: 0.22,
    walls: [[0.055, 0.14, -0.9], [0.097, 0.12, 0.9]],
  },
  summit: {
    lasts: 2.9, deep: 1, bright: 0.7, glint: 0.38, carry: 0.74, before: 0.02, bloom: 0.05,
    walls: [[0.024, 0.32, 0.7], [0.049, 0.28, -0.7], [0.09, 0.2, 0.2]],
  },
}

export function room(name: RoomName, rate: number): Buf[] {
  const make = rooms[name]
  const seconds = DRAWN
  const sides = [0, 1].map(ear => {
    const out = blank(seconds, rate)
    const d = dice(name.length * 100 + ear * 7 + 3)
    const low = new Sweep(rate, 260, 0.6)
    const mid = new Sweep(rate, 1900, 0.6)
    const high = new Sweep(rate, 5600, 0.6)
    const falls = [make.deep, 1, make.bright, make.glint].map(share => fading(make.lasts * share, rate))
    const now = [1, 1, 1, 1]
    const from = Math.round(make.before * rate)
    for (let i = from; i < out.length; i++) {
      const x = d.next() * 2 - 1
      // Each band is what the one below it left over, so the four of them add up to exactly the noise that went in.
      low.run(x)
      const above = x - low.low
      mid.run(above)
      const top = above - mid.low
      high.run(top)
      const grown = 1 - Math.exp(-(i - from) / (make.bloom * rate))
      out[i] = (low.low * now[0]! + mid.low * now[1]! + high.low * now[2]! + (top - high.low) * 0.7 * now[3]!) * grown
      for (let b = 0; b < 4; b++) now[b]! *= falls[b]!
    }
    return out
  })
  // The tail is measured first, so the walls sit at a known strength against it.
  let energy = 0
  for (const x of sides) for (let i = 0; i < x.length; i++) energy += x[i]! ** 2
  const gain = 1 / Math.sqrt(energy / 2)
  sides.forEach((x, ear) => {
    for (let i = 0; i < x.length; i++) x[i]! *= gain
    for (const [at, level, side] of make.walls) {
      const near = ear === 0 ? (1 - side) / 2 : (1 + side) / 2
      const centre = Math.round(at * rate * (1 + ear * 0.013))
      // A wall is not a mirror: the reflection is a few samples wide.
      for (let k = -6; k <= 6; k++) x[centre + k]! += level * (0.25 + 0.75 * near) * 0.16 * (1 - Math.abs(k) / 7)
    }
    // It lets go over the last half, while the carried tail comes up underneath.
    const fade = Math.round(x.length * 0.5)
    for (let i = 0; i < fade; i++) x[x.length - 1 - i]! *= ease(i / fade)
  })
  return sides
}
