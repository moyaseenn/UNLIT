/**
 * Python for the game: real CPython (Pyodide) in a worker of its own, so nothing
 * the player writes can freeze the page.
 *
 *   index.ts     this page's side: one job at a time, and a new worker when one hangs
 *   python.worker.ts, boot.ts   the worker, and how Python starts without a server
 *   session.ts   the checks of a task, compared and reported
 *   driver.py    runs the program; limits.py stops it, story.py writes down its steps,
 *                following a copy that weave.py prepares
 *
 * driver.py ends any program that runs on and on, and gives a sign of life twice a
 * second. What it cannot end is a single step that never comes back from inside
 * Python (10 ** 10 ** 10). So the worker is watched: when it has been silent too long
 * it is thrown away and another starts.
 *
 * Silence can have two reasons, though, and from here they look the same: that step, or
 * a laptop that is busy with something else. A busy laptop once made four plain lines
 * look like an endless loop. So nobody is told anything before a second worker has gone
 * silent on the very same line, and as long as no line of the program has begun there is
 * nothing to blame at all (docs/research/real/busy-laptop.md).
 */
import { assetBytes, forgetAsset } from '../../platform/assets'
import type { Check, DemoReport, Engine, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import type { Runtime } from './boot'
import PythonWorker from './python.worker?worker&inline'
import type { Ask, Tell } from './python.worker'
import { asEvent, failed, type Progress } from './session'

/** Milliseconds of silence from a running program after which another worker tries. */
const PATIENCE = 4500
/** The same for that second one. After this the step it is at really doesn't come back. */
const AGAIN = 8000
/** The same when Python itself was lost, and all that is missing is the line that did it. Events come all the time. */
const STORY_PATIENCE = 1500
/** Starting compiles 10 MB of WebAssembly, which an old laptop may take many seconds for. */
const START_PATIENCE = 90_000
/** Nothing runs yet while a program is read, and a cold Python takes its time. After this the worker itself is lost. */
const READING = 20_000
/** How often the silence is measured. A longer gap than two of these is this page asleep, and doesn't count. */
const BEAT = 250
/** A worker's memory never shrinks. One that has grown this big is replaced once its job is done. */
const BIG = 256 * 1024 * 1024

/** The laptop had no time for us. Whatever is in the program, it isn't the reason. */
const BUSY: RunError = { kind: 'Busy', message: 'Python gave no answer' }

/** How a question ends: with an answer, a crash, or silence. */
type End = Extract<Tell, { ready: unknown } | { done: unknown } | { broken: unknown }> | { silent: true }

let runtime: Promise<Runtime> | undefined

async function loadRuntime(): Promise<Runtime> {
  const names = ['pyodide.asm.js', 'python_stdlib.zip', 'pyodide.asm.wasm'].map(name => `pyodide/${name}`)
  const [glue, library, wasm] = await Promise.all(names.map(assetBytes)) as [ArrayBuffer, ArrayBuffer, ArrayBuffer]
  names.forEach(forgetAsset)
  return { glue: new TextDecoder().decode(glue), library, wasm }
}

/** One worker, from start to end. */
class Room {
  private readonly worker = new PythonWorker()
  private leave: () => void = () => {}
  readonly ready: Promise<void>

  constructor() {
    this.ready = this.start()
    // Whoever asks next hears of a failed start. Until then nobody is listening, and that is no error of the page.
    this.ready.catch(() => {})
  }

  private async start(): Promise<void> {
    runtime ??= loadRuntime()
    const files = await runtime.catch(error => {
      runtime = undefined
      throw error
    })
    const end = await this.ask({ start: files }, START_PATIENCE, START_PATIENCE)
    if (!('ready' in end)) throw new Error(`Python did not start: ${'broken' in end ? end.broken : 'no answer'}`)
    files.wasm = end.ready
  }

  /**
   * Asks one question and waits as long as the worker keeps talking: `first` milliseconds for the first word, which
   * comes when the program begins, and `then` for every other. Rejects if the room is closed meanwhile.
   */
  ask(question: Ask, first: number, then: number, hear: (tell: Tell) => void = () => {}): Promise<End> {
    let timer = 0
    return new Promise<End>((resolve, reject) => {
      let patience = first, silence = 0, last = performance.now()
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
        patience = then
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
  const here = room ??= new Room()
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
  const asked = stops    // a stop() may come while this job waits for its turn, for Python to start, or for its answer
  const result = turn.then(async () => {
    try {
      const here = asked === stops && await enter()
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

/** A job's answer, after which a worker that has grown too big makes way for a fresh one. */
function answer<T>(end: Extract<End, { done: unknown }>): T {
  if (end.heap > BIG) replace()
  return end.done as T
}

/** What took Python down. */
function whatHappened(end: Exclude<End, { done: unknown } | { silent: true }>): RunError {
  const words = 'broken' in end ? end.broken : 'no answer'
  if (/call stack|recursion|stack overflow/i.test(words)) return { kind: 'RecursionError', message: 'maximum recursion depth exceeded' }
  if (/memory/i.test(words)) return { kind: 'MemoryLimit', message: 'out of memory' }
  return { kind: 'Engine', message: words }
}

interface Tale { events: TraceEvent[]; end: End; line?: number; file?: string }

/**
 * A run went silent or took Python down with it. A new worker runs that check once more and tells every step
 * as it happens. If it ends the same way, the last line it told of is the one that did it. If Python itself
 * could end it this time, the error says where.
 */
async function retell(task: Task, sub: Submission, index: number, patience: number): Promise<Tale> {
  const events: TraceEvent[] = []
  const end = await (await enter()).ask({ story: [task, sub, index] }, START_PATIENCE, patience, tell => {
    if ('event' in tell) events.push(JSON.parse(tell.event) as TraceEvent)
  })
  const last = events.findLast(event => event.k === 'line')
  const { line, file } = ('done' in end ? end.done as RunError | undefined : { line: last?.l, file: last?.file }) ?? {}
  if (!('done' in end)) replace()
  return { events, end, ...(line ? { line } : {}), ...(file ? { file } : {}) }
}

/** Its last page is the error, which now knows its line. */
function withEnd({ events, line, file }: Tale, error: RunError): TraceEvent[] {
  Object.assign(error, line ? { line } : {}, file ? { file } : {})
  return [...events.filter(event => event.k !== 'err'), asEvent(error)]
}

interface Hang { error: RunError; tale: Tale }

/** A program that went silent: the line it hangs on, or null when it came to its end this time. BUSY when it never even began. */
async function whereItHangs(task: Task, sub: Submission, index: number): Promise<Hang | null> {
  const tale = await retell(task, sub, index, AGAIN), seconds = AGAIN / 1000
  if ('done' in tale.end) return null
  if (!('silent' in tale.end)) return { error: whatHappened(tale.end), tale }
  return { error: tale.line ? { kind: 'TimeLimit', message: `one step still not done after ${seconds} seconds`, detail: { step: String(seconds) } } : { ...BUSY }, tale }
}

async function runInRoom(here: Room, task: Task, sub: Submission, trace: boolean): Promise<RunReport> {
  let progress: Progress | undefined
  const run = (room: Room, first: number, then: number) => room.ask({ run: [task, sub, trace] }, first, then, tell => {
    if ('progress' in tell) progress = tell.progress ?? progress
  })
  let end = await run(here, READING, PATIENCE), hangs: Hang | null = null
  if ('silent' in end && !progress?.judged) {
    replace()
    // Another worker finds out where it hangs. If it doesn't, it was the laptop, and nobody has to hear of it.
    hangs = progress ? await whereItHangs(task, sub, progress.report.traceIndex) : null
    if (!hangs) end = await run(await enter(), START_PATIENCE, AGAIN)
  }
  if ('done' in end) return answer(end)
  if (!hangs) replace()
  if (!progress) return failed('silent' in end ? { ...BUSY } : whatHappened(end))
  // When Python is lost while it only writes the story, every check is judged, and that is what counts.
  const { report, judged } = progress
  if (judged) {
    const { events, end: last } = await retell(task, sub, report.traceIndex, 'silent' in end ? AGAIN : STORY_PATIENCE), error = report.checks[report.traceIndex]?.error
    return { ...report, trace: trace ? error ? withEnd({ events, end }, error) : events : [], ...('done' in last ? {} : { truncated: true }) }
  }
  const error = hangs?.error ?? ('silent' in end ? { ...BUSY } : whatHappened(end)), watched = report.checks[report.traceIndex]
  if (error.kind === BUSY.kind) return failed(error)
  const events = withEnd(hangs?.tale ?? await retell(task, sub, report.traceIndex, STORY_PATIENCE), error)
  if (watched) watched.error = error
  return { ...report, trace: trace ? events : [] }
}

async function demoInRoom(here: Room, code: string, check?: Check, files?: Record<string, string>): Promise<DemoReport> {
  const task: Task = { id: 'demo', mode: 'stdout', checks: [check ?? {}] }, sub = { code, files }
  let begun = false
  const run = (room: Room, first: number, then: number) => room.ask({ demo: [code, check, files] }, first, then, () => { begun = true })
  let end = await run(here, READING, PATIENCE), hangs: Hang | null = null
  if ('silent' in end) {
    replace()
    hangs = begun ? await whereItHangs(task, sub, 0) : null
    if (!hangs) end = await run(await enter(), START_PATIENCE, AGAIN)
  }
  if ('done' in end) return answer(end)
  if (!hangs) replace()
  const error = hangs?.error ?? ('silent' in end ? { ...BUSY } : whatHappened(end))
  const trace = error.kind === BUSY.kind ? [asEvent(error)] : withEnd(hangs?.tale ?? await retell(task, sub, 0, STORY_PATIENCE), error)
  return { out: trace.map(event => event.k === 'out' || event.k === 'ask' ? event.s : '').join(''), error, trace }
}

export const python: Engine = {
  lang: 'python',
  async warm() {
    await enter()
  },
  run: (task, sub, { trace = true } = {}) => inTurn(here => runInRoom(here, task, sub, trace), failed),
  // The mode makes no difference to Python: a program is run, and then a call if there is one.
  demo: (_mode, code, check, files) =>
    inTurn(here => demoInRoom(here, code, check, files), error => ({ out: '', error, trace: [asEvent(error)] })),
  stop() {
    stops++
    if (busy) replace()
  },
}
