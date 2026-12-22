/**
 * The samples themselves: in tune, starting and ending in silence, nothing
 * pushed to one side, nothing broken, whatever the pitch and the sound card.
 */
import { describe, expect, it, vi } from 'vitest'
import { forge, rateFor, type BarVoice, type LineVoice, type LoopVoice, type PluckVoice, type SkinVoice, type Spec, type ThingName } from '../../src/audio/forge'
import { loudness } from '../../src/audio/forge/dsp'
import { rooms, type RoomName } from '../../src/audio/forge/room'
import { health } from './ear'
import { listen } from './pitch'

// Real sounds are made in here, and a busy machine takes its time over them.
vi.setConfig({ testTimeout: 60_000 })

const CARDS = [44_100, 48_000]
/** where each instrument is really played, in Hz */
const plucks: Record<PluckVoice, readonly number[]> = {
  oud: [98, 146.83, 220, 293.66, 440], qanun: [220, 293.66, 440, 587.33, 880, 1174.66], low: [65.4, 73.4, 98, 146.8],
  lyre: [146.8, 293.7, 440, 587.3, 880], pizz: [98, 196, 392, 587.3], felt: [146.8, 293.7, 440, 587.3],
}
const bars: Record<BarVoice, readonly number[]> = {
  chime: [440, 880, 1760], bell: [293.7, 587.3, 1174.7], glass: [220, 440, 880], wood: [220, 440, 587.3], pipe: [293.7, 587.3], harbour: [130.8, 146.8],
}
const loops: readonly LoopVoice[] = ['low', 'strings', 'choir', 'glass', 'pipes']
const lines: readonly LineVoice[] = ['ney', 'duduk', 'clarinet', 'bow', 'horn']
const skins: readonly SkinVoice[] = ['frame', 'frameEdge', 'doum', 'tek', 'ka', 'slap', 'riq', 'zill', 'tick', 'tock', 'clank', 'steam']
const things: readonly ThingName[] = [
  'flutter', 'wing', 'roar', 'puff', 'sigh', 'swing', 'leap', 'fly', 'dive', 'rise', 'bloom', 'stone', 'plank', 'tile', 'metal', 'pane', 'cloth', 'thud',
  'cord', 'latch', 'hinge', 'vane', 'thread', 'lid', 'awning', 'page', 'spark', 'purr', 'winch', 'tram', 'lap', 'drip', 'cricket', 'rope', 'bird',
]

const each = <V extends string>(table: Record<V, readonly number[]>) => (Object.entries(table) as [V, readonly number[]][]).flatMap(([voice, list]) => list.map(hz => [voice, hz] as const))

/** Everything that has a beginning and an end. */
const struck: readonly Spec[] = [
  ...each(plucks).flatMap(([voice, hz]) => [0, 1].map((take): Spec => ({ make: 'pluck', voice, hz, take }))),
  ...each(bars).map(([voice, hz]): Spec => ({ make: 'bar', voice, hz, third: voice === 'harbour' ? 1.25 : 1 })),
  ...skins.flatMap(voice => [62, 87].map((hz): Spec => ({ make: 'skin', voice, hz, take: 0 }))),
  ...things.map((name): Spec => ({ make: 'thing', name, hz: 98, seconds: name === 'winch' ? 3 : name === 'tram' ? 5 : 0, take: 1 })),
  ...lines.map((voice): Spec => ({ make: 'line', voice, notes: [{ at: 0.02, lasts: 0.4, hz: 293.7, loud: 0.8 }, { at: 0.42, lasts: 0.6, hz: 330.4, loud: 0.7, slide: true }] })),
]

const nameOf = (s: Spec) => ('voice' in s ? `${s.voice} ${'hz' in s ? s.hz : ''}` : s.name)

describe('tuning', () => {
  it('of plucked strings is within five cents, on every sound card', () => {
    let worst = 0
    for (const card of CARDS) for (const [voice, hz] of each(plucks)) {
      const spec: Spec = { make: 'pluck', voice, hz, take: 0 }
      const short = voice === 'pizz' || voice === 'felt'
      const { cents, sure } = listen(forge(spec, card)[0]!, rateFor(spec, card), hz, short ? 0.05 : 0.12, short ? 0.12 : 0.25)
      expect(sure, `${voice} ${hz}`).toBeGreaterThan(0.75)
      worst = Math.max(worst, Math.abs(cents))
    }
    expect(worst).toBeLessThan(5)
    // A tighter line than was asked for, so that a slow drift is noticed long before anyone could hear it.
    expect(worst).toBeLessThan(2)
  })
  it('of bells, glass, wood and pipes is within five cents', () => {
    for (const [voice, hz] of each(bars)) {
      if (voice === 'harbour') continue
      const spec: Spec = { make: 'bar', voice, hz, third: 1 }
      const { cents } = listen(forge(spec, 48_000)[0]!, rateFor(spec, 48_000), hz, 0.08, voice === 'wood' ? 0.15 : 0.4)
      expect(Math.abs(cents), `${voice} ${hz}`).toBeLessThan(5)
    }
  })
  it('of a breath settles on the note', () => {
    for (const voice of lines) for (const hz of [146.8, 293.7]) {
      const spec: Spec = { make: 'line', voice, notes: [{ at: 0.02, lasts: 2, hz, loud: 0.8 }] }
      const { cents } = listen(forge(spec, 48_000)[0]!, rateFor(spec, 48_000), hz, 0.4, 1.1)
      expect(Math.abs(cents), `${voice} ${hz}`).toBeLessThan(12)
    }
  })
  it('of held notes is within five cents', () => {
    for (const voice of loops) {
      const spec: Spec = { make: 'loop', voice, hz: 220 }
      const [left] = forge(spec, 48_000)
      expect(Math.abs(listen(left!, rateFor(spec, 48_000), 220, 0.5, 1.5).cents), voice).toBeLessThan(5)
    }
  })
})

describe('every sound', () => {
  it('starts and ends in silence, sits in the middle and is whole', () => {
    for (const spec of struck) for (const x of forge(spec, 48_000)) {
      const { broken, dc, first, last, top, clicks } = health({ rate: 48_000, left: x, right: x })
      expect(broken, nameOf(spec)).toBe(false)
      expect(top, nameOf(spec)).toBeGreaterThan(0.01)
      expect(top, nameOf(spec)).toBeLessThanOrEqual(1.5)
      expect(first, nameOf(spec)).toBeLessThan(1e-3)
      expect(last, nameOf(spec)).toBeLessThan(1e-3)
      expect(dc / top, nameOf(spec)).toBeLessThan(2e-3)
      expect(clicks, nameOf(spec)).toEqual([])
    }
  })
  it('that goes round has no seam', () => {
    for (const voice of [...loops, 'sea', 'wind', 'song'] as const) {
      const spec: Spec = { make: 'loop', voice, hz: voice === 'sea' || voice === 'wind' ? 0 : 220 }
      for (const x of forge(spec, 48_000)) {
        let steepest = 0
        for (let i = 1; i < x.length; i++) steepest = Math.max(steepest, Math.abs(x[i]! - x[i - 1]!))
        expect(Math.abs(x[0]! - x.at(-1)!), voice).toBeLessThanOrEqual(steepest)
      }
    }
  })
  it('is the same every time it is made', () => {
    for (const spec of struck.filter((_, i) => i % 9 === 0)) expect(forge(spec, 44_100)).toEqual(forge(spec, 44_100))
  })
  it('of an instrument is about as loud high up as low down', () => {
    for (const [voice, list] of Object.entries(plucks) as [PluckVoice, readonly number[]][]) {
      const levels = list.map(hz => {
        const spec: Spec = { make: 'pluck', voice, hz, take: 0 }
        return loudness(forge(spec, 48_000), rateFor(spec, 48_000), 0, 0.3)
      })
      expect(Math.max(...levels) - Math.min(...levels), voice).toBeLessThan(5)
    }
  })
})

describe('the rooms', () => {
  it('ring out from silence into silence, equally strong', () => {
    const power: number[] = []
    for (const name of Object.keys(rooms) as RoomName[]) {
      const ears = forge({ make: 'room', name }, 48_000)
      expect(ears).toHaveLength(2)
      let sum = 0
      for (const x of ears) {
        expect(Math.abs(x.at(-1)!), name).toBeLessThan(1e-3)
        for (const y of x) sum += y * y
      }
      power.push(sum)
    }
    expect(Math.max(...power) / Math.min(...power)).toBeLessThan(2)
  })
})
