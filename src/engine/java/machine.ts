/**
 * Runs a finished program, each time from the very beginning: a check never sees what
 * the one before it left behind.
 *
 * The program can only do what this file hands it: print, read its input, look at the
 * clock, draw a random number. It asks tick() now and then whether it may go on.
 */
import type { RunError, TraceEvent } from '../types.ts'
import { thrown, trapped } from './errors.ts'
import type { Imports } from './loader.ts'
import type { Loop } from './source.ts'
import { Recorder } from './trace.ts'
import type { Method, Woven } from './weave.ts'

export const MOST_LINES = 10_000_000
/** Its own ones, see Clock. */
export const MOST_SECONDS = 4
const MOST_TEXT = 20_000
/** Seconds for a watched run, which is slower but has less to do. */
const STORY_SECONDS = 1.5
/** Milliseconds between two looks at the clock that still count as the program's own. */
const GAP = 30
/** As many times as long it may take by the clock on the wall. */
const WALL = 4
/** Milliseconds between two signs of life. */
const SPEAK = 500
/** Lines between two looks at the clock. */
const GLANCE = 4000
/** Steps, or seconds, watched one by one at the end to find the loop that never stops. */
const WATCH = 10_000
const WATCH_SECONDS = 0.4

/** A program that is ready to run. */
export interface Built {
  module: WebAssembly.Module
  woven: Woven
  /** every loop of the player's */
  loops: Loop[]
  /** the name of the source file */
  file: string
}

export interface Outcome {
  out: string
  /** lines of the player's that ran */
  work: number
  error?: RunError
}

export interface Story extends Outcome {
  events: TraceEvent[]
  truncated: boolean
}

export interface Start {
  /** which of the program's starting points */
  check: number
  stdin: string
  /** decides every random number, so that a run and its story are the same */
  seed: number
  /** gives up early: an earlier check of the same program never ended */
  brief?: boolean
}

/**
 * How long the program really ran, as well as a browser can tell: its only clock goes on while a busy laptop does
 * something else. We look at it every few milliseconds, so a longer gap is the laptop, and only its beginning counts.
 * The wall has the last word, much later (docs/research/real/busy-laptop.md, and the same in python/limits.py).
 */
class Clock {
  readonly began = performance.now()
  last = this.began
  private spent = 0
  private readonly most: number
  constructor(seconds: number) {
    this.most = seconds * 1000
  }
  /** Is its time up? */
  look(): boolean {
    const now = performance.now()
    this.spent += Math.min(now - this.last, GAP)
    this.last = now
    return this.spent > this.most || now - this.began > this.most * WALL
  }
}

/** Ends a program from outside. No Java code can catch it. */
class Stop extends Error {
  readonly error: RunError | null
  constructor(error: RunError | null) {
    super(error?.message ?? 'the program ended itself')
    this.error = error
  }
}

/** A method's name in a stack trace. The methods around the checks are the player's main. */
const spelled = ({ kind, name }: Method): string => (kind === 'new' ? '<init>' : kind === 'static' ? '<clinit>' : name.replace(/^unlit\$\d+$/, 'main'))

/** Where every open call was, innermost first. */
interface Places {
  work: number
  sites: number[]
}

export class Machine {
  /** what TeaVM's own code needs from the page */
  private readonly base: Imports

  constructor(base: Imports) {
    this.base = base
  }

  /** `alive` is called twice a second for as long as the program can be stopped from here. */
  run(built: Built, start: Start, alive: () => void = () => {}): Promise<Outcome> {
    return this.start(built, start, null, alive)
  }

  /** The same again, told step by step. `tell` hears of the steps while they happen. */
  async story(built: Built, start: Start, tell?: (events: TraceEvent[]) => void, alive: () => void = () => {}): Promise<Story> {
    const recorder = new Recorder(built.woven, tell)
    const end = await this.start(built, start, recorder, alive)
    recorder.flush()
    const truncated = end.error?.kind === 'Full'
    if (truncated) delete end.error
    return { ...end, events: recorder.events, truncated }
  }

  private async start(built: Built, start: Start, recorder: Recorder | null, alive: () => void): Promise<Outcome> {
    const { woven } = built
    const site = (n: number) => woven.sites[n]
    let out = ''
    let places: Places = { work: 0, sites: [] }
    const threw = { cls: '', words: '', line: 0 }

    const say = (text: string) => {
      const [kind, rest] = [text.slice(0, text.indexOf(' ')), text.slice(text.indexOf(' ') + 1)]
      if (kind === 'end') {
        const [work = 0, ...sites] = rest.split(' ').map(Number)
        places = { work, sites }
      } else if (kind === 'threw') threw.cls = rest
      else if (kind === 'words') threw.words = rest
      else if (kind === 'at') threw.line ||= Math.max(0, Number(rest.split(' ')[0]))
      else if (recorder) {
        recorder.say(text)
        if (story.look() || recorder.full) throw new Stop({ kind: 'Full', message: 'the story is long enough' })
      }
    }

    // ---- time

    const story = new Clock(STORY_SECONDS)
    const [mostLines, seconds] = start.brief ? [200_000, 0.5] : [MOST_LINES, MOST_SECONDS]
    const clock = new Clock(seconds)
    let laps = 0
    let spoke = clock.began
    let watcher: Watcher | null = null
    const tick = (): number => {
      if (watcher) {
        instance.exports.where()
        if (watcher.step(places)) return 0
        throw new Stop(watcher.verdict(built))
      }
      laps += GLANCE
      const late = clock.look()
      if (clock.last - spoke > SPEAK) {
        spoke = clock.last
        alive()
      }
      if (laps <= mostLines && !late) return GLANCE
      // What is said about it later has to be true, so these are the lines that really ran. Few and slow ones are told in seconds.
      const ran = Math.min(laps - GLANCE, mostLines)
      watcher = new Watcher(`still running after ${ran >= 1000 ? `${ran.toLocaleString('en-US')} lines` : `${Math.round((clock.last - clock.began) / 1000)} seconds`}`)
      return 0
    }

    // ---- what the program is given

    const input = new TextEncoder().encode(start.stdin)
    let read = 0
    let letters: number[] = []
    let digits = ''
    let random = start.seed
    const given: Imports = {
      unlit: {
        tick,
        put(letter: number) {
          if (letter >= 0) return void letters.push(letter)
          const text = String.fromCharCode(...letters)
          letters = []
          say(text)
        },
        place(n: number, what: number, i: number) {
          const s = site(n)
          if (what === 3) return s?.line || -1
          const text = (what === 0 ? s?.method.cls : what === 1 ? s && spelled(s.method) : built.file) ?? ''
          return i < text.length ? text.charCodeAt(i) : -1
        },
        exit() {
          throw new Stop(null)
        },
        rem: (a: number, b: number) => a % b,
        // The shortest digits that mean exactly this number: browsers are good at that.
        digits(v: number, single: number) {
          let text = v.toExponential()
          if (single) {
            let p = 1
            do text = v.toExponential(p++)
            while (Math.fround(Number(text)) !== v)
          } else if (text[1] === 'e') text = v.toExponential(1)
          const [mantissa = '', power = '0'] = text.split('e')
          digits = mantissa.replace('.', '').replace(/0+$/, '') || '0'
          return Number(power)
        },
        digit: (i: number) => (i < digits.length ? digits.charCodeAt(i) : -1),
      },
      teavmConsole: {
        readStdin: () => input[read++] ?? -1,
        putcharStdout(c: number) {
          const letter = String.fromCharCode(c)
          out += letter
          recorder?.print(letter)
          if (out.length > MOST_TEXT) throw new Stop({ kind: 'OutputLimit', message: `printed more than ${MOST_TEXT.toLocaleString('en-US')} characters` })
        },
        // A console shows errors apart from the answer. This one leaves them out.
        putcharStderr() {},
      },
      teavmMath: Object.create(Math, {
        random: {
          value: () => {
            // xorshift: enough for dice and shuffled lists
            random ^= random << 13
            random ^= random >>> 17
            random ^= random << 5
            return (random >>> 0) / 0x1_0000_0000
          },
        },
      }) as Imports[string],
      teavmDate: { currentTimeMillis: () => Date.now() },
      // Hardly used: objects live in the browser's own memory. TeaVM wants 33 pages at least.
      env: { memory: new WebAssembly.Memory({ initial: 64, maximum: 1024 }) },
      teavmMemory: {
        heapOffset: new WebAssembly.Global({ value: 'i32' }, 8),
        maxSize: new WebAssembly.Global({ value: 'i32' }, 1 << 20),
        notifyHeapResized() {},
      },
    }
    const imports: Imports = {}
    for (const { module, name } of WebAssembly.Module.imports(built.module))
      (imports[module] ??= {})[name] = given[module]?.[name] ?? this.base[module]?.[name] ?? (() => null)

    // ---- the run

    const instance = (await WebAssembly.instantiate(built.module, imports as WebAssembly.Imports)) as unknown as { exports: { run(check: number, watch: number): void; where(): void } }
    const theirs = () => places.sites.map(n => site(n)?.line ?? 0).find(line => line > 0) ?? 0
    try {
      instance.exports.run(start.check, recorder ? 1 : 0)
    } catch (e) {
      letters = []
      const stop = e instanceof Stop ? e : null
      try {
        instance.exports.where()
      } catch {
        // Too broken to say where it was.
      }
      const error = stop ? stop.error : trapped(e, theirs())
      if (!error) return { out, work: places.work }
      const line = error.line ?? theirs()
      return { out, work: places.work, error: { ...error, ...(line ? { line } : {}) } }
    }
    const { cls, words, line } = threw
    return { out, work: places.work, ...(cls ? { error: thrown(cls, words, line) } : {}) }
  }
}

/** Looks at every step of a program that does not end. The loop is in the outermost call that still moves. */
class Watcher {
  private readonly message: string
  private left = WATCH
  private readonly clock = new Clock(WATCH_SECONDS)
  /** the open calls at the step before, the outermost first */
  private last: number[] = []
  /** the outermost call that has moved */
  private lowest = Infinity
  /** for every open call, the places it was at */
  private readonly seen: Set<number>[] = []

  constructor(message: string) {
    this.message = message
  }

  /** Takes one step, and says if it wants another. */
  step({ sites }: Places): boolean {
    const now = [...sites].reverse()
    now.forEach((s, i) => {
      if (this.last.length && s !== this.last[i]) this.lowest = Math.min(this.lowest, i)
      ;(this.seen[i] ??= new Set()).add(s)
    })
    if (now.length < this.last.length) this.lowest = Math.min(this.lowest, now.length - 1)
    this.last = now
    return --this.left > 0 && (this.left % 64 !== 0 || !this.clock.look())
  }

  verdict({ woven, loops }: Built): RunError {
    const at = Math.max(0, Math.min(this.lowest, this.last.length - 1))
    const line = (s: number | undefined) => woven.sites[s ?? 0]?.line ?? 0
    const lines = [...(this.seen[at] ?? [])].map(line).filter(l => l > 0)
    const around = loops.filter(l => lines.length && l.from <= Math.min(...lines) && l.to >= Math.max(...lines)).sort((a, b) => a.to - a.from - (b.to - b.from))[0]
    const found = around?.from ?? line(this.last[at])
    return { kind: 'TimeLimit', message: this.message, ...(found ? { line: found } : {}), ...(around ? { detail: { loop: around.word } } : {}) }
  }
}
