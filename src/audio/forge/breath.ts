/**
 * Long-breathed instruments: ney, duduk, clarinet and bowed fiddle.
 *
 * A whole phrase is made in one go. The pitch is a single line that leans from
 * note to note, the player warms into each long note with a slow shake, and the
 * air is never perfectly even. That continuity is what a chain of separate
 * notes can never fake.
 */
import { dice } from '../random'
import { Sweep, TAU, blank, clamp, ease, highpass, loudness, mix, trimEnds, type Buf } from './dsp'

export type LineVoice = 'ney' | 'duduk' | 'clarinet' | 'bow' | 'horn' | 'voice'

export interface LineNote {
  /** seconds from the start of the phrase */
  at: number
  lasts: number
  hz: number
  /** 0 to 1 */
  loud: number
  /** lean into this note from the one before, slowly enough to hear */
  slide?: boolean
}

interface LineMake {
  /** strength of overtone n at f Hz, for a soft and for a full breath */
  tone: (n: number, f: number, full: number) => number
  overtones: number
  /** how much air is in the sound, and how tightly it hugs the note */
  air: number
  airQ: number
  starts: number
  stops: number
  /** the shake: cents, times a second, seconds before it begins */
  shake: readonly [cents: number, rate: number, wait: number]
  /** cents below the first note that a phrase begins */
  scoop: number
  glide: number
}

const bump = (f: number, at: number, wide: number) => Math.exp(-((Math.log2(f / at) / wide) ** 2))

const makes: Record<LineVoice, LineMake> = {
  // A reed blown across its rim. Half of it is air.
  ney: {
    tone: (n, _f, full) => ([0, 1, 0.42, 0.2, 0.07, 0.04, 0.015][n] ?? 0) * full ** ((n - 1) * 0.7),
    overtones: 6, air: 0.34, airQ: 5, starts: 0.075, stops: 0.11, shake: [17, 4.9, 0.32], scoop: 55, glide: 0.06,
  },
  // A soft double reed, low and close to a human voice.
  duduk: {
    tone: (n, f, full) => (n ** -0.7 * (0.12 + bump(f, 420, 0.8) + 0.5 * bump(f, 1050, 0.5))) * full ** ((n - 1) * 0.16),
    overtones: 14, air: 0.09, airQ: 3, starts: 0.09, stops: 0.13, shake: [21, 5.1, 0.4], scoop: 70, glide: 0.085,
  },
  // Hollow, quick and a little sly: the odd overtones do the talking.
  clarinet: {
    tone: (n, f, full) => ((n % 2 ? 1 : 0.1 + n * 0.02) * n ** -0.95 * full ** ((n - 1) * 0.13)) / (1 + (f / 3400) ** 4),
    overtones: 13, air: 0.045, airQ: 3, starts: 0.035, stops: 0.07, shake: [9, 5.4, 0.45], scoop: 30, glide: 0.045,
  },
  // A small fiddle held on the knee.
  bow: {
    tone: (n, f, full) => (n ** -0.9 * (0.25 + 0.8 * bump(f, 300, 0.5) + 0.9 * bump(f, 760, 0.45) + 0.5 * bump(f, 1500, 0.5) + 0.3 * bump(f, 2800, 0.5)) * full ** ((n - 1) * 0.07)) / (1 + (f / 5200) ** 4),
    overtones: 20, air: 0.06, airQ: 1.2, starts: 0.1, stops: 0.14, shake: [15, 5.6, 0.28], scoop: 25, glide: 0.06,
  },
  // Steam through a brass throat, a long way off.
  horn: {
    tone: (n, f, full) => (n ** -0.55 * (0.2 + bump(f, 330, 0.9)) * full ** ((n - 1) * 0.1)) / (1 + (f / 1300) ** 3),
    overtones: 16, air: 0.05, airQ: 2, starts: 0.16, stops: 0.35, shake: [3, 3.1, 0.3], scoop: 45, glide: 0.12,
  },
  // A hum that opens into an "ah" as it grows.
  voice: {
    tone: (n, f, full) => (n ** -0.8 * (0.02 + bump(f, mix(330, 620, full), 0.42) + 0.6 * bump(f, mix(800, 1120, full), 0.32) + 0.12 * bump(f, 2600, 0.3))),
    overtones: 18, air: 0.05, airQ: 3, starts: 0.16, stops: 0.3, shake: [16, 5.0, 0.35], scoop: 60, glide: 0.14,
  },
}

/** Samples between two points of the slow-moving parts: pitch, loudness, colour. */
const STEP = 48
const TABLE = 2048

const sines = Float32Array.from({ length: TABLE }, (_, i) => Math.sin((TAU * i) / TABLE))

/** One round of the waveform, for one note at one strength. The extra point at the end saves a wrap. */
function wave(make: LineMake, hz: number, full: number, rate: number): Float32Array {
  const out = new Float32Array(TABLE + 1)
  for (let n = 1; n <= make.overtones; n++) {
    const f = n * hz
    if (f > rate * 0.42) break
    const level = make.tone(n, f, full)
    // Turning each overtone a different way keeps the wave from piling into a spike.
    const turn = (n * n * 211) % TABLE
    for (let i = 0; i < TABLE; i++) out[i]! += level * sines[(n * i + turn) % TABLE]!
  }
  out[TABLE] = out[0]!
  return out
}

export function line(voice: LineVoice, notes: readonly LineNote[], rate: number): Buf[] {
  const make = makes[voice]
  const last = notes.at(-1)!
  const seconds = last.at + last.lasts + make.stops * 2.5
  const out = blank(seconds, rate)
  const d = dice(notes.length * 131 + Math.round(last.hz * 13 + seconds * 1000))
  const steps = Math.ceil(out.length / STEP) + 2
  const cents = new Float32Array(steps)
  const loud = new Float32Array(steps)
  const puff = new Float32Array(steps)
  const slow = { drift: 0, sway: 0 }
  const shakeAt = d.next()

  // Where each note stands, measured in cents from the first, with the leans between them.
  const base = notes[0]!.hz
  const height = notes.map(n => 1200 * Math.log2(n.hz / base))
  const tied = notes.map((n, i) => {
    const before = notes[i - 1]
    return before !== undefined && n.at - (before.at + before.lasts) < 0.05
  })
  let now = 0
  let phase = shakeAt
  let level = 0
  for (let s = 0; s < steps; s++) {
    const t = (s * STEP) / rate
    while (now < notes.length - 1 && t >= notes[now + 1]!.at - leanFor(make, notes[now + 1]!) * 0.45) now++
    const n = notes[now]!
    const into = t - n.at
    let c = height[now]!
    const lean = leanFor(make, n)
    if (tied[now]) c = mix(height[now - 1]!, c, ease((into + lean * 0.45) / lean))
    else c -= make.scoop * (0.6 + 0.4 * n.loud) * (1 - ease(into / 0.09))
    // The hand and the breath are never quite still.
    slow.drift = slow.drift * 0.995 + (d.next() - 0.5) * 0.9
    slow.sway = slow.sway * 0.99 + (d.next() - 0.5) * 0.02
    const [deep, speed, wait] = make.shake
    const warm = ease((into - wait) / 0.5) * ease((n.lasts - into) / 0.12 + 0.4)
    phase += ((speed + slow.drift * 0.12) * STEP) / rate
    const shake = Math.sin(TAU * phase)
    cents[s] = c + slow.drift + shake * deep * warm
    // A long note swells and settles; a tied one only breathes in between.
    const arc = 0.86 + 0.14 * Math.sin(Math.PI * clamp(into / Math.max(0.2, n.lasts), 0, 1))
    let want = into < 0 && !tied[now] ? 0 : n.loud * arc * (1 + shake * 0.07 * warm + slow.sway)
    const ends = n.at + n.lasts
    const next = notes[now + 1]
    if (t > ends && !(next && tied[now + 1])) want = 0
    if (tied[now] && into > -0.02 && into < 0.035 && !n.slide) want *= 0.72
    const speedOf = want > level ? make.starts : make.stops
    level += (want - level) * (1 - Math.exp((-STEP / rate) / (speedOf / 2.6)))
    loud[s] = level
    puff[s] = tied[now] ? 0.15 : Math.exp(-Math.max(0, into) / 0.07) * (into > -0.02 ? 1 : 0)
  }

  // Each note has its own pair of waveforms, soft and full, and hands over to the next.
  const soft = notes.map(n => wave(make, n.hz, 0.35, rate))
  const full = notes.map(n => wave(make, n.hz, 1, rate))
  const near = new Sweep(rate, base, make.airQ)
  const above = new Sweep(rate, base * 2, make.airQ)
  let turn = 0
  now = 0
  for (let i = 0; i < out.length; i++) {
    const s = Math.floor(i / STEP)
    const x = (i % STEP) / STEP
    const hz = base * 2 ** (mix(cents[s]!, cents[s + 1]!, x) / 1200)
    const l = mix(loud[s]!, loud[s + 1]!, x)
    const t = i / rate
    while (now < notes.length - 1 && t >= notes[now + 1]!.at - 0.02) now++
    turn += hz / rate
    turn -= Math.floor(turn)
    const p = turn * TABLE
    const j = Math.floor(p)
    const f = p - j
    const strong = clamp((l - 0.35) / 0.65, 0, 1)
    const read = (k: number) => {
      const a = soft[k]!
      const b = full[k]!
      return mix(a[j]! + (a[j + 1]! - a[j]!) * f, b[j]! + (b[j + 1]! - b[j]!) * f, strong)
    }
    const handed = tied[now] ? ease((t - notes[now]!.at + 0.02) / 0.05) : 1
    let y = handed < 1 ? mix(read(now - 1), read(now), handed) : read(now)
    if (i % STEP === 0) {
      near.tune(hz, make.airQ)
      above.tune(hz * 2.02, make.airQ)
    }
    const hiss = d.next() * 2 - 1
    near.run(hiss)
    above.run(hiss)
    const air = near.band * 1.5 + above.band * 1.1 + above.high * 0.1
    y += air * make.air * (0.55 + 2.4 * mix(puff[s]!, puff[s + 1]!, x))
    out[i] = y * l
  }
  highpass(out, rate, Math.min(90, base * 0.5))
  trimEnds(out, rate, 0.002, make.stops * 0.8)

  // Rests should not make the player louder, so only sounding time is weighed.
  const sounding = notes.reduce((sum, n) => sum + n.lasts, 0) / seconds
  const typical = notes.reduce((sum, n) => sum + n.loud, 0) / notes.length
  const wish = -18 + 20 * Math.log10(typical) + 10 * Math.log10(Math.min(1, sounding))
  const gain = 10 ** ((wish - loudness([out], rate)) / 20)
  for (let i = 0; i < out.length; i++) out[i]! *= gain
  return [out]
}

const leanFor = (make: LineMake, n: LineNote) => (n.slide ? Math.min(0.2, n.lasts * 0.6) : Math.min(make.glide, n.lasts * 0.5))

