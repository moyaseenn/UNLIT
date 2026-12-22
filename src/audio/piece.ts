/**
 * One piece of music being played: takes bars from the composer and turns them
 * into sounds, a little ahead of time.
 *
 * Between the paper and the ear there is a player. Pairs of notes lean, nobody
 * is exactly on the beat, soft notes are darker than loud ones, a long note on
 * the oud is kept alive by striking it again and again.
 */
import { nearLoop, type Bank } from './bank'
import type { Desk } from './desk'
import type { LineNote, Spec } from './forge'
import { dice, type Dice } from './random'
import type { Band, Part } from './score/bands'
import { Composer, type Bar, type Hit, type Mood, type Sung } from './score/composer'
import { pitch, type Key } from './score/modes'
import type { Voice, Voices } from './voices'

/** Bars are written this many seconds before they are needed, so their sounds can be made. */
const WRITE = 3.2
/** Notes go to the audio clock this many seconds ahead: enough to ride out a busy moment in the game, and no more, because a note that waits there costs as much as one that sounds. */
const PLAY = 0.7
/** A note this many seconds behind its time is better left out. */
const LATE = 0.05

interface Channel {
  fader: GainNode
  /** ways in, from dull to bright, by their number; every note as soft as the last one can use the same */
  shades: Map<number, BiquadFilterNode>
  /** where the fader sits when the player may be heard */
  level: number
  open: boolean
}

interface Written {
  bar: Bar
  at: number
}

/** A note of the bar being played that has not gone to the audio clock yet. */
interface Due {
  hit: Hit
  bar: Bar
  start: number
  at: number
}

/** A bar that has begun, or is about to. */
interface Heard {
  at: number
  ends: number
  /** seconds from one strong pulse to the next */
  stride: number
  key: Key
}

export class Piece {
  readonly band: Band
  private readonly composer: Composer
  private readonly desk: Desk
  private readonly bank: Bank
  private readonly voices: Voices
  private readonly dry: GainNode
  private readonly wet: GainNode
  private readonly echo: AudioNode[] = []
  private readonly channels = new Map<string, Channel>()
  private readonly nodes: AudioNode[] = []
  private readonly dice: Dice
  private readonly written: Written[] = []
  private due: Due[] = []
  private heard: Heard[] = []
  /** long notes that may have to be let go before their time */
  private held: Voice[] = []
  private next: number
  private readonly starts: number
  private readonly opens: number
  private leaving = Infinity
  /** until then the string in the dark keeps quiet */
  hush = 0

  constructor(desk: Desk, bank: Bank, voices: Voices, band: Band, mood: Mood, seed: number, at: number, opens: number) {
    this.desk = desk
    this.bank = bank
    this.voices = voices
    this.band = band
    this.composer = new Composer(band, mood, seed)
    this.dice = dice(seed ^ 0x5bd1e995)
    this.next = at
    const { ctx } = desk
    this.dry = ctx.createGain()
    this.wet = ctx.createGain()
    for (const { gain } of [this.dry, this.wet]) gain.value = 0
    this.starts = at
    this.opens = opens
    this.lean(mood, -1)
    this.dry.connect(desk.music.dry)
    this.wet.connect(desk.music.wet)
    if (band.echo) this.digWell(band.echo)
  }

  /** The key of whatever is being heard at a moment. */
  keyAt(now: number): Key {
    return this.heard.findLast(b => b.at <= now)?.key ?? this.heard[0]?.key ?? this.composer.key
  }

  /**
   * The town changed. Players who leave are gone within a beat, even in the
   * middle of a phrase; players who arrive wait for the next bar.
   */
  feel(mood: Mood, now: number): void {
    const turned = this.composer.feel(mood)
    this.lean(mood, now)
    const at = this.nextStep(now + 0.03)
    for (const p of this.band.parts) {
      const c = this.channels.get(p.id)
      const open = this.composer.hears(p)
      if (!c || c.open === open) continue
      c.open = open
      c.fader.gain.cancelScheduledValues(at)
      c.fader.gain.setTargetAtTime(open ? c.level : 0, at, open ? 0.05 : 0.3)
    }
    if (!turned) return
    // What was written but not yet played no longer fits; start a new page at the next bar line.
    this.next = this.written[0]?.at ?? this.next
    this.written.length = 0
    for (const v of this.held) if (v.end > this.next) v.release(this.next, 0.5)
    this.held.length = 0
  }

  /**
   * A few players in a dark street play a little softer than a whole band with
   * every light on. A fight grows by its players alone, so that a wingbeat or a
   * roar still stands above it in the last round.
   */
  private lean({ style, level }: Mood, now: number): void {
    const softer = style === 'fight' ? 2.5 : 3 * (1 - Math.min(12, level) / 12)
    const target = 10 ** ((this.band.trim - softer + (style === 'bed' ? 0.5 : 0)) / 20)
    const at = Math.max(now, this.starts)
    for (const { gain } of [this.dry, this.wet]) {
      gain.cancelScheduledValues(at)
      if (now < this.starts) gain.setValueAtTime(0, at)
      gain.setTargetAtTime(target, at, this.opens / 3)
    }
  }

  /** The first strong pulse after a moment, where something new can begin. */
  private nextStep(now: number): number {
    const bar = this.heard.find(b => b.at <= now && b.ends > now)
    return bar ? bar.at + Math.ceil((now - bar.at) / bar.stride) * bar.stride : now
  }

  /**
   * Fades away from the next strong pulse on, and is never heard again.
   * @returns when that is, so that another piece can come in there
   */
  leave(now: number, seconds: number): number {
    const at = this.nextStep(now + 0.03)
    this.leaving = at + seconds * 2.7
    this.written.length = 0
    for (const g of [this.dry, this.wet]) {
      g.gain.cancelScheduledValues(at)
      g.gain.setTargetAtTime(0, at, seconds / 3)
    }
    return at
  }

  /** @returns false once there is nothing left to hear and everything has been taken apart */
  tick(now: number): boolean {
    this.handOut(now)
    if (this.leaving !== Infinity) {
      if (now < this.leaving) return true
      for (const n of [...this.nodes, ...this.echo, this.dry, this.wet]) n.disconnect()
      return false
    }
    while (this.next < now + WRITE) {
      const bar = this.composer.next()
      this.written.push({ bar, at: this.next })
      this.prepare(bar)
      this.next += bar.pulses * bar.pulse
    }
    while (this.written[0] && this.written[0].at < now + PLAY) {
      const { bar, at } = this.written.shift()!
      this.begin(bar, at, now)
      this.heard = this.heard.filter(b => b.ends > now - 1)
      this.heard.push({ at, ends: at + bar.pulses * bar.pulse, stride: bar.meter[0]! * bar.pulse, key: bar.key })
      this.held = this.held.filter(v => v.end > now)
    }
    this.handOut(now)
    return true
  }

  /** Whoever sings starts now; everybody else gets their notes one by one. */
  private begin(bar: Bar, start: number, now: number): void {
    const awake = (p: Part) => p.role !== 'ember' || start >= this.hush
    for (const s of bar.sung) if (awake(s.part)) this.sing(s, bar, start, now)
    for (const hit of bar.hits) if (awake(hit.part)) this.due.push({ hit, bar, start, at: start + this.when(bar, hit.at) })
    this.due.sort((a, b) => a.at - b.at)
  }

  private handOut(now: number): void {
    const later = this.due.findIndex(d => d.at >= now + PLAY)
    for (const { hit, bar, start, at } of this.due.splice(0, later < 0 ? Infinity : later)) {
      const { by } = hit.part.sound
      // The game was busy and nobody looked at the clock for a while. A drone still comes in, eight bars without one would be a hole; a note that was missed is gone.
      if (by === 'loop') this.hold(hit, bar, start, now)
      else if (at < now - LATE) continue
      else if (by === 'skin') this.beatSkin(hit, bar, start)
      else this.strikeNote(hit, bar, start)
    }
  }

  // ── from paper to samples ─────────────────────────────────────────────

  private pluckOf(p: Part, step: number, take: number, key: Key): Spec {
    const hz = hertz(p, step, key)
    const { sound } = p
    if (sound.by === 'pluck') return { make: 'pluck', voice: sound.voice, hz, take }
    if (sound.by === 'bar') return { make: 'bar', voice: sound.voice, hz, third: 1 }
    throw new Error(`${p.id} does not play single notes`)
  }

  private loopOf(p: Part, step: number, key: Key): { spec: Spec; rate: number } {
    if (p.sound.by !== 'loop') throw new Error(`${p.id} does not hold notes`)
    const hz = pitch(key, step + p.octave * 7)
    const made = nearLoop(hz)
    return { spec: { make: 'loop', voice: p.sound.voice, hz: made }, rate: hz / made }
  }

  /** The skins of an island are tightened to its first note, wherever that falls for a drum. */
  private get skinHz(): number {
    let hz = this.band.tonic
    while (hz > 88) hz /= 2
    return Math.round(hz * 100) / 100
  }

  private lineOf(s: Sung, bar: Bar): { spec: Spec; early: number } {
    if (s.part.sound.by !== 'line') throw new Error(`${s.part.id} does not breathe`)
    const first = s.tones[0]!
    const start = this.when(bar, first.at)
    const notes: LineNote[] = s.tones.map((t, i) => {
      const next = s.tones[i + 1]
      const at = this.when(bar, t.at)
      const end = this.when(bar, t.at + t.lasts)
      const tied = next !== undefined && next.at - (t.at + t.lasts) < 0.01
      return {
        at: Math.round((at - start + 0.02) * 1000) / 1000,
        lasts: Math.round((tied ? end - at : (end - at) * 0.94) * 1000) / 1000,
        hz: hertz(s.part, t.step, bar.key),
        loud: Math.round(t.loud * 100) / 100,
        ...(t.slide ? { slide: true } : {}),
      }
    })
    return { spec: { make: 'line', voice: s.part.sound.voice, notes }, early: start - 0.02 }
  }

  /** Orders everything a bar will need. */
  private prepare(bar: Bar): void {
    const { bank } = this
    for (const s of bar.sung) bank.want(this.lineOf(s, bar).spec)
    for (const h of bar.hits) {
      const { sound } = h.part
      if (sound.by === 'loop') bank.want(this.loopOf(h.part, h.step, bar.key).spec)
      else if (sound.by === 'skin') for (let take = 0; take < TAKES; take++) bank.want({ make: 'skin', voice: h.skin!, hz: this.skinHz, take })
      else bank.want(this.pluckOf(h.part, h.step, 0, bar.key))
      if (h.how === 'roll') bank.want(this.pluckOf(h.part, h.step, 1, bar.key))
    }
  }

  // ── time ──────────────────────────────────────────────────────────────

  /** Seconds from the start of the bar to a pulse, with the second of a pair leaning late. */
  private when(bar: Bar, pulse: number): number {
    if (bar.lilt === 0) return pulse * bar.pulse
    const whole = Math.floor(pulse / bar.pulses)
    let at = pulse - whole * bar.pulses
    let start = 0
    for (const group of bar.meter) {
      if (at < group) {
        // In threes the first is the long one; in twos and fours each pair leans.
        const lean = (n: number) => (group === 3 ? [0, 1 + bar.lilt, 2 + bar.lilt * 0.4, 3][n]! : n + (n % 2) * bar.lilt)
        const n = Math.floor(at)
        at = lean(n) + (lean(n + 1) - lean(n)) * (at - n)
        break
      }
      at -= group
      start += group
    }
    return (whole * bar.pulses + start + at) * bar.pulse
  }

  // ── sound ─────────────────────────────────────────────────────────────

  /** Where a player's sound goes: a fader, a place in the street, and some of it off the walls. */
  private channel(p: Part): Channel {
    const known = this.channels.get(p.id)
    if (known) return known
    const { ctx } = this.desk
    const fader = ctx.createGain()
    const level = 10 ** (p.db / 20)
    fader.gain.value = level
    const pan = ctx.createStereoPanner()
    pan.pan.value = p.side
    const send = ctx.createGain()
    send.gain.value = p.room
    fader.connect(pan)
    // The far-off string is mostly walls.
    if (p.role === 'ember') {
      const far = ctx.createBiquadFilter()
      far.type = 'lowpass'
      far.frequency.value = 1500
      far.Q.value = 0.4
      const direct = ctx.createGain()
      direct.gain.value = 0.35
      pan.connect(far)
      far.connect(direct).connect(this.dry)
      far.connect(send).connect(this.wet)
      this.nodes.push(far, direct)
    } else {
      pan.connect(this.dry)
      pan.connect(send).connect(this.wet)
    }
    this.nodes.push(fader, pan, send)
    const channel: Channel = { fader, shades: new Map(), level, open: true }
    this.channels.set(p.id, channel)
    return channel
  }

  /** The way in for a stroke this loud: a softer stroke is a duller stroke. */
  private shade(p: Part, hz: number): AudioNode {
    const { fader, shades } = this.channel(p)
    const n = Math.round(1.5 * Math.log2(hz / 1000))
    const known = shades.get(n)
    if (known) return known
    const f = this.desk.ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 1000 * 2 ** (n / 1.5)
    f.Q.value = 0.5
    f.connect(fader)
    this.nodes.push(f)
    shades.set(n, f)
    return f
  }

  /** The well answers back, first from one wall and then from the other, a little duller each time. */
  private digWell([pulses, back, level]: readonly [number, number, number]): void {
    const { ctx } = this.desk
    const seconds = (pulses * 60) / this.band.pace
    const feed = ctx.createGain()
    feed.gain.value = level
    const left = ctx.createDelay(4)
    const right = ctx.createDelay(4)
    left.delayTime.value = seconds
    right.delayTime.value = seconds
    const dull = ctx.createBiquadFilter()
    dull.type = 'lowpass'
    dull.frequency.value = 1300
    const thin = ctx.createBiquadFilter()
    thin.type = 'highpass'
    thin.frequency.value = 170
    const again = ctx.createGain()
    again.gain.value = back
    const sideL = ctx.createStereoPanner()
    sideL.pan.value = -0.65
    const sideR = ctx.createStereoPanner()
    sideR.pan.value = 0.65
    // It hears what the room hears, so dry low drums do not pile up in it.
    this.wet.connect(feed).connect(thin).connect(dull).connect(left)
    left.connect(sideL).connect(this.desk.music.dry)
    left.connect(right)
    right.connect(sideR).connect(this.desk.music.dry)
    right.connect(again).connect(left)
    this.echo.push(feed, left, right, dull, thin, again, sideL, sideR)
  }

  private sing(s: Sung, bar: Bar, start: number, now: number): void {
    const { spec, early } = this.lineOf(s, bar)
    const at = start + early + 0.012
    if (at < now - LATE) return
    this.voices.strike(this.bank.take(spec), {
      at: Math.max(0, at),
      gain: 10 ** (s.lift / 20),
      to: this.channel(s.part).fader,
      weight: 3,
    })
  }

  private hold(h: Hit, bar: Bar, start: number, now: number): void {
    const { spec, rate } = this.loopOf(h.part, h.step, bar.key)
    const drone = h.part.role === 'drone'
    const slow = drone ? 2.2 : 0.9
    const at = Math.max(start, now)
    const left = start + h.lasts * bar.pulse - 0.1 - at
    if (left < 0) return
    const holds = Math.max(slow, left)
    const voice = this.voices.strike(this.bank.get(spec), {
      at,
      // A chord of three is three times the sound of one.
      gain: h.loud * 0.62 * lifted(h),
      to: this.channel(h.part).fader,
      rate,
      swells: slow,
      holds,
      // Quick chords have to make way for each other sooner.
      lets: drone ? 0.8 : Math.min(0.4, holds * 0.14),
      weight: 2,
    })
    if (voice) this.held.push(voice)
  }

  private beatSkin(h: Hit, bar: Bar, start: number): void {
    const at = start + this.when(bar, h.at) + this.dice.near(0.005)
    this.voices.strike(this.bank.get({ make: 'skin', voice: h.skin!, hz: this.skinHz, take: this.dice.whole(TAKES) }), {
      at: Math.max(0, at),
      gain: h.loud ** 1.5 * lifted(h),
      to: this.shade(h.part, 1200 + 9000 * h.loud ** 2),
      weight: h.part.role === 'heart' ? 2 : 1,
    })
  }

  private strikeNote(h: Hit, bar: Bar, start: number): void {
    const { part } = h
    const tune = h.leads === true
    // The tune sits just behind the beat, where it sounds unhurried.
    const at = start + this.when(bar, h.at) + (tune ? 0.012 : 0.004) + this.dice.near(0.006)
    const rings = part.sound.by === 'bar' || part.role === 'ripple' || part.role === 'halo'
    const holds = rings ? undefined : h.lasts * bar.pulse + (part.role === 'bass' ? -0.02 : 0.12)
    const gain = h.loud ** 1.5 * lifted(h)
    const bright = 1100 + 8500 * h.loud ** 2
    const base = {
      to: this.shade(part, bright),
      weight: tune ? 3 : part.role === 'bass' ? 2 : 1,
      ...(holds === undefined ? {} : { holds, lets: 0.13 }),
    }
    const near = this.dice.near(1.5)
    if (h.how === 'roll') {
      this.roll(h, bar, at, gain, { ...base, to: this.shade(part, bright * 0.7) }, base.to)
      return
    }
    this.voices.strike(this.bank.get(this.pluckOf(part, h.step, 0, bar.key)), {
      ...base,
      at: Math.max(0, at),
      gain,
      rate: 2 ** (near / 1200),
      ...(h.how === 'slide' ? { from: -190, glide: 0.085 } : {}),
    })
  }

  /** A long note on a plucked string is a quick shimmer of small strokes that swells and dies away. */
  private roll(h: Hit, bar: Bar, at: number, gain: number, base: { to: AudioNode; weight: number }, first: AudioNode): void {
    const long = Math.min(h.lasts, 4) * bar.pulse
    const each = 0.088
    const count = Math.max(3, Math.floor(long / each))
    for (let i = 0; i < count; i++) {
      const x = i / count
      const swell = i === 0 ? 1 : (0.34 + 0.3 * Math.sin(Math.PI * Math.min(1, x * 1.15))) * (i % 2 ? 0.82 : 1)
      this.voices.strike(this.bank.get(this.pluckOf(h.part, h.step, i % 2, bar.key)), {
        ...base,
        to: i ? base.to : first,
        at: at + i * each + (i ? this.dice.near(0.006) : 0),
        gain: gain * swell,
        holds: i === count - 1 ? 0.7 : each * 1.6,
        lets: i === count - 1 ? 0.25 : 0.03,
      })
    }
  }
}

/** Different recordings, so to speak, of each drum stroke. */
const TAKES = 3

const lifted = (h: Hit): number => 10 ** ((h.lift ?? 0) / 20)

const hertz = (p: Part, step: number, key: Key): number => Math.round(pitch(key, step + p.octave * 7) * 100) / 100
