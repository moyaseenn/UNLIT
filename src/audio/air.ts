/**
 * The night itself: sea, wind, ropes, insects, water dripping in the dark.
 *
 * Nothing here loops in a way you could point to. The sea is one long noise
 * that a slow, uneven hand opens and closes; wind wanders; everything small
 * happens when it happens.
 */
import type { IslandId } from '../content/town'
import type { Bank } from './bank'
import type { Desk } from './desk'
import type { Spec, ThingName } from './forge'
import { dice, type Dice } from './random'
import { calmStep, pitch, type Key } from './score/modes'
import type { Voices } from './voices'

export interface Climate {
  /** all of these are 0 to 1 */
  sea: number
  wind: number
  /** wind that has found a crack in the wall and is humming the key */
  song: number
  /** how much of the hiss of the waves gets in, when it isn't all of it */
  wash?: number
  /** how many small things a minute, by name */
  small: Partial<Record<ThingName | 'buoy' | 'tinkle', number>>
}

const climates: Record<IslandId, Climate> = {
  saltwick: { sea: 1, wind: 0.42, song: 0.35, small: { lap: 16, rope: 4, cricket: 9, buoy: 2.2 } },
  deepwick: { sea: 0.2, wind: 0.4, song: 0.8, small: { drip: 13, rope: 1.5 } },
  cogwick: { sea: 0.45, wind: 0.75, song: 0.3, small: { rope: 3, buoy: 1.2 } },
  foxwick: { sea: 0.6, wind: 0.5, song: 0.3, small: { lap: 5, cricket: 12, tinkle: 2.5 } },
  starwick: { sea: 0.08, wind: 1.1, song: 0.9, small: { tinkle: 5 } },
  dawnwick: { sea: 0.7, wind: 0.6, song: 0.45, small: { lap: 6, cricket: 5, buoy: 1.4 } },
}

export type Weather =
  /** out in the street */
  | 'out'
  /** at a building, thinking: the world falls back */
  | 'near'
  /** below deck, at the captain's table: the sea is behind the planks */
  | 'cabin'
  /** behind a shop window */
  | 'in'
  /** something enormous is holding its breath */
  | 'held'
  /** the end of the night */
  | 'dawn'

const NOTHING: Climate = { sea: 0, wind: 0, song: 0, small: {} }

function climateFor(island: IslandId, weather: Weather): Climate {
  const c = climates[island]
  const scaled = (sea: number, wind: number, song: number, small: number): Climate => ({
    sea: c.sea * sea,
    wind: c.wind * wind,
    song: c.song * song,
    small: Object.fromEntries(Object.entries(c.small).map(([k, v]) => [k, v * small])),
  })
  switch (weather) {
    case 'out':
      return c
    // Nothing in here may surprise somebody who thinks: no bell on the water, no glass, only what goes on and on (docs/research/real/sound.md).
    case 'near': {
      const { buoy: _, tinkle: __, bird: ___, ...calm } = scaled(0.4, 0.4, 0.8, 0.35).small
      return { ...scaled(0.4, 0.4, 0.8, 0), small: calm }
    }
    // Planks keep the hiss out and let the weight through. What creaks in here is the ship itself, when it rolls (world/chart.ts).
    case 'cabin':
      return { sea: 0.62, wind: 0.1, song: 0, wash: 0.16, small: {} }
    case 'in':
      return scaled(0.12, 0.18, 0, 0.1)
    case 'held':
      return scaled(0.35, 0.8, 1, 0)
    case 'dawn':
      return { sea: 0.8, wind: 0.35, song: 0.3, small: { lap: 8, bird: 20 } }
  }
}

/** The wind hums the first note of the island, somewhere between 250 and 500 Hz. */
function hummed(tonic: number): Spec {
  let hz = tonic
  while (hz < 250) hz *= 2
  return { make: 'loop', voice: 'song', hz: Math.round(hz * 100) / 100 }
}

const loudest = { sea: 0.17, wash: 0.13, wind: 0.13, song: 0.021 } as const

export class Air {
  private readonly desk: Desk
  private readonly bank: Bank
  private readonly voices: Voices
  private readonly dice: Dice
  private readonly deep: GainNode
  private readonly wash: GainNode
  private readonly washTone: BiquadFilterNode
  private readonly washSide: StereoPannerNode
  private readonly gusts: { gain: GainNode; tone: BiquadFilterNode }[]
  private hum: { gain: GainNode; source: AudioBufferSourceNode; tonic: number } | null = null
  private climate: Climate = NOTHING
  private place = ''
  private nextWave = 0
  private nextGust = 0
  private readonly nextSmall = new Map<string, number>()
  private readonly started: number
  /** what the game sees out there, and when it last said so */
  private seen = { wind: 1, sea: -1, at: -Infinity, wash: 0 }

  constructor(desk: Desk, bank: Bank, voices: Voices, seed: number, at: number) {
    this.desk = desk
    this.bank = bank
    this.voices = voices
    this.dice = dice(seed)
    this.started = at
    this.nextWave = at + 0.4
    this.nextGust = at
    const { ctx } = desk
    const run = (voice: 'sea' | 'wind', rate: number) => {
      const s = ctx.createBufferSource()
      s.buffer = bank.get({ make: 'loop', voice, hz: 0 })
      s.loop = true
      s.playbackRate.value = rate
      s.start(at)
      return s
    }
    const filter = (type: BiquadFilterType, hz: number, q: number) => {
      const f = ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = hz
      f.Q.value = q
      // These move slowly; working them out afresh for every sample would cost more than the whole band.
      f.frequency.automationRate = 'k-rate'
      return f
    }
    const shut = () => {
      const g = ctx.createGain()
      g.gain.value = 0
      return g
    }
    // The sea is two things: a weight that never stops, and waves that come and go.
    const sea = run('sea', 0.83)
    this.deep = shut()
    sea.connect(filter('lowpass', 420, 0.5)).connect(this.deep).connect(desk.air.dry)
    this.wash = shut()
    this.washTone = filter('lowpass', 900, 0.4)
    this.washSide = ctx.createStereoPanner()
    sea.connect(filter('highpass', 380, 0.5)).connect(this.washTone).connect(this.wash).connect(this.washSide).connect(desk.air.dry)
    const wind = run('wind', 1)
    this.gusts = [0, 1].map(i => {
      const gain = shut()
      const tone = filter('bandpass', i ? 900 : 380, i ? 1.6 : 0.8)
      const side = ctx.createStereoPanner()
      side.pan.value = i ? 0.35 : -0.25
      wind.connect(tone).connect(gain).connect(side).connect(desk.air.dry)
      side.connect(desk.air.wet)
      return { gain, tone }
    })
  }

  /** Moves the night somewhere else, over a couple of seconds. */
  become(island: IslandId, weather: Weather, now: number): void {
    const place = `${island}/${weather}`
    if (place === this.place) return
    this.place = place
    this.climate = climateFor(island, weather)
    this.deep.gain.setTargetAtTime(this.climate.sea * loudest.sea, now, 1.1)
    this.hum?.gain.gain.setTargetAtTime(this.climate.song * loudest.song, now, 1.4)
    this.nextGust = Math.min(this.nextGust, now)
    // Every place counts from the start: what never happens in one of them would otherwise never happen again anywhere.
    this.nextSmall.clear()
  }

  /**
   * What can be seen right now, so that the gust that lifts the washing is the gust one hears. As often as you like;
   * when nobody says anything for a while the night goes on by its own dice.
   * @param wind how hard it blows here: 1 an ordinary breeze, 0.35 a lull, 2 a strong gust
   * @param sea how the water stands at the wall: 0 low, 1 as high as it gets. Left out where there is no sea to see
   */
  feel(wind: number, sea: number | undefined, now: number): void {
    this.seen.wind = wind; this.seen.sea = sea ?? -1; this.seen.at = now
  }

  /** The wind and the sea as the game sees them. */
  private follow(now: number): void {
    const { wind, sea, wash = 1 } = this.climate, strong = Math.max(0, Math.min(1, (this.seen.wind - 0.35) / 1.45))
    this.gusts.forEach(({ gain, tone }, i) => {
      const s = strong ** (i ? 2.2 : 1.2)
      gain.gain.setTargetAtTime(wind * loudest.wind * (i ? 0.4 : 1) * (0.25 + 0.75 * s), now, 0.22)
      tone.frequency.setTargetAtTime((i ? 620 : 240) * (1 + s * 1.1), now, 0.25)
    })
    this.nextGust = now + 1.2
    if (this.seen.sea < 0) return
    // It hisses while it climbs the stones and runs back down, so the sound goes a little after the height.
    this.seen.wash += (this.seen.sea - this.seen.wash) * 0.35
    const high = this.seen.wash ** 1.5
    this.wash.gain.setTargetAtTime(sea * wash * loudest.wash * (0.16 + 0.84 * high), now, 0.25)
    this.washTone.frequency.setTargetAtTime(700 + 2500 * high, now, 0.3)
    this.nextWave = now + 1.2
  }

  private retune(tonic: number, now: number): void {
    const { ctx } = this.desk
    if (this.hum) {
      const { gain, source } = this.hum
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, 0.9)
      source.stop(now + 6)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
      }
    }
    const source = ctx.createBufferSource()
    source.buffer = this.bank.get(hummed(tonic))
    source.loop = true
    const gain = ctx.createGain()
    gain.gain.value = 0
    source.connect(gain).connect(this.desk.air.dry)
    gain.connect(this.desk.air.wet)
    gain.gain.setTargetAtTime(this.climate.song * loudest.song, now, 1.4)
    source.start(now)
    this.hum = { gain, source, tonic }
  }

  /** @param key what the music is in, which drops and glasses and the wind itself keep to */
  tick(now: number, key: Key): void {
    if (this.hum?.tonic !== key.tonic && this.bank.ready(hummed(key.tonic))) this.retune(key.tonic, now)
    const until = now + 1.2, seen = now - this.seen.at < 0.7
    if (seen) this.follow(now)
    while (this.nextWave < until) this.nextWave += this.wave(this.nextWave)
    while (this.nextGust < until) this.nextGust += this.gust(this.nextGust)
    for (const [name, often] of Object.entries(this.climate.small)) {
      if (often === 0) continue
      // the water at the wall is heard when it is seen there
      if (name === 'lap' && seen && this.seen.sea >= 0) continue
      const due = this.nextSmall.get(name)
      const gap = () => (60 / often) * this.dice.between(0.35, 1.65)
      if (due === undefined || due < now - 1) this.nextSmall.set(name, Math.max(now, this.started + 1.5) + gap() * this.dice.next())
      else if (due < until) {
        this.small(name as keyof Climate['small'], due, key)
        this.nextSmall.set(name, due + gap())
      }
    }
  }

  /** One wave: draws itself up, falls over, and hisses back down the stones. */
  private wave(at: number): number {
    const { sea, wash = 1 } = this.climate
    const size = this.dice.between(0.45, 1) * sea * wash * loudest.wash
    const up = this.dice.between(1.3, 2.2)
    this.wash.gain.setTargetAtTime(size, at, up / 2.2)
    this.wash.gain.setTargetAtTime(size * 0.16, at + up, 1.5)
    this.washTone.frequency.setTargetAtTime(900 + 2600 * this.dice.between(0.5, 1), at, up / 1.8)
    this.washTone.frequency.setTargetAtTime(700, at + up, 1.9)
    this.washSide.pan.setTargetAtTime(this.dice.between(-0.45, 0.45), at, 2)
    return this.dice.between(5.5, 10.5)
  }

  private gust(at: number): number {
    const { wind } = this.climate
    this.gusts.forEach(({ gain, tone }, i) => {
      const strong = this.dice.next() ** (i ? 2.2 : 1.2)
      gain.gain.setTargetAtTime(wind * loudest.wind * (i ? 0.4 : 1) * (0.25 + 0.75 * strong), at, 1.1)
      tone.frequency.setTargetAtTime((i ? 620 : 240) * (1 + strong * 1.1), at, 1.3)
    })
    return this.dice.between(1.8, 4.2)
  }

  private small(name: keyof Climate['small'], at: number, key: Key): void {
    const { dice: d, desk } = this
    const side = d.between(-0.85, 0.85)
    const far = d.between(0.35, 1)
    const base = { at, to: desk.air.dry, wet: desk.air.wet, side, weight: 0 }
    if (name === 'buoy') {
      // A bell on the breakwater, rung by the swell: twice, not quite evenly, never close.
      let hz = key.tonic
      while (hz > 260) hz /= 2
      while (hz < 130) hz *= 2
      const spec = { make: 'bar', voice: 'harbour', hz: Math.round(hz * 100) / 100, third: 2 ** (key.mode.cents[2] / 1200) } as const
      const bell = this.bank.get(spec)
      this.voices.strike(bell, { ...base, gain: 0.035 * far, send: 0.9, dull: 1100 })
      this.voices.strike(bell, { ...base, at: at + d.between(1.1, 1.7), gain: 0.022 * far, send: 0.9, dull: 900 })
      return
    }
    if (name === 'tinkle') {
      const hz = Math.round(pitch(key, calmStep(key.mode, 10 + d.whole(6))) * 100) / 100
      this.voices.strike(this.bank.get({ make: 'bar', voice: 'glass', hz, third: 1 }), { ...base, gain: 0.026 * far, send: 0.8, dull: 5000 })
      return
    }
    const hz = name === 'drip' ? Math.round(pitch(key, calmStep(key.mode, 9 + d.whole(5))) * 100) / 100 : 100
    const loud = { drip: 0.16, lap: 0.27, rope: 0.24, cricket: 0.22, bird: 0.26 }[name as 'drip'] ?? 0.2
    const send = name === 'drip' ? 1.1 : name === 'cricket' ? 0.25 : 0.35
    this.voices.strike(this.bank.get({ make: 'thing', name, hz, seconds: 0, take: d.whole(4) }), { ...base, gain: loud * far, send, rate: name === 'drip' ? 1 : d.between(0.9, 1.1) })
    // Insects answer each other.
    if (name === 'cricket' && d.chance(0.6)) this.voices.strike(this.bank.get({ make: 'thing', name, hz, seconds: 0, take: d.whole(4) }), { ...base, at: at + 0.5, side: -side, gain: loud * far * 0.6, send })
  }
}
