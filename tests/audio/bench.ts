/**
 * Plays the engine into a file instead of a loudspeaker, faster than real time,
 * so that what it sounds like can be measured. Driven from outside by a script.
 */
import { effectNames, type EffectName, type EffectOptions } from '../../src/audio/effects'
import { Engine, type MusicOptions, type Scene } from '../../src/audio/engine'
import type { FlowName, FlowOptions } from '../../src/audio/flows'
import { Ear } from './ear'

const RATE = 48_000
/** Bytes sent home at a time. */
const PIECE = 8 * 1024 * 1024

/** Something to do at a moment, in seconds. */
export type Cue =
  | { at: number; music: Scene; options?: MusicOptions }
  | { at: number; play: EffectName; options?: EffectOptions }
  | { at: number; volume: 'music' | 'effects'; level: number }
  | { at: number; flow: FlowName; options: FlowOptions }
  /** how hard it blows, and how high the water stands at the wall */
  | { at: number; weather: readonly [wind: number, sea?: number] }
  /** from the start, everything but this group is silent */
  | { at: 0; only: 'music' | 'effects' | 'air' }

function act(engine: Engine, cue: Cue, now: number): void {
  if ('music' in cue) engine.music(cue.music, cue.options ?? {}, now)
  else if ('play' in cue) engine.play(cue.play, cue.options ?? {}, now)
  else if ('volume' in cue) engine.volume(cue.volume, cue.level, now)
  else if ('flow' in cue) engine.flow(cue.flow, cue.options, now)
  else if ('weather' in cue) engine.feel(...cue.weather, now)
  else for (const group of ['music', 'effects', 'air'] as const) if (group !== cue.only) for (const way of ['dry', 'wet'] as const) engine.desk[group][way].gain.value = 0
}

/** Seconds planned at a time, and between two looks at the clock. */
const STEP = 0.5
const TICK = 0.1

interface Played {
  buffer: AudioBuffer
  /** seconds of work it took to mix, and to decide what to play and make the sounds for it */
  mixed: number
  planned: number
}

/**
 * Plays the way the game does: notes are handed over a moment before they are
 * due, while the recording waits. With all of them there from the start a
 * minute of music would take a minute. Firefox cannot wait, and has to.
 *
 * @param after called every time a bit more has been planned
 */
async function perform(ctx: OfflineAudioContext, engine: Engine, cues: readonly Cue[], seconds: number, after: (now: number) => void | Promise<void> = () => undefined): Promise<Played> {
  const queue = [...cues].sort((a, b) => a.at - b.at)
  let planned = 0
  let waited = 0
  const plan = async (from: number) => {
    const before = performance.now()
    for (let now = from; now < from + STEP - 1e-9; now += TICK) {
      while (queue[0] && queue[0].at < now + TICK - 1e-9) {
        const cue = queue.shift()!
        act(engine, cue, cue.at)
      }
      engine.tick(now)
    }
    planned += performance.now() - before
    await after(from)
    waited += performance.now() - before
  }
  const steps = Array.from({ length: Math.ceil(seconds / STEP) }, (_, i) => i * STEP)
  const waits = typeof (OfflineAudioContext.prototype as { suspend?: unknown }).suspend === 'function'
  for (const from of steps) {
    if (from === 0 || !waits) await plan(from)
    else void ctx.suspend(from).then(() => plan(from)).then(() => ctx.resume())
  }
  waited = 0
  const began = performance.now()
  const buffer = await ctx.startRendering()
  return { buffer, mixed: (performance.now() - began - waited) / 1000, planned: planned / 1000 }
}

export interface Take {
  /** seconds of sound */
  seconds: number
  /** seconds of work it took to mix, and to plan */
  mixed: number
  planned: number
  /** the most voices sounding at once */
  voices: number
  bytes: number
}

async function record(name: string, cues: readonly Cue[], seconds: number, seed = 1): Promise<Take> {
  const ctx = new OfflineAudioContext(2, Math.round(seconds * RATE), RATE)
  const engine = new Engine(ctx, 'now', seed)
  let voices = 0
  const { buffer, mixed, planned } = await perform(ctx, engine, cues, seconds, now => {
    voices = Math.max(voices, engine.sounding(now))
  })
  const wav = toWav([buffer.getChannelData(0), buffer.getChannelData(1)], RATE)
  for (let part = 0; part * PIECE < wav.byteLength; part++) {
    await fetch(`/save?name=${encodeURIComponent(name)}&part=${part}`, { method: 'POST', body: wav.slice(part * PIECE, (part + 1) * PIECE) })
  }
  return { seconds, mixed, planned, voices, bytes: engine.bank.size }
}

/** The faders of whoever is playing, which the game itself has no need to show. */
interface Inside {
  piece: { channels: Map<string, { fader: GainNode }> } | null
}

/**
 * How loud every player is alone, from one performance: each fader also goes to
 * a pair of channels of its own. In LUFS, before the room and the way out.
 */
async function stems(scene: Scene, options: MusicOptions, seconds: number, seed = 1): Promise<Record<string, number>> {
  const ctx = new OfflineAudioContext(32, Math.round(seconds * RATE), RATE)
  ctx.destination.channelInterpretation = 'discrete'
  const merger = ctx.createChannelMerger(32)
  const engine = new Engine(ctx, 'now', seed)
  engine.desk.out.disconnect()
  merger.connect(ctx.destination)
  const seats = new Map<string, number>()
  const { buffer } = await perform(ctx, engine, [{ at: 0, music: scene, options }], seconds, () => {
    for (const [id, c] of (engine as unknown as Inside).piece?.channels ?? []) {
      if (seats.has(id) || seats.size === 16) continue
      const seat = seats.size
      seats.set(id, seat)
      const split = ctx.createChannelSplitter(2)
      c.fader.connect(split)
      split.connect(merger, 0, seat * 2)
      split.connect(merger, 1, seat * 2 + 1)
    }
  })
  return Object.fromEntries([...seats].map(([id, seat]) => [id, new Ear([buffer.getChannelData(seat * 2), buffer.getChannelData(seat * 2 + 1)], RATE).whole()]))
}

export interface Stay {
  /** share of one processor core spent mixing, and spent deciding what to play */
  mixing: number
  planning: number
  /** sound nodes made in all, and how many were still in memory at each check */
  made: number
  kept: { at: number; nodes: number; voices: number; bytes: number }[]
}

/**
 * Plays for a long time and counts what is left lying around.
 * Needs a browser with `gc` exposed.
 */
async function stay(cues: readonly Cue[], seconds: number, check: number): Promise<Stay> {
  const nodes: WeakRef<AudioNode>[] = []
  let made = 0
  const proto = Object.getPrototypeOf(OfflineAudioContext.prototype) as Record<string, unknown>
  const saved = new Map<string, unknown>()
  for (const name of Object.getOwnPropertyNames(proto)) {
    if (!name.startsWith('create') || /Buffer$|PeriodicWave/.test(name)) continue
    const real = proto[name] as (...a: unknown[]) => AudioNode
    saved.set(name, real)
    proto[name] = function (this: BaseAudioContext, ...a: unknown[]) {
      const node = real.apply(this, a)
      made++
      nodes.push(new WeakRef(node))
      return node
    }
  }
  const ctx = new OfflineAudioContext(2, Math.round(seconds * RATE), RATE)
  const engine = new Engine(ctx, 'now', 1)
  const kept: Stay['kept'] = []
  const collect = async () => {
    // Endings are announced as events; give them a turn before looking.
    await new Promise(done => setTimeout(done, 30))
    ;(globalThis as { gc?: () => void }).gc?.()
  }
  let next = check
  const { mixed, planned } = await perform(ctx, engine, cues, seconds, async now => {
    if (now < next) return
    next += check
    await collect()
    await collect()
    kept.push({ at: now, nodes: nodes.filter(n => n.deref()).length, voices: engine.sounding(now), bytes: engine.bank.size })
  })
  for (const [name, real] of saved) proto[name] = real
  return { mixing: mixed / seconds, planning: planned / seconds, made, kept }
}

/** 32-bit float, so that nothing the engine did wrong is hidden by rounding. */
function toWav(channels: readonly Float32Array[], rate: number): ArrayBuffer {
  const n = channels[0]!.length
  const size = n * channels.length * 4
  const v = new DataView(new ArrayBuffer(44 + size))
  const text = (at: number, s: string) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
  text(0, 'RIFF')
  v.setUint32(4, 36 + size, true)
  text(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 3, true)
  v.setUint16(22, channels.length, true)
  v.setUint32(24, rate, true)
  v.setUint32(28, rate * channels.length * 4, true)
  v.setUint16(32, channels.length * 4, true)
  v.setUint16(34, 32, true)
  text(36, 'data')
  v.setUint32(40, size, true)
  const out = new Float32Array(v.buffer, 44)
  channels.forEach((c, k) => {
    for (let i = 0; i < n; i++) out[i * channels.length + k] = c[i]!
  })
  return v.buffer
}

declare global {
  interface Window {
    bench: { record: typeof record; stems: typeof stems; stay: typeof stay; effectNames: typeof effectNames }
  }
}

window.bench = { record, stems, stay, effectNames }
