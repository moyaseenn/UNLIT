/**
 * Every sound the player causes.
 *
 * Each one is a small gesture written out by hand: a noise from the world and,
 * more often than not, a few notes. The notes come from the scale of whatever is
 * playing, and only from the five steps of it that rest easily on the drone, so
 * the town and the player are always in the same piece of music.
 */
import { nearLoop, nearNote, type Bank } from './bank'
import type { Desk } from './desk'
import type { BarVoice, LineNote, LineVoice, LoopVoice, PluckVoice, SkinVoice, Spec, ThingName } from './forge'
import { dice } from './random'
import { calmStep, pitch, type Key } from './score/modes'
import type { Voices } from './voices'

export type Ground = 'stone' | 'plank' | 'tile' | 'metal' | 'pane' | 'cloth'

export type EffectName =
  // typing
  | 'key' | 'space' | 'enter' | 'erase'
  // a program running
  | 'run' | 'hop' | 'call' | 'back' | 'hang' | 'read' | 'make' | 'test' | 'say' | 'letter' | 'stop' | 'shutter'
  // light
  | 'lamp' | 'solid' | 'fade' | 'floor' | 'beacon' | 'gold' | 'miss' | 'flash' | 'thread'
  // moths
  | 'hatch' | 'catch' | 'mend' | 'throw' | 'drink' | 'burst' | 'wing' | 'roar' | 'beam' | 'eye'
  // moving about
  | 'step' | 'jump' | 'land' | 'fall' | 'bounce' | 'swing' | 'ember' | 'ladder' | 'door' | 'lift' | 'tram' | 'ferry'
  // the interface
  | 'uiMove' | 'uiPick' | 'uiBack' | 'dial' | 'page' | 'tick' | 'wave'
  // the rest of the world
  | 'win' | 'lose' | 'bell' | 'purr' | 'note'
  // what hands and things do
  | 'talk' | 'lantern' | 'stick' | 'grab' | 'peg' | 'set' | 'link' | 'tooth' | 'dock'
  // the flame: out of the lantern, down on the sign, home again, and the spark that flies to a beacon
  | 'flit' | 'alight' | 'home' | 'kindle'
  // animals and water
  | 'flap' | 'cry' | 'moth' | 'slap'
  // wood and rope that hold a weight
  | 'creak'

export interface EffectOptions {
  /** where it is, -1 left to 1 right */
  pan?: number
  /** how far away, 0 here to 1 across the harbour */
  far?: number
  /** louder or softer than usual, 1 is usual */
  gain?: number
  /** key: the character that was typed */
  key?: string
  /** hop: the line of the program, from 1 */
  step?: number
  /** hop, call, back: how many functions deep, 0 is the program itself */
  depth?: number
  /** which one in a row, from 0: lamp, letter, shutter, solid, floor, hang, ember, ladder, dial, eye, and the syllables of `talk`. For `note`, 1 to 15: two octaves of the scale */
  n?: number
  /** lamp, shutter, letter: how many there are in the row, so that the last one lands on the first note of the scale. talk: how many syllables the sentence has, so that the last one sounds like an ending */
  of?: number
  /** test, shutter: how it came out */
  yes?: boolean
  /** step, land, stick: what it comes down on */
  ground?: Ground
  /** land: 0 a hop to 1 a long fall. lantern, stick, flap, slap, set, link, creak: how hard */
  force?: number
  /** step: metres a second. Under 3 it is a walk, heel and then toe */
  speed?: number
  /** talk, flap, moth: how big whoever it is is, 0 small to 1 big. creak: 0 a thin cord, 0.5 the rope of a boat, 1 the ribs of a ship */
  size?: number
  /** lift, tram: how long the ride is */
  seconds?: number
  /** bell: how many times it strikes */
  hour?: number
}

/**
 * Decibels on top of each gesture as written, set by measuring them all against
 * the street at full light. Small, frequent things are far below the music;
 * only a beacon and a Great Moth may stand above it.
 */
const trims: Record<EffectName, number> = {
  key: -7, space: -12, enter: -16, erase: -7.5,
  run: -11, hop: -1, call: -9, back: -9, hang: -4, read: -3, make: -4, test: -4.5, say: -5, letter: -0.5, stop: -5, shutter: -0.5,
  lamp: -3.5, solid: -3.5, fade: -6.5, floor: -5.5, beacon: -6.5, gold: -1, miss: -8, flash: -3.5, thread: -4,
  hatch: -6, catch: -6, mend: -3.5, throw: -4.5, drink: -9.5, burst: -4, wing: -10, roar: -10.5, beam: -1.5, eye: -6.5,
  step: -4, jump: -2.5, land: -4, fall: -7.5, bounce: -8, swing: -8, ember: -1, ladder: -2, door: -8, lift: -9.5, tram: -11, ferry: -11.5,
  uiMove: -3, uiPick: -8.5, uiBack: -7.5, dial: -4, page: -9.5, tick: 2, wave: -5,
  win: -5, lose: -3, bell: -7, purr: -16.5, note: -2.5,
  talk: -11.5, lantern: -7, stick: -8, grab: -10.5, peg: -7, set: -10.5, link: -10.5, tooth: -11, dock: -10.5,
  flit: -11.5, alight: -9.5, home: -11, kindle: -6,
  flap: -12.5, cry: -17.5, moth: -11, slap: -14.5, creak: -14,
}

export const effectNames = Object.keys(trims) as readonly EffectName[]

/** Seconds before the same thing may be heard again. A program can run a line every few thousandths of a second. */
const gaps: Partial<Record<EffectName, number>> = {
  key: 0.016, space: 0.03, erase: 0.045, enter: 0.08,
  hop: 0.034, call: 0.05, back: 0.05, hang: 0.05, read: 0.05, make: 0.05, test: 0.05, letter: 0.03, shutter: 0.03, solid: 0.03, fade: 0.05,
  step: 0.05, land: 0.05, ladder: 0.05, ember: 0.03, uiMove: 0.03, dial: 0.03, tick: 0.05, lamp: 0.03, note: 0.04,
  talk: 0.06, lantern: 0.09, stick: 0.08, grab: 0.05, peg: 0.04, set: 0.04, link: 0.025, tooth: 0.04, flap: 0.05, moth: 0.12,
}
/** These too, but a second one so soon is left out, not played softer: nobody falls twice at once. */
const once: Partial<Record<EffectName, number>> = { fall: 0.3, cry: 0.35, slap: 0.4, creak: 0.35, jump: 0.05, swing: 0.1, floor: 0.4, beacon: 1, flit: 0.1, alight: 0.1, home: 0.1, kindle: 0.4, wing: 0.3, page: 0.06 }

/** The five lamps, U N L I T, as steps of the scale; the moths sing them backwards. */
const LAMPS = [0, 1, 2, 4, 7] as const

interface Touch {
  /** seconds after the effect begins */
  at?: number
  /** decibels against the sound as it was made */
  db?: number
  side?: number
  send?: number
  dull?: number
  holds?: number
  lets?: number
  rate?: number
  from?: number
  glide?: number
  /** only these of its takes: the first of them, and how many */
  takes?: readonly [first: number, count: number]
}

/** One playing of one effect, filled in from the options. */
interface Now {
  at: number
  /** seconds since the same thing was last heard */
  since: number
  db: number
  side: number
  far: number
  weight: number
}

/** A sound that was asked for before it was made. */
interface Late {
  spec: Spec
  touch: Touch
  swells: number | undefined
  now: Now
}

/** Seconds a sound may be late for its moment. After that it would only be confusing. */
const PATIENCE = 0.6
/** the same for a step or a key: that late it no longer belongs to anything */
const SOON = 0.15

export class Effects {
  private readonly desk: Desk
  private readonly bank: Bank
  private readonly voices: Voices
  private readonly dice = dice(20260121)
  private readonly last = new Map<EffectName, number>()
  private key: Key
  private now: Now = { at: 0, since: Infinity, db: 0, side: 0, far: 0, weight: 1 }
  /** set while the sounds of a key are only being ordered, not played */
  private rehearsing = false
  private late: Late[] = []
  /** which take of each noise was heard last, so that the same one never comes twice in a row */
  private readonly before = new Map<ThingName, number>()
  /** where a run of the same thing has got to, for the ones that climb by themselves */
  private readonly climbs = new Map<EffectName, { at: number; n: number }>()

  constructor(desk: Desk, bank: Bank, voices: Voices, key: Key) {
    this.desk = desk
    this.bank = bank
    this.voices = voices
    this.key = key
  }

  /** Has everything made that this key will need, so that nothing has to be made while somebody is waiting for it. */
  rehearse(key: Key): void {
    this.key = key
    this.bank.forget()
    this.rehearsing = true
    for (const name of effectNames) {
      for (let n = 0; n < (rehearsals[name] ?? 1); n++) this.scores[name]({ n, step: n + 1, key: LETTERS[n % LETTERS.length]!, yes: n % 2 === 0, ground: GROUNDS[n % GROUNDS.length]!, hour: 1 })
    }
    this.rehearsing = false
    this.climbs.clear()
  }

  play(name: EffectName, options: EffectOptions, key: Key, now: number): void {
    if (!Object.hasOwn(trims, name)) return
    const o = tidy(options)
    const since = now - (this.last.get(name) ?? -Infinity)
    if (since < (gaps[name] ?? once[name] ?? 0.02)) return
    this.last.set(name, now)
    this.key = key
    const far = clamp(o.far ?? 0)
    // The faster something repeats, the softer it gets, so that a loop of a thousand turns is a purr and not a drill.
    this.now = {
      at: now + 0.004,
      since,
      db: trims[name] + (o.gain === undefined ? 0 : 20 * Math.log10(Math.max(1e-3, Math.min(4, o.gain)))) - far * 15 - (gaps[name] === undefined ? 0 : 7 * clamp(1 - since / 0.16)),
      side: o.pan ?? 0,
      far,
      weight: weights[name] ?? 1,
    }
    this.scores[name](o)
  }

  /** Brings in what has been made in the meantime. */
  tick(now: number): void {
    this.late = this.late.filter(l => {
      const due = l.now.at + (l.touch.at ?? 0)
      if (now > due + (big(l.spec) ? PATIENCE : SOON)) return false
      if (!this.bank.ready(l.spec)) return true
      this.now = l.now
      this.strike(l.spec, { ...l.touch, at: Math.max(due, now + 0.004) - l.now.at }, l.swells)
      return false
    })
  }

  // ── the gestures ──────────────────────────────────────────────────────

  private readonly scores: Record<EffectName, (o: EffectOptions) => void> = {
    // A small wooden tile set down on the board. Under it, much softer, its own note: low on the left of the
    // keyboard and high on the right, so a word you type often becomes a small tune you know.
    key: o => {
      const n = placeOf(o.key), side = (n - 4) * 0.06
      this.thing('block', { db: -3 + this.dice.near(1.5), rate: 0.95 + n * 0.012 + this.dice.near(0.05), side, dull: 7000, send: 0.08 })
      this.pluck('felt', this.calm(n, 290), { at: 0.004, db: -27, side, dull: 2100, send: 0.25 })
    },
    // A wider one.
    space: () => {
      this.thing('block', { db: -2 + this.dice.near(1.2), rate: 0.76 + this.dice.near(0.04), dull: 4200, send: 0.08 })
      this.pluck('felt', this.calm(0, 145), { db: -24, dull: 900, send: 0.15, holds: 0.16, lets: 0.05 })
    },
    // A new plank.
    enter: () => {
      this.thing('block', { db: 3, rate: 0.58 + this.dice.near(0.03), dull: 4200, send: 0.12 })
      this.thing('block', { at: 0.075, db: 0, rate: 0.7, dull: 4200, send: 0.12 })
      this.pluck('felt', this.calm(3, 290), { db: -20, dull: 2600, send: 0.25 })
      this.pluck('felt', this.calm(5, 290), { at: 0.075, db: -18, dull: 3000, send: 0.3 })
    },
    // Lifted off again: no weight in it, and its note slides away.
    erase: () => {
      this.thing('block', { db: -8 + this.dice.near(1), rate: 1.3 + this.dice.near(0.05), dull: 5000 })
      this.thing('cloth', { db: -19, dull: 2400 })
      this.pluck('felt', this.calm(this.dice.whole(2), 290), { db: -25, dull: 1200, from: 160, glide: 0.09, holds: 0.09, lets: 0.03 })
    },

    run: () => {
      this.thing('cord', { db: 0, send: 0.15 })
      this.pluck('oud', this.calm(0, 145), { at: 0.17, db: -5, dull: 3600, send: 0.3 })
      this.pluck('oud', this.fifth(145), { at: 0.225, db: -8, dull: 3600, send: 0.3 })
      this.pluck('lyre', this.calm(5, 290), { at: 0.28, db: -11, send: 0.4 })
    },
    // One note for every line of the program. The same line is always the same note, so a loop is a
    // figure that comes round again, and a function called by itself climbs as it goes down.
    hop: o => {
      const quick = this.now.since < 0.13
      const n = fold(Math.max(1, o.step ?? 1) - 1, 10) + Math.min(3, o.depth ?? 0) * 2
      this.pluck('lyre', this.calm(n, 220), { db: -11, side: (n - 5) * 0.05, dull: 2800 + n * 220, send: 0.28, ...(quick ? { holds: 0.07, lets: 0.05 } : {}) })
    },
    call: o => {
      this.thing('dive', { db: -9 })
      const d = Math.min(3, o.depth ?? 0)
      ;[7, 5, 3].forEach((n, i) => this.pluck('lyre', this.calm(n + d, 220), { at: i * 0.055, db: -11 - i, dull: 3400 - i * 700, send: 0.35 }))
    },
    back: o => {
      this.thing('rise', { db: -8 })
      const d = Math.min(3, o.depth ?? 0)
      ;[3, 5, 7].forEach((n, i) => this.pluck('lyre', this.calm(n + d, 220), { at: 0.03 + i * 0.055, db: -13 + i, dull: 2400 + i * 900, send: 0.35 }))
    },
    // A lantern on its hook.
    hang: o => {
      this.thing('latch', { db: -8, dull: 5200, rate: 1.25 })
      this.bar('glass', this.calm(3 + fold(o.n ?? 0, 5), 440), { at: 0.07, db: -13, send: 0.35 })
    },
    read: o => this.bar('glass', this.calm(3 + fold(o.n ?? 0, 5), 440), { db: -19, dull: 3000, send: 0.4 }),
    // Two things become one.
    make: () => {
      this.pluck('pizz', this.calm(2, 440), { db: -19, side: -0.2, send: 0.2 })
      this.pluck('pizz', this.calm(4, 440), { db: -19, side: 0.2, send: 0.2 })
      this.pluck('pizz', this.calm(3, 440), { at: 0.075, db: -14, send: 0.3 })
    },
    test: o => {
      const yes = o.yes ?? true
      this.pluck('pizz', this.calm(3, 290), { db: -14, send: 0.2 })
      this.pluck('pizz', this.calm(yes ? 5 : 2, 290), { at: 0.085, db: yes ? -11 : -14, dull: yes ? 5000 : 900, send: 0.25 })
    },
    say: () => {
      this.thing('fly', { db: -5, send: 0.2 })
      for (let i = 0; i < 4; i++) this.bar('chime', this.calm(3 + i, 587), { at: 0.1 + i * 0.075, db: -17 + i * 1.5, side: -0.3 + i * 0.2, send: 0.4 })
    },
    letter: o => this.bar('chime', this.calm(2 + fold(o.n ?? this.climb('letter', 0.6), 8), 587), { db: -17, dull: 5200, send: 0.3, holds: 0.5, lets: 0.2 }),
    // The flame stops dead. Not a buzzer: a string caught by a hand.
    stop: () => {
      this.pluck('low', this.note(1, 73), { db: -5, holds: 0.1, lets: 0.035, dull: 1500 })
      this.skin('slap', { db: -12, dull: 2600 })
      this.thing('puff', { at: 0.06, db: -9, send: 0.2 })
    },
    // One window for one night. Open and lit if it held, shut if it did not.
    shutter: o => {
      const yes = o.yes ?? true
      this.thing('latch', { db: -6, rate: yes ? 1.1 : 0.85, dull: yes ? 6000 : 1800, side: this.spread(o, 0.5) })
      if (yes) this.light(o, 440, -10)
      else this.pluck('low', this.note(1, 73), { at: 0.05, db: -9, holds: 0.14, lets: 0.05, dull: 900 })
    },

    lamp: o => this.light(o, 293, -5),
    // An outline fills with light and will hold your weight from now on.
    solid: o => {
      const n = o.n ?? this.climb('solid', 0.7)
      this.thing('plank', { db: -4, dull: 2600 })
      this.bar('bell', this.calm(fold(n, 7), 293), { at: 0.015, db: -13, send: 0.35 })
      this.pluck('lyre', this.calm(fold(n, 7), 293), { at: 0.015, db: -10, send: 0.3 })
    },
    // and out again.
    fade: () => {
      this.thing('puff', { db: -7, send: 0.3 })
      this.bar('glass', this.calm(4, 293), { db: -14, holds: 0.16, lets: 0.12, dull: 1800, send: 0.4 })
      this.bar('glass', this.calm(2, 293), { at: 0.11, db: -17, holds: 0.25, lets: 0.18, dull: 1100, send: 0.5 })
    },
    // A whole storey: a strum from the ground up, one drum, and warm air on the stairs.
    floor: o => {
      const up = Math.min(4, o.n ?? 0)
      ;[0, 2, 3, 5, 7, 8, 10].forEach((n, i) => {
        const at = i * (0.052 - i * 0.002)
        this.pluck('oud', this.calm(n + up, 110), { at, db: -9 + i * 0.4, dull: 2600 + i * 500, side: -0.4 + i * 0.13, send: 0.4 })
        if (i > 2) this.bar('bell', this.calm(n + up, 220), { at: at + 0.02, db: -17 + i * 0.5, side: 0.4 - i * 0.1, send: 0.5 })
      })
      this.skin('frame', { at: 0.24, db: -5, send: 0.35 })
      this.thing('bloom', { db: -8, send: 0.3 })
      this.swell('strings', this.calm(0, 147), { at: 0.1, db: -15, swells: 0.5, holds: 0.75, lets: 0.4 })
      this.swell('strings', this.fifth(147), { at: 0.1, db: -17, swells: 0.5, holds: 0.75, lets: 0.4 })
    },
    beacon: () => this.beacon(),
    // The weathervane spins, and stops pointing at you.
    gold: () => {
      this.thing('vane', { db: 0, side: 0.1 })
      ;[5, 7, 8, 10, 12].forEach((n, i) => this.bar('bell', this.calm(n, 293), { at: 0.18 + i * 0.11 + i * i * 0.008, db: -13 + i * 0.6, side: (i % 2 ? 1 : -1) * 0.12 * i, send: 0.6 }))
      this.pluck('qanun', this.calm(5, 293), { at: 0.18, db: -11, send: 0.4 })
      this.pluck('qanun', this.calm(10, 293), { at: 0.76, db: -9, send: 0.5 })
      this.swell('glass', this.calm(5, 293), { at: 0.5, db: -17, swells: 0.5, holds: 0.7, lets: 0.5 })
    },
    // Not yet. Two soft notes that lean instead of falling, and a moth's wing.
    miss: () => {
      this.pluck('felt', this.note(4, 196), { db: -7, dull: 1500, holds: 0.2, lets: 0.09, send: 0.3 })
      this.pluck('felt', this.note(3, 196), { at: 0.16, db: -8, dull: 1100, holds: 0.34, lets: 0.15, send: 0.35 })
      this.thing('flutter', { at: 0.12, db: -13, dull: 1600 })
    },

    flash: () => {
      this.thing('spark', { db: 2 })
      this.thing('fly', { db: -8, rate: 1.5 })
      ;[7, 9, 12].forEach((n, i) => this.bar('chime', this.calm(n, 293), { at: 0.02 + i * 0.03, db: -15 - i, side: (i - 1) * 0.3, send: 0.5 }))
    },
    // Light runs backwards along a wire, from the wrong bulb to whatever lit it.
    thread: () => {
      ;[9, 8, 7, 6, 5, 4, 3, 2].forEach((n, i) => this.pluck('qanun', this.calm(n, 220), { at: i * 0.042 + i * i * 0.0022, db: -17 + i * 0.7, side: 0.35 - i * 0.09, dull: 4200 - i * 260, holds: 0.06, lets: 0.07, send: 0.3 }))
      this.bar('glass', this.calm(0, 220), { at: 0.47, db: -13, dull: 2600, send: 0.45 })
    },

    hatch: () => {
      this.thing('flutter', { db: 0, send: 0.3, side: -0.1 })
      this.line('clarinet', [[0, 0.09, this.calm(4, 587), 0.5], [0.1, 0.08, this.calm(6, 587), 0.6], [0.2, 0.26, this.calm(5, 587), 0.7, true]], { at: 0.16, db: -15, send: 0.35 })
    },
    catch: () => {
      this.thing('swing', { db: 0 })
      this.thing('lid', { at: 0.17, db: -1, send: 0.2 })
      ;[2, 4, 7].forEach((s, i) => this.bar('chime', this.note(s, 440), { at: 0.27 + i * 0.075, db: -14 + i, send: 0.4 }))
    },
    // The needle goes through twice, and the thread comes home.
    mend: () => {
      this.thing('thread', { db: -2 })
      this.pluck('lyre', this.note(6, 293), { at: 0.18, db: -12, holds: 0.2, lets: 0.1, send: 0.3 })
      this.pluck('lyre', this.note(7, 293), { at: 0.34, db: -8, send: 0.4 })
      this.bar('chime', this.note(7, 587), { at: 0.34, db: -15, send: 0.5 })
      this.pluck('lyre', this.fifth(147), { at: 0.36, db: -13, send: 0.4 })
    },
    throw: () => {
      this.thing('swing', { db: -1, rate: 1.2 })
      ;[2, 4, 6].forEach((n, i) => this.bar('glass', this.calm(n, 440), { at: 0.03 + i * 0.045, db: -19, side: -0.2 + i * 0.25, send: 0.3 }))
    },
    drink: () => {
      this.thing('lap', { db: 1, rate: 1.2 })
      ;[5, 4, 2].forEach((n, i) => this.pluck('felt', this.calm(n, 293), { at: 0.05 + i * 0.09, db: -13 - i * 2, from: 90, glide: 0.08, dull: 1800 - i * 400, holds: 0.1, lets: 0.05, send: 0.3 }))
    },
    // The lie is out, and what was a moth is light.
    burst: () => {
      this.thing('flutter', { db: -3, rate: 1.25 })
      this.thing('spark', { at: 0.05, db: 4, send: 0.2 })
      ;[3, 5, 7, 8, 10].forEach((n, i) => this.bar('chime', this.calm(n, 440), { at: 0.05 + i * 0.045, db: -13, side: (i % 2 ? 1 : -1) * 0.11 * (i + 1), send: 0.5 }))
      this.pluck('qanun', this.calm(5, 293), { at: 0.05, db: -9, send: 0.4 })
      this.swell('glass', this.calm(5, 293), { at: 0.04, db: -19, swells: 0.12, holds: 0.3, lets: 0.35 })
    },
    wing: () => {
      this.thing('wing', { db: 1, send: 0.3 })
      this.dip(0.25, 4, 0.5)
    },
    // Wonder more than fear: a slow climb of a fifth, and everything else holds its breath.
    roar: () => {
      this.thing('roar', { db: 2, send: 0.5 }, this.calm(0, 73))
      this.swell('low', this.calm(0, 73), { at: 0.2, db: -11, swells: 1.2, holds: 1.9, lets: 0.5 })
      this.dip(0, 9, 2.4)
    },
    // Every window you have lit, at once, in one direction.
    beam: () => {
      this.thing('rise', { db: 1, send: 0.2 })
      for (const [s, low, db] of [[0, 147, -9], [4, 147, -11], [0, 294, -11], [0, 587, -15]] as const) this.swell('glass', this.note(s, low), { at: 0.2, db, swells: 0.1, holds: 0.5, lets: 0.3 })
      this.skin('frame', { at: 0.24, db: -3, send: 0.4 })
      ;[5, 10, 12].forEach((n, i) => this.bar('bell', this.calm(n, 293), { at: 0.24 + i * 0.03, db: -13, side: -0.4 + i * 0.4, send: 0.6 }))
    },
    // One eye goes out: a lamp swallowed, not a hit.
    eye: o => {
      const n = 5 - Math.min(4, o.n ?? 0)
      this.bar('glass', this.calm(n, 220), { db: -5, dull: 2400, send: 0.7 })
      this.bar('glass', this.calm(Math.max(0, n - 1), 110), { at: 0.13, db: -7, dull: 1300, send: 0.7 })
      this.thing('puff', { at: 0.1, db: -4, send: 0.4, rate: 0.75 })
      this.skin('frame', { at: 0.12, db: -6, send: 0.4 })
    },

    // Running, a boot comes down whole. Walking, the heel is down first and the toe follows, softer and higher (docs/research/real/sound.md).
    step: o => {
      const ground = o.ground ?? 'stone', speed = o.speed ?? 6, walks = speed < 3
      this.thing(ground, { db: -11 + this.dice.near(1.2) - (walks ? 1.5 : 0), rate: 1 + this.dice.near(0.07) })
      if (walks) this.thing(ground, { at: 0.115 - 0.017 * Math.min(3, speed) + this.dice.near(0.008), db: -17.5 + this.dice.near(1.5), rate: 1.22 + this.dice.near(0.07), dull: 5200 })
    },
    jump: () => {
      this.thing('leap', { db: -5 })
      this.pluck('felt', this.fifth(196), { db: -20, from: -350, glide: 0.1, dull: 1300, holds: 0.1, lets: 0.06 })
    },
    land: o => {
      const force = clamp(o.force ?? 0.3)
      this.thing('thud', { db: -17 + force * 16, dull: 900 + force * 3500 })
      this.thing(o.ground ?? 'stone', { db: -9 + force * 5 })
      if (force > 0.6) this.skin('frame', { db: -20 + force * 10, send: 0.2 })
    },
    // Through the dark, and a long way.
    fall: () => {
      this.thing('dive', { db: 1, rate: 0.7, send: 0.3 })
      ;[8, 7, 5, 3, 2, 0].forEach((n, i) => this.pluck('lyre', this.calm(n, 220), { at: 0.02 + i * (0.062 + i * 0.006), db: -14 - i * 1.4, from: 70, glide: 0.06, dull: 3000 - i * 420, holds: 0.09, lets: 0.06, send: 0.4 }))
    },
    bounce: () => {
      this.thing('awning', { db: -3, send: 0.15 }, this.calm(0, 98))
      this.pluck('pizz', this.calm(5, 220), { at: 0.05, db: -13, from: -240, glide: 0.09, send: 0.25 })
    },
    swing: () => {
      this.thing('swing', { db: 0 })
      this.thing('rope', { at: 0.05, db: -3, rate: 1.3 })
    },
    ember: o => {
      const n = fold(o.n ?? this.climb('ember', 1.6), 9)
      this.thing('spark', { db: 0 })
      this.bar('chime', this.calm(2 + n, 440), { db: -14, send: 0.35, side: this.dice.near(0.2) })
      this.pluck('felt', this.calm(2 + n, 440), { db: -13, send: 0.25 })
    },
    ladder: o => {
      const n = o.n ?? this.climb('ladder', 0.8)
      this.thing('plank', { db: -13, rate: 1.2 + this.dice.near(0.05) })
      this.bar('wood', this.calm(fold(n, 7), 220), { db: -19, side: n % 2 ? 0.12 : -0.12 })
    },
    door: () => {
      this.thing('latch', { db: 0 })
      this.thing('hinge', { at: 0.12, db: 1, send: 0.15 })
      this.pluck('low', this.calm(0, 110), { at: 0.1, db: -13, send: 0.3 })
    },
    lift: o => {
      const seconds = ride(o.seconds, 3)
      this.thing('winch', { db: 0 }, this.calm(0, 73), seconds)
      this.bar('chime', this.fifth(587), { at: seconds - 0.12, db: -13, send: 0.4 })
      this.thing('latch', { at: seconds - 0.1, db: -6 })
    },
    tram: o => {
      const seconds = ride(o.seconds, 5)
      this.bar('bell', this.fifth(587), { db: -12, send: 0.35 })
      this.bar('bell', this.fifth(587), { at: 0.24, db: -10, send: 0.35 })
      this.thing('tram', { at: 0.3, db: 0 }, this.calm(0, 55), seconds)
    },
    // Two horns a fifth apart, then the far side of the harbour says it again.
    ferry: () => {
      this.line('horn', [[0, 1.9, this.note(0, 73), 0.9]], { db: 0, send: 0.6 })
      this.line('horn', [[0.05, 1.8, this.fifth(73), 0.7]], { db: -4, send: 0.6 })
      this.line('horn', [[0, 1.9, this.note(0, 73), 0.9]], { at: 1.35, db: -15, dull: 500, send: 0.9, side: 0.6 })
    },

    uiMove: o => this.bar('wood', this.calm(3 + fold(o.n ?? 0, 6), 293), { db: -18, dull: 2600 }),
    uiPick: () => {
      this.pluck('lyre', this.calm(0, 293), { db: -13, holds: 0.2, lets: 0.1, send: 0.25 })
      this.pluck('lyre', this.calm(3, 293), { at: 0.07, db: -10, send: 0.35 })
    },
    uiBack: () => {
      this.pluck('lyre', this.calm(3, 293), { db: -14, holds: 0.12, lets: 0.07, dull: 2400, send: 0.2 })
      this.pluck('lyre', this.calm(0, 293), { at: 0.07, db: -13, dull: 1900, send: 0.3 })
    },
    dial: o => {
      this.skin('tick', { db: -17 })
      this.pluck('felt', this.calm(fold(o.n ?? 0, 10), 220), { db: -13, dull: 2600, send: 0.2 })
    },
    page: () => this.thing('page', { db: 0 }),
    tick: () => this.skin(this.climb('tick', 3) % 2 ? 'tock' : 'tick', { db: -12, send: 0.12 }),
    // Somebody you know, across the street.
    wave: () => this.line('ney', [[0, 0.13, this.calm(3, 440), 0.6], [0.14, 0.3, this.calm(5, 440), 0.8, true], [0.5, 0.42, this.calm(4, 440), 0.55]], { db: -7, send: 0.45 }),

    win: () => {
      ;[0, 0.14, 0.28, 0.42, 0.66].forEach((at, i) => {
        const top = i === 4
        this.pluck('qanun', this.note(LAMPS[i]!, 293), { at, db: -8 + i * 0.5, send: 0.35 })
        this.pluck('oud', this.note(LAMPS[i]!, 147), { at, db: -8 + i * 0.5, send: 0.3 })
        this.bar('bell', this.note(LAMPS[i]!, 587), { at, db: top ? -13 : -19, send: 0.5 })
      })
      this.skin('frame', { db: -5, send: 0.3 })
      this.skin('tek', { at: 0.42, db: -12 })
      this.skin('tek', { at: 0.54, db: -10 })
      this.skin('frame', { at: 0.66, db: -1, send: 0.4 })
      for (const [s, low, db] of [[0, 147, -10], [4, 147, -12], [0, 293, -12]] as const) this.swell('strings', this.note(s, low), { at: 0.6, db, swells: 0.25, holds: 1, lets: 0.45 })
      this.dip(0, 8, 1.8)
    },
    // It yawns. You may ring the bell again.
    lose: () => {
      const at = [0, 0.42, 0.78, 1.18, 1.62, 2.72]
      this.line('duduk', [7, 6, 4, 2, 0].map((s, i) => [at[i]!, at[i + 1]! - at[i]!, this.note(s, 147), 0.6 - i * 0.04, i === 4]), { db: -5, send: 0.5 })
      this.thing('sigh', { at: 1.7, db: -5, send: 0.4 })
      this.dip(0, 6, 2.2)
    },
    bell: o => {
      const strikes = Math.max(1, Math.min(12, o.hour ?? 1))
      const hz = this.calm(0, 131)
      for (let i = 0; i < strikes; i++) this.strike({ make: 'bar', voice: 'harbour', hz: nearNote(hz), third: this.third }, { at: i * 1.7, db: -5, rate: hz / nearNote(hz), send: 0.5 })
    },
    purr: () => this.thing('purr', { db: 0 }),

    // One syllable of somebody who talks. Big people are low, small ones high, and everybody stays in the key. Three kinds, as in real sentences: quick ones, one now and then that is meant, and one that ends it.
    talk: o => {
      const size = clamp(o.size ?? 0.5), n = o.n ?? 0, end = o.of !== undefined && n >= o.of - 1, meant = !end && n % 4 === 1
      const hz = this.calm(this.dice.whole(3), 330 * 2 ** (-1.55 * size))
      this.thing('sung', { db: meant ? 1 : end ? 0 : -1.5, rate: Math.max(0.5, Math.min(1.9, hz / 200)), takes: end ? [14, 4] : meant ? [10, 4] : [0, 10], dull: 5200, send: 0.16 })
    },
    // The ring turns in its hook, and now and then a pane ticks. A hard step does both.
    lantern: o => {
      const force = clamp(o.force ?? 0.4)
      this.thing('bail', { db: -7 + force * 7, rate: 1 + this.dice.near(0.1) })
      if (force > 0.6 || this.dice.chance(0.25 + force * 0.5)) this.thing('glassy', { at: this.dice.between(0.004, 0.05), db: -9 + force * 9, rate: 1 + this.dice.near(0.06), send: 0.15 })
    },
    // Its iron foot on the ground. Without a ground it is only taken in another grip.
    stick: o => {
      const force = clamp(o.force ?? 0.5)
      if (!o.ground) { this.thing('hand', { db: -7 + force * 4, dull: 3800 }); return }
      const hard = o.ground === 'stone' || o.ground === 'metal' || o.ground === 'tile'
      this.thing('ferrule', { db: -4 + force * 6 - (hard ? 0 : 9), rate: 1 + this.dice.near(0.05), send: hard ? 0.25 : 0.12, ...(hard ? {} : { dull: 1700 }) })
      if (!hard) this.thing(o.ground, { db: -11 + force * 5, rate: 0.92 })
    },
    grab: o => this.thing('hand', { db: -3 + clamp(o.force ?? 0.5) * 4, rate: 1 + this.dice.near(0.08) }),
    peg: () => this.thing('peg', { db: 0, rate: 1 + this.dice.near(0.06), send: 0.12 }),
    // A small heavy thing set down on a table.
    set: o => {
      this.thing('block', { db: 1 + clamp(o.force ?? 0.5) * 3, rate: 0.6 + this.dice.near(0.04), dull: 5200, send: 0.12 })
      this.bar('wood', this.calm(fold(o.n ?? 2, 7), 220), { db: -21, send: 0.15 })
    },
    link: o => this.thing('link', { db: -2 + clamp(o.force ?? 0.5) * 4 + this.dice.near(1.5), rate: 1 + this.dice.near(0.09), send: 0.15 }),
    tooth: () => this.thing('tooth', { db: this.dice.near(1), rate: 1 + this.dice.near(0.05), send: 0.12 }),
    // The lift is there.
    dock: () => {
      this.thing('tooth', { db: 3, rate: 0.8 })
      this.thing('latch', { at: 0.03, db: -5 })
      this.bar('chime', this.fifth(587), { at: 0.05, db: -13, send: 0.4 })
    },

    // It jumps: a small roar of fire, and three notes on the way up.
    flit: () => {
      this.thing('flare', { db: 0, rate: 1.1 + this.dice.near(0.05), send: 0.2 })
      ;[2, 4, 6].forEach((n, i) => this.bar('glass', this.calm(n, 440), { at: 0.03 + i * 0.075, db: -20 + i, side: -0.1 + i * 0.1, send: 0.4 }))
    },
    // and lands: the fire is pressed flat for a moment.
    alight: () => {
      this.thing('flare', { db: -3, rate: 0.82, dull: 1500, holds: 0.14, lets: 0.08 })
      this.thing('spark', { at: 0.02, db: 1 })
      this.bar('glass', this.calm(5, 440), { at: 0.01, db: -17, send: 0.4 })
    },
    // Back behind its glass.
    home: () => {
      this.thing('flare', { db: -4, rate: 0.76, dull: 1100, holds: 0.2, lets: 0.1 })
      this.thing('glassy', { at: 0.03, db: -1, send: 0.15 })
      this.bar('glass', this.calm(3, 293), { at: 0.03, db: -17, send: 0.4 })
      this.bar('glass', this.calm(0, 293), { at: 0.14, db: -16, send: 0.45 })
    },
    // The pole goes up in a quarter of a second, the spark flies for almost half of one, and then it is there (World.kindle).
    kindle: () => {
      this.thing('swing', { db: -4, rate: 0.8 })
      this.thing('spark', { at: 0.24, db: 4 })
      this.thing('fly', { at: 0.26, db: -1, rate: 1.25, send: 0.3 })
      ;[2, 4, 5, 7].forEach((n, i) => this.bar('chime', this.calm(n, 293), { at: 0.27 + i * 0.115, db: -17 + i * 1.5, side: -0.1 + i * 0.12, send: 0.5 }))
    },

    flap: o => {
      const size = clamp(o.size ?? 0.35)
      this.thing('feather', { db: -4 + clamp(o.force ?? 0.7) * 5, rate: (1.35 - size) * (1 + this.dice.near(0.07)), send: 0.15 })
    },
    // "Yeow", once or twice, and the houses say it again.
    cry: () => {
      this.thing('gull', { db: 0, rate: 1 + this.dice.near(0.05), dull: 5200, send: 0.6 })
      if (this.dice.chance(0.55)) this.thing('gull', { at: 0.55 + this.dice.near(0.08), db: -3, rate: 0.94 + this.dice.near(0.04), dull: 4600, send: 0.6 })
    },
    // A small moth at the glass: paper wings, and it bumps into the pane.
    moth: o => {
      this.thing('flutter', { db: -6, rate: 1.7 - clamp(o.size ?? 0.2) * 0.8 + this.dice.near(0.08), dull: 3600, holds: 0.16, lets: 0.06 })
      this.thing('glassy', { at: 0.012, db: -10, rate: 0.9 + this.dice.near(0.05) })
    },
    slap: o => {
      const force = clamp(o.force ?? 0.5)
      this.thing('slap', { db: -8 + force * 9, rate: 1.12 - force * 0.24 + this.dice.near(0.05), dull: 2200 + force * 5200, send: 0.25 })
    },
    // What rubs under a weight sticks and slips. The harder it is pressed, the longer it sticks, so a tight rope creaks lower than a loose one.
    creak: o => {
      const size = clamp(o.size ?? 0.5), force = clamp(o.force ?? 0.5)
      this.thing(size > 0.7 ? 'beam' : 'rope', { db: -5 + force * 7, rate: (size > 0.7 ? 1.15 : 1.5 - size * 0.5) - force * 0.2 + this.dice.near(0.07), dull: 1600 + force * 2600, send: 0.25 })
    },
    // What a player's own program sings: every step of the scale, not only the calm ones, so that a tune can be written with it.
    note: o => {
      const step = Math.max(0, Math.min(14, (o.n ?? 1) - 1))
      this.pluck('lyre', this.note(step, 220), { db: -10, side: (step - 7) * 0.03, dull: 3400 + step * 200, send: 0.35 })
      this.bar('glass', this.note(step, 440), { db: -20, send: 0.4 })
    },
  }

  /**
   * The best sound in the game. The five lamps climb, faster and faster, and on
   * the last one the floor of the city comes in underneath.
   */
  private beacon(): void {
    const climb = [0, 0.15, 0.29, 0.42, 0.62]
    const top = climb[4]!
    this.thing('cord', { db: -4 })
    this.thing('bloom', { db: -2, send: 0.4 })
    this.skin('frame', { at: 0.02, db: -4, send: 0.5 })
    climb.forEach((at, i) => {
      const step = LAMPS[i]!
      this.pluck('oud', this.note(step, 147), { at, db: -7 + i * 0.6, side: -0.25, send: 0.4 })
      this.pluck('qanun', this.note(step, 293), { at: at + 0.012, db: -8 + i * 0.6, side: 0.25, send: 0.45 })
      this.bar('bell', this.note(step, 293), { at, db: -17 + i * 1.6, send: 0.6 })
    })
    // Arrival: the biggest drum, the deepest bell, and a chord with room in it.
    this.skin('frame', { at: top, db: 3, send: 0.5 })
    this.skin('doum', { at: top + 0.006, db: 0, send: 0.35 })
    this.pluck('low', this.note(0, 73), { at: top, db: 0, send: 0.2 })
    const deep = this.note(0, 131)
    this.strike({ make: 'bar', voice: 'harbour', hz: nearNote(deep), third: this.third }, { at: top, db: -9, rate: deep / nearNote(deep), send: 0.5 })
    this.swell('low', this.note(0, 73), { at: 0.15, db: -8, swells: 0.9, holds: 2, lets: 0.55 })
    const chord: readonly (readonly [step: number, low: number, db: number])[] = [[0, 147, -8], [4, 147, -10], [0, 293, -9], [2, 293, -13], [4, 293, -13], [0, 587, -17]]
    chord.forEach(([step, low, db], i) => {
      this.swell('strings', this.note(step, low), { at: top - 0.25, db, swells: 0.5, holds: 1.9, lets: 0.55 })
      if (i < 4) this.swell('choir', this.note(step, Math.max(low, 220)), { at: top - 0.1, db: db - 1, swells: 0.7, holds: 1.9, lets: 0.6 })
    })
    // Sparks go up over the roofs.
    ;[5, 7, 8, 10, 11, 13, 15].forEach((n, i) => {
      this.bar('chime', this.calm(n, 293), { at: top + 0.1 + i * 0.085 + i * i * 0.006, db: -13 - i * 0.7, side: (i % 2 ? 1 : -1) * (0.15 + i * 0.09), send: 0.6 })
    })
    this.pluck('qanun', this.note(0, 587), { at: top + 0.02, db: -9, send: 0.5 })
    this.dip(0, 9, 2.3)
  }

  /** A lamp in a row of lamps: higher, brighter and stronger each time, and the last one is home. */
  private light(o: EffectOptions, low: number, db: number): void {
    const { of } = o
    const n = o.n ?? this.climb('lamp', 2.5)
    const last = of !== undefined && n >= of - 1
    const bright = of === undefined ? clamp(n / 8) : clamp((n + 1) / of)
    const hz = of === LAMPS.length ? this.note(LAMPS[Math.min(4, n)]!, low) : this.calm(of === undefined ? fold(n, 12) : climbTo(n, of), low)
    const side = this.spread(o, 0.45)
    this.pluck('lyre', hz, { at: 0.02, db: db - 5 + bright * 2, side, dull: 1800 + bright * 6000, send: 0.35 })
    this.bar('chime', hz * 2, { at: 0.02, db: db - 9 + bright * 3, side, dull: 2400 + bright * 9000, send: 0.45 })
    if (!last) return
    this.bar('bell', hz, { at: 0.02, db: db - 6, side, send: 0.6 })
    this.bar('chime', hz * 4, { at: 0.09, db: db - 13, side: -side, send: 0.6 })
  }

  // ── small helpers ─────────────────────────────────────────────────────

  /** Left to right for things in a row. */
  private spread(o: EffectOptions, wide: number): number {
    return o.of !== undefined && o.of > 1 && o.n !== undefined ? (o.n / (o.of - 1) - 0.5) * 2 * wide : 0
  }

  /** Counts how often something has happened in a row, starting again after a pause. */
  private climb(name: EffectName, pause: number): number {
    const c = this.climbs.get(name)
    const n = c && this.now.at - c.at < pause ? c.n + 1 : 0
    this.climbs.set(name, { at: this.now.at, n })
    return n
  }

  /** Hz of a step of the scale, with the first note somewhere in the octave above `low`. */
  private note(step: number, low: number): number {
    let { tonic } = this.key
    // A hair of slack, so that a tonic sitting right on the edge does not jump an octave.
    while (tonic < low * 0.99) tonic *= 2
    while (tonic >= low * 1.98) tonic /= 2
    return pitch({ tonic, mode: this.key.mode }, step)
  }

  /** The same for the nth of the calm notes. */
  private calm(n: number, low: number): number {
    return this.note(calmStep(this.key.mode, n), low)
  }

  private fifth(low: number): number {
    return this.note(4, low)
  }

  private get third(): number {
    return Math.round(2 ** (this.key.mode.cents[2] / 1200) * 1000) / 1000
  }

  private pluck(voice: PluckVoice, hz: number, t: Touch): void {
    const made = nearNote(hz)
    this.strike({ make: 'pluck', voice, hz: made, take: 0 }, { ...t, rate: hz / made })
  }

  private bar(voice: BarVoice, hz: number, t: Touch): void {
    const made = nearNote(hz)
    this.strike({ make: 'bar', voice, hz: made, third: 1 }, { ...t, rate: hz / made })
  }

  private skin(voice: SkinVoice, t: Touch): void {
    this.strike({ make: 'skin', voice, hz: nearNote(this.note(0, 62)), take: this.rehearsing ? 0 : this.dice.whole(2) }, t)
  }

  /** Which take of a noise it is this time: any but the one that was heard last. */
  private take(name: ThingName, [first, count]: readonly [number, number]): number {
    if (count < 2) return first
    const last = this.before.get(name) ?? -1, i = this.dice.whole(count)
    const take = first + (first + i === last ? (i + 1 + this.dice.whole(count - 1)) % count : i)
    this.before.set(name, take)
    return take
  }

  private thing(name: ThingName, t: Touch, hz?: number, seconds = 0): void {
    const takes = many[name] ?? 1
    // A ride has to last exactly as long as it does, so it is made at its own pitch and never stretched.
    const made = hz === undefined ? 100 : seconds > 0 ? Math.round(hz * 100) / 100 : nearNote(hz)
    const spec = (take: number): Spec => ({ make: 'thing', name, hz: made, seconds, take })
    if (this.rehearsing) for (let take = 0; take < takes; take++) this.bank.want(spec(take), true)
    else this.strike(spec(this.take(name, t.takes ?? [0, takes])), hz === undefined ? t : { ...t, rate: (t.rate ?? 1) * (hz / made) })
  }

  /** A few notes in one breath. */
  private line(voice: LineVoice, notes: readonly (readonly [at: number, lasts: number, hz: number, loud: number, slide?: boolean])[], t: Touch): void {
    const sung: LineNote[] = notes.map(([at, lasts, hz, loud, slide]) => ({ at: at + 0.02, lasts, hz: Math.round(hz * 100) / 100, loud, ...(slide ? { slide } : {}) }))
    this.strike({ make: 'line', voice, notes: sung }, t)
  }

  /** A held note that swells and lets go. */
  private swell(voice: LoopVoice, hz: number, t: Touch & { swells: number; holds: number; lets: number }): void {
    const made = nearLoop(hz)
    this.strike({ make: 'loop', voice, hz: made }, { ...t, rate: hz / made }, t.swells)
  }

  /** The music makes room. */
  private dip(at: number, db: number, seconds: number): void {
    if (!this.rehearsing) this.desk.dip(this.now.at + at, db, seconds)
  }

  private strike(spec: Spec, t: Touch, swells?: number): void {
    if (this.rehearsing) {
      this.bank.want(spec, true)
      return
    }
    const { now, desk } = this
    // Nothing is made on the spot, that would hold up the picture. In the first seconds of a new key a sound comes in a moment late, and if it's a small one that's too late, not at all.
    if ((big(spec) || this.bank.beside) && !this.bank.ready(spec)) {
      this.late.push({ spec, touch: t, swells, now })
      return
    }
    this.voices.strike(this.bank.get(spec), {
      at: now.at + (t.at ?? 0),
      gain: 10 ** (((t.db ?? 0) + now.db) / 20),
      to: desk.effects.dry,
      wet: desk.effects.wet,
      send: (t.send ?? 0.1) + now.far * 0.8,
      side: clamp(now.side + (t.side ?? 0), -1),
      weight: now.weight,
      rate: t.rate ?? 1,
      ...(t.from === undefined ? {} : { from: t.from, glide: t.glide ?? 0.08 }),
      ...(t.holds === undefined ? {} : { holds: t.holds, lets: t.lets ?? 0.1 }),
      ...(swells === undefined ? {} : { swells }),
      ...(t.dull === undefined && now.far === 0 ? {} : { dull: (t.dull ?? 14000) * (1 - 0.85 * now.far) }),
    })
  }
}

const big = (spec: Spec): boolean => spec.make === 'loop' || (spec.make === 'thing' && (spec.seconds > 0 || spec.name === 'roar' || spec.name === 'purr' || spec.name === 'wing'))

/** Different recordings, so to speak, of the noises heard most often. */
const many: Partial<Record<ThingName, number>> = {
  stone: 6, plank: 5, tile: 5, metal: 5, pane: 4, cloth: 4, thud: 3, latch: 2, leap: 3, spark: 3, page: 3, swing: 2, flutter: 2,
  block: 8, ferrule: 3, bail: 5, glassy: 4, peg: 2, link: 6, tooth: 4, hand: 4, flare: 3, feather: 4, gull: 3, slap: 5, sung: 18, beam: 4, rope: 4,
}

/** What matters most when too much happens at once. */
const weights: Partial<Record<EffectName, number>> = {
  beacon: 5, roar: 5, win: 4, lose: 4, gold: 4, floor: 4, beam: 4, wing: 4, eye: 3, ferry: 2, bell: 2, lamp: 3, shutter: 3, run: 3, stop: 3, miss: 3, catch: 3, mend: 3, burst: 3,
  step: 0, key: 0, space: 0, erase: 0, ladder: 0, purr: 0, read: 0, letter: 0, note: 0,
  talk: 0, lantern: 0, stick: 0, grab: 0, link: 0, tooth: 0, flap: 0, cry: 0, moth: 0, slap: 0, creak: 0, flit: 2, kindle: 3,
}

/** How many of a row to have ready. */
const rehearsals: Partial<Record<EffectName, number>> = { key: 47, hop: 11, hang: 6, letter: 9, shutter: 6, lamp: 11, solid: 8, eye: 5, floor: 3, ember: 10, ladder: 8, uiMove: 7, dial: 11, step: 6, tick: 2, note: 16 }

const GROUNDS: readonly Ground[] = ['stone', 'plank', 'tile', 'metal', 'pane', 'cloth']

/** The keyboard as hands know it. Other layouts still give every letter a note of its own, only in another order. */
const ROWS = ['`1234567890-=', 'qwertyuiop[]\\', 'asdfghjkl;\'', 'zxcvbnm,./'] as const
const SHIFTED: Record<string, string> = { '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': '\'', '<': ',', '>': '.', '?': '/' }
const LETTERS = ROWS.join('')

/** Which of ten notes a character plays: further right is higher, and each row of keys starts one note up from the row below. */
function placeOf(typed: string | undefined): number {
  const c = (typed ?? 'g').slice(0, 1).toLowerCase()
  const plain = SHIFTED[c] ?? c
  const row = ROWS.findIndex(r => r.includes(plain))
  if (row < 0) return plain.charCodeAt(0) % 10
  return Math.min(9, Math.floor(ROWS[row]!.indexOf(plain) * 0.62) + (3 - row > 2 ? 2 : 3 - row))
}

/** 0 1 2 … top … 2 1 0: neighbours stay neighbours however far it goes. */
function fold(n: number, top: number): number {
  const m = n % (2 * top)
  return m <= top ? m : 2 * top - m
}

/** Which calm note the nth of `of` plays, if the last of them has to be a first note of the scale. A long row climbs the same two octaves in smaller steps. */
function climbTo(n: number, of: number): number {
  const most = Math.max(1, of - 1)
  const i = Math.min(n, most)
  if (most > 10) return Math.round((i / most) * 10)
  return 5 * Math.ceil(most / 5) - most + i
}

/** Counting numbers are made whole and not negative. A number that is not one, a key that is not text, or ground that nobody can walk on, counts as not said. */
function tidy(o: EffectOptions): EffectOptions {
  const real = (x: number | undefined) => (x !== undefined && Number.isFinite(x) ? x : undefined)
  const whole = (x: number | undefined) => (real(x) === undefined ? undefined : Math.max(0, Math.min(1e6, Math.round(x!))))
  return {
    ...o,
    pan: real(o.pan), far: real(o.far), gain: real(o.gain), force: real(o.force), seconds: real(o.seconds), speed: real(o.speed), size: real(o.size),
    n: whole(o.n), of: whole(o.of), step: whole(o.step), depth: whole(o.depth), hour: whole(o.hour),
    key: typeof o.key === 'string' ? o.key : undefined,
    ground: GROUNDS.find(g => g === o.ground),
  }
}

const clamp = (x: number, low = 0): number => Math.max(low, Math.min(1, x))
const ride = (seconds: number | undefined, usual: number): number => Math.max(1, Math.min(20, Math.round((seconds ?? usual) * 2) / 2))
