/**
 * The whole engine, played on a sound card made of paper: what happens when,
 * whether it is in tune with the music, and whether it is ever put away again.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { EffectName, EffectOptions } from '../../src/audio'
import { effectNames } from '../../src/audio/effects'
import { Engine, scenes, type MusicOptions, type Scene } from '../../src/audio/engine'
import type { Maker } from '../../src/audio/bank'
import { forge, type Spec } from '../../src/audio/forge'
import type { Key } from '../../src/audio/score/modes'
import { PaperBuffer, PaperCard, PaperHelper, type PaperNode, type PaperSource } from './paper'
import { islands } from './places'

// Nobody listens here, so nothing has to be made; how long a sound lasts is enough.
vi.mock(import('../../src/audio/forge'), async original => ({ ...(await original()), forge: (await import('./paper')).blankSound }))
vi.setConfig({ testTimeout: 60_000 })

type Group = 'music' | 'effects' | 'air'

/** The game as the engine sees it: a clock, and somebody who looks at it ten times a second. */
class Night {
  readonly card = new PaperCard()
  readonly engine: Engine
  /** which part of the desk every sound went to, written down while it was still plugged in */
  private readonly groups = new Map<PaperSource, Group>()
  constructor(seed = 1, maker: Maker = 'now') {
    this.engine = new Engine(this.card.plugged, maker, seed)
  }
  get now(): number {
    return this.card.currentTime
  }
  /** @param each something to do every tenth of a second */
  pass(seconds: number, each: () => void = () => undefined): this {
    const end = this.now + seconds
    while (this.now < end - 1e-9) {
      each()
      this.engine.tick(this.now)
      for (let i = this.groups.size; i < this.card.sources.length; i++) this.groups.set(this.card.sources[i]!, this.groupOf(this.card.sources[i]!))
      this.card.advance(this.now + 0.1)
    }
    return this
  }
  private groupOf(source: PaperSource): Group {
    const { desk } = this.engine
    const ways = (['music', 'effects', 'air'] as const).flatMap(name => [desk[name].dry, desk[name].wet].map(node => [node as unknown as PaperNode, name] as const))
    let front: PaperNode[] = [source]
    while (front.length) {
      const [, name] = ways.find(([node]) => front.includes(node)) ?? []
      if (name) return name
      front = front.flatMap(n => [...n.to])
    }
    throw new Error('a sound that goes nowhere')
  }
  music(scene: Scene, options: MusicOptions = {}): this {
    this.engine.music(scene, options, this.now)
    return this
  }
  play(name: EffectName, options: EffectOptions = {}): this {
    this.engine.play(name, options, this.now)
    return this
  }
  /** what began between two moments, by what it was made from */
  began(group: Group, from: number, to: number): Spec[] {
    return this.card.sources.filter(s => s.starts >= from && s.starts < to && this.groups.get(s) === group).map(s => s.buffer!.spec!)
  }
  /** the long notes of the band that are sounding at a moment */
  held(at: number): number {
    return this.card.heard(at).filter(s => s.loop && this.groups.get(s) === 'music').length
  }
}

beforeEach(() => vi.stubGlobal('AudioBuffer', PaperBuffer))

const all = (island: MusicOptions['island'], lit: number, round = 3) => scenes.map(scene => ({ scene, options: { island, lit, round } satisfies MusicOptions }))

describe('the night around the music', () => {
  it('has its small sounds back after a Great Moth has held its breath', () => {
    const night = new Night().music('street', { island: 'saltwick', lit: 0.5 }).pass(60)
    const usual = night.began('air', 1, 60).length
    expect(usual).toBeGreaterThan(15)
    // A shop window keeps most of them out, and they are back as soon as the door opens.
    const shop = new Night().music('shop', { island: 'saltwick' }).pass(20).music('street').pass(20)
    expect(shop.began('air', 20, 40).length).toBeGreaterThan(shop.began('air', 1, 20).length + 5)
    night.music('boss', { round: 1 }).pass(30)
    expect(night.began('air', 61.5, 90)).toHaveLength(0)
    night.music('street').pass(60)
    expect(night.began('air', 90, 150).length).toBeGreaterThan(usual * 0.5)
  })

  it('is all there is for the first minute of a dark street, and then there is one far string', () => {
    for (const island of islands) {
      const night = new Night(7).music('street', { island, lit: 0 }).pass(130)
      expect(night.began('music', 0, 60), island).toHaveLength(0)
      const far = night.began('music', 60, 130)
      expect(far.length, island).toBeGreaterThan(0)
      expect(new Set(far.map(spec => ('voice' in spec ? spec.voice : spec.make))).size, island).toBe(1)
    }
  })
})

/** Cents from the nearest step of the scale. */
const astray = (hz: number, { tonic, mode }: Key): number => {
  const cents = 1200 * Math.log2(hz / tonic)
  return Math.min(...mode.cents.flatMap(c => [c, c + 1200]).map(c => Math.abs((((cents - c) % 1200) + 1800) % 1200 - 600)))
}
/** What a sound is in tune with, if it is in tune with anything. */
const pitches = (spec: Spec): number[] => {
  if (spec.make === 'line') return spec.notes.map(n => n.hz)
  if (spec.make === 'pluck' || spec.make === 'bar') return [spec.hz]
  if (spec.make === 'loop') return spec.hz ? [spec.hz] : []
  return spec.make === 'thing' && ['roar', 'awning', 'winch', 'tram', 'drip'].includes(spec.name) ? [spec.hz] : []
}

describe('everything that has a pitch', () => {
  it('is a step of the scale that is playing, on every island, in every scene, for every effect', () => {
    let heard = 0
    for (const island of islands) for (const { scene, options } of all(island, 0.7)) {
      const night = new Night(3).music(scene, options)
      const keys: Key[] = []
      let n = 0
      night.pass(16, () => {
        keys.push(night.engine.keyAt(night.now))
        // One effect every fifth of a second, all of them in turn.
        if (keys.length % 2 === 0) night.play(effectNames[n % effectNames.length]!, { n: n % 9, step: n % 13, depth: n % 3, key: 'unlit'[n++ % 5]! })
      })
      for (const source of night.card.sources) {
        const key = keys[Math.min(keys.length - 1, Math.floor(source.starts * 10))]!
        for (const hz of pitches(source.buffer!.spec!)) {
          expect(astray(hz * source.playbackRate.lands, key), `${island} ${scene} ${JSON.stringify(source.buffer!.spec).slice(0, 80)} at ${source.starts}`).toBeLessThan(3)
          heard++
        }
      }
    }
    expect(heard).toBeGreaterThan(5000)
  })
})

describe('Dawnwick', () => {
  it('goes from minor to morning as it is lit, and everything the player does goes with it', () => {
    const night = new Night(9).music('street', { island: 'dawnwick', lit: 0.1 })
    const keys: Key[] = []
    let n = 0
    night.pass(200, () => {
      keys.push(night.engine.keyAt(night.now))
      if (keys.length % 100 === 0) night.music('street', { lit: 0.1 + night.now / 220 })
      if (keys.length % 7 === 0) night.play('hop', { step: n++ % 12 })
    })
    expect([...new Set(keys.map(k => k.mode.name))]).toEqual(['nahawand', 'rast', 'ajam'])
    for (const source of night.card.sources) {
      // The page may have turned since somebody last looked at the clock.
      const now = Math.min(keys.length - 2, Math.floor(source.starts * 10))
      for (const hz of pitches(source.buffer!.spec!)) {
        const off = Math.min(...[now, now + 1].map(i => astray(hz * source.playbackRate.lands, keys[i]!)))
        expect(off, `${JSON.stringify(source.buffer!.spec).slice(0, 80)} at ${source.starts}`).toBeLessThan(3)
      }
    }
  })
})

describe('when the lights go out', () => {
  it('the players stop one at a time', () => {
    const night = new Night().music('street', { island: 'saltwick', lit: 1 }).pass(30)
    const level = () => (night.engine as unknown as { level: number }).level
    expect(level()).toBe(12)
    night.music('street', { lit: 0 })
    const seen: number[] = []
    night.pass(8, () => seen.push(level()))
    expect([...new Set(seen)]).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0])
    // From the first to the last of them it takes about as long as it takes to look around.
    expect(seen.lastIndexOf(1) / 10).toBeGreaterThan(3)
    expect(seen.lastIndexOf(1) / 10).toBeLessThan(6)
    night.pass(8)
    expect(night.began('music', night.now - 5, night.now)).toHaveLength(0)
  })
})

describe('a busy or careless game', () => {
  it('loses a few notes when nobody looks at the clock for two seconds, but never the drone, and carries on at once', () => {
    // Wherever in the piece it happens.
    for (let from = 20; from < 60; from += 3.7) {
      const night = new Night(5).music('street', { island: 'saltwick', lit: 1 }).pass(from)
      expect(night.held(night.now)).toBeGreaterThan(0)
      night.card.advance(night.now + 2)
      const woke = night.now
      night.pass(6)
      expect(night.began('music', woke, woke + 0.6).length, `after a pause at ${from}`).toBeGreaterThan(0)
      expect(night.held(woke + 3), `after a pause at ${from}`).toBeGreaterThan(0)
      // Nothing that was missed is played all at once.
      expect(night.began('music', woke - 0.01, woke + 0.05).length).toBeLessThan(16)
    }
  })

  it('may ask for the same music in every frame', () => {
    const [calm, eager] = [new Night(2), new Night(2)]
    for (const n of [calm, eager]) n.music('street', { island: 'foxwick', lit: 0.5 })
    calm.pass(30)
    eager.pass(30, () => {
      for (let i = 0; i < 6; i++) eager.music('street', { island: 'foxwick', lit: 0.5 })
    })
    expect(eager.card.sources).toHaveLength(calm.card.sources.length)
    expect(eager.card.asked).toBe(calm.card.asked)
  })

  it('may change its mind a thousand times', () => {
    const night = new Night().music('street', { island: 'saltwick', lit: 1 }).pass(20)
    for (let i = 0; i < 1000; i++) night.music(scenes[i % scenes.length]!, { island: islands[i % 6]!, lit: (i % 11) / 10, round: i % 6 })
    night.music('street', { island: 'saltwick', lit: 1 }).pass(40)
    const { wired } = night.card
    const quiet = new Night().music('street', { island: 'saltwick', lit: 1 }).pass(60)
    expect(wired.size).toBeLessThan(quiet.card.wired.size * 1.5)
    expect(night.began('music', 40, 60).length).toBeGreaterThan(50)
  })

  it('may have everything happen at once', () => {
    const night = new Night().music('boss', { island: 'cogwick', round: 5 }).pass(10)
    let most = 0
    night.pass(1.5, () => {
      for (const name of effectNames) night.play(name, { n: 3, hour: 12, seconds: 20 })
      // Whoever has just been pushed out is still fading, for less than a tenth of a second.
      most = Math.max(most, night.card.heard(night.now).filter(s => s.ends > night.now + 0.08).length)
      expect(most).toBeLessThanOrEqual(100)
    })
    expect(most).toBeGreaterThan(60)
    night.pass(60)
    expect(night.card.heard(night.now).length).toBeLessThan(60)
  })
})

describe('sounds that are still being made', () => {
  const roars = (night: Night) => night.began('effects', 0, Infinity).filter(spec => spec.make === 'thing' && spec.name === 'roar').length
  const asked = () => {
    const helper = new PaperHelper(forge)
    const night = new Night(1, helper.plugged).music('boss', { island: 'saltwick', round: 1 })
    night.play('roar').pass(0.3)
    expect(roars(night)).toBe(0)
    return { night, deliver: () => { while (helper.orders.length) helper.deliver() } }
  }

  it('come in a moment late rather than hold up the picture', () => {
    const { night, deliver } = asked()
    deliver()
    night.pass(0.2)
    expect(roars(night)).toBe(1)
    const roar = night.card.sources.find(s => s.buffer!.spec?.make === 'thing')!
    expect(roar.starts).toBeGreaterThan(0.3)
    expect(roar.starts).toBeLessThan(0.45)
  })

  it('and not at all once their moment has passed', () => {
    const { night, deliver } = asked()
    night.pass(1)
    deliver()
    night.pass(2)
    expect(roars(night)).toBe(0)
  })
})

describe('an hour of the game', () => {
  it('leaves nothing lying around', () => {
    const night = new Night(11)
    const tour = islands.flatMap(island => all(island, 0.2).concat(all(island, 1, 5)))
    const sizes: number[] = []
    let n = 0
    night.pass(3600, () => {
      const tenth = Math.round(night.now * 10)
      if (tenth % 370 === 0) {
        const { scene, options } = tour[(tenth / 370) % tour.length]!
        night.music(scene, options)
        sizes.push(night.card.wired.size)
      }
      if (tenth % 3 === 0) night.play(effectNames[(n * 7) % effectNames.length]!, { n: n % 9, step: n++ % 12 })
    })
    const [early, late] = [Math.max(...sizes.slice(1, 20)), Math.max(...sizes.slice(-20))]
    expect(late).toBeLessThan(early * 1.25)
    expect(night.engine.bank.size).toBeLessThanOrEqual(80 * 1024 * 1024)
    expect(night.card.sources.length).toBeGreaterThan(30_000)
  })
})
