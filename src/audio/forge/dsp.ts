/**
 * The small pieces every instrument is made from: filters, decays and levels.
 * Plain arithmetic on arrays, so it runs the same in a worker, a page or a test.
 */
export type Buf = Float32Array<ArrayBuffer>

export const TAU = Math.PI * 2

export const blank = (seconds: number, rate: number): Buf =>
  new Float32Array(Math.max(2, Math.ceil(seconds * rate)))

/** What to multiply by, every sample, to be 60 dB quieter after `seconds`. */
export const fading = (seconds: number, rate: number): number => 10 ** (-3 / (Math.max(1e-4, seconds) * rate))

export const clamp = (x: number, low: number, high: number): number => Math.min(high, Math.max(low, x))

/** 0 to 1 with soft shoulders. */
export const ease = (x: number): number => {
  const c = clamp(x, 0, 1)
  return c * c * (3 - 2 * c)
}

export const mix = (a: number, b: number, x: number): number => a + (b - a) * x

/** Straight lines through [when, value] points, the shape most envelopes and sweeps are written in. */
export function path(points: readonly (readonly [number, number])[]): (t: number) => number {
  let at = 0
  return t => {
    if (at > 0 && t < points[at]![0]) at = 0
    while (at < points.length - 2 && t >= points[at + 1]![0]) at++
    const [t0, v0] = points[at]!
    const [t1, v1] = points[Math.min(at + 1, points.length - 1)]!
    return t1 <= t0 ? v1 : mix(v0, v1, clamp((t - t0) / (t1 - t0), 0, 1))
  }
}

/**
 * A two-pole filter that stays calm while its pitch is swept, which is what
 * wind, wings and swooshes need.
 */
export class Sweep {
  private s1 = 0
  private s2 = 0
  private a1 = 0
  private a2 = 0
  private a3 = 0
  private k = 1
  private readonly rate: number
  low = 0
  band = 0
  high = 0

  constructor(rate: number, hz = 1000, q = 0.7) {
    this.rate = rate
    this.tune(hz, q)
  }

  tune(hz: number, q: number): void {
    const g = Math.tan((Math.PI * clamp(hz, 5, this.rate * 0.45)) / this.rate)
    this.k = 1 / q
    this.a1 = 1 / (1 + g * (g + this.k))
    this.a2 = g * this.a1
    this.a3 = g * this.a2
  }

  /** Runs one sample; read the kind of filter you want from low, band or high. */
  run(x: number): void {
    const v3 = x - this.s2
    const v1 = this.a1 * this.s1 + this.a2 * v3
    const v2 = this.s2 + this.a2 * this.s1 + this.a3 * v3
    this.s1 = 2 * v1 - this.s1
    this.s2 = 2 * v2 - this.s2
    this.low = v2
    this.band = v1 * this.k
    this.high = x - v1 * this.k - v2
  }
}

/** Adds one ringing partial that starts from silence. Two hard things touch for a moment, not for no time at all, and without that moment a high partial begins with a step. */
export function ring(out: Buf, rate: number, hz: number, seconds: number, level: number, from = 0): void {
  if (hz >= rate * 0.47 || level === 0) return
  const r = fading(seconds, rate)
  const c = Math.cos((TAU * hz) / rate) * r
  const s = Math.sin((TAU * hz) / rate) * r
  const touch = 2e-4 * rate
  let re = level
  let im = 0
  for (let i = from; i < out.length; i++) {
    out[i]! += i - from < touch ? (im * (i - from)) / touch : im
    const next = re * c - im * s
    im = re * s + im * c
    re = next
  }
}

/** Colours a sound with a handful of resonances, the way a wooden body does. */
export function body(x: Buf, rate: number, modes: readonly (readonly [hz: number, q: number, level: number])[], dry: number): void {
  const filters = modes.map(([hz, q, level]) => ({ f: new Sweep(rate, hz, q), level }))
  for (let i = 0; i < x.length; i++) {
    const v = x[i]!
    let y = v * dry
    for (const m of filters) {
      m.f.run(v)
      y += m.f.band * m.level
    }
    x[i] = y
  }
}

export function lowpass(x: Buf, rate: number, hz: number): void {
  const a = 1 - Math.exp((-TAU * hz) / rate)
  let y = 0
  for (let i = 0; i < x.length; i++) x[i] = y += a * (x[i]! - y)
}

/** Removes everything below `hz`, and with it any offset from zero. */
export function highpass(x: Buf, rate: number, hz: number): void {
  const f = new Sweep(rate, hz, 0.707)
  for (let i = 0; i < x.length; i++) {
    f.run(x[i]!)
    x[i] = f.high
  }
}

/** Brings both ends to exact silence so nothing clicks. */
export function trimEnds(x: Buf, rate: number, inSeconds: number, outSeconds: number): void {
  const a = Math.min(x.length >> 1, Math.round(inSeconds * rate))
  const b = Math.min(x.length >> 1, Math.round(outSeconds * rate))
  for (let i = 0; i < a; i++) x[i]! *= ease(i / a)
  for (let i = 0; i < b; i++) x[x.length - 1 - i]! *= ease(i / b)
  x[0] = 0
  x[x.length - 1] = 0
}

/** Loudness as people hear it (ITU-R BS.1770 weighting), in LUFS, over part of a sound. */
export function loudness(channels: readonly Buf[], rate: number, from = 0, to = Infinity): number {
  const shelf = Math.tan((Math.PI * 1681.974450955533) / rate)
  const vh = 10 ** (3.999843853973347 / 20)
  const vb = vh ** 0.4996667741545416
  const q1 = 0.7071752369554196
  const n1 = 1 + shelf / q1 + shelf * shelf
  const b = [(vh + (vb * shelf) / q1 + shelf * shelf) / n1, (2 * (shelf * shelf - vh)) / n1, (vh - (vb * shelf) / q1 + shelf * shelf) / n1] as const
  const a = [(2 * (shelf * shelf - 1)) / n1, (1 - shelf / q1 + shelf * shelf) / n1] as const
  const cut = Math.tan((Math.PI * 38.13547087602444) / rate)
  const q2 = 0.5003270373238773
  const n2 = 1 + cut / q2 + cut * cut
  const c = [(2 * (cut * cut - 1)) / n2, (1 - cut / q2 + cut * cut) / n2] as const
  let power = 0
  for (const x of channels) {
    const first = Math.max(0, Math.floor(from * rate))
    const last = Math.min(x.length, Math.ceil(to * rate))
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, z1 = 0, z2 = 0, sum = 0
    for (let i = 0; i < last; i++) {
      const v = x[i]!
      const y = b[0] * v + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2
      const z = y - 2 * y1 + y2 - c[0] * z1 - c[1] * z2
      x2 = x1
      x1 = v
      y2 = y1
      y1 = y
      z2 = z1
      z1 = z
      if (i >= first) sum += z * z
    }
    power += sum / Math.max(1, last - first)
  }
  return -0.691 + 10 * Math.log10(power + 1e-20)
}

export function peak(channels: readonly Buf[]): number {
  let top = 0
  for (const x of channels) for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]!))
  return top
}

/**
 * Sets how loud a sound is over its first moments, so that every note of an
 * instrument, low or high, answers the same touch with the same strength.
 */
export function settle(channels: readonly Buf[], rate: number, lufs: number, seconds: number, ceiling = 0.98): void {
  const now = loudness(channels, rate, 0, seconds)
  const gain = Math.min(10 ** ((lufs - now) / 20), ceiling / (peak(channels) + 1e-9))
  for (const x of channels) for (let i = 0; i < x.length; i++) x[i]! *= gain
}
