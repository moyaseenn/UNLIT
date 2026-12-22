/**
 * What comes next: the order of tunes, rests and arrivals.
 *
 * A verse is four passages of eight bars. The first and third end open, the
 * second and fourth come home, so there is a small cadence every eight bars and
 * a real one every sixteen. Verses are chosen, never repeated back to back, and
 * a quiet town leaves long gaps between them.
 */
import type { Dice } from '../random'
import type { Band } from './bands'
import type { Tune } from './tunes'
import { lamps, moth, saltwick, title } from './tunes'

/** How a scene uses its band. */
export type Style =
  /** walking about: the whole song */
  | 'song'
  /** somebody is writing code: hardly anything */
  | 'bed'
  /** the map: every lit window is one bell */
  | 'stars'
  /** a Great Moth: no rests, more players every round */
  | 'fight'
  /** a race: no rests at all */
  | 'dash'
  /** the end of the story, in order */
  | 'tale'

export interface Passage {
  kind: 'tune' | 'rest' | 'ember' | 'bed' | 'stars'
  bars: number
  tune: Tune
  /** another tune sung on top of this one, by somebody of a different kind */
  against?: Tune
  home: boolean
  /** 0 to 1: how many players lift their instruments */
  energy: number
  /** how much the tune is dressed up this time */
  dressed: number
  /** the first passage after a gap */
  opens: boolean
}

type Shape = readonly (readonly [tune: 'main' | 'other' | 'third', energy: number])[]

const verses: readonly Shape[] = [
  [['main', 0.5], ['main', 0.75], ['other', 0.45], ['main', 1]],
  [['main', 0.6], ['other', 0.45], ['other', 0.7], ['main', 0.9]],
  [['other', 0.4], ['main', 0.65], ['third', 0.8], ['main', 0.55]],
  [['third', 0.55], ['main', 0.8], ['other', 0.5], ['third', 0.95]],
]

export class Form {
  private queue: Passage[] = []
  private verse = -1
  private told = 0
  private readonly band: Band
  private readonly dice: Dice

  constructor(band: Band, dice: Dice) {
    this.band = band
    this.dice = dice
  }

  /** Throw away what was planned; the next passage starts something new. */
  clear(): void {
    this.queue = []
  }

  next(style: Style, level: number): Passage {
    if (this.queue.length === 0) this.plan(style, level)
    return this.queue.shift()!
  }

  private passage(p: Partial<Passage>): Passage {
    return { kind: 'tune', bars: 8, tune: this.band.tunes[0]!, home: true, energy: 0.5, dressed: 0, opens: false, ...p }
  }

  private rest(bars: number, energy = 0.2): void {
    this.queue.push(this.passage({ kind: 'rest', bars, energy }))
  }

  private plan(style: Style, level: number): void {
    const { tunes } = this.band
    switch (style) {
      case 'bed':
        this.queue.push(this.passage({ kind: 'bed', bars: 16 }))
        return
      case 'stars':
        this.queue.push(this.passage({ kind: level < 1 ? 'ember' : 'stars', bars: level < 1 ? 4 : 16, tune: tunes[this.told++ % tunes.length]! }))
        return
      case 'fight': {
        // Two rounds belong to the moth. In the third the lamps answer it, in the fourth both are sung at once now and then, in the last nearly always.
        const [wings, five] = tunes as [Tune, Tune]
        const e = Math.min(1, 0.45 + level * 0.055)
        const more = Math.min(1, e + 0.15)
        const alone = [this.passage({ home: false, energy: e, opens: true }), this.passage({ energy: more, dressed: 0.3 })]
        const turns = [this.passage({ home: false, energy: e, opens: true }), this.passage({ tune: five, energy: more, dressed: 0.15 })]
        const both = [this.passage({ against: five, home: false, energy: more }), this.passage({ tune: wings, against: five, energy: 1, dressed: 0.2 })]
        const together = level >= 9 ? this.told % 3 !== 2 : level >= 7 && this.told % 2 === 1
        this.queue.push(...(level < 5 ? alone : together ? both : turns))
        if (this.told++ % 2 === 1) this.rest(2, 0.6)
        return
      }
      case 'dash': {
        const t = tunes[this.told++ % tunes.length]!
        this.queue.push(this.passage({ tune: t, home: false, energy: 0.7 }), this.passage({ tune: t, energy: 1, dressed: 0.25 }))
        return
      }
      case 'tale':
        if (this.told++ === 0) this.tell()
        else this.sing(level, 0.65)
        return
      case 'song':
        if (level < 1) {
          this.queue.push(this.passage({ kind: 'ember', bars: 3 + this.dice.whole(3) }))
          return
        }
        this.sing(level, 1)
    }
  }

  /** @param most how loud the loudest passage may get */
  private sing(level: number, most: number): void {
    const known = this.band.tunes.slice(0, Math.min(this.band.tunes.length, 1 + Math.floor(level / 2.6)))
    const main = known[0]!
    const others = known.slice(1)
    // A piece opens with the island's own tune, and the same verse never comes twice running.
    let pick = this.verse < 0 ? this.dice.whole(2) : this.dice.whole(verses.length)
    if (pick === this.verse) pick = (pick + 1) % verses.length
    this.verse = pick
    const shift = this.dice.whole(Math.max(1, others.length))
    const find = (which: 'main' | 'other' | 'third') =>
      which === 'main' || others.length === 0 ? main : others[(shift + (which === 'third' ? 1 : 0)) % others.length]!
    verses[pick]!.forEach(([which, energy], i) => {
      const home = i % 2 === 1
      // While only a few players are awake there is no sense in asking half of them to wait.
      const e = Math.min(most, level < 5 ? 0.5 + energy * 0.5 : energy)
      this.queue.push(this.passage({ tune: find(which), home, energy: e, dressed: i === 0 ? 0.12 : 0.3 + this.dice.next() * 0.3, opens: i === 0 || level < 3 }))
      if (level < 3 && home) this.rest(4)
      else if (level < 3) this.rest(2)
      else if (level < 6 && home) this.rest(2)
    })
    this.rest(level < 6 ? 4 : 2, level < 6 ? 0.2 : 0.45)
  }

  /** The ending: the title comes back in daylight, the first island and the last, and then the lamps and the moths together. */
  private tell(): void {
    const [climb, lantern, morning] = this.band.tunes as [Tune, Tune, Tune]
    const unlit = title[0]!
    const five = lamps[8]
    this.rest(2, 0.2)
    const steps: [tune: Tune, home: boolean, energy: number, dressed: number, against?: Tune][] = [
      [unlit, false, 0.3, 0],
      [unlit, true, 0.5, 0.2],
      [saltwick[0]!, true, 0.6, 0.3],
      [lantern, false, 0.7, 0.2],
      [climb, true, 0.85, 0.2],
      [five, false, 1, 0, moth[8]],
      [five, true, 1, 0, moth[8]],
      [morning, true, 1, 0.2],
    ]
    for (const [tune, home, energy, dressed, against] of steps) this.queue.push(this.passage({ tune, home, energy, dressed, opens: energy === 0.3, ...(against ? { against } : {}) }))
    this.rest(4, 0.3)
  }
}
