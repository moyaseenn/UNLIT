/**
 * The music as paper: whatever the seed, the island and the light, the bars the
 * composer writes have to be playable, in the right hands, and come home.
 */
import { describe, expect, it, vi } from 'vitest'
import { dice } from '../../src/audio/random'
import { bands, bossBand, endingBand, modeFor, raceBand, shopBand, titleBand, type Band } from '../../src/audio/score/bands'
import { Composer, type Bar, type Mood } from '../../src/audio/score/composer'
import { dress } from '../../src/audio/score/dress'
import type { Style } from '../../src/audio/score/form'
import { calmStep, centsOf, modes, pitch, soundFifth } from '../../src/audio/score/modes'
import { barsIn, read, write } from '../../src/audio/score/notation'
import * as tunes from '../../src/audio/score/tunes'
import { islands } from './places'

// Hundreds of bars are written in here, and a busy machine takes its time over them.
vi.setConfig({ testTimeout: 60_000 })

const everyTune = [...islands.flatMap(i => tunes[i]), ...tunes.title, ...Object.values(tunes.moth), ...Object.values(tunes.lamps), ...tunes.race, ...tunes.shop]

interface Job {
  name: string
  band: Band
  mood: Mood
}

const mood = (band: Band, style: Style, level: number, mode = band.mode): Mood => ({ style, level, pins: Math.round((level / 12) * band.buildings), mode })
const wrap = (step: number) => ((step % 7) + 7) % 7
const levelOf = (lit: number) => (lit <= 0 ? 0 : Math.max(1, 12 * lit ** 0.6))

/** every scene of every island, dark, a little lit and full */
const jobs: Job[] = islands.flatMap(island => [
  ...[0, 0.05, 0.3, 0.6, 1].flatMap(lit =>
    (['song', 'bed', 'stars'] as const).map(style => ({ name: `${island} ${style} ${lit}`, band: bands[island], mood: mood(bands[island], style, levelOf(lit), modeFor(island, lit)) }))),
  ...[1, 2, 3, 4, 5].map(round => ({ name: `${island} boss ${round}`, band: bossBand(island), mood: mood(bossBand(island), 'fight', round * 2) })),
  ...[1, 2, 3].map(lap => ({ name: `${island} race ${lap}`, band: raceBand(island), mood: mood(raceBand(island), 'dash', 3 + lap * 2) })),
  { name: `${island} shop`, band: shopBand(island), mood: mood(shopBand(island), 'song', 6) },
])
jobs.push({ name: 'title', band: titleBand, mood: mood(titleBand, 'song', 8) }, { name: 'ending', band: endingBand, mood: mood(endingBand, 'tale', 12) })

const perform = ({ band, mood }: Job, bars: number, seed: number): Bar[] => {
  const c = new Composer(band, mood, seed)
  return Array.from({ length: bars }, () => c.next())
}

describe('scales', () => {
  it('are seven rising steps with a true fifth on the first', () => {
    for (const m of Object.values(modes)) {
      expect([...m.cents].sort((a, b) => a - b)).toEqual(m.cents)
      expect(soundFifth(m, 0)).toBe(true)
      expect(pitch({ tonic: 100, mode: m }, 4)).toBeCloseTo(150, 0)
      expect(pitch({ tonic: 100, mode: m }, -7)).toBeCloseTo(50, 6)
    }
  })
  it('keep the player off the note that grinds against the drone', () => {
    for (const m of Object.values(modes)) for (let n = 0; n < 12; n++) {
      const cents = ((centsOf(m, calmStep(m, n)) % 1200) + 1200) % 1200
      expect(cents === 0 || cents > 150, `${m.name} ${n}`).toBe(true)
    }
  })
})

describe('notation', () => {
  it('reads what it writes', () => {
    for (let s = -14; s < 21; s++) expect(write(s)).toMatch(/^[1-9](,{0,2}|'|")$/)
    expect(read('1 2, 3:2 -:2 /5:2', 8)).toEqual([
      { at: 0, lasts: 1, step: 0 }, { at: 1, lasts: 1, step: -6 }, { at: 2, lasts: 2, step: 2 }, { at: 6, lasts: 2, step: 4, slide: true },
    ])
  })
  it('refuses a bar that does not add up', () => {
    expect(() => read('1 2 3', 4)).toThrow(/has 3 pulses, not 4/)
    expect(() => read('1 x 3 4', 4)).toThrow(/cannot read "x"/)
  })
})

describe('the tunes', () => {
  it('are four bars that ask, four that answer and a way to go on', () => {
    for (const t of everyTune) {
      const pulses = t.meter.reduce((a, b) => a + b)
      for (const [text, over, bars] of [[t.call, t.callOver, 4], [t.answer, t.answerOver, 4], [t.onward, t.onwardOver, 2]] as const) {
        expect(barsIn(text), t.name).toBe(bars)
        expect(over.split(' '), t.name).toHaveLength(bars)
        const steps = read(text, pulses).map(x => x.step)
        expect(Math.min(...steps), t.name).toBeGreaterThanOrEqual(-7)
        expect(Math.max(...steps), t.name).toBeLessThanOrEqual(8)
        for (let i = 1; i < steps.length; i++) expect(Math.abs(steps[i]! - steps[i - 1]!), t.name).toBeLessThanOrEqual(7)
      }
      // The answer comes home, the way on does not end on the lowest note.
      expect(wrap(read(t.answer, pulses).at(-1)!.step), t.name).toBe(t.name === 'Across the water' ? 3 : 0)
      expect(read(t.onward, pulses).at(-1)!.step, t.name).not.toBe(0)
    }
  })
  it('hide the five lamps in the title and turn them upside down for the moths', () => {
    const strong = (text: string) => read(text, 8).filter(t => t.lasts >= 1).map(t => t.step)
    expect(strong(tunes.title[0]!.call).slice(0, 5)).toEqual([0, 1, 2, 4, 7])
    expect(strong(tunes.lamps[8].call).slice(0, 5)).toEqual([0, 1, 2, 4, 7])
    expect(strong(tunes.moth[8].call).slice(0, 5)).toEqual([7, 6, 4, 2, 0])
  })
  it('of the lamps and the moths fit on top of each other, bar for bar', () => {
    for (const p of [6, 7, 8] as const) {
      const [up, down] = [tunes.lamps[p], tunes.moth[p]]
      expect(up.callOver).toBe(down.callOver)
      expect(up.answerOver).toBe(down.answerOver)
      expect(up.onwardOver).toBe(down.onwardOver)
      // Where both have a long note, they are never neighbours in the scale.
      const [a, b] = [up, down].map(t => read(`${t.call}|${t.answer}`, p))
      for (const x of a!) for (const y of b!) {
        const together = Math.min(x.at + x.lasts, y.at + y.lasts) - Math.max(x.at, y.at)
        if (together < 2) continue
        const apart = wrap(x.step - y.step)
        expect([1, 6], `${p}: ${write(x.step)} against ${write(y.step)} at ${x.at}`).not.toContain(apart)
      }
    }
  })
})

describe('dressing a tune up', () => {
  it('leaves its length, its last note and most of its strong beats alone', () => {
    for (const t of everyTune) {
      const pulses = t.meter.reduce((a, b) => a + b)
      const plain = read(`${t.call}|${t.answer}`, pulses)
      let kept = 0
      let strong = 0
      for (let seed = 0; seed < 40; seed++) {
        const dressed = dress(plain, pulses, dice(seed), 0.7)
        const [a, b] = [plain.at(-1)!, dressed.at(-1)!]
        expect(b.step, t.name).toBe(a.step)
        expect(b.at + b.lasts, t.name).toBeCloseTo(a.at + a.lasts, 6)
        dressed.forEach((x, i) => {
          const next = dressed[i + 1]
          if (x.lasts <= 0 || (next && next.at < x.at + x.lasts - 1e-6)) expect.fail(`${t.name} runs over itself at ${x.at}`)
        })
        for (const x of plain.filter(x => x.at % pulses === 0)) {
          strong++
          if (dressed.some(y => y.at === x.at && y.step === x.step)) kept++
        }
      }
      expect(kept / strong, t.name).toBe(1)
    }
  })
})

describe('the composer', () => {
  it('writes only bars that can be played', () => {
    for (const job of jobs) for (const seed of [1, 22, 333]) {
      for (const bar of perform(job, 80, seed)) {
        const say = `${job.name}, seed ${seed}, bar ${bar.count}: ${bar.says}`
        expect(bar.meter.reduce((a, b) => a + b), say).toBe(bar.pulses)
        expect(bar.pulse, say).toBeGreaterThan(0.1)
        for (const h of bar.hits) {
          const ok = h.at >= 0 && h.at < bar.pulses && h.lasts > 0 && h.loud > 0 && h.loud <= 1.1 && Number.isFinite(h.step) && Math.abs(h.lift ?? 0) < 12
          if (!ok) expect.fail(`${say}: ${JSON.stringify({ ...h, part: h.part.id })}`)
          if ((h.part.sound.by === 'skin') !== (h.skin !== undefined)) expect.fail(`${say}: ${h.part.id} has the wrong kind of stroke`)
          const hz = pitch(bar.key, h.step + h.part.octave * 7)
          if (h.skin === undefined && (hz < 55 || hz > 4200)) expect.fail(`${say}: ${h.part.id} at ${hz.toFixed(0)} Hz`)
        }
        for (const s of bar.sung) {
          if (s.part.sound.by !== 'line') expect.fail(`${say}: ${s.part.id} cannot sing`)
          s.tones.forEach((t, i) => {
            const next = s.tones[i + 1]
            if (t.lasts <= 0 || t.at < 0 || (next && next.at < t.at + t.lasts - 1e-6)) expect.fail(`${say}: ${s.part.id} sings over itself, ${JSON.stringify(s.tones)}`)
          })
          expect(s.tones.at(-1)!.at + s.tones.at(-1)!.lasts, say).toBeLessThanOrEqual(4 * bar.pulses + 1e-6)
        }
      }
    }
  })

  it('never writes the same bar of a player twice at once', () => {
    for (const job of jobs) for (const bar of perform(job, 64, 7)) {
      const seen = new Set<string>()
      for (const h of bar.hits) {
        const id = `${h.part.id} ${h.at} ${h.step} ${h.skin ?? ''}`
        if (seen.has(id)) expect.fail(`${job.name}, bar ${bar.count}: ${id}`)
        seen.add(id)
      }
    }
  })

  it('has nothing but one far string in the dark, and nothing at all while somebody thinks there', () => {
    for (const island of islands) for (const style of ['song', 'stars'] as const) {
      const bars = perform({ name: '', band: bands[island], mood: mood(bands[island], style, 0) }, 24, 5)
      const who = new Set(bars.flatMap(b => [...b.hits, ...b.sung]).map(h => h.part.role))
      expect([...who]).toEqual(['ember'])
    }
    for (const island of islands) {
      const bars = perform({ name: '', band: bands[island], mood: mood(bands[island], 'bed', 0) }, 24, 5)
      expect(bars.flatMap(b => [...b.hits, ...b.sung])).toEqual([])
    }
  })

  it('gives every light a voice: players only ever join as the town lights up', () => {
    for (const island of islands) {
      const band = bands[island]
      let before = 0
      for (let level = 1; level <= 12; level++) {
        const c = new Composer(band, mood(band, 'song', level), 3)
        const now = band.parts.filter(p => c.hears(p)).length
        expect(now, `${island} at ${level}`).toBeGreaterThanOrEqual(before)
        before = now
      }
      // At full light everybody on the list really plays within a couple of minutes.
      const heard = new Set(perform({ name: '', band, mood: mood(band, 'song', 12) }, 96, 4).flatMap(b => [...b.hits, ...b.sung]).map(h => h.part.id))
      expect(band.parts.filter(p => !['ember', 'drops'].includes(p.role) && !heard.has(p.id)).map(p => p.id)).toEqual([])
    }
  })

  it('lets somebody who has just sat down be heard within two bars', () => {
    for (const island of islands) {
      const band = bands[island]
      for (const p of band.parts) {
        if (p.joins < 2 || ['ember', 'drops', 'pins', 'halo', 'canon', 'counter', 'answer', 'pad', 'drone', 'crown', 'tune'].includes(p.role)) continue
        const c = new Composer(band, mood(band, 'song', p.joins - 0.5), 11)
        for (let i = 0; i < 6; i++) c.next()
        expect(c.feel(mood(band, 'song', p.joins))).toBe(false)
        const heard = [c.next(), c.next()].some(b => b.hits.some(h => h.part === p))
        expect(heard, `${island} ${p.id}`).toBe(true)
      }
    }
  })

  it('never bends a tune while it is being sung: a new scale waits for the next page', () => {
    for (let after = 1; after < 12; after++) {
      const composer = new Composer(bands.dawnwick, mood(bands.dawnwick, 'song', 6, modes.nahawand), 4)
      for (let i = 0; i < after; i++) composer.next()
      composer.feel(mood(bands.dawnwick, 'song', 7, modes.rast))
      const bars = Array.from({ length: 20 }, () => composer.next())
      const turned = bars.findIndex(b => b.key.mode === modes.rast)
      expect(bars[turned]!.says, `asked after ${after} bars`).toMatch(/ 1\/\d+$/)
      expect(bars.slice(turned).every(b => b.key.mode === modes.rast)).toBe(true)
      expect(bars.slice(0, turned).every(b => b.key.mode === modes.nahawand)).toBe(true)
    }
  })

  it('puts players away again when the lights go out, the last to come first', () => {
    for (const island of islands) {
      const band = bands[island]
      const c = new Composer(band, mood(band, 'song', 12), 9)
      let before = band.parts.filter(p => c.hears(p)).length
      for (const level of [10, 8, 6, 4, 2, 1]) {
        c.feel(mood(band, 'song', level))
        const now = band.parts.filter(p => c.hears(p))
        expect(now.length).toBeLessThan(before)
        expect(now.every(p => p.joins <= level)).toBe(true)
        before = now.length
        const bar = c.next()
        expect([...bar.hits, ...bar.sung].every(h => h.part.joins <= level)).toBe(true)
      }
    }
  })

  it('plays the same piece again from the same seed, and another one from another', () => {
    const paper = (seed: number) => JSON.stringify(perform(jobs.find(j => j.name === 'saltwick song 1')!, 40, seed).map(b => b.hits.map(h => [h.part.id, h.at, h.step])))
    expect(paper(5)).toBe(paper(5))
    expect(paper(5)).not.toBe(paper(6))
  })

  it('repeats itself enough to be hummed and changes enough not to be a loop', () => {
    for (const island of islands) {
      const job = jobs.find(j => j.name === `${island} song 1`)!
      const lines = perform(job, 128, 2).map(b => JSON.stringify([...b.hits.filter(h => h.leads).map(h => [h.at, h.step]), ...b.sung.map(s => s.tones.map(t => [t.at, t.step]))])).filter(l => l !== '[]')
      const again = lines.filter((l, i) => lines.indexOf(l) < i).length / lines.length
      expect(again, island).toBeGreaterThan(0.15)
      expect(again, island).toBeLessThan(0.8)
      // No sixteen bars come round again exactly.
      const pages = Array.from({ length: Math.floor(lines.length / 16) }, (_, i) => lines.slice(i * 16, i * 16 + 16).join())
      expect(new Set(pages).size, island).toBe(pages.length)
    }
  })
})
