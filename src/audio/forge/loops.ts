/**
 * Sounds that go on: bowed strings, voices, glass, sea and wind.
 *
 * Each is drawn as a spectrum and turned into a few seconds of sound that joins
 * its own beginning exactly. Giving every overtone a little width, instead of
 * one hard frequency, is what makes a single buffer sound like many players.
 */
import { dice } from '../random'
import { TAU, ease, settle, type Buf } from './dsp'

export type LoopVoice = 'strings' | 'low' | 'choir' | 'glass' | 'pipes' | 'sea' | 'wind' | 'song'

/** One bump of colour: centre, width in octaves, strength. */
type Bump = readonly [hz: number, wide: number, level: number]

interface LoopMake {
  /** strength of overtone n for a note, before the bumps */
  slope: (n: number, hz: number) => number
  bumps: readonly Bump[]
  /** how much of the sound ignores the bumps */
  plain: number
  /** how far each overtone spreads, in cents, and how much faster high ones spread */
  wide: number
  spread: number
  overtones: number
}

const odd = (n: number) => (n % 2 === 1 ? 1 : 0.45)

const makes: Record<Exclude<LoopVoice, 'sea' | 'wind'>, LoopMake> = {
  // A small group of fiddles, bows held low on the string.
  strings: {
    slope: (n, hz) => n ** -1.15 / (1 + (n * hz / 2600) ** 2),
    bumps: [[290, 0.5, 0.8], [520, 0.5, 0.7], [1150, 0.6, 0.6], [2300, 0.7, 0.35]],
    plain: 0.45, wide: 26, spread: 0.95, overtones: 26,
  },
  // One old cello for the drone, with enough overtones to be felt on a small speaker.
  low: {
    slope: (n, hz) => n ** -0.95 / (1 + (n * hz / 900) ** 2),
    bumps: [[180, 0.6, 0.6], [340, 0.6, 0.8], [620, 0.6, 0.45]],
    plain: 0.5, wide: 14, spread: 0.9, overtones: 20,
  },
  // Many people humming with their mouths nearly shut.
  choir: {
    slope: (n, hz) => n ** -0.85 / (1 + (n * hz / 3000) ** 3),
    bumps: [[340, 0.45, 1], [780, 0.35, 0.65], [2350, 0.3, 0.16], [3000, 0.3, 0.08]],
    plain: 0.05, wide: 34, spread: 0.85, overtones: 24,
  },
  // The rims of many glasses.
  glass: {
    slope: n => [0, 1, 0.24, 0.07, 0.13, 0.03, 0.05, 0.02, 0.04][n] ?? 0,
    bumps: [], plain: 1, wide: 7, spread: 0.7, overtones: 8,
  },
  // The little wooden pipes of a fairground organ.
  pipes: {
    slope: (n, hz) => (odd(n) * n ** -1.25) / (1 + (n * hz / 3200) ** 2),
    bumps: [[900, 0.6, 0.4]],
    plain: 0.85, wide: 9, spread: 0.6, overtones: 14,
  },
  // Wind in a crack of the wall: noise that has almost decided on a note.
  song: {
    slope: n => [0, 1, 0.3, 0.14, 0.05][n] ?? 0,
    bumps: [], plain: 1, wide: 95, spread: 0.6, overtones: 4,
  },
}

/** Loops last five and a half seconds, and the sea and the wind eleven: long enough not to be noticed coming round. */
const sizeOf = (voice: LoopVoice): number => (voice === 'sea' || voice === 'wind' ? 1 << 18 : 1 << 17)

export function loop(voice: LoopVoice, hz: number, rate: number): Buf[] {
  const size = sizeOf(voice)
  const half = size / 2
  const loud = new Float64Array(half)
  if (voice === 'sea' || voice === 'wind') {
    const steep = voice === 'sea' ? 0.85 : 0.5
    for (let i = 1; i < half; i++) {
      const f = (i * rate) / size
      if (f > 25) loud[i] = (100 / f) ** steep * ease((f - 25) / 40) / (1 + (f / 9000) ** 4)
    }
  } else {
    const make = makes[voice]
    for (let n = 1; n <= make.overtones; n++) {
      const f = hz * n
      if (f > rate * 0.42) break
      let level = make.plain
      for (const [at, wide, up] of make.bumps) level += up * Math.exp(-((Math.log2(f / at) / wide) ** 2))
      level *= make.slope(n, hz)
      if (level < 1e-5) continue
      const width = Math.max(0.15, (2 ** (make.wide / 1200) - 1) * hz * n ** make.spread)
      const centre = (f / rate) * size
      const across = (width / rate) * size
      const from = Math.max(1, Math.floor(centre - across * 3))
      const to = Math.min(half - 1, Math.ceil(centre + across * 3))
      // Keep the energy of an overtone the same however wide it is spread.
      const share = level / Math.sqrt(across)
      for (let i = from; i <= to; i++) loud[i]! += share * Math.exp(-(((i - centre) / across) ** 2))
    }
  }

  // Both ears at once: left in the real half of the transform, right in the imaginary half.
  const d = dice(size + voice.length * 977 + Math.round(hz * 7))
  const re = new Float64Array(size)
  const im = new Float64Array(size)
  for (let i = 1; i < half; i++) {
    const a = loud[i]!
    if (a === 0) continue
    const f = (i * rate) / size
    const left = d.next() * TAU
    // Low sound stays in the middle so it survives a single speaker; high sound opens out.
    const right = left + (d.next() * 2 - 1) * Math.PI * ease((f - 130) / 700)
    const lr = Math.cos(left) * a
    const li = Math.sin(left) * a
    const rr = Math.cos(right) * a
    const ri = Math.sin(right) * a
    re[i] = lr - ri
    im[i] = li + rr
    re[size - i] = lr + ri
    im[size - i] = rr - li
  }
  transform(re, im)
  const out = [new Float32Array(re), new Float32Array(im)]
  settle(out, rate, -18, 3, 0.9)
  return out
}

/** The usual fast Fourier transform, in place, for sizes that are powers of two. */
function transform(re: Float64Array, im: Float64Array): void {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      const r = re[i]!
      re[i] = re[j]!
      re[j] = r
      const m = im[i]!
      im[i] = im[j]!
      im[j] = m
    }
  }
  const cos = new Float64Array(n / 2)
  const sin = new Float64Array(n / 2)
  for (let i = 0; i < n / 2; i++) {
    cos[i] = Math.cos((TAU * i) / n)
    sin[i] = Math.sin((TAU * i) / n)
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2
    const step = n / size
    for (let at = 0; at < n; at += size) {
      for (let k = 0, t = 0; k < half; k++, t += step) {
        const c = cos[t]!
        const s = sin[t]!
        const a = at + k
        const b = a + half
        const xr = re[b]! * c - im[b]! * s
        const xi = re[b]! * s + im[b]! * c
        re[b] = re[a]! - xr
        im[b] = im[a]! - xi
        re[a]! += xr
        im[a]! += xi
      }
    }
  }
}
