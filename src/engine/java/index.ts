/**
 * Java for the game: the real javac, in a worker of its own, so nothing the player writes
 * can freeze the page.
 *
 *   index.ts     this page's side: one job at a time, and a new worker when one hangs
 *   java.worker.ts   the worker
 *   session.ts   the checks of a task, compared and reported
 *   source.ts    puts the player's code into a file javac accepts, and knows its lines
 *   compiler.ts  javac, then weave.ts, then TeaVM, which makes WebAssembly of it
 *   weave.ts     adds what TeaVM leaves out (null and index checks) and what the stage plays
 *   machine.ts   runs a program and stops it; trace.ts writes down its steps
 *   rules.ts     what some tasks ask for beyond the right answer
 *   lib/         the Java side, and the script that makes public/assets/java
 *
 * machine.ts ends any program that runs on and on, and gives a sign of life twice a second.
 * What it cannot end is a single step that never comes back from inside Java's library. So
 * the worker is watched: when it has been silent too long it is thrown away and another
 * starts. Silence can also be a laptop that is busy with something else, so nobody is told
 * anything before the second one has gone silent on the very same line. The same in
 * python/index.ts, and why: docs/research/real/busy-laptop.md
 */
import { assetBytes, assetText, forgetAsset } from '../../platform/assets'
import type { Check, DemoReport, Engine, Mode, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import type { Files } from './compiler'
import JavaWorker from './java.worker?worker&inline'
import type { Ask, Tell } from './java.worker'
import { asEvent, failed, type Progress } from './session'

/** Milliseconds of silence from a running program after which another worker tries. */
const RUNNING = 5000
/** The same for that second one. After this the step it is at really doesn't come back. */
const AGAIN = 8000
/** The same while the compiler works. An old laptop under load may take many seconds for it. */
const BUILDING = 90_000
/** The same when Java itself was lost, and all that is missing is the line that did it. Steps come all the time. */
const TELLING = 2000
/** How often the silence is measured. A longer gap than two of these is this page asleep, and doesn't count. */
const BEAT = 250

/** The laptop had no time for us. Whatever is in the program, it isn't the reason. */
const BUSY: RunError = { kind: 'Busy', message: 'Java gave no answer' }

/** How a question ends: with an answer, a crash, or silence. */
type End = Extract<Tell, { ready: unknown } | { done: unknown } | { broken: unknown }> | { silent: true }

let files: Promise<Files> | undefined

async function loadFiles(): Promise<Files> {
  const [loader, compiler, sdk, library] = await Promise.all([
    assetText('java/loader.js'),
    assetBytes('java/compiler.wasm'),
    assetBytes('java/sdk.bin'),
    assetBytes('java/library.bin'),
  ])
  for (const name of ['loader.js', 'compiler.wasm', 'sdk.bin', 'library.bin']) forgetAsset(`java/${name}`)
  return { loader, compiler, sdk, library }
}

/** One worker, from start to end. */
class Room {
  private readonly worker = new JavaWorker()
  private leave: () => void = () => {}
  readonly ready: Promise<void>

  constructor() {
    this.ready = this.start()
    // Whoever asks next hears of a failed start. Until then nobody is listening, and that is no error of the page.
    this.ready.catch(() => {})
  }

  private async start(): Promise<void> {
    files ??= loadFiles()
    const given = await files.catch(error => {
      files = undefined
      throw error
    })
    const end = await this.ask({ start: given })
    if (!('ready' in end)) throw new Error(`Java did not start: ${'broken' in end ? end.broken : 'no answer'}`)
    given.compiler = end.ready
  }

  /** Asks one question and waits as long as the worker keeps talking: `running` milliseconds for each word once the program runs. Rejects if the room is closed meanwhile. */
  ask(question: Ask, running = RUNNING, hear: (tell: Tell) => void = () => {}): Promise<End> {
    let timer = 0
    return new Promise<End>((resolve, reject) => {
      let patience = BUILDING, silence = 0, last = performance.now()
      timer = window.setInterval(() => {
        const now = performance.now()
        silence += Math.min(now - last, 2 * BEAT)
        last = now
        if (silence > patience) resolve({ silent: true })
      }, BEAT)
      this.leave = () => reject(new Error('the worker was closed'))
      this.worker.onerror = event => resolve({ broken: event.message })
      this.worker.onmessage = ({ data }: MessageEvent<Tell>) => {
        if ('ready' in data || 'done' in data || 'broken' in data) return resolve(data)
        patience = 'news' in data && data.news === 'building' ? BUILDING : running
        silence = 0
        hear(data)
      }
      this.worker.postMessage(question)
    }).finally(() => clearInterval(timer))
  }

  close(): void {
    this.worker.terminate()
    this.leave()
  }
}

let room: Room | undefined
let busy = false
let stops = 0
let turn: Promise<unknown> = Promise.resolve()

/** Throws the worker away. The next one starts at once, so that it is ready when it is needed. */
function replace(): void {
  room?.close()
  room = new Room()
}

async function enter(): Promise<Room> {
  const here = (room ??= new Room())
  try {
    await here.ready
  } catch (error) {
    if (room === here) room = undefined
    throw error
  }
  return here
}

/** Runs one job when those before it are done. `without` makes the answer for a job that was stopped or could not run. */
function inTurn<T>(job: (room: Room) => Promise<T>, without: (error: RunError) => T): Promise<T> {
  const asked = stops
  const result = turn.then(async () => {
    try {
      const here = asked === stops && (await enter())
      if (here && asked === stops) {
        busy = true
        const done = await job(here)
        if (asked === stops) return done
      }
    } catch (error) {
      if (asked === stops) return without({ kind: 'Engine', message: String(error) })
    } finally {
      busy = false
    }
    return without({ kind: 'Stopped', message: 'the run was stopped' })
  })
  turn = result
  return result
}

/** What took Java down. */
function whatHappened(end: Exclude<End, { done: unknown } | { silent: true }>): RunError {
  const words = 'broken' in end ? end.broken : 'no answer'
  // The compiler reads brackets inside brackets by calling itself.
  if (/call stack|recursion/i.test(words)) return { kind: 'Compile', message: 'the code is nested too deeply' }
  return { kind: 'Engine', message: words }
}

interface Tale { events: TraceEvent[]; end: End; line?: number }
interface Hang { error: RunError; tale: Tale }

/**
 * A program went silent or took Java down with it. A new worker runs that check once more and
 * tells every step as it happens. If it ends the same way, the last line it told of is the one
 * that did it. If the program could be ended this time, the error says where.
 */
async function retell(task: Task, sub: Submission, index: number, patience: number): Promise<Tale> {
  const events: TraceEvent[] = []
  const end = await (await enter()).ask({ tale: [task, sub, index] }, patience, tell => {
    if ('events' in tell) events.push(...tell.events)
  })
  if (!('done' in end)) replace()
  const line = 'done' in end ? (end.done as RunError | undefined)?.line : events.findLast(event => event.k === 'line')?.l
  return { events, end, ...(line ? { line } : {}) }
}

/** Its last page is the error, which now knows its line. */
function withEnd({ events, line }: Tale, error: RunError): TraceEvent[] {
  if (line) error.line = line
  return [...events, asEvent(error)]
}

/** A program that went silent: the line it hangs on, or null when it came to its end this time. BUSY when it never even began. */
async function whereItHangs(task: Task, sub: Submission, index: number): Promise<Hang | null> {
  const tale = await retell(task, sub, index, AGAIN), seconds = AGAIN / 1000
  if ('done' in tale.end) return null
  if (!('silent' in tale.end)) return { error: whatHappened(tale.end), tale }
  return { error: tale.line ? { kind: 'TimeLimit', message: `one step still not done after ${seconds} seconds`, detail: { step: String(seconds) } } : { ...BUSY }, tale }
}

async function runInRoom(here: Room, task: Task, sub: Submission, trace: boolean): Promise<RunReport> {
  let progress: Progress | undefined
  const run = (room: Room, patience: number) => room.ask({ run: [task, sub, trace] }, patience, tell => {
    if ('news' in tell && typeof tell.news === 'object') progress = tell.news
  })
  let end = await run(here, RUNNING), hangs: Hang | null = null
  if ('silent' in end && progress && !progress.judged) {
    replace()
    hangs = await whereItHangs(task, sub, progress.report.traceIndex)
    if (!hangs) end = await run(await enter(), AGAIN)    // so it was the laptop, and nobody has to hear of it
  }
  if ('done' in end) return end.done as RunReport
  if (!hangs) replace()
  if (!progress) return failed('silent' in end ? { ...BUSY } : whatHappened(end))
  // When Java is lost while it only writes the story, every check is judged, and that is what counts.
  const { report, judged } = progress
  if (judged) return { ...report, truncated: true }
  const error = hangs?.error ?? ('silent' in end ? { ...BUSY } : whatHappened(end)), stuck = report.checks[report.traceIndex]
  if (error.kind === BUSY.kind) return failed(error)
  const events = withEnd(hangs?.tale ?? await retell(task, sub, report.traceIndex, TELLING), error)
  if (stuck) stuck.error = error
  return { ...report, trace: trace ? events : [], truncated: true }
}

async function demoInRoom(here: Room, mode: Mode, code: string, check?: Check): Promise<DemoReport> {
  let begun = false
  const run = (room: Room, patience: number) => room.ask({ demo: [mode, code, check] }, patience, tell => {
    if ('news' in tell && tell.news !== 'building') begun = true
  })
  let end = await run(here, RUNNING), hangs: Hang | null = null
  if ('silent' in end && begun) {
    replace()
    hangs = await whereItHangs({ id: 'demo', mode, checks: [check ?? {}] }, { code }, 0)
    if (!hangs) end = await run(await enter(), AGAIN)
  }
  if ('done' in end) return end.done as DemoReport
  if (!hangs) replace()
  const error = hangs?.error ?? ('silent' in end ? { ...BUSY } : whatHappened(end))
  if (!hangs || error.kind === BUSY.kind) return { out: '', error, trace: [asEvent(error)] }
  const trace = withEnd(hangs.tale, error)
  return { out: trace.map(event => (event.k === 'out' ? event.s : '')).join(''), error, trace, truncated: true }
}

export const java: Engine = {
  lang: 'java',
  async warm() {
    await enter()
  },
  run: (task, sub, { trace = true } = {}) => inTurn(here => runInRoom(here, task, sub, trace), failed),
  demo: (mode, code, check) => inTurn(here => demoInRoom(here, mode, code, check), error => ({ out: '', error, trace: [asEvent(error)] })),
  stop() {
    stops++
    if (busy) replace()
  },
}
