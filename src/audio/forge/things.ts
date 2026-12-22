/**
 * The noises of the world: wings, footsteps, ropes, water, doors, a cat.
 *
 * Each one is drawn by hand as a small moving picture of noise, resonance and
 * pitch. The ones that have a note in them are given it, so they can sit in the
 * key of whatever is playing.
 */
import { dice, type Dice } from '../random'
import { Sweep, TAU, blank, clamp, ease, fading, highpass, lowpass, mix, path, ring, settle, trimEnds, type Buf } from './dsp'

export type ThingName =
  | 'flutter' | 'wing' | 'roar' | 'puff' | 'sigh'
  | 'swing' | 'leap' | 'fly' | 'dive' | 'rise' | 'bloom'
  | 'stone' | 'plank' | 'tile' | 'metal' | 'pane' | 'cloth' | 'thud'
  | 'cord' | 'latch' | 'hinge' | 'vane' | 'thread' | 'lid' | 'awning'
  | 'page' | 'spark' | 'purr' | 'winch' | 'tram'
  | 'lap' | 'drip' | 'cricket' | 'rope' | 'bird'
  | 'beam' | 'block' | 'ferrule' | 'bail' | 'glassy' | 'peg' | 'link' | 'tooth' | 'hand' | 'flare' | 'feather' | 'gull' | 'slap' | 'sung'

type Draw = (d: Dice, rate: number, hz: number, seconds: number, take: number) => { x: Buf; lufs: number }

const noise = (d: Dice) => d.next() * 2 - 1

/** Air moving past something: noise through a filter that travels. The shape is squared, because air never stops all at once. */
function gust(d: Dice, rate: number, seconds: number, hz: readonly (readonly [number, number])[], shape: readonly (readonly [number, number])[], q: number): Buf {
  const x = blank(seconds, rate)
  const f = new Sweep(rate, hz[0]![1], q)
  const at = path(hz)
  const loud = path(shape)
  let level = 0
  for (let i = 0; i < x.length; i++) {
    const t = i / rate
    if (i % 16 === 0) f.tune(at(t), q)
    f.run(noise(d))
    level += (loud(t) - level) * 0.002
    x[i] = f.band * level * level
  }
  return x
}

/** One small knock: a few short resonances and a grain of noise. */
function tap(x: Buf, rate: number, d: Dice, at: number, level: number, tones: readonly (readonly [hz: number, rings: number, level: number])[], grit: number, gritHz: number): void {
  const from = Math.round(at * rate)
  for (const [hz, rings, l] of tones) ring(x, rate, hz * (1 + d.near(0.03)), rings, l * level, from)
  const f = new Sweep(rate, gritHz, 0.9)
  const r = fading(0.03, rate)
  let e = grit * level
  for (let i = from; i < Math.min(x.length, from + rate * 0.06); i++) {
    f.run(noise(d))
    x[i]! += f.band * e * Math.min(1, (i - from) / 10)
    e *= r
  }
}

/** Something stiff rubbing along something dry: it sticks and slips, faster and slower. */
function creak(d: Dice, rate: number, seconds: number, slips: readonly (readonly [number, number])[], tones: readonly (readonly [hz: number, q: number, level: number])[]): Buf {
  const x = blank(seconds, rate)
  const speed = path(slips)
  const filters = tones.map(([hz, q, level]) => ({ f: new Sweep(rate, hz * (1 + d.near(0.05)), q), level }))
  let turn = 0
  let jolt = 0
  for (let i = 0; i < x.length; i++) {
    const t = i / rate
    turn += (speed(t) * (1 + d.near(0.35))) / rate
    if (turn >= 1) {
      turn -= 1
      jolt = 0.6 + 0.4 * d.next()
    }
    jolt *= 0.94
    let y = 0
    for (const m of filters) {
      m.f.run(jolt * (0.7 + 0.3 * noise(d)))
      y += m.f.band * m.level
    }
    x[i] = y * Math.sin(Math.PI * clamp(t / seconds, 0, 1)) ** 0.7
  }
  return x
}

function bubble(x: Buf, rate: number, at: number, from: number, to: number, seconds: number, level: number): void {
  const start = Math.round(at * rate)
  const r = fading(seconds, rate)
  let e = level
  let p = 0
  for (let i = start; i < x.length; i++) {
    const t = (i - start) / rate
    p += mix(from, to, 1 - Math.exp(-t / (seconds * 0.35))) / rate
    x[i]! += Math.sin(TAU * p) * e * ease(t / 0.003)
    e *= r
  }
}

/** A footfall: a little weight, then whatever the ground is made of. */
const foot = (weight: number, tones: readonly (readonly [number, number, number])[], grit: number, gritHz: number, lufs: number, scuff = 0): Draw => (d, rate) => {
  const x = blank(0.24, rate)
  bubble(x, rate, 0, 120 * (1 + d.near(0.08)), 62, 0.09, weight)
  tap(x, rate, d, 0.002, 0.8 + d.near(0.15), tones, grit, gritHz * (1 + d.near(0.15)))
  if (scuff) {
    const s = gust(d, rate, 0.12, [[0, gritHz * 1.2], [0.12, gritHz * 0.7]], [[0, 0], [0.03, Math.sqrt(scuff)], [0.12, 0]], 0.8)
    const from = Math.round(0.018 * rate)
    for (let i = 0; i < s.length && i + from < x.length; i++) x[i + from]! += s[i]!
  }
  return { x, lufs }
}

/** The vowels a small round mouth can make, as three bands of the voice: ah, eh, oh, oo, and the hum of a closed mouth. */
const VOWELS = [[760, 1220, 2500], [560, 1740, 2480], [480, 880, 2400], [350, 760, 2250], [260, 1050, 2100]] as const

/**
 * One syllable of a language nobody speaks: a throat that opens and shuts about 200 times a second, and a mouth that
 * goes from one vowel to the next. No word, and no letter one could mistake for one.
 */
function syllable(d: Dice, rate: number, take: { long: number; bend: readonly (readonly [number, number])[]; from: number; to: number; open: number }): Buf {
  const x = blank(take.long + 0.05, rate)
  const bands = [0, 1, 2].map(i => ({ f: new Sweep(rate, VOWELS[take.from]![i]!, 5), a: VOWELS[take.from]![i]!, b: VOWELS[take.to]![i]!, level: [1, 0.55, 0.16][i]! }))
  const bend = path(take.bend)
  let turn = d.next()
  let breath = 0
  for (let i = 0; i < x.length; i++) {
    const t = i / rate, u = clamp(t / take.long, 0, 1)
    turn += (200 * 2 ** ((bend(u) + 14 * Math.sin(TAU * 5.2 * t) * u) / 1200) * (1 + d.near(0.012))) / rate
    turn -= Math.floor(turn)
    // the throat lets a round puff of air through, shuts, and stays shut for a moment
    const puff = turn < 0.56 ? Math.sin((Math.PI * turn) / 0.56) ** 2 * (turn / 0.56) : 0
    breath += (noise(d) - breath) * 0.4
    const air = puff - 0.17 + breath * 0.035
    if (i % 32 === 0) for (const b of bands) b.f.tune(mix(b.a, b.b, ease((u - 0.15) / 0.6)), 5.5)
    let y = 0
    for (const b of bands) { b.f.run(air); y += b.f.band * b.level }
    // lips part, and close again softly
    x[i] = y * ease(t / take.open) * (1 - ease((u - 0.55) / 0.45))
  }
  return x
}

/** The number of voices in the moth's song. More than one, so it is a chord of a creature, not a cry. */
const THROATS = 5

const draws: Record<ThingName, Draw> = {
  // Paper wings, small and close, that find their speed and go.
  flutter: (d, rate) => {
    const x = blank(0.85, rate)
    const speed = path([[0, 13], [0.25, 24], [0.85, 33]])
    const loud = path([[0, 0], [0.05, 0.9], [0.3, 1], [0.85, 0]])
    const colour = path([[0, 900], [0.3, 1500], [0.85, 2900]])
    const f = new Sweep(rate, 900, 0.8)
    const low = new Sweep(rate, 240, 0.8)
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      if (i % 16 === 0) f.tune(colour(t), 0.8)
      turn += (speed(t) * (1 + d.near(0.25))) / rate
      const p = turn % 1
      // Down-stroke strong, up-stroke weak; each one opens fast and falls away.
      const beat = Math.min(1, p / 0.08) * Math.exp(-p * 5.5) * (Math.floor(turn) % 2 ? 0.55 : 1)
      const n = noise(d)
      f.run(n)
      low.run(n)
      x[i] = (f.band + low.low * 1.6) * beat * loud(t)
    }
    return { x, lufs: -22 }
  },
  // One stroke of a wing the size of a sail.
  wing: (d, rate) => {
    const x = blank(1.7, rate)
    const loud = path([[0, 0], [0.18, 0.16], [0.4, 1], [0.56, 0.62], [0.95, 0.2], [1.7, 0]])
    const colour = path([[0, 110], [0.4, 640], [0.7, 260], [1.7, 90]])
    const f = new Sweep(rate, 110, 0.9)
    const paper = new Sweep(rate, 1700, 0.8)
    let p = 0
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      if (i % 16 === 0) f.tune(colour(t), 0.9)
      const l = loud(t)
      p += mix(72, 33, ease(t / 0.9)) / rate
      turn += mix(34, 15, ease(t)) / rate
      const n = noise(d)
      f.run(n)
      paper.run(n)
      const rattle = Math.exp(-(turn % 1) * 6)
      x[i] = f.low * l * 2.1 + Math.sin(TAU * p) * l * l * 0.75 + Math.sin(TAU * p * 2.02) * l * l * 0.2 + paper.band * rattle * l * 0.34
    }
    for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]! * 1.4)
    return { x, lufs: -15 }
  },
  // A great moth sings: a slow climb of a fifth, many throats, more whale than lion.
  roar: (d, rate, hz) => {
    const seconds = 3.1
    const x = blank(seconds, rate)
    const size = 2048
    const shape = (first: number, second: number, bright: number) => {
      const w = new Float32Array(size + 1)
      for (let n = 1; n <= 18; n++) {
        const f = n * hz
        const level = n ** -bright * (0.05 + Math.exp(-((Math.log2(f / first) / 0.5) ** 2)) + 0.55 * Math.exp(-((Math.log2(f / second) / 0.4) ** 2)))
        for (let i = 0; i < size; i++) w[i]! += level * Math.sin((TAU * (n * i + n * n * 97)) / size)
      }
      w[size] = w[0]!
      return w
    }
    const closed = shape(290, 720, 1.05)
    const open = shape(560, 1080, 0.62)
    const climb = path([[0, -340], [0.35, 0], [0.9, 0], [1.55, 702], [2.3, 702], [3.1, 498]])
    const loud = path([[0, 0], [0.4, 0.55], [1.5, 1], [2.2, 0.85], [3.1, 0]])
    const throats = Array.from({ length: THROATS }, (_, i) => ({ turn: d.next(), late: i * 0.045, off: (i - 2) * 7 + d.near(3), side: d.next() * 6 }))
    const breath = new Sweep(rate, 500, 0.9)
    const whistle = { turn: 0 }
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      const l = loud(t)
      const wide = ease((t - 0.5) / 1.1) * (1 - ease((t - 2.1) / 0.9))
      let y = 0
      for (const th of throats) {
        const c = climb(Math.max(0, t - th.late)) + th.off + 11 * Math.sin(TAU * 4.6 * t + th.side) * wide
        th.turn += (hz * 2 ** (c / 1200)) / rate
        th.turn -= Math.floor(th.turn)
        const p = th.turn * size
        const j = Math.floor(p)
        const a = closed[j]! + (closed[j + 1]! - closed[j]!) * (p - j)
        const b = open[j]! + (open[j + 1]! - open[j]!) * (p - j)
        y += mix(a, b, wide)
      }
      // Wings tremble under the note.
      const tremble = 1 - 0.28 * (0.5 + 0.5 * Math.sin(TAU * (8 + 5 * wide) * t)) * l
      if (i % 16 === 0) breath.tune(380 + 900 * wide, 0.9)
      breath.run(noise(d))
      // A thin overtone rides on top, the way it does in a throat singer.
      const over = hz * 2 ** (climb(t) / 1200) * mix(5, 8, wide)
      whistle.turn += over / rate
      x[i] = (y * 0.4 * tremble + breath.band * 0.5 * (1 - 0.5 * wide) + Math.sin(TAU * whistle.turn) * 0.16 * wide) * l ** 1.4
    }
    return { x, lufs: -17 }
  },
  // A light is blown out.
  puff: (d, rate) => ({ x: gust(d, rate, 0.5, [[0, 1300], [0.12, 700], [0.5, 180]], [[0, 0], [0.03, 1], [0.12, 0.72], [0.5, 0]], 0.7), lufs: -22 }),
  // Something enormous lets its breath go and turns over.
  sigh: (d, rate) => ({ x: gust(d, rate, 2.1, [[0, 420], [0.6, 980], [2.1, 210]], [[0, 0], [0.55, 1], [0.9, 0.85], [2.1, 0]], 1.5), lufs: -24 }),
  swing: (d, rate) => ({ x: gust(d, rate, 0.46, [[0, 380], [0.15, 1750], [0.46, 420]], [[0, 0], [0.13, 1], [0.24, 0.68], [0.46, 0]], 1.3), lufs: -24 }),
  leap: (d, rate) => ({ x: gust(d, rate, 0.26, [[0, 420], [0.1, 1250], [0.26, 900]], [[0, 0], [0.05, 1], [0.26, 0]], 1), lufs: -27 }),
  fly: (d, rate) => ({ x: gust(d, rate, 0.62, [[0, 900], [0.62, 4300]], [[0, 0], [0.22, 1], [0.62, 0]], 1.1), lufs: -27 }),
  dive: (d, rate) => ({ x: gust(d, rate, 0.6, [[0, 2100], [0.6, 210]], [[0, 0], [0.1, 0.9], [0.3, 1], [0.6, 0]], 1.4), lufs: -25 }),
  rise: (d, rate) => ({ x: gust(d, rate, 0.5, [[0, 260], [0.5, 2300]], [[0, 0], [0.24, 1], [0.5, 0]], 1.4), lufs: -26 }),
  // Warm air rushing up a stairwell as the light comes on.
  bloom: (d, rate) => ({ x: gust(d, rate, 1.7, [[0, 260], [0.45, 1400], [1.7, 2300]], [[0, 0], [0.4, 1], [0.8, 0.72], [1.7, 0]], 0.7), lufs: -24 }),

  stone: foot(0.55, [[410, 0.03, 0.25], [1180, 0.014, 0.16]], 0.5, 2300, -23, 0.28),
  plank: foot(0.6, [[196, 0.09, 0.5], [338, 0.07, 0.4], [590, 0.04, 0.22]], 0.35, 1100, -22),
  tile: foot(0.4, [[920, 0.05, 0.28], [1660, 0.04, 0.22], [2870, 0.03, 0.12]], 0.4, 3000, -23, 0.18),
  metal: foot(0.45, [[432, 0.2, 0.22], [1105, 0.16, 0.16], [2310, 0.1, 0.1]], 0.35, 2600, -23),
  pane: foot(0.3, [[1318, 0.24, 0.16], [3057, 0.12, 0.08], [5600, 0.06, 0.03]], 0.18, 4200, -25),
  cloth: foot(0.5, [[150, 0.08, 0.3]], 0.3, 700, -24, 0.3),
  thud: (d, rate) => {
    const x = blank(0.42, rate)
    bubble(x, rate, 0, 170, 54, 0.2, 1)
    bubble(x, rate, 0.004, 330, 140, 0.06, 0.3)
    tap(x, rate, d, 0.001, 1, [[240, 0.05, 0.25], [520, 0.03, 0.15]], 0.7, 1300)
    const c = gust(d, rate, 0.3, [[0, 1100], [0.3, 420]], [[0, 0], [0.04, 0.72], [0.3, 0]], 0.7)
    for (let i = 0; i < c.length; i++) x[i]! += c[i]!
    return { x, lufs: -19 }
  },

  // A lamp cord: three clicks of the ratchet, then the switch goes over.
  cord: (d, rate) => {
    const x = blank(0.5, rate)
    for (const [at, level] of [[0, 0.3], [0.055, 0.36], [0.098, 0.42]] as const) tap(x, rate, d, at, level, [[2150, 0.012, 0.6], [3900, 0.008, 0.4]], 0.5, 4200)
    tap(x, rate, d, 0.165, 1, [[390, 0.05, 0.5], [870, 0.04, 0.45], [1620, 0.03, 0.4], [2900, 0.02, 0.2]], 0.9, 2100)
    for (let i = 0; i < 9; i++) ring(x, rate, d.between(3600, 8200), d.between(0.03, 0.11), d.between(0.02, 0.07), Math.round((0.18 + d.next() ** 1.6 * 0.24) * rate))
    return { x, lufs: -21 }
  },
  latch: (d, rate) => {
    const x = blank(0.3, rate)
    tap(x, rate, d, 0, 0.6, [[1180, 0.03, 0.5], [2650, 0.02, 0.35]], 0.7, 2800)
    tap(x, rate, d, 0.082, 1, [[330, 0.06, 0.6], [760, 0.045, 0.5], [1490, 0.03, 0.3]], 0.6, 1700)
    return { x, lufs: -22 }
  },
  hinge: (d, rate) => ({ x: creak(d, rate, 0.75, [[0, 26], [0.3, 62], [0.75, 34]], [[310, 9, 0.8], [620, 11, 0.7], [1130, 12, 0.4], [1900, 10, 0.18]]), lufs: -27 }),
  // An iron bird on a rod, spinning, slowing, choosing a direction.
  vane: (d, rate) => {
    const x = blank(1.5, rate)
    const speed = path([[0, 15], [1.5, 3]])
    const f = new Sweep(rate, 2600, 1.4)
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      turn += speed(t) / rate
      const sweep = 0.5 - 0.5 * Math.cos(TAU * turn)
      if (i % 16 === 0) f.tune(1500 + 2600 * sweep, 1.4)
      f.run(noise(d))
      x[i] = f.band * sweep ** 2 * ease(t / 0.06) * (1 - ease((t - 0.7) / 0.8))
    }
    return { x, lufs: -28 }
  },
  // A needle pulled through paper, twice.
  thread: (d, rate) => {
    const x = blank(0.42, rate)
    for (const at of [0, 0.17]) {
      const g = gust(d, rate, 0.14, [[0, 1700], [0.14, 4600]], [[0, 0], [0.09, 1], [0.14, 0]], 1.6)
      const from = Math.round(at * rate)
      for (let i = 0; i < g.length && from + i < x.length; i++) x[from + i]! += g[i]!
      tap(x, rate, d, at + 0.135, 0.5, [[980, 0.02, 0.5], [2100, 0.012, 0.3]], 0.5, 2600)
    }
    return { x, lufs: -25 }
  },
  // Glass jar, cork lid.
  lid: (d, rate) => {
    const x = blank(0.5, rate)
    tap(x, rate, d, 0, 0.7, [[1960, 0.22, 0.4], [4180, 0.12, 0.25], [6900, 0.06, 0.1]], 0.3, 5000)
    tap(x, rate, d, 0.075, 1, [[430, 0.05, 0.7], [910, 0.03, 0.4]], 0.4, 1200)
    return { x, lufs: -22 }
  },
  // Stretched canvas that gives, then throws you.
  awning: (d, rate, hz) => {
    const x = blank(0.62, rate)
    let p = 0
    const r = fading(0.5, rate)
    let e = 1
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      const bend = 1 - 0.34 * Math.exp(-t / 0.045) + 0.07 * Math.sin(TAU * 11 * t) * Math.exp(-t * 5)
      p += (hz * bend) / rate
      x[i] = (Math.sin(TAU * p) + 0.4 * Math.sin(TAU * p * 2) + 0.16 * Math.sin(TAU * p * 3)) * e * ease(t / 0.004)
      e *= r
    }
    const flap = gust(d, rate, 0.3, [[0, 500], [0.1, 1400], [0.3, 600]], [[0, 0], [0.02, 1.4], [0.3, 0]], 0.8)
    for (let i = 0; i < flap.length; i++) x[i]! += flap[i]!
    return { x, lufs: -20 }
  },

  // A page is many small crackles that arrive in a rush and thin out.
  page: (d, rate) => {
    const x = blank(0.46, rate)
    const busy = path([[0, 0.02], [0.1, 0.5], [0.2, 1], [0.3, 0.35], [0.46, 0]])
    const f = new Sweep(rate, 2600, 0.7)
    let grain = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      const b = busy(t)
      if (d.next() < (b * 900) / rate) grain = 0.4 + 0.6 * d.next()
      grain *= 0.985
      if (i % 16 === 0) f.tune(1500 + 3200 * ease(t / 0.3), 0.7)
      f.run(noise(d))
      x[i] = f.band * (grain * 0.8 + 0.25 * b)  * Math.min(1, b * 3)
    }
    return { x, lufs: -25 }
  },
  spark: (d, rate) => {
    const x = blank(0.4, rate)
    for (let i = 0; i < 7; i++) {
      const at = i === 0 ? 0 : d.next() ** 1.5 * 0.26
      tap(x, rate, d, at, i === 0 ? 0.8 : d.between(0.15, 0.45), [[d.between(5200, 9500), 0.016, 0.5]], 0.5, 6800)
    }
    return { x, lufs: -31 }
  },
  // Out, a long low rattle; in, shorter and higher.
  purr: (d, rate) => {
    const x = blank(4.2, rate)
    const loud = path([[0, 0], [0.25, 1], [1.05, 0.8], [1.25, 0.08], [1.42, 0.55], [2.0, 0.42], [2.15, 0.06], [2.4, 0.9], [3.2, 0.7], [3.4, 0.06], [3.55, 0.4], [4.0, 0.25], [4.2, 0]])
    const out = (t: number) => t < 1.25 || (t > 2.15 && t < 3.4)
    const chest = new Sweep(rate, 170, 1.5)
    const nose = new Sweep(rate, 620, 1.1)
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      turn += (out(t) ? 23.5 : 26.5) * (1 + d.near(0.12)) / rate
      const p = turn % 1
      const n = noise(d) * (Math.min(1, p / 0.05) * Math.exp(-p * 6))
      chest.run(n)
      nose.run(n)
      x[i] = (chest.band * 1.6 + nose.band * (out(t) ? 0.5 : 0.8)) * loud(t)
    }
    return { x, lufs: -25 }
  },
  // Teeth over a pawl, and a motor that climbs a fifth while it carries you.
  winch: (d, rate, hz, seconds) => {
    const x = blank(seconds, rate)
    const beats = Math.max(4, Math.round(seconds / 0.125))
    for (let i = 0; i < beats; i++) tap(x, rate, d, (i / beats) * seconds + d.near(0.004) + 0.005, 0.5 + 0.1 * (i % 2), [[620, 0.03, 0.5], [1480, 0.02, 0.35], [2700, 0.012, 0.2]], 0.35, 2400)
    let p = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      const part = t / seconds
      p += (hz * 2 ** ((702 * ease(part)) / 1200)) / rate
      const hum = Math.sin(TAU * p) + 0.5 * Math.sin(TAU * p * 2) + 0.32 * Math.sin(TAU * p * 3) + 0.14 * Math.sin(TAU * p * 5)
      x[i]! += hum * 0.13 * ease(t / 0.25) * ease((seconds - t) / 0.35)
    }
    return { x, lufs: -24 }
  },
  // Iron wheels on stone-set rails, over a joint every so often.
  tram: (d, rate, hz, seconds) => {
    const x = blank(seconds, rate)
    const roll = new Sweep(rate, 210, 0.8)
    const loud = path([[0, 0], [seconds * 0.35, 1], [seconds * 0.65, 1], [seconds, 0]])
    let p = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      roll.run(noise(d))
      p += (hz * 2 ** ((498 * ease(t / (seconds * 0.5))) / 1200)) / rate
      const motor = Math.sin(TAU * p) + 0.45 * Math.sin(TAU * p * 2) + 0.4 * Math.sin(TAU * p * 3) + 0.2 * Math.sin(TAU * p * 6)
      x[i] = (roll.low * 1.8 + motor * 0.07) * loud(t)
    }
    for (let at = 0.3; at < seconds - 0.3; at += 0.58) {
      for (const gap of [0, 0.105]) tap(x, rate, d, at + gap, 0.55 * loud(at), [[230, 0.06, 0.6], [540, 0.05, 0.5], [1270, 0.03, 0.25]], 0.5, 1500)
    }
    return { x, lufs: -22 }
  },

  // Harbour water against a hull.
  lap: (d, rate) => {
    const x = gust(d, rate, 0.9, [[0, 420], [0.3, 900], [0.9, 380]], [[0, 0], [0.18, 0.6], [0.9, 0]], 0.7)
    for (let i = 0; i < 5; i++) bubble(x, rate, d.next() * 0.45, d.between(240, 420), d.between(430, 780), d.between(0.05, 0.1), d.between(0.08, 0.28))
    return { x, lufs: -27 }
  },
  // One drop into deep water.
  drip: (d, rate, hz) => {
    const x = blank(0.5, rate)
    bubble(x, rate, 0, hz * 0.62, hz, 0.22, 1)
    bubble(x, rate, 0.075, hz * 0.98, hz * 1.5, 0.12, 0.35)
    tap(x, rate, d, 0, 0.12, [[hz * 2.7, 0.03, 0.5]], 0.3, 3000)
    return { x, lufs: -24 }
  },
  cricket: (d, rate) => {
    const x = blank(0.34, rate)
    const hz = d.between(3900, 4700)
    const pulses = 4 + d.whole(3)
    for (let k = 0; k < pulses; k++) {
      const from = Math.round(k * 0.042 * rate)
      const long = Math.round(0.024 * rate)
      for (let i = 0; i < long && from + i < x.length; i++) x[from + i]! += Math.sin((TAU * hz * i) / rate) * Math.sin((Math.PI * i) / long) ** 2 * (0.6 + 0.4 * (k / pulses))
    }
    return { x, lufs: -30 }
  },
  // ---- small things you see somebody or something touch

  // A little tile of hard wood set down on a board: first an edge, and a moment later it lies flat.
  block: (d, rate) => {
    const x = blank(0.15, rate), hard = 1 + d.near(0.09), flat = d.between(0.004, 0.011)
    tap(x, rate, d, 0.0004, d.between(0.18, 0.4), [[2380 * hard, 0.011, 0.5], [3820 * hard, 0.007, 0.22]], 0.25, 3900)
    tap(x, rate, d, flat, 1, [[1180 * hard, 0.018, 0.42], [2060 * hard, 0.012, 0.24], [430 * (1 + d.near(0.06)), 0.032, 0.6], [246, 0.05, 0.4]], 0.26, 1500 * (1 + d.near(0.2)))
    return { x, lufs: -26 }
  },
  // The iron foot of a pole: a bright tick, and the whole pole hums under it.
  ferrule: (d, rate) => {
    const x = blank(0.3, rate), hard = 1 + d.near(0.05)
    tap(x, rate, d, 0.001, 1, [[2960 * hard, 0.05, 0.3], [4710 * hard, 0.034, 0.17], [7350 * hard, 0.018, 0.08], [212, 0.075, 0.6], [588, 0.045, 0.34]], 0.3, 3300)
    return { x, lufs: -25 }
  },
  // The iron ring a lantern hangs on, turning in its hook.
  bail: (d, rate) => ({ x: creak(d, rate, d.between(0.14, 0.24), [[0, 34], [0.09, 74], [0.24, 26]], [[1420, 13, 0.5], [2590, 16, 0.55], [4050, 14, 0.24]]), lufs: -33 }),
  // Its panes sit loose in their lead, and each of them ticks.
  glassy: (d, rate) => {
    const x = blank(0.2, rate)
    for (let i = 0, at = 0.0005; i < 1 + d.whole(3); i++, at += d.between(0.012, 0.04)) tap(x, rate, d, at, i ? d.between(0.25, 0.6) : 1, [[3240 * (1 + d.near(0.08)), 0.05, 0.4], [5080, 0.03, 0.24], [7900, 0.016, 0.1], [690, 0.03, 0.2]], 0.12, 4800)
    return { x, lufs: -31 }
  },
  // A clothes peg: the spring gives, then the jaws shut.
  peg: (d, rate) => {
    const x = blank(0.2, rate), shut = d.between(0.05, 0.075)
    tap(x, rate, d, 0.001, 0.4, [[1720, 0.02, 0.5], [3300, 0.012, 0.3]], 0.3, 3200)
    tap(x, rate, d, shut, 1, [[920 * (1 + d.near(0.06)), 0.03, 0.6], [1890, 0.02, 0.4], [3480, 0.012, 0.2]], 0.4, 2400)
    return { x, lufs: -27 }
  },
  // One link of a chain going over the next, or over a wheel.
  link: (d, rate) => {
    const x = blank(0.3, rate), size = 1 + d.near(0.08)
    for (const [at, level] of [[0.001, 1], [d.between(0.014, 0.03), d.between(0.3, 0.6)]] as const) tap(x, rate, d, at, level, [[1310 * size, 0.09, 0.32], [2470 * size, 0.07, 0.28], [4120 * size, 0.045, 0.16], [560, 0.04, 0.3]], 0.35, 2900)
    return { x, lufs: -27 }
  },
  // One tooth of a big wheel dropping past its pawl, with the wood and the load under it.
  tooth: (d, rate) => {
    const x = blank(0.26, rate)
    bubble(x, rate, 0.001, 132 * (1 + d.near(0.06)), 88, 0.13, 0.5)
    tap(x, rate, d, 0.001, 1, [[318, 0.07, 0.5], [742, 0.04, 0.4], [1530 * (1 + d.near(0.05)), 0.028, 0.3], [2820, 0.014, 0.14]], 0.35, 1900)
    return { x, lufs: -25 }
  },
  // A hand closes round a rope: skin, hemp, and the strands that give.
  hand: (d, rate) => {
    const x = blank(0.24, rate)
    bubble(x, rate, 0, 180, 96, 0.06, 0.35)
    const rub = gust(d, rate, 0.2, [[0, 1500], [0.05, 900], [0.2, 520]], [[0, 0], [0.012, 1], [0.05, 0.7], [0.2, 0]], 0.7), give = creak(d, rate, 0.2, [[0, 40], [0.2, 90]], [[420, 8, 0.4], [980, 9, 0.24]])
    for (let i = 0; i < x.length; i++) x[i]! += (rub[i] ?? 0) + (give[i] ?? 0) * 0.35
    return { x, lufs: -26 }
  },
  // A flame that jumps: burning gas roars low and loses 6 to 10 dB with every octave, it flutters, and dry wood spits in it.
  flare: (d, rate) => {
    const x = blank(0.62, rate), loud = path([[0, 0], [0.05, 0.9], [0.13, 1], [0.32, 0.5], [0.62, 0]]), f = new Sweep(rate, 240, 0.75), up = path([[0, 170], [0.12, 520], [0.4, 300], [0.62, 190]]), hiss = new Sweep(rate, 2600, 0.6)
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate, l = loud(t)
      if (i % 16 === 0) f.tune(up(t), 0.75)
      turn += (mix(17, 10, t / 0.62) * (1 + d.near(0.3))) / rate
      const n = noise(d); f.run(n); hiss.run(n)
      x[i] = (f.low * 1.5 + hiss.band * 0.1) * l * l * (0.62 + 0.38 * Math.sin(TAU * turn))
    }
    for (let i = 0; i < 6; i++) tap(x, rate, d, 0.03 + d.next() ** 1.4 * 0.42, d.between(0.05, 0.16), [[d.between(2600, 6400), 0.012, 0.6]], 0.6, 5200)
    return { x, lufs: -22 }
  },
  // One stroke of a gull's wing: a push of air, and the long feathers rustle at the end of it.
  feather: (d, rate) => {
    const x = gust(d, rate, 0.24, [[0, 260], [0.07, 620], [0.24, 300]], [[0, 0], [0.05, 1], [0.12, 0.6], [0.24, 0]], 0.7)
    const f = new Sweep(rate, 2700, 0.9); let grain = 0
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      if (d.next() < 420 / rate) grain = 0.3 + 0.7 * d.next()
      grain *= 0.99; f.run(noise(d))
      x[i]! += f.band * grain * 0.3 * ease((t - 0.03) / 0.04) * (1 - ease((t - 0.1) / 0.1))
    }
    return { x, lufs: -25 }
  },
  // "Yeow": two fifths of a second, most of it between 1.2 and 2.6 kHz (Shah 2015, herring gulls).
  gull: (d, rate) => {
    const long = d.between(0.34, 0.46), x = blank(long + 0.06, rate), top = d.between(820, 960)
    const bend = path([[0, top * 0.72], [0.18, top], [0.45, top * 0.97], [1, top * 0.66]]), loud = path([[0, 0], [0.1, 0.8], [0.35, 1], [0.7, 0.5], [1, 0]])
    let turn = 0
    for (let i = 0; i < x.length; i++) {
      const u = i / rate / long; if (u >= 1) break
      const hz = bend(u); turn += hz / rate
      const rough = 1 - 0.22 * (0.5 + 0.5 * Math.sin(TAU * 71 * (i / rate))) * ease((u - 0.3) / 0.2)
      let y = 0
      for (let n = 1; n <= 7; n++) y += Math.sin(TAU * turn * n) * (0.1 + Math.exp(-((Math.log2((n * hz) / 1850) / 0.62) ** 2))) / n ** 0.35
      x[i] = y * loud(u) ** 1.5 * rough
    }
    return { x, lufs: -24 }
  },
  // A small wave against a wall: a dull slap, then the air it caught gurgles out of the stones. A pocket r wide rings at 3.26 / r (Minnaert): 1 to 3 cm.
  slap: (d, rate) => {
    const x = blank(1.1, rate)
    bubble(x, rate, 0, 118, 58, 0.16, 0.7)
    const hit = gust(d, rate, 0.5, [[0, 900], [0.08, 520], [0.5, 260]], [[0, 0], [0.02, 1], [0.12, 0.62], [0.5, 0]], 0.6), wash = gust(d, rate, 0.95, [[0, 2400], [0.4, 1500], [0.95, 900]], [[0, 0], [0.1, 0.42], [0.35, 0.34], [0.95, 0]], 0.6)
    for (let i = 0; i < x.length; i++) x[i]! += (hit[i] ?? 0) * 0.9 + (wash[i] ?? 0) * 0.5
    for (let i = 0; i < 4 + d.whole(4); i++) { const hz = 326 / d.between(0.5, 1.5); bubble(x, rate, 0.09 + d.next() ** 1.3 * 0.6, hz * 0.85, hz * d.between(1.05, 1.5), d.between(0.03, 0.07), d.between(0.05, 0.17)) }
    return { x, lufs: -24 }
  },
  // Somebody talks: ten short syllables, four that are meant, four that end a sentence.
  sung: (d, rate, _hz, _s, take) => {
    const at = (a: number, b: number): number => a + d.whole(b - a + 1), kind = take < 10 ? 'quick' : take < 14 ? 'meant' : 'end'
    const long = kind === 'quick' ? d.between(0.085, 0.13) : kind === 'meant' ? d.between(0.16, 0.21) : d.between(0.2, 0.28), up = d.near(130)
    const bend = kind === 'quick' ? [[0, up], [1, up + d.near(120)]] as const : kind === 'meant' ? [[0, up - 60], [0.35, up + 260], [1, up + 60]] as const : [[0, up + 90], [0.3, up + 60], [1, up - 380]] as const
    return { x: syllable(d, rate, { long, bend, from: at(0, 4), to: at(0, 3), open: 0.016 }), lufs: -24 }
  },

  // The ribs of a ship when it leans over: the same as a rope, only slower and with a room of planks round it.
  beam: (d, rate) => { const long = d.between(0.9, 1.5); return { x: creak(d, rate, long, [[0, 4], [long * d.between(0.35, 0.6), d.between(11, 18)], [long, 4]], [[122, 8, 0.8], [243, 9, 0.8], [486, 10, 0.5], [930, 11, 0.26], [1680, 9, 0.1]]), lufs: -30 } },
  rope: (d, rate) => ({ x: creak(d, rate, 1.1, [[0, 9], [0.5, 21], [1.1, 8]], [[220, 7, 0.9], [410, 9, 0.6], [860, 10, 0.25]]), lufs: -30 }),
  bird: (d, rate) => {
    const x = blank(0.55, rate)
    let p = 0
    const high = d.between(2500, 3300)
    const notes = path([[0, high], [0.05, high * 1.28], [0.1, high * 0.94], [0.19, high * 1.05], [0.24, high * 1.4], [0.31, high * 1.12], [0.55, high]])
    const loud = path([[0, 0], [0.03, 1], [0.09, 0.05], [0.16, 0.05], [0.22, 0.9], [0.32, 0.4], [0.42, 0], [0.55, 0]])
    for (let i = 0; i < x.length; i++) {
      const t = i / rate
      p += notes(t) / rate
      x[i] = Math.sin(TAU * p) * loud(t)
    }
    return { x, lufs: -27 }
  },
}

/** @param seconds how long the ones that carry on should last: the lift and the tram */
export function thing(name: ThingName, hz: number, seconds: number, take: number, rate: number): Buf[] {
  const { x, lufs } = draws[name](dice(take * 15485863 + name.length * 7 + name.charCodeAt(0)), rate, hz, seconds, take)
  highpass(x, rate, 32)
  lowpass(x, rate, 14000)
  const long = x.length / rate
  trimEnds(x, rate, 0.0008, Math.min(0.25, long * 0.25))
  settle([x], rate, lufs, long, 0.9)
  return [x]
}
