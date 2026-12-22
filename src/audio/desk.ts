/**
 * The mixing desk: three groups of sound, one room, and a safe way out.
 *
 *   music ─┐
 *   effects├─ dry ──────────────┐
 *   air  ──┘  └─ wet ─ the room ┴─ no rumble ─ warmth ─ limiter ─ ceiling ─ out
 *
 * Nothing that happens upstream can clip: the limiter leans on loud moments and
 * the ceiling behind it is a curve that cannot go past full scale.
 */
import type { Bank } from './bank'
import type { RoomName } from './forge'
import { Room, roomSpec } from './room'

export interface Group {
  dry: GainNode
  wet: GainNode
}

/** Where the two sliders stand in a new game. The mix is balanced for this: music at -23 LUFS with every light on. */
export const USUAL = { music: 0.7, effects: 0.8 } as const

/** What the compressor adds by itself with these settings, measured the same in three browsers; taken off again right after it. */
const MAKEUP_DB = 2.15

/** The warmth curve is drawn this far past full scale, so that a crowd of sounds bends instead of breaking. */
const REACH = 4

export class Desk {
  readonly ctx: BaseAudioContext
  readonly music: Group
  readonly effects: Group
  readonly air: Group
  private readonly bank: Bank
  private readonly sum: GainNode
  private readonly wet: GainNode
  private readonly musicBus: GainNode
  private room: Room | null = null
  private wanted: RoomName | null = null
  private readonly dips: readonly AudioParam[]
  private readonly closing: { at: number; room: Room }[] = []
  /** the very last knob, used to fade everything before the tab goes to sleep */
  readonly out: GainNode

  constructor(ctx: BaseAudioContext, bank: Bank) {
    this.ctx = ctx
    this.bank = bank
    this.sum = ctx.createGain()
    this.wet = ctx.createGain()
    this.musicBus = ctx.createGain()
    this.out = ctx.createGain()

    const rumble = ctx.createBiquadFilter()
    rumble.type = 'highpass'
    rumble.frequency.value = 30
    const less = ctx.createGain()
    less.gain.value = 1 / REACH
    const warmth = ctx.createWaveShaper()
    warmth.curve = curve(x => Math.tanh(x * REACH * 0.9) / 0.9)
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -6
    limiter.knee.value = 6
    limiter.ratio.value = 12
    limiter.attack.value = 0.003
    limiter.release.value = 0.16
    const trim = ctx.createGain()
    trim.gain.value = 10 ** (-MAKEUP_DB / 20)
    const ceiling = ctx.createWaveShaper()
    // Straight up to 0.75, then it bends and never reaches 0.97.
    ceiling.curve = curve(x => (Math.abs(x) < 0.75 ? x : Math.sign(x) * (0.75 + 0.22 * Math.tanh((Math.abs(x) - 0.75) / 0.22))))
    this.sum.connect(rumble).connect(less).connect(warmth).connect(limiter).connect(trim).connect(ceiling).connect(this.out).connect(ctx.destination)

    const group = (dryTo: AudioNode, wetTo: AudioNode): Group => {
      const dry = ctx.createGain()
      const wet = ctx.createGain()
      dry.connect(dryTo)
      wet.connect(wetTo)
      return { dry, wet }
    }
    const musicWet = ctx.createGain()
    // Written out, the band sits in the middle of the ear: next to ordinary records it had 8 dB less at 4 kHz, 13 less at 8 and 6 less at 125 Hz (docs/research/real/sound.md).
    const shelf = (type: BiquadFilterType, hz: number, db: number): BiquadFilterNode => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.gain.value = db; if (type === 'peaking') f.Q.value = 0.7; return f }
    this.musicBus.connect(shelf('lowshelf', 130, 2.5)).connect(shelf('peaking', 650, -1.5)).connect(shelf('highshelf', 3800, 4)).connect(this.sum)
    musicWet.connect(this.wet)
    this.music = group(this.musicBus, musicWet)
    this.effects = group(this.sum, this.wet)
    this.air = group(this.sum, this.wet)
    this.dips = [this.musicBus.gain, musicWet.gain]
  }

  /** @param level 0 to 1 as a slider shows it. The far end is a few decibels above the usual mix, half way sounds half as loud */
  volume(kind: 'music' | 'effects', level: number, now: number): void {
    const gain = (Math.min(1, Math.max(0, level)) / USUAL[kind]) ** 1.7
    for (const g of kind === 'music' ? [this.music] : [this.effects, this.air]) {
      g.dry.gain.setTargetAtTime(gain, now, 0.04)
      g.wet.gain.setTargetAtTime(gain, now, 0.04)
    }
  }

  /** Lets the music step back for a moment, so something bigger can be heard. */
  dip(at: number, db: number, seconds: number): void {
    const low = 10 ** (-db / 20)
    for (const g of this.dips) {
      g.cancelScheduledValues(at)
      g.setTargetAtTime(low, at, 0.06)
      g.setTargetAtTime(1, at + seconds, 0.7)
    }
  }

  /** Asks for another room. The door opens once its echo has been worked out. */
  enter(name: RoomName): void {
    if (this.room?.name === name) {
      this.wanted = null
      return
    }
    this.wanted = name
    this.bank.want(roomSpec(name))
  }

  /** Opens the room that was asked for, and takes down rooms that have finished ringing. */
  tick(now: number): void {
    if (this.wanted && this.bank.ready(roomSpec(this.wanted))) {
      const old = this.room
      this.room = new Room(this.ctx, this.bank, this.wanted)
      this.wanted = null
      this.wet.connect(this.room.input)
      this.room.output.connect(this.sum)
      if (old) {
        // Nothing new goes into the old room, and what is in it rings to its end.
        this.room.input.gain.value = 0
        this.room.input.gain.setTargetAtTime(1, now, 0.1)
        old.input.gain.setTargetAtTime(0, now, 0.1)
        this.closing.push({ at: now + 7, room: old })
      }
    }
    while (this.closing[0] && this.closing[0].at <= now) {
      const { room } = this.closing.shift()!
      this.wet.disconnect(room.input)
      room.close()
    }
  }
}

function curve(f: (x: number) => number): Float32Array<ArrayBuffer> {
  const n = 8193
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) out[i] = f((i / (n - 1)) * 2 - 1)
  return out
}
