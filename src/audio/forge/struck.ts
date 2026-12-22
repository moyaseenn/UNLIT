/**
 * Things you hit: bells, glass, wooden and metal bars, and skins.
 *
 * Each is a set of partials that ring for their own length of time, plus the
 * short noise of whatever did the hitting.
 */
import { dice, type Dice } from '../random'
import { Sweep, TAU, blank, ease, fading, highpass, lowpass, ring, settle, trimEnds, type Buf } from './dsp'

export type BarVoice = 'chime' | 'bell' | 'glass' | 'wood' | 'pipe' | 'harbour'

interface BarMake {
  /** ratio to the note, loudness, seconds it rings at 440 Hz, and how far apart its two halves beat, in Hz */
  parts: readonly (readonly [ratio: number, level: number, rings: number, beat?: number])[]
  /** higher bars ring shorter */
  shorter: number
  /** the knock: how loud, and how bright */
  knock: number
  knockHz: number
  /** seconds before it is at full strength; a soft mallet is slow */
  soft: number
  longest: number
}

const bars: Record<BarVoice, BarMake> = {
  // The comb of a music box: nearly a pure note with a tiny bright tick.
  chime: {
    parts: [[1, 1, 1.7, 0.35], [2, 0.1, 0.8], [3, 0.12, 0.5], [6.27, 0.12, 0.14], [11.2, 0.03, 0.06]],
    shorter: 0.55, knock: 0.05, knockHz: 5200, soft: 0.0015, longest: 2.2,
  },
  // A hand bell: the note, its twelfth, and air.
  bell: {
    parts: [[0.5, 0.12, 2.4], [1, 1, 2.6, 0.6], [2, 0.32, 1.7, 0.9], [3, 0.42, 1.1, 1.1], [4.2, 0.16, 0.7], [5.4, 0.1, 0.45], [6.8, 0.06, 0.3]],
    shorter: 0.5, knock: 0.04, knockHz: 4200, soft: 0.001, longest: 3.2,
  },
  // A wet finger's worth of glass: slow to speak, two nearly equal tones per partial.
  glass: {
    parts: [[1, 1, 3.4, 0.9], [2.32, 0.2, 1.9, 1.3], [4.25, 0.09, 1.0, 1.9], [6.63, 0.035, 0.5]],
    shorter: 0.4, knock: 0.015, knockHz: 6500, soft: 0.009, longest: 3.6,
  },
  // Hollow root wood, struck with something soft.
  wood: {
    parts: [[1, 1, 0.75], [3.98, 0.22, 0.2], [9.7, 0.05, 0.06]],
    shorter: 0.6, knock: 0.12, knockHz: 700, soft: 0.002, longest: 1.2,
  },
  // A length of pipe on a hook. Its strong partials sit at 2, 3 and 4 so the ear hears the note below them.
  pipe: {
    parts: [[1, 0.35, 0.9], [2, 0.8, 1.1, 0.7], [3, 0.6, 0.8, 1.0], [4.17, 0.34, 0.55], [5.43, 0.16, 0.3], [6.8, 0.08, 0.18]],
    shorter: 0.55, knock: 0.08, knockHz: 3600, soft: 0.0008, longest: 1.8,
  },
  // The big one on the breakwater. The third partial is filled in by the mode, so it never argues with the music.
  harbour: {
    parts: [[0.5, 0.55, 6.5, 0.25], [1, 0.8, 4.6, 0.4], [1.5, 0.28, 2.6], [2, 0.75, 2.8, 0.6], [2.67, 0.2, 1.5], [3, 0.26, 1.3], [4.1, 0.2, 0.9], [5.4, 0.1, 0.5]],
    shorter: 0.45, knock: 0.05, knockHz: 1500, soft: 0.0025, longest: 5.5,
  },
}

/** @param third ratio of the mode's third to its first note; only the harbour bell has one */
export function bar(voice: BarVoice, hz: number, third: number, rate: number): Buf[] {
  const make = bars[voice]
  const scale = (440 / hz) ** make.shorter
  const lasts = Math.min(make.longest, make.parts.reduce((most, p) => Math.max(most, p[2]), 0) * scale * 1.1)
  const out = blank(lasts, rate)
  const parts = voice === 'harbour' ? [...make.parts, [third, 0.4, 3.0, 0.5] as const] : make.parts
  for (const [ratio, level, rings, beat] of parts) {
    const at = hz * ratio
    if (beat) {
      ring(out, rate, at - beat / 2, rings * scale, level * 0.55)
      ring(out, rate, at + beat / 2, rings * scale * 0.93, level * 0.45)
    } else ring(out, rate, at, rings * scale, level)
  }
  const soft = Math.round(make.soft * rate)
  for (let i = 0; i < soft; i++) out[i]! *= ease(i / soft)
  knock(out, rate, make.knockHz, 0.006, make.knock * 6, dice(Math.round(hz)))
  highpass(out, rate, 40)
  trimEnds(out, rate, 0.0006, lasts * 0.25)
  settle([out], rate, -18, Math.min(0.4, lasts * 0.7))
  return [out]
}

/** A short burst of noise around one pitch. */
function knock(out: Buf, rate: number, hz: number, seconds: number, level: number, d: Dice, from = 0): void {
  const f = new Sweep(rate, hz, 1.1)
  const r = fading(seconds * 3, rate)
  let e = level
  const last = Math.min(out.length, from + Math.ceil(seconds * 5 * rate))
  for (let i = from; i < last; i++) {
    f.run(d.next() * 2 - 1)
    out[i]! += f.band * e * Math.min(1, (i - from) / 12)
    e *= r
  }
}

export type SkinVoice =
  | 'frame' | 'frameEdge'
  | 'doum' | 'tek' | 'ka' | 'slap'
  | 'riq' | 'zill'
  | 'tick' | 'tock' | 'clank' | 'steam'

/** Where a round skin rings when struck: ratios of the first few modes of a drum head. */
const HEAD = [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.6] as const

/**
 * @param hz the pitch of the open stroke; strokes near the rim follow it
 * @param take there are several takes of each stroke, so a roll never sounds like a machine
 */
export function skin(voice: SkinVoice, hz: number, take: number, rate: number): Buf[] {
  const d = dice(take * 104729 + voice.length * 31 + Math.round(hz))
  const sway = 1 + d.near(0.012)
  const f = hz * sway
  let out: Buf
  let level = -18
  switch (voice) {
    // A wide frame drum, struck by the thumb: low, round, with a breath of gut buzz.
    case 'frame': {
      out = blank(1.1, rate)
      drop(out, rate, f, 0.35, 0.018, 0.62, 1)
      ring(out, rate, f * HEAD[1], 0.3, 0.18)
      ring(out, rate, f * HEAD[3], 0.24, 0.26)
      ring(out, rate, f * HEAD[7], 0.12, 0.12)
      knock(out, rate, 420, 0.012, 1.6, d)
      buzz(out, rate, f, 0.35, 0.1, d)
      drive(out, 1.7)
      lowpass(out, rate, 2600)
      break
    }
    case 'frameEdge': {
      out = blank(0.32, rate)
      for (let i = 1; i < 8; i++) ring(out, rate, f * 2.3 * HEAD[i]!, 0.16 - i * 0.012, 0.32 / i)
      knock(out, rate, 1900, 0.006, 2.2, d)
      lowpass(out, rate, 5200)
      break
    }
    // The goblet drum: a tighter, deeper push from the middle of the skin.
    case 'doum': {
      out = blank(0.75, rate)
      drop(out, rate, f * 1.5, 0.55, 0.014, 0.4, 1)
      ring(out, rate, f * 1.5 * HEAD[3], 0.13, 0.3)
      ring(out, rate, f * 1.5 * HEAD[7], 0.07, 0.14)
      knock(out, rate, 650, 0.007, 1.8, d)
      drive(out, 1.8)
      lowpass(out, rate, 3800)
      break
    }
    case 'tek': {
      out = blank(0.26, rate)
      const base = f * 5.1
      for (const [r, l, s] of [[1, 0.7, 0.12], [1.59, 0.55, 0.1], [2.14, 0.6, 0.08], [2.92, 0.4, 0.06], [4.1, 0.25, 0.045]] as const)
        ring(out, rate, base * r, s, l)
      knock(out, rate, 3400, 0.0035, 3.2, d)
      lowpass(out, rate, 8500)
      break
    }
    case 'ka': {
      out = blank(0.2, rate)
      const base = f * 4.3
      for (const [r, l, s] of [[1, 0.6, 0.08], [1.59, 0.45, 0.06], [2.3, 0.4, 0.05], [3.2, 0.2, 0.035]] as const)
        ring(out, rate, base * r, s, l)
      knock(out, rate, 2300, 0.0045, 2.6, d)
      lowpass(out, rate, 5200)
      break
    }
    case 'slap': {
      out = blank(0.3, rate)
      drop(out, rate, f * 3.4, 0.2, 0.01, 0.07, 0.7)
      for (let i = 2; i < 8; i++) ring(out, rate, f * 3.4 * HEAD[i]!, 0.07, 0.3 / i)
      knock(out, rate, 1700, 0.011, 3.4, d)
      lowpass(out, rate, 6500)
      break
    }
    // Small brass jingles set in a rim.
    case 'riq':
    case 'zill': {
      const long = voice === 'zill'
      out = blank(long ? 0.9 : 0.24, rate)
      for (let i = 0; i < (long ? 7 : 14); i++) {
        const at = long ? 2350 * (1 + i * 0.83) * (1 + d.near(0.02)) : d.between(4200, 11500)
        ring(out, rate, at, long ? 0.6 / (1 + i * 0.4) : d.between(0.05, 0.16), 0.5 / (1 + (long ? i * 0.7 : 0)))
      }
      knock(out, rate, 7800, long ? 0.004 : 0.012, long ? 1.2 : 3, d)
      highpass(out, rate, long ? 1800 : 3500)
      level = -20
      break
    }
    // Clockwork: a pallet falling on a tooth, one way and then the other.
    case 'tick':
    case 'tock': {
      out = blank(0.14, rate)
      const base = voice === 'tick' ? 1480 : 1040
      for (const [r, l, s] of [[1, 0.8, 0.05], [1.71, 0.5, 0.032], [2.63, 0.35, 0.02], [4.4, 0.18, 0.012]] as const)
        ring(out, rate, base * sway * r, s, l)
      knock(out, rate, base * 2.6, 0.0016, 2.4, d)
      lowpass(out, rate, 7000)
      // A clock beats evenly: soft enough that no take of it is held back by its own peak.
      level = -23.5
      break
    }
    // Two gears meeting: short iron, tuned a little by the size of the wheel.
    case 'clank': {
      out = blank(0.55, rate)
      for (const [r, l, s] of [[2, 0.5, 0.35], [3.01, 0.55, 0.26], [4.37, 0.4, 0.2], [6.1, 0.3, 0.13], [8.9, 0.18, 0.08]] as const)
        ring(out, rate, hz * r, s, l)
      knock(out, rate, 2600, 0.004, 2.6, d)
      break
    }
    case 'steam': {
      out = blank(0.5, rate)
      const s = new Sweep(rate, 3200, 0.8)
      for (let i = 0; i < out.length; i++) {
        const t = i / rate
        if ((i & 15) === 0) s.tune(4200 - 3400 * Math.min(1, t / 0.4), 0.8)
        s.run(d.next() * 2 - 1)
        out[i] = s.band * ease(t / 0.035) * Math.exp(-t * 9)
      }
      level = -22
      break
    }
  }
  highpass(out, rate, 34)
  trimEnds(out, rate, 0.0005, (out.length / rate) * 0.3)
  settle([out], rate, level, 0.15, 0.95)
  return [out]
}

/** A tone that falls into place, the way a struck skin does as it goes slack. */
function drop(out: Buf, rate: number, hz: number, bend: number, slide: number, rings: number, level: number): void {
  const r = fading(rings, rate)
  let e = level
  let p = 0
  for (let i = 0; i < out.length; i++) {
    p += (hz * (1 + bend * Math.exp(-i / (slide * rate)))) / rate
    out[i]! += Math.sin(TAU * p) * e * Math.min(1, i / (rate * 0.0012))
    e *= r
  }
}

/** Gut strings lying on the back of the skin, rattling while it moves. */
function buzz(out: Buf, rate: number, hz: number, seconds: number, level: number, d: Dice): void {
  const f = new Sweep(rate, 1500, 0.9)
  const r = fading(seconds, rate)
  let e = level
  for (let i = 0; i < out.length; i++) {
    const moving = Math.max(0, Math.sin((TAU * hz * i) / rate)) ** 3
    f.run((d.next() * 2 - 1) * moving)
    out[i]! += f.band * e * Math.min(1, i / (rate * 0.006))
    e *= r
  }
}

/** Soft overload. It gives low drums the overtones that small speakers can play. */
function drive(x: Buf, amount: number): void {
  const full = Math.tanh(amount)
  for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]! * amount) / full
}

