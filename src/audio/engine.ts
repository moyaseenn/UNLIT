/**
 * The whole sound of the game, driven by a clock it is given.
 *
 * It never looks at the time by itself, so the same engine can play live or
 * write an hour of music to a file in a few seconds.
 */
import type { IslandId } from '../content/town'
import { Air, type Weather } from './air'
import { Bank, type Maker } from './bank'
import { Desk } from './desk'
import { Effects, type EffectName, type EffectOptions } from './effects'
import { Flows, type FlowName, type FlowOptions } from './flows'
import { dice, numberFor } from './random'
import { Piece } from './piece'
import { bands, bossBand, endingBand, modeFor, raceBand, shopBand, titleBand, type Band } from './score/bands'
import type { Mood } from './score/composer'
import type { Style } from './score/form'
import type { Key } from './score/modes'
import { Voices } from './voices'

export const scenes = ['title', 'street', 'code', 'boss', 'race', 'map', 'shop', 'ending'] as const
export type Scene = (typeof scenes)[number]

export interface MusicOptions {
  /** where we are; stays where it was if left out */
  island?: IslandId
  /** how much of the island is lit, 0 to 1. For the title, how much of the whole game */
  lit?: number
  /** how many buildings are lit: each is one note in the music box that plays under everything */
  voices?: number
  /** boss: which eye we are on, from 1 to 5. Race: which lap */
  round?: number
}

/** After the last light goes out there is only sea, wind and your own keys for this long. Then, far away, one string. */
const HUSH = 60

/** When every light goes out at once the players still stop one at a time, the last to come first, this many seconds apart. */
const ONE_BY_ONE = 0.4

/** A light goes on, and for a while the street sounds as if there were already this many more players: how many, and seconds. Never while somebody writes. */
const OPENS: Partial<Record<EffectName, readonly [players: number, seconds: number]>> = { floor: [2, 20], beacon: [4, 40], gold: [2, 20], win: [3, 30] }

/** Everything a scene asks of the music. */
interface Plan {
  /** two scenes with the same piece flow into each other; two pieces cross over */
  piece: string
  band: Band
  mood: Mood
  weather: Weather
  /** seconds for the old piece to leave, the gap before the new one, and for it to open */
  leaves: number
  gap: number
  opens: number
}

export class Engine {
  readonly desk: Desk
  readonly bank: Bank
  private readonly players: Voices
  private readonly gestures: Voices
  private readonly effects: Effects
  private readonly flows: Flows
  private readonly seed: number
  private air: Air | null = null
  private piece: Piece | null = null
  private pieceId = ''
  private readonly leaving: Piece[] = []
  private plan: Plan | null = null
  /** everything that was asked for last time, in one word */
  private asked = ''
  private island: IslandId = 'saltwick'
  private lit = 0
  private voicesLit = 0
  private darkSince = -Infinity
  /** how lit the town is for the players, who take a moment to follow when the light goes, and when the next of them may stop */
  private level = 0
  private nextLoss = 0
  private rehearsed = ''
  private pieces = 0
  /** what was asked for last, and the players that a new light has brought along for a while */
  private scene: { name: Scene; options: MusicOptions } | null = null
  private guests = { players: 0, until: -Infinity }

  constructor(ctx: BaseAudioContext, maker: Maker, seed: number) {
    this.seed = seed
    this.bank = new Bank(ctx.sampleRate, maker)
    this.desk = new Desk(ctx, this.bank)
    this.players = new Voices(ctx, 52)
    this.gestures = new Voices(ctx, 48)
    this.effects = new Effects(this.desk, this.bank, this.gestures, { tonic: bands.saltwick.tonic, mode: bands.saltwick.mode })
    this.flows = new Flows(this.desk, this.bank)
    // The sea has to be there first.
    this.bank.want(SEA)
    this.bank.want(WIND)
  }

  /** How many sounds are being heard, for keeping an eye on the cost. */
  sounding(now: number): number {
    return this.players.sounding(now) + this.gestures.sounding(now)
  }

  keyAt(now: number): Key {
    return this.piece?.keyAt(now) ?? { tonic: bands[this.island].tonic, mode: modeFor(this.island, this.lit) }
  }

  music(scene: Scene, o: MusicOptions, now: number): void {
    this.scene = { name: scene, options: {} }
    const plan = this.planFor(scene, o)
    // Somebody may ask for the same thing sixty times a second, which is a way of asking once.
    const { style, level, pins, mode } = plan.mood
    const asked = [plan.piece, this.island, plan.weather, style, level, pins, mode.name].join()
    if (asked === this.asked) return
    this.asked = asked
    const before = this.plan
    this.plan = plan
    if (this.piece && this.pieceId === plan.piece) {
      if (before?.mood.style !== plan.mood.style) this.level = plan.mood.level
      this.follow(now)
    } else {
      const old = this.piece
      const cut = old ? old.leave(now, plan.leaves) : now + 0.1
      if (old) this.leaving.push(old)
      const start = cut + (before ? plan.gap : 0.4)
      this.piece = new Piece(this.desk, this.bank, this.players, plan.band, plan.mood, dice(this.seed + this.pieces++ * 7919).whole(2 ** 31) ^ numberFor(plan.piece), start, plan.opens)
      this.pieceId = plan.piece
      this.level = plan.mood.level
      this.darken(now)
    }
    this.desk.enter(plan.band.room)
    this.air?.become(this.island, plan.weather, now)
    const { tonic } = plan.band
    const id = `${tonic}/${mode.name}`
    if (id === this.rehearsed) return
    this.rehearsed = id
    this.effects.rehearse({ tonic, mode })
  }

  /** Tells the players how lit the town is, or, if a lot of it has just gone dark, that one more of them has to stop. */
  private follow(now: number): void {
    const { mood } = this.plan!
    if (this.level - mood.level > 1) {
      if (now < this.nextLoss) return
      this.level--
      this.nextLoss = now + ONE_BY_ONE
    } else this.level = mood.level
    this.piece!.feel({ ...mood, level: this.level }, now)
    this.darken(now)
  }

  /** Starts counting the silence once nothing is lit. The title has its tune even then. */
  private darken(now: number): void {
    if (this.level >= 1 || this.pieceId === 'title') this.darkSince = -Infinity
    else if (this.darkSince === -Infinity) this.darkSince = now
    this.piece!.hush = this.darkSince + HUSH
  }

  play(name: EffectName, o: EffectOptions, now: number): void {
    // A gull may cry over the street, but not over somebody who is thinking.
    if (name === 'cry' && this.scene?.name === 'code') return
    this.effects.play(name, o, this.keyAt(now), now)
    const opens = OPENS[name]
    if (!opens || (o.far ?? 0) > 0.6) return
    this.guests = { players: Math.max(opens[0], this.guests.players), until: Math.max(this.guests.until, now + opens[1]) }
    if (this.scene?.name === 'street') this.music('street', this.scene.options, now)
  }

  /** Something that goes on for as long as it is told how fast. */
  flow(name: FlowName, o: FlowOptions, now: number): void {
    this.flows.set(name, o, now)
  }

  /** The wind and the sea as they look right now. See `Air.feel`. */
  feel(wind: number, sea: number | undefined, now: number): void {
    this.air?.feel(wind, sea, now)
  }

  volume(kind: 'music' | 'effects', level: number, now: number): void {
    this.desk.volume(kind, level, now)
  }

  /** Call about ten times a second. */
  tick(now: number): void {
    if (!this.air && this.plan && this.bank.ready(SEA) && this.bank.ready(WIND)) {
      this.air = new Air(this.desk, this.bank, this.gestures, this.seed, now)
      this.air.become(this.island, this.plan.weather, now)
    }
    if (this.guests.players && now > this.guests.until) {
      this.guests.players = 0
      if (this.scene?.name === 'street') this.music('street', this.scene.options, now)
    }
    if (this.plan && this.level !== this.plan.mood.level) this.follow(now)
    this.desk.tick(now)
    this.piece?.tick(now)
    this.air?.tick(now, this.keyAt(now))
    this.effects.tick(now)
    this.flows.tick(now)
    for (let i = this.leaving.length - 1; i >= 0; i--) if (!this.leaving[i]!.tick(now)) this.leaving.splice(i, 1)
  }

  private planFor(scene: Scene, o: MusicOptions): Plan {
    if (o.island && Object.hasOwn(bands, o.island)) this.island = o.island
    const { island } = this
    const home = bands[island]
    const [share, count] = [real(o.lit), real(o.voices)]
    if (share !== undefined || count !== undefined) {
      const voices = count ?? Math.round(clamp(share ?? 0) * home.buildings)
      this.lit = clamp(share ?? voices / home.buildings)
      this.voicesLit = Math.max(0, Math.round(voices))
    }
    const { lit, voicesLit: pins } = this
    // The first lamps matter most: a tenth of the town lit is already a quarter of the band.
    const level = lit <= 0 && pins <= 0 ? 0 : Math.max(1, 12 * lit ** 0.6)
    const mode = modeFor(island, lit)
    const at = (style: Style, piece: string, band: Band, more: Partial<Mood>, weather: Weather, leaves: number, gap: number, opens: number): Plan => ({
      piece, band, mood: { style, level, pins, mode, ...more }, weather, leaves, gap, opens,
    })
    const round = Math.max(1, Math.min(6, real(o.round) ?? 1))
    switch (scene) {
      case 'street':
        return at('song', island, home, { level: Math.min(12, level + this.guests.players) }, 'out', 2.6, 1.2, 1.5)
      case 'code':
        return at('bed', island, home, {}, 'near', 2.6, 1.2, 1.5)
      case 'map':
        return at('stars', island, home, {}, 'cabin', 2.6, 1.2, 1.5)
      case 'title':
        return at('song', 'title', titleBand, { level: Math.max(1, level), mode: titleBand.mode }, 'out', 2.6, 1, 2.5)
      case 'shop':
        return at('song', `shop ${island}`, shopBand(island), { level: 6 }, 'in', 1.6, 0.4, 0.8)
      case 'race':
        return at('dash', `race ${island}`, raceBand(island), { level: 3 + round * 2 }, 'out', 1, 0, 0.05)
      case 'boss':
        return at('fight', `boss ${island}`, bossBand(island), { level: round * 2 }, 'held', 1.8, 0.5, 0.3)
      case 'ending':
        return at('tale', 'ending', endingBand, { level: 12, pins: endingBand.buildings, mode: endingBand.mode }, 'dawn', 4, 1.5, 2)
    }
  }
}

const SEA = { make: 'loop', voice: 'sea', hz: 0 } as const
const WIND = { make: 'loop', voice: 'wind', hz: 0 } as const

const clamp = (x: number): number => Math.max(0, Math.min(1, x))

/** A number, or nothing if it is not really one. */
const real = (x: number | undefined): number | undefined => (x !== undefined && Number.isFinite(x) ? x : undefined)
