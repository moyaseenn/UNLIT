/**
 * Plucked strings by physical modelling (Karplus-Strong, extended).
 *
 * A pluck is a short push that runs round and round a loop exactly one note
 * long. Each trip loses a little, and loses the bright part faster, which is
 * what a real string does. Oud and qanun strings come in pairs and threes tuned
 * a hair apart, so every note here is two or three strings and a wooden body.
 */
import { dice } from '../random'
import { TAU, blank, body, fading, highpass, lowpass, ring, settle, trimEnds, type Buf } from './dsp'

export type PluckVoice = 'oud' | 'qanun' | 'low' | 'lyre' | 'pizz' | 'felt'

interface StringMake {
  /** one course: cents away from the note, seconds late, loudness, and where along the string it is plucked */
  course: readonly (readonly [cents: number, late: number, level: number, place: number])[]
  /** seconds a 220 Hz note takes to die away, and how much shorter higher notes are */
  rings: number
  shorter: number
  /** seconds the sound at 3 kHz takes to die away */
  bright: number
  /** how long the finger or plectrum touches the string, in milliseconds; short is sharp */
  touch: number
  /** the scratch of the plectrum, 0 to 1 */
  scratch: number
  wood: readonly (readonly [hz: number, q: number, level: number])[]
  dry: number
  top: number
  longest: number
}

const makes: Record<PluckVoice, StringMake> = {
  // Short neck, round back, gut pairs, a long soft plectrum: dark, close and woody.
  oud: {
    course: [[-1.1, 0, 1, 0.14], [1.2, 0.0009, 0.6, 0.16]],
    rings: 2.1, shorter: 0.55, bright: 0.36, touch: 0.4, scratch: 0.16,
    wood: [[112, 6, 0.5], [205, 7, 0.75], [312, 8, 0.55], [470, 7, 0.5], [760, 6, 0.32], [1250, 5, 0.2]],
    dry: 0.6, top: 6800, longest: 2.8,
  },
  // Three thin strings over fish skin, struck by a metal pick: bright and silvery.
  qanun: {
    course: [[0, 0, 1, 0.1], [1.7, 0.00025, 0.75, 0.11], [-1.5, 0.0005, 0.7, 0.12]],
    rings: 3.1, shorter: 0.5, bright: 0.66, touch: 0.2, scratch: 0.1,
    wood: [[390, 4, 0.35], [640, 4, 0.4], [980, 3.5, 0.35], [1650, 3, 0.3], [2700, 3, 0.2]],
    dry: 0.7, top: 9000, longest: 3.2,
  },
  // The lowest course, played with the thumb. Overtones keep it audible on small speakers.
  low: {
    course: [[-0.6, 0, 1, 0.2], [0.7, 0.0008, 0.6, 0.22]],
    rings: 2.0, shorter: 0.6, bright: 0.17, touch: 0.95, scratch: 0.14,
    wood: [[98, 4, 0.6], [180, 5, 0.6], [290, 6, 0.6], [520, 5, 0.3]],
    dry: 0.6, top: 2600, longest: 2.4,
  },
  // Bare fingertips on long strings: no edge at all.
  lyre: {
    course: [[-0.7, 0, 1, 0.3], [0.8, 0.0006, 0.6, 0.32]],
    rings: 3.4, shorter: 0.45, bright: 0.3, touch: 1.15, scratch: 0.05,
    wood: [[150, 4, 0.4], [330, 5, 0.4], [620, 5, 0.25]],
    dry: 0.7, top: 3600, longest: 3.4,
  },
  // Plucked and let go at once.
  pizz: {
    course: [[0, 0, 1, 0.24]],
    rings: 0.42, shorter: 0.35, bright: 0.11, touch: 0.6, scratch: 0.16,
    wood: [[190, 6, 0.6], [290, 7, 0.5], [450, 6, 0.4], [900, 5, 0.2]],
    dry: 0.55, top: 4200, longest: 0.7,
  },
  // A string under felt: the sound of typing. Almost only a thought of a note.
  felt: {
    course: [[0, 0, 1, 0.32]],
    rings: 0.5, shorter: 0.3, bright: 0.08, touch: 1.3, scratch: 0.22,
    wood: [[240, 3, 0.4], [520, 3, 0.35]],
    dry: 0.6, top: 2400, longest: 0.6,
  },
}

/** The bright edge of the string is described at this pitch. */
const EDGE = 3000

function string(out: Buf, rate: number, hz: number, from: number, level: number, place: number, make: StringMake, seed: number): void {
  const d = dice(seed)
  const w = (TAU * hz) / rate
  const round = rate / hz

  // Two wishes for the loop: the note itself fades in `rings`, 3 kHz fades in `bright`.
  const lasts = make.rings * (220 / hz) ** make.shorter
  const keep = fading(lasts, hz)
  const edge = Math.max(EDGE, hz * 2.5)
  const keepEdge = Math.min(keep * 0.995, fading(make.bright * (220 / hz) ** (make.shorter * 0.5), hz))
  const we = (TAU * Math.min(edge, rate * 0.45)) / rate
  const wanted = (keepEdge / keep) ** 2
  // A one-pole filter with coefficient `a` meets both; find it by halving.
  let low = 0
  let high = 0.999
  for (let i = 0; i < 40; i++) {
    const a = (low + high) / 2
    const got = (1 - 2 * a * Math.cos(w) + a * a) / (1 - 2 * a * Math.cos(we) + a * a)
    if (got > wanted) low = a
    else high = a
  }
  const a = (low + high) / 2
  const g = Math.min(0.99999, (keep * Math.sqrt(1 - 2 * a * Math.cos(w) + a * a)) / (1 - a))

  // The filter itself takes time. Whatever is left of one round is the delay
  // line plus an all-pass for the fraction of a sample, which keeps it in tune.
  const lag = Math.atan2(a * Math.sin(w), 1 - a * Math.cos(w)) / w
  const need = round - lag
  const whole = Math.max(1, Math.floor(need - 0.5))
  const part = need - whole
  const c = Math.sin(((1 - part) * w) / 2) / Math.sin(((1 + part) * w) / 2)

  // The push: a smooth touch with some scratch in it, felt twice, the second
  // time upside down, because it also travels to the near end and back.
  const touch = Math.max(3, Math.round((make.touch / 1000) * rate))
  const span = Math.min(out.length, Math.ceil(round * 1.5) + touch * 2)
  const push = new Float64Array(span)
  const slope = 1 - Math.exp((-TAU * hz * 2.2) / rate)
  let bend = 0
  for (let i = 0; i < span; i++) {
    const smooth = i < touch ? 0.5 - 0.5 * Math.cos((TAU * i) / touch) : 0
    const rough = i < touch * 2 ? (d.next() * 2 - 1) * make.scratch * (1 - i / (touch * 2)) * Math.min(1, i / 6) : 0
    bend += slope * (smooth + rough - bend)
    push[i] = bend
  }
  const back = place * round
  const line = new Float64Array(whole)
  let at = 0
  let lp = 0
  let ax = 0
  let ay = 0
  for (let i = from; i < out.length; i++) {
    const n = i - from
    let x = 0
    if (n < span) {
      const m = n - back
      const j = Math.floor(m)
      const echo = m >= 0 ? push[j]! + ((push[j + 1] ?? 0) - push[j]!) * (m - j) : 0
      x = push[n]! - echo
    } else if (n < span + back + 1) {
      const m = n - back
      const j = Math.floor(m)
      if (j < span) x = -(push[j]! + ((push[j + 1] ?? 0) - push[j]!) * (m - j))
    }
    const heard = line[at]!
    lp = g * (1 - a) * heard + a * lp
    const through = c * lp + ax - c * ay
    ax = lp
    ay = through
    const y = x + through
    line[at] = y
    at = at + 1 === whole ? 0 : at + 1
    out[i]! += y * level
  }
}

export function pluck(voice: PluckVoice, hz: number, take: number, rate: number): Buf[] {
  const make = makes[voice]
  const lasts = Math.min(make.longest, make.rings * (220 / hz) ** make.shorter * 1.25)
  const out = blank(lasts, rate)
  const d = dice(take * 7919 + Math.round(hz * 10))
  for (const [cents, late, level, place] of make.course) {
    // Two takes of one note never land on quite the same spot of the string.
    const spot = place * (1 + d.near(0.12))
    const when = Math.round((late * (1 + d.near(0.3)) + 0.0005) * rate)
    string(out, rate, hz * 2 ** (cents / 1200), when, level * (1 + d.near(0.1)), spot, make, d.whole(1e9))
  }
  body(out, rate, make.wood, make.dry)
  if (voice === 'felt') ring(out, rate, 310, 0.05, 0.2)
  lowpass(out, rate, make.top)
  highpass(out, rate, Math.min(45, hz * 0.4))
  trimEnds(out, rate, 0.0012, lasts * 0.22)
  settle([out], rate, -18, Math.min(0.4, lasts * 0.6))
  return [out]
}
