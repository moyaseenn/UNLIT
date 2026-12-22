/**
 * How high a sound is, by autocorrelation: slide the sound along itself until
 * it fits. Sliding by many turns of the wave instead of one makes the answer as
 * many times finer, which is what telling a hundredth of a semitone takes.
 */
export interface Heard {
  hz: number
  /** cents away from what it should have been */
  cents: number
  /** how well it fits, 1 is perfectly */
  sure: number
}

/** @param from seconds into the sound, @param over how many seconds of it to compare */
export function listen(x: Float32Array, rate: number, guess: number, from: number, over: number): Heard {
  const start = Math.round(from * rate)
  const n = Math.round(over * rate)
  const turns = Math.max(1, Math.floor(0.05 * guess))
  const least = Math.floor(((turns - 0.45) * rate) / guess)
  const most = Math.ceil(((turns + 0.45) * rate) / guess)
  const fits: number[] = []
  for (let lag = least; lag <= most; lag++) {
    let both = 0
    let a = 0
    let b = 0
    for (let i = 0; i < n; i++) {
      const p = x[start + i] ?? 0
      const q = x[start + i + lag] ?? 0
      both += p * q
      a += p * p
      b += q * q
    }
    fits.push(both / Math.sqrt(a * b + 1e-30))
  }
  const best = fits.indexOf(Math.max(...fits))
  const [l, m, r] = [fits[best - 1] ?? fits[best]!, fits[best]!, fits[best + 1] ?? fits[best]!]
  // The top of the hill lies between two samples; a parabola through three points finds it.
  const bend = l - 2 * m + r
  const hz = (turns * rate) / (least + best + (bend === 0 ? 0 : (l - r) / (2 * bend)))
  return { hz, cents: 1200 * Math.log2(hz / guess), sure: m }
}
