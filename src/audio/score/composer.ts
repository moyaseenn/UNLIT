/**
 * Turns a band, its tunes and the state of the town into bars of music, one
 * after another, for as long as anybody is listening.
 *
 * The composer never picks notes at random. Tunes are written by hand; what is
 * decided here is who sings, who answers, how a repeat is dressed and who sits
 * out. Everything it decides comes from one set of dice, so a seed is a piece.
 */
import { dice, type Dice } from '../random'
import type { SkinVoice } from '../forge'
import type { Band, Part, Role } from './bands'
import { bones, dress, reply, type Manner } from './dress'
import { Form, type Passage, type Style } from './form'
import { calmStep, centsOf, pitch, soundFifth, type Key, type Mode } from './modes'
import { read, type Tone } from './notation'
import { beats, chordNotes, chordSteps } from './patterns'
import { embers } from './tunes'

export interface Hit {
  part: Part
  /** pulses from the start of the bar */
  at: number
  lasts: number
  step: number
  /** 0 to 1 */
  loud: number
  how?: 'slide' | 'roll'
  skin?: SkinVoice
  /** decibels on top of the part's own level */
  lift?: number
  /** has the tune, or a reply to it */
  leads?: boolean
}

export interface SungTone extends Tone {
  loud: number
}

/** A whole phrase for a player who breathes. It starts in this bar and may run on past it. */
export interface Sung {
  part: Part
  tones: SungTone[]
  lift: number
}

export interface Bar {
  /** bars since the piece began */
  count: number
  meter: readonly number[]
  pulses: number
  /** seconds */
  pulse: number
  lilt: number
  key: Key
  hits: Hit[]
  sung: Sung[]
  /** for people reading the score on paper */
  says: string
}

export interface Mood {
  style: Style
  /** 0 nothing lit to 12 everything lit */
  level: number
  /** lit buildings, each of them one pin on the cylinder */
  pins: number
  mode: Mode
}

/** One passage, worked out as soon as it begins. */
interface Page {
  passage: Passage
  pulses: number
  tones: Tone[]
  roots: number[]
  /** where each chord begins, for how many bars, and which of its notes would rub against the tune */
  chords: { bar: number; bars: number; root: number; avoid: ReadonlySet<number> }[]
  /** who has the tune, for the call and for the answer */
  singers: readonly [Part, Part]
  /** who fills the gaps */
  filler: Part | null
  /** another player at the same time, with the same tune dressed differently, or with the tune that belongs on top of it */
  double: { part: Part; tones: Tone[]; lift: number } | null
  manner: Manner
  silent: string | null
}

interface Here {
  page: Page
  bar: number
  root: number
  nextRoot: number
  energy: number
  /** tones of the tune that start in this bar, counted from its first pulse */
  tones: Tone[]
  hits: Hit[]
  sung: Sung[]
}

const same = (a: ReadonlySet<number>, b: ReadonlySet<number>) => a.size === b.size && [...a].every(x => b.has(x))
const wrap = (step: number) => ((step % 7) + 7) % 7

export class Composer {
  readonly band: Band
  private mood: Mood
  /** the scale the town is in by now. A tune is never bent while somebody is singing it, so it waits for the next page */
  private scale: Mode
  private readonly dice: Dice
  private readonly form: Form
  private page: Page | null = null
  private at = 0
  private count = 0
  private readonly last = new Map<string, number[]>()
  /** players who have just sat down play whatever happens, and a little louder, so that the town hears them arrive */
  private readonly arriving = new Map<string, number>()
  private readonly cylinder: { bar: number; at: number; up: number; rank: number }[]
  /** the pins pushed in most recently, which ring out for one turn of the cylinder so you can hear your own */
  private fresh = { from: Infinity, until: 0 }

  constructor(band: Band, mood: Mood, seed: number) {
    this.band = band
    this.mood = mood
    this.scale = mood.mode
    this.dice = dice(seed)
    this.form = new Form(band, this.dice)
    this.cylinder = pinned(band)
  }

  get key(): Key {
    return { tonic: this.band.tonic, mode: this.mood.mode }
  }

  /**
   * The town changed. Whoever that wakes joins in at the next bar.
   * @returns whether the music has to start a new page rather than carry on
   */
  feel(mood: Mood): boolean {
    const before = this.mood
    this.mood = { ...mood, mode: before.mode }
    this.scale = mood.mode
    if (mood.style !== before.style || before.level < 1 !== mood.level < 1) {
      this.form.clear()
      this.page = null
      return true
    }
    for (const p of this.band.parts) if (p.joins > before.level && p.joins <= mood.level) this.arriving.set(p.id, this.count + 9)
    if (mood.pins > before.pins) this.fresh = { from: before.pins, until: this.count + this.band.pins.length + 1 }
    return false
  }

  next(): Bar {
    if (!this.page || this.at >= this.page.passage.bars) this.turn()
    const page = this.page!
    const bar = this.at
    const { passage, pulses } = page
    const here: Here = {
      page,
      bar,
      root: page.roots[bar % page.roots.length]!,
      nextRoot: page.roots[(bar + 1) % page.roots.length]!,
      energy: passage.energy,
      tones: page.tones.filter(t => t.at >= bar * pulses && t.at < (bar + 1) * pulses).map(t => ({ ...t, at: t.at - bar * pulses })),
      hits: [],
      sung: [],
    }
    const playing = this.band.parts.filter(p => this.plays(p, page))
    for (const p of playing) this.roles[p.role](p, here)
    for (const h of [...here.hits, ...here.sung]) if (this.justCame(h.part)) h.lift = (h.lift ?? 0) + 2.5
    const steady = playing.some(p => ['heart', 'hand', 'shake', 'bass', 'ripple'].includes(p.role))
    this.at++
    this.count++
    return {
      count: this.count - 1,
      meter: passage.tune.meter,
      pulses,
      // One musician alone hurries a little into a phrase and takes their time leaving it.
      pulse: (60 / this.band.pace) * (steady ? 1 : [1.05, 0.99, 1.02, 1.16][bar % 4]!),
      lilt: this.band.lilt,
      key: this.key,
      hits: here.hits,
      sung: here.sung,
      says: `${passage.kind === 'tune' ? passage.tune.name : passage.kind}${passage.kind === 'tune' ? (passage.home ? ', home' : ', onward') : ''} ${bar + 1}/${passage.bars}`,
    }
  }

  /** Whether a player has any business being heard in this mood, whatever passage is going on. */
  hears(p: Part): boolean {
    const { style, level } = this.mood
    const thin = style === 'bed' || style === 'stars'
    if (level < 1) return p.role === 'ember' && style !== 'bed'
    if (p.role === 'ember') return false
    if (p.role === 'drops') return thin
    if (!thin) return level >= p.joins
    return p.role === 'drone' || (p.role === 'pins' && style === 'stars') || (p.role === 'pad' && this.first('pad') === p && (style === 'stars' || level >= 2))
  }

  private plays(p: Part, page: Page): boolean {
    if (!this.hears(p)) return false
    const { passage } = page
    if (passage.kind === 'rest') return p.role === 'drone' || p.role === 'pad' || p.role === 'pins' || (p.role === 'heart' && passage.energy >= 0.4) || (p.role === 'hand' && passage.energy >= 0.6)
    if (passage.kind !== 'tune') return true
    return this.justCame(p) || p === page.singers[0] || p === page.singers[1] || (passage.energy >= p.needs && page.silent !== p.id)
  }

  private justCame(p: Part): boolean {
    return (this.arriving.get(p.id) ?? -1) > this.count
  }

  private first(role: Role): Part | undefined {
    return this.band.parts.find(p => p.role === role)
  }

  /** Works out the next passage from beginning to end. */
  private turn(): void {
    this.mood = { ...this.mood, mode: this.scale }
    const { band, dice, mood } = this
    const passage = this.form.next(mood.style, mood.level)
    const { tune } = passage
    const pulses = tune.meter.reduce((a, b) => a + b)
    this.at = 0
    let tones: Tone[] = []
    let written: Tone[] = []
    let roots: number[] = [0]
    switch (passage.kind) {
      case 'tune': {
        const answer = passage.home ? tune.answer : `${tune.answer.split('|').slice(0, 2).join('|')}|${tune.onward}`
        const over = passage.home ? tune.answerOver : `${tune.answerOver.split(' ').slice(0, 2).join(' ')} ${tune.onwardOver}`
        written = read(`${tune.call}|${answer}`, pulses)
        tones = passage.dressed > 0 ? dress(written, pulses, dice, passage.dressed) : written
        roots = `${tune.callOver} ${over}`.split(' ').map(t => this.rootOf(t))
        break
      }
      case 'stars': {
        // The map hears the tune from far away: only its bones, at half speed, and never quite all of them.
        written = read(`${tune.call}|${tune.answer}`, pulses)
        tones = bones(written, tune.meter).filter(t => t.at === 0 || dice.chance(0.85)).map(t => ({ ...t, at: t.at * 2, lasts: t.lasts * 2 }))
        roots = `${tune.callOver} ${tune.answerOver}`.split(' ').flatMap(t => [this.rootOf(t), this.rootOf(t)])
        break
      }
      case 'bed': {
        const [h, a, s] = [0, mood.mode.away - 1, mood.mode.side - 1]
        roots = [h, h, h, h, s, s, s, s, h, h, h, h, a, a, h, h]
        break
      }
      case 'ember':
        tones = read(dice.pick(embers), 8)
        break
      case 'rest':
        break
    }
    const page: Page = {
      passage, pulses, tones, roots,
      chords: this.chordsFor(passage.bars, pulses, tones, roots),
      singers: this.singers(passage),
      filler: null,
      double: null,
      manner: dice.pick(['echo', 'echo', 'turn', 'run']),
      silent: null,
    }
    this.page = page
    if (passage.kind !== 'tune') return

    const sings = (p: Part) => p === page.singers[0] || p === page.singers[1]
    const up = this.first('answer')
    const own = this.first('tune')!
    const ready = up !== undefined && this.hears(up) && passage.energy >= up.needs
    const { against } = passage
    const other = against && [this.first('counter'), up].find(p => p && this.hears(p) && !sings(p) && p.sound.by !== page.singers[0].sound.by)
    if (against && other) {
      const answer = passage.home ? against.answer : `${against.answer.split('|').slice(0, 2).join('|')}|${against.onward}`
      page.double = { part: other, tones: read(`${against.call}|${answer}`, pulses), lift: lead(other) - other.db }
      // Two tunes at once are enough to listen to; the player with the long notes waits.
      const breath = this.first('counter')
      if (breath && breath !== other) page.silent = breath.id
    } else if (passage.energy >= 0.9 && ready && !sings(up) && mood.style !== 'fight') {
      // At full strength two players take the tune together, each with their own turns.
      page.double = { part: up, tones: dress(written, pulses, dice, 0.7), lift: -2 }
    } else page.filler = sings(own) ? (ready && !sings(up) ? up : null) : own
    const optional = band.parts.filter(p => this.hears(p) && ['hand', 'shake', 'ripple', 'counter', 'canon', 'bass'].includes(p.role) && !sings(p))
    if (page.silent === null && optional.length >= 3 && passage.energy < 0.9 && dice.chance(0.4)) page.silent = dice.pick(optional).id
  }

  private rootOf(token: string): number {
    const { mode } = this.mood
    const step = token === 'h' ? 1 : token === 'a' ? mode.away : token === 's' ? mode.side : Number(token)
    return step - 1
  }

  private singers(passage: Passage): readonly [Part, Part] {
    const own = this.first('tune')!
    const up = this.first('answer')
    const breath = this.first('counter')
    const can = (p: Part | undefined): p is Part => p !== undefined && this.hears(p)
    if (this.mood.style === 'fight') {
      // The moth keeps its own tune; the lamps are played on strings.
      const strings = passage.tune !== this.band.tunes[0] && can(up) ? up : own
      return [strings, strings]
    }
    // With a second tune on top, the first has to stay in one pair of hands.
    if (this.mood.style === 'dash' || passage.against) return [own, own]
    // Long tunes belong to whoever breathes. Where the first player already does, they share them.
    if (passage.tune.long && can(breath) && (own.sound.by !== 'line' || this.dice.chance(0.4))) return [breath, breath]
    if (can(up) && passage.energy >= 0.5 && passage.energy < 0.9 && this.dice.chance(0.4)) return [own, up]
    if (can(breath) && passage.energy >= 0.6 && this.dice.chance(0.2)) return [breath, own]
    return [own, own]
  }

  /**
   * Joins bars that share a chord, and marks the chord notes that a long note
   * of the tune sits right beside, so that a pad never argues with the singer.
   */
  private chordsFor(bars: number, pulses: number, tones: readonly Tone[], roots: readonly number[]): Page['chords'] {
    const { mode } = this.mood
    const out: Page['chords'] = []
    for (let b = 0; b < bars; b++) {
      const root = roots[b % roots.length]!
      const avoid = new Set<number>()
      for (const up of [2, 4]) {
        const note = root + up
        for (const t of tones) {
          if (t.at + t.lasts <= b * pulses || t.at >= (b + 1) * pulses || t.lasts < 2) continue
          const apart = Math.abs(((((centsOf(mode, t.step) - centsOf(mode, note)) % 1200) + 1800) % 1200) - 600)
          if (apart > 20 && apart < 215) avoid.add(up)
        }
      }
      const before = out.at(-1)
      if (before && before.root === root && same(before.avoid, avoid) && before.bars < 4) before.bars++
      else out.push({ bar: b, bars: 1, root, avoid })
    }
    return out
  }

  private readonly roles: Record<Role, (p: Part, here: Here) => void> = {
    tune: (p, here) => this.melody(p, here),
    answer: (p, here) => this.melody(p, here),
    counter: (p, here) => {
      const { page } = here
      if (page.singers.includes(p) || page.filler === p || page.double?.part === p) this.melody(p, here)
      else this.accompany(p, here)
    },

    halo: (p, here) => {
      for (const t of here.tones) {
        // Quick notes are let go by; a bell on every one of them would be a swarm.
        if (t.lasts < 2) continue
        const above = [1, 2, 3, 4, 5, 6, 7].map(u => t.step + u).filter(s => [0, 2, 4].includes(wrap(s)))
        here.hits.push({ part: p, at: t.at + (t.lasts >= 4 ? 2 : 0), lasts: 6, step: above[0]!, loud: 0.55 })
        if (t.lasts >= 6) here.hits.push({ part: p, at: t.at + 4, lasts: 6, step: above[1] ?? above[0]! + 2, loud: 0.42 })
      }
    },

    canon: (p, here) => {
      const { page, bar } = here
      const late = Math.floor(page.pulses / 2)
      const from = bar * page.pulses
      for (const t of bones(page.tones, page.passage.tune.meter)) {
        const at = t.at + late - from
        if (at >= 0 && at < page.pulses) here.hits.push({ part: p, at, lasts: Math.max(3, t.lasts), step: t.step, loud: 0.5 })
      }
    },

    drone: (p, here) => {
      const { page, bar } = here
      if (bar % 8 !== 0) return
      const lasts = Math.min(8, page.passage.bars - bar) * page.pulses
      const bass = this.first('bass')
      const alone = !bass || !this.plays(bass, page)
      // With a bass player awake the drone moves up out of the way.
      here.hits.push({ part: p, at: 0, lasts, step: alone ? 0 : 7, loud: 0.9 }, { part: p, at: 0, lasts, step: alone ? 4 : 11, loud: alone ? 0.5 : 0.55 })
    },

    pad: (p, here) => {
      const { page, bar } = here
      const chord = page.chords.find(c => c.bar <= bar && bar < c.bar + c.bars)!
      const known = this.last.get(p.id)
      // A pad that has only just woken up joins the chord half way through.
      if (chord.bar !== bar && known) return
      const steps = this.voicing(p, chord.root, chord.avoid, known)
      this.last.set(p.id, steps)
      const lasts = (chord.bar + chord.bars - bar) * page.pulses
      for (const step of steps) here.hits.push({ part: p, at: 0, lasts, step, loud: 0.55 + 0.35 * here.energy })
    },

    bass: (p, here) => {
      const { page, bar, root, nextRoot, energy } = here
      // Plain, then stepping, and when the harmony is about to move the last pulse walks there.
      const ways = p.ways!
      const way = energy < 0.55 ? ways[0]! : nextRoot !== root && bar % 4 !== 3 ? ways.at(-1)! : ways[ways.length - 2]!
      const down = this.lowest(root)
      for (const n of chordNotes(way, page.pulses)) {
        if (n.up === null) {
          const to = this.lowest(nextRoot)
          here.hits.push({ part: p, at: n.at, lasts: n.lasts, step: to + (to > down ? -1 : 1), loud: 0.6 })
        } else {
          const up = n.up === 4 && !soundFifth(this.mood.mode, root) ? 7 : n.up
          here.hits.push({ part: p, at: n.at, lasts: n.lasts, step: down + up, loud: n.at === 0 ? 0.85 : 0.62 })
        }
      }
    },

    ripple: (p, here) => {
      const { page, bar, root, energy } = here
      const ways = p.ways!
      // One figure for a whole passage: a pattern is only a pattern if it stays.
      const way = ways[Math.min(ways.length - 1, energy >= 0.85 ? 2 : energy >= 0.6 ? 1 : 0)]!
      for (const n of chordNotes(way, page.pulses)) {
        // Every fourth bar it stops half way and lets the phrase end.
        if (bar % 4 === 3 && n.at >= page.pulses / 2) break
        const step = root + n.up! - (root > 3 ? 7 : 0)
        const swell = 0.42 + 0.14 * Math.sin((Math.PI * ((bar % 4) + n.at / page.pulses)) / 4)
        here.hits.push({ part: p, at: n.at, lasts: Math.max(2, n.lasts), step, loud: swell + (n.at === 0 ? 0.08 : 0) })
      }
    },

    heart: (p, here) => this.drum(p, here),
    hand: (p, here) => this.drum(p, here),
    shake: (p, here) => this.drum(p, here),

    crown: (p, here) => {
      const { page, bar, tones, root, energy } = here
      const { passage, pulses } = page
      if (bar === 0 || bar === 4) {
        const t = tones[0]
        if (t) here.hits.push({ part: p, at: t.at, lasts: pulses, step: wrap(t.step), loud: 0.7 })
      } else if (bar === passage.bars - 1) {
        const t = tones.at(-1)
        if (t) here.hits.push({ part: p, at: t.at, lasts: pulses, step: wrap(t.step), loud: 0.8 })
      } else if (energy >= 0.85) here.hits.push({ part: p, at: 0, lasts: pulses, step: wrap(root + (bar % 2 ? 4 : 0)), loud: 0.45 })
    },

    pins: (p, here) => {
      const { root, page } = here
      const { pins, level } = this.mood
      if (level < 1) return
      const bars = this.band.pins.length
      for (const pin of this.cylinder) {
        if (pin.bar !== this.count % bars || pin.rank >= pins || pin.at >= page.pulses) continue
        const fifth = pin.up % 7 === 4 && !soundFifth(this.mood.mode, root)
        here.hits.push({ part: p, at: pin.at, lasts: 4, step: root + (fifth ? pin.up + 3 : pin.up) - 7, loud: pin.at === 0 ? 0.62 : 0.5, lift: (page.passage.kind === 'stars' ? 6 : 0) + (pin.rank >= this.fresh.from && this.count < this.fresh.until ? 7 : 0) })
      }
    },

    ember: (p, here) => {
      if (here.bar !== 0) return
      const tones = here.page.tones.map((t, i) => ({ ...t, loud: 0.6 - i * 0.05 }))
      if (p.sound.by === 'line') here.sung.push({ part: p, tones, lift: 0 })
      else for (const t of tones) here.hits.push({ part: p, at: t.at, lasts: t.lasts + 4, step: t.step, loud: t.loud })
    },

    drops: (p, here) => {
      const { page, bar, root } = here
      if (page.passage.kind === 'stars') {
        for (const t of here.tones) here.hits.push({ part: p, at: t.at, lasts: t.lasts, step: t.step, loud: 0.55 })
        return
      }
      if (bar % 2 === 1 || this.dice.chance(0.25)) return
      // A slow stroll over the notes of the chord, never further than a few steps at a time.
      const before = this.last.get(p.id)?.[0] ?? 2
      const near = [0, 2, 4, 7, 9].map(u => root + u - (root > 3 ? 7 : 0)).filter(s => Math.abs(s - before) <= 5 && s !== before)
      const step = near.length ? this.dice.pick(near) : calmStep(this.mood.mode, 2)
      this.last.set(p.id, [step])
      here.hits.push({ part: p, at: this.dice.chance(0.3) ? page.pulses / 2 : 0, lasts: page.pulses, step, loud: this.dice.between(0.35, 0.5) })
    },
  }

  /** The tune, or a reply to it, or both players at once. */
  private melody(p: Part, here: Here): void {
    const { page, bar } = here
    if (page.singers[bar < 4 ? 0 : 1] === p) this.carry(p, here, page.tones, p.role === 'tune' ? 0 : lead(p) - p.db)
    else if (page.double?.part === p) this.carry(p, here, page.double.tones, page.double.lift)
    else if (page.filler === p && page.passage.energy >= 0.3) this.fill(p, here)
  }

  /** Plays the notes of a tune that fall in this bar, or, for a player who breathes, sings the next four bars in one go. */
  private carry(p: Part, here: Here, tones: readonly Tone[], lift: number): void {
    const { bar, energy, page } = here
    const { pulses } = page
    const from = bar * pulses
    if (p.sound.by === 'line') {
      const phrase = bar % 4 === 0 ? tones.filter(t => t.at >= from && t.at < from + 4 * pulses).map(t => ({ ...t, at: t.at - from })) : []
      if (phrase.length) here.sung.push({ part: p, lift, tones: phrase.map(t => ({ ...t, loud: arc(t, pulses, energy, 0) })) })
      return
    }
    for (const t of tones) {
      if (t.at < from || t.at >= from + pulses) continue
      const at = t.at - from
      const resting = t.lasts >= 4 && energy >= 0.6 && p.sound.by === 'pluck' && page.singers.includes(p) && this.dice.chance(0.4)
      here.hits.push({ part: p, at, lasts: t.lasts, step: t.step, loud: arc({ ...t, at }, pulses, energy, bar % 4), lift, leads: true, ...(resting ? { how: 'roll' } : t.slide ? { how: 'slide' } : {}) })
    }
  }

  /** Finds the silences in the tune and puts something small in some of them. */
  private fill(p: Part, here: Here): void {
    const { page, bar } = here
    const { tones, pulses } = page
    const from = bar * pulses
    const plan: SungTone[] = []
    tones.forEach((t, i) => {
      const next = tones[i + 1]
      const end = next ? next.at : page.passage.bars * pulses
      const free = end - t.at
      // A reply starts once the note has been heard, and leaves room before the next one.
      const starts = t.at + (free >= 6 ? 3 : 2)
      const room = end - starts - (page.manner === 'run' ? 0 : 0.5)
      if (free < 4 || starts < from || starts >= from + pulses) return
      const every = here.energy >= 0.75 || bar % 4 === 3
      if (!every && this.dice.chance(0.5)) return
      for (const r of reply(tones.slice(0, i + 1), next, starts, Math.min(room, 4), page.manner)) plan.push({ ...r, at: r.at - from, loud: 0.62 })
    })
    if (plan.length === 0) return
    const lift = p.role === 'tune' ? -3 : 0
    if (p.sound.by === 'line') here.sung.push({ part: p, tones: plan, lift })
    else for (const t of plan) here.hits.push({ part: p, at: t.at, lasts: Math.max(1, t.lasts), step: t.step, loud: t.loud, lift, leads: true })
  }

  /** One long note a bar: a note of the chord, close to the last one, moving the other way from the tune. */
  private accompany(p: Part, here: Here): void {
    const { page, bar } = here
    if (bar % 4 !== 0) return
    const tones: SungTone[] = []
    let before = this.last.get(p.id)?.[0] ?? 4
    for (let b = bar; b < Math.min(bar + 4, page.passage.bars); b++) {
      const root = page.roots[b % page.roots.length]!
      const heard = page.tones.filter(t => t.at >= b * page.pulses && t.at < (b + 1) * page.pulses)
      const way = heard.length > 1 ? Math.sign(heard.at(-1)!.step - heard[0]!.step) : 0
      const busy = new Set(heard.filter(t => t.lasts >= 2).map(t => wrap(t.step)))
      let best = before
      let least = Infinity
      for (let s = -3; s <= 9; s++) {
        const up = wrap(s - root)
        if (![0, 2, 4].includes(up) || (up === 4 && !soundFifth(this.mood.mode, root))) continue
        const move = s - before
        const cost = Math.abs(Math.abs(move) - 1) + (Math.sign(move) === way && way !== 0 ? 1.5 : 0) + (move === 0 ? 0.8 : 0) + (busy.has(wrap(s)) ? 1.2 : 0) + (s > 7 || s < -1 ? 1 : 0)
        if (cost < least) {
          least = cost
          best = s
        }
      }
      const held = tones.at(-1)
      if (held && held.step === best) held.lasts += page.pulses
      else tones.push({ at: (b - bar) * page.pulses, lasts: page.pulses, step: best, loud: 0.55 + 0.1 * ((b - bar) % 3) })
      before = best
    }
    this.last.set(p.id, [before])
    // Leave a breath at the end of the phrase.
    tones.at(-1)!.lasts -= page.pulses * 0.4
    here.sung.push({ part: p, tones, lift: 0 })
  }

  private drum(p: Part, here: Here): void {
    const { page, bar, energy } = here
    const ways = p.ways!
    const way = Math.min(ways.length - 1, energy >= 0.85 ? 2 : energy >= 0.6 ? 1 : 0)
    const base = beats(ways[way]!, page.pulses, p.role)
    const ending = p.role === 'hand' && bar % 4 === 3 && energy >= 0.6
    const fillFrom = page.pulses - (page.pulses > 6 ? 3 : 2)
    for (const s of base) {
      if (ending && s.at >= fillFrom) continue
      // A hand drops a soft stroke now and then; that is how you know it is a hand.
      if (p.role === 'hand' && s.skin === 'ka' && this.dice.chance(0.2)) continue
      here.hits.push({ part: p, at: s.at, lasts: 1, step: 0, skin: s.skin, loud: s.loud * (0.78 + 0.22 * energy) * (1 + this.dice.near(0.08)) })
    }
    if (!ending) return
    // The end of a phrase is announced: quick hands, growing louder, landing on the next bar.
    const roll = this.dice.pick(['kTkTkT', 'T.kTkk', 'kkT.kT'])
    ;[...roll].slice(6 - (page.pulses - fillFrom) * 2).forEach((c, i, all) => {
      if (c === '.') return
      here.hits.push({ part: p, at: fillFrom + i / 2, lasts: 1, step: 0, skin: c === 'T' ? 'tek' : 'ka', loud: 0.42 + (0.4 * i) / all.length })
    })
  }

  /** Puts a root in the lowest octave a small speaker can still suggest. */
  private lowest(root: number): number {
    const bass = this.first('bass')!
    let step = root
    const hz = (s: number) => pitch(this.key, s + bass.octave * 7)
    while (hz(step) >= 124) step -= 7
    while (hz(step) < 62) step += 7
    return step
  }

  /** Three notes of a chord, each as close as it can be to where that voice was before. */
  private voicing(p: Part, root: number, avoid: ReadonlySet<number>, before: readonly number[] | undefined): number[] {
    const { key } = this
    const ups = [0]
    if (soundFifth(key.mode, root)) {
      if (!avoid.has(4)) ups.push(4)
      if (!avoid.has(2)) ups.push(2)
    } else ups.push(2)
    if (ups.length < 3) ups.push(7)
    const centre = p.sound.by === 'loop' && p.sound.voice === 'choir' ? 392 : 311
    const taken = new Set<number>()
    return ups.map((up, i) => {
      const home = 1200 * Math.log2((centre * 2 ** ((i - 1) * 0.45)) / key.tonic)
      let best = root + up
      let least = Infinity
      for (let octave = -3; octave <= 2; octave++) {
        const step = root + up + octave * 7
        if (taken.has(step)) continue
        const cents = centsOf(key.mode, step)
        const from = before?.[i] === undefined ? cents : centsOf(key.mode, before[i])
        const astray = Math.abs(cents - home)
        // Close to where it was, not far from where it belongs, and out of its range only if there is no other place left.
        const cost = Math.abs(cents - from) + 0.5 * astray + (astray > 800 ? 2400 : 0)
        if (cost < least) {
          least = cost
          best = step
        }
      }
      taken.add(best)
      return best
    })
  }
}

/** How loud a player is with the tune in hand. A breath holds its notes, so it needs less; so does anything up high. */
const lead = (p: Part): number => (p.sound.by === 'line' ? -4 : 0) - 1.5 * Math.max(0, p.octave)

/** Loudness inside a phrase: it leans in towards the middle and lets go at the end. */
function arc(t: Tone, pulses: number, energy: number, bar: number): number {
  const x = (bar * pulses + t.at) / (4 * pulses)
  const strong = t.at % pulses === 0 ? 0.07 : 0
  return Math.min(1, (0.68 + 0.18 * Math.sin(Math.PI * Math.min(1, x + 0.08)) + strong) * (0.86 + 0.14 * energy))
}

/**
 * The cylinder, in the order its pins are pushed in as buildings light up.
 * First beats come first and bars are spread out as evenly as possible, so the
 * pattern makes sense however many pins there are.
 */
function pinned(band: Band): { bar: number; at: number; up: number; rank: number }[] {
  const bits = Math.log2(band.pins.length)
  const spread = (bar: number) => {
    let out = 0
    for (let b = 0; b < bits; b++) if (bar & (1 << b)) out |= 1 << (bits - 1 - b)
    return out
  }
  const all = band.pins.flatMap((text, bar) =>
    text.split(' ').map((pin, i) => {
      const [at, note] = pin.split(':').map(Number) as [number, number]
      return { bar, at, up: chordSteps[note - 1]!, order: i * 100 + spread(bar) }
    }),
  )
  return all.sort((a, b) => a.order - b.order).map(({ bar, at, up }, rank) => ({ bar, at, up, rank }))
}
