/**
 * The sound of the game. Everything is made here, in code, while it plays:
 * there is not one recording in the box.
 *
 *   sound.unlock()                                   from any key or click, as often as you like
 *   sound.music('street', { island, lit, voices })   again whenever a light goes on or out
 *   sound.play('hop', { step: 3 })                   whenever something happens
 *   noise('flap', { at: gull.at })                   the same from a place in the world (noise.ts): this is the one to use for things one sees
 *   sound.flow('rush', { speed: 0.6 })               in every picture for as long as something goes on
 *   sound.weather(gust, sea)                         the wind and the water one sees
 *
 * Nothing here ever throws and nothing has to be waited for. Before the first
 * key, and on a machine with no way to make a sound, every call does nothing.
 */
import { USUAL } from './desk'
import type { EffectName, EffectOptions } from './effects'
import { Engine, scenes, type MusicOptions, type Scene } from './engine'
import type { FlowName, FlowOptions } from './flows'
import { connect, listen, placed, type Ear, type Noise } from './noise'
import ForgeHelper from './forge.worker?worker&inline'

export type { EffectName, EffectOptions, Ground } from './effects'
export { effectNames } from './effects'
export type { MusicOptions, Scene } from './engine'
export { noise, type Noise, type Spot } from './noise'

/** A studio sound card at 192 kHz would cost four times the work for nothing anyone can hear. */
const FASTEST = 50_000

let ctx: AudioContext | null = null
let engine: Engine | null = null
/** no sound card, or a browser that will not give us one */
let mute = false
/** two reasons to be quiet: the game asked for it, or nobody is looking at the page */
const asleep = { paused: false, hidden: false }
let dozing: ReturnType<typeof setTimeout> | undefined
const volumes: Record<'music' | 'effects', number> = { ...USUAL }
/** Milliseconds a browser may take to wake up. What happens meanwhile is heard as soon as it does; what happens later than that is not saved up. */
const PATIENCE = 800
/** when it was last told to */
let called = -Infinity
/** what was asked for before the first key */
let asked: { scene: Scene; options: MusicOptions } | null = null

/** A mistake in here may cost a note, never the game. */
function safely(act: () => void): void {
  try {
    act()
  } catch (e) {
    console.error('sound:', e)
  }
}

/** A hundredth of a second at a time. Smaller helpings cost half as much again and stutter when the picture is busy, and nobody can hear the difference. */
const latencyHint = 'balanced'

function open(): AudioContext {
  const usual = new AudioContext({ latencyHint })
  if (usual.sampleRate <= FASTEST) return usual
  void usual.close()
  return new AudioContext({ latencyHint, sampleRate: 48_000 })
}

function helper(): Worker | 'soon' {
  try {
    return new ForgeHelper()
  } catch {
    return 'soon'
  }
}

function wake(context: AudioContext): void {
  called = performance.now()
  // Refused until the browser has seen a key or a click; the next one will ask again.
  context.resume().catch(() => undefined)
}

/** early: before anybody has pressed anything. If the browser says no then, that means nothing yet. */
function start(early = false): void {
  try {
    ctx = open()
  } catch {
    mute = !early
    return
  }
  const { currentTime } = ctx
  engine = new Engine(ctx, helper(), Date.now() % 1_000_003)
  engine.volume('music', volumes.music, currentTime)
  engine.volume('effects', volumes.effects, currentTime)
  if (asked) engine.music(asked.scene, asked.options, currentTime)
  setInterval(() => {
    if (ctx?.state === 'running') safely(() => engine?.tick(ctx!.currentTime))
  }, 100)
  document.addEventListener('visibilitychange', () => sleep('hidden', document.hidden))
}

/** Fades out and stops the clock while there is any reason to be quiet; carries on where it stopped when there is none left. */
function sleep(why: keyof typeof asleep, on: boolean): void {
  const before = asleep.paused || asleep.hidden
  asleep[why] = on
  const now = asleep.paused || asleep.hidden
  if (now === before || !ctx || !engine) return
  const { gain } = engine.desk.out
  gain.cancelScheduledValues(ctx.currentTime)
  clearTimeout(dozing)
  if (now) {
    gain.setTargetAtTime(0, ctx.currentTime, 0.025)
    dozing = setTimeout(() => void ctx?.suspend().catch(() => undefined), 160)
  } else {
    wake(ctx)
    gain.setTargetAtTime(1, ctx.currentTime, 0.06)
  }
}

/** Is there anything to play on, and would it be heard in time? */
const awake = (): boolean => !!ctx && !asleep.paused && !asleep.hidden && (ctx.state === 'running' || performance.now() - called <= PATIENCE)

/** What the code stage calls things, and what they sound like. */
const onStage = {
  pass: n => ['shutter', { n }],
  fail: () => ['shutter', { yes: false }],
  /** the program runs */
  run: () => ['run', {}],
  /** the answer turns solid. The house itself lights up a moment later, and that is the big one */
  lit: () => ['solid', { n: 4 }],
  dial: n => ['dial', { n }],
  open: () => ['hang', {}],
  moth: () => ['hatch', {}],
  right: () => ['test', { yes: true, gain: 1.6 }],
  wrong: () => ['miss', {}],
  paper: () => ['page', {}],
  ticket: () => ['uiPick', {}],
} satisfies Record<string, (n?: number) => [EffectName, EffectOptions]>

export type StageSound = keyof typeof onStage
/** One thing that was asked for. */
export type Cue =
  | { play: EffectName; options: EffectOptions }
  | { music: Scene; options: MusicOptions }
  | { flow: FlowName; options: FlowOptions }
  | { weather: readonly [wind: number, sea?: number] }

export const sound = {
  /**
   * Browsers stay silent until somebody presses something. Call this from every
   * key and click: the first one opens the sound, later ones only make sure that
   * it is still awake.
   */
  unlock(): void {
    safely(() => {
      if (mute) return
      if (!ctx) start()
      if (ctx && !asleep.paused && !asleep.hidden && ctx.state !== 'running') wake(ctx)
    })
  },

  /**
   * Opens the sound without a sound. That can take a quarter of a second, longer on
   * a busy computer, and everything stands still for it. So it happens while the game
   * is still dark, and not with the first key.
   */
  prepare(): void {
    safely(() => {
      if (!mute && !ctx) start(true)
    })
  },

  /** @param level 0 to 1, as on a slider. Sea and wind belong to the effects. */
  setVolume(kind: 'music' | 'effects', level: number): void {
    safely(() => {
      if (!Object.hasOwn(volumes, kind) || !Number.isFinite(level)) return
      volumes[kind] = Math.max(0, Math.min(1, level))
      if (ctx) engine?.volume(kind, volumes[kind], ctx.currentTime)
    })
  },

  /** Fades out and stops the clock. Happens by itself while the tab is hidden. */
  suspend(): void {
    safely(() => sleep('paused', true))
  },

  /** Carries on where it stopped. */
  resume(): void {
    safely(() => sleep('paused', false))
  },

  /**
   * What should be playing. Call it again with the same scene whenever a light
   * goes on or out: the piece carries on and players join in or fall silent.
   * Options that are left out stay as they were, except `round`.
   */
  music(scene: Scene, options: MusicOptions = {}): void {
    safely(() => {
      if (!scenes.includes(scene)) return
      // What is left out may also be spelled out as undefined.
      const said = Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined))
      asked = { scene, options: { ...asked?.options, round: undefined, ...said } }
      sound.tap?.({ music: scene, options })
      if (ctx) engine?.music(scene, options, ctx.currentTime)
    })
  },

  /** Something happened. See `EffectOptions` for what each one listens to. `at`: where, for whoever has a place in the world. */
  play(name: EffectName, options: Noise = {}): void {
    safely(() => {
      const here = placed(name, options); if (!here) return
      sound.tap?.({ play: name, options: here })
      if (awake()) engine?.play(name, here, ctx!.currentTime)
    })
  },

  /** Something goes on. Say in every picture how fast; it ends by itself when you stop. */
  flow(name: FlowName, options: FlowOptions): void {
    safely(() => { sound.tap?.({ flow: name, options }); if (awake()) engine?.flow(name, options, ctx!.currentTime) })
  },

  /** The wind and the water as they look right now, as often as you like. See `Air.feel`. */
  weather(wind: number, sea?: number): void {
    safely(() => { sound.tap?.({ weather: [wind, sea] }); if (awake()) engine?.feel(wind, sea, ctx!.currentTime) })
  },

  /** Whoever wants to know everything that is asked for, also where there is no sound card: the tools that check the timing and film with sound. */
  tap: null as ((cue: Cue) => void) | null,

  /** From where we listen to things that have a place. */
  listen(ear: Ear | null): void {
    listen(ear)
  },

  /** The same for the code stage, which has its own names for what happens on it. */
  stage(name: StageSound, n?: number): void {
    if (!Object.hasOwn(onStage, name)) return
    const [effect, options] = onStage[name](n)
    sound.play(effect, options)
  },

  /** The code stage plays a running program through these. */
  notes: {
    line: (depth: number, line: number): void => sound.play('hop', { step: line, depth }),
    call: (depth: number): void => sound.play('call', { depth }),
    back: (depth: number): void => sound.play('back', { depth }),
    read: (): void => sound.play('read'),
    make: (): void => sound.play('make'),
    hang: (): void => sound.play('hang'),
    letter: (): void => sound.play('letter'),
    test: (yes: boolean): void => sound.play('test', { yes }),
    stop: (): void => sound.play('stop'),
  },
}

// Whoever is out in the world calls noise(), and it ends up here.
connect((name, options) => sound.play(name, options))
