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
 * driver.py ends any program that runs on and on. What it cannot end is a single
 * step that never comes back from inside Python (10 ** 10 ** 10). So the worker is
 * watched: when it has been silent too long it is thrown away and another starts.
 */
import { assetBytes, forgetAsset } from '../../platform/assets'
import type { Check, DemoReport, Engine, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import type { Runtime } from './boot'
import PythonWorker from './python.worker?worker&inline'
import type { Ask, Tell } from './python.worker'
import { asEvent, failed, type Progress } from './session'

/** Milliseconds of silence after which a worker is given up. driver.py ends a program itself after 4 s, and speaks up when it does. */
const PATIENCE = 4500
/** The same while events stream in, which they do all the time. */
const STORY_PATIENCE = 1500
/** Starting compiles 10 MB of WebAssembly, which an old laptop may take many seconds for. */
const START_PATIENCE = 90_000
/** A worker's memory never shrinks. One that has grown this big is replaced once its job is done. */
const BIG = 256 * 1024 * 1024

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
    const end = await this.ask({ start: files }, START_PATIENCE)
    if (!('ready' in end)) throw new Error(`Python did not start: ${'broken' in end ? end.broken : 'no answer'}`)
    files.wasm = end.ready
  }

  /** Asks one question and waits as long as the worker keeps talking. Rejects if the room is closed meanwhile. */
  ask(question: Ask, patience: number, hear: (tell: Tell) => void = () => {}): Promise<End> {
    let timer = 0
    return new Promise<End>((resolve, reject) => {
      const wait = () => {
        clearTimeout(timer)
        timer = window.setTimeout(() => resolve({ silent: true }), patience)
      }
      this.leave = () => reject(new Error('the worker was closed'))
      this.worker.onerror = event => resolve({ broken: event.message })
      this.worker.onmessage = ({ data }: MessageEvent<Tell>) => {
        if ('ready' in data || 'done' in data || 'broken' in data) return resolve(data)
        wait()
        hear(data)
      }
      wait()
      this.worker.postMessage(question)
    }).finally(() => clearTimeout(timer))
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
        return await job(here)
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

function whatHappened(end: Exclude<End, { done: unknown }>): RunError {
  if ('silent' in end) return { kind: 'TimeLimit', message: 'still running after 4 seconds' }
  const words = 'broken' in end ? end.broken : 'no answer'
  if (/call stack|recursion|stack overflow/i.test(words)) return { kind: 'RecursionError', message: 'maximum recursion depth exceeded' }
  if (/memory/i.test(words)) return { kind: 'MemoryLimit', message: 'out of memory' }
  return { kind: 'Engine', message: words }
}

/**
 * A run went silent or took Python down with it. A new worker runs that check once more and tells every step
 * as it happens. If it ends the same way, the last line it told of is the one that did it. If Python itself
 * could end it this time, the error says where.
 */
async function storyOfTheEnd(task: Task, sub: Submission, index: number, error?: RunError): Promise<TraceEvent[]> {
  const events: TraceEvent[] = []
  const end = await (await enter()).ask({ story: [task, sub, index] }, STORY_PATIENCE, tell => {
    if ('event' in tell) events.push(JSON.parse(tell.event) as TraceEvent)
  })
  const last = events.findLast(event => event.k === 'line')
  const { line, file } = ('done' in end ? end.done as RunError | undefined : { line: last?.l, file: last?.file }) ?? {}
  if (!('done' in end)) replace()
  if (!error) return events
  if (line) Object.assign(error, { line }, file ? { file } : {})
  return [...events.filter(event => event.k !== 'err'), asEvent(error)]
}

async function runInRoom(here: Room, task: Task, sub: Submission, trace: boolean): Promise<RunReport> {
  let progress: Progress | undefined
  const end = await here.ask({ run: [task, sub, trace] }, PATIENCE, tell => {
    if ('progress' in tell) progress = tell.progress ?? progress
  })
  if ('done' in end) return answer(end)
  replace()
  const error = whatHappened(end)
  if (!progress) return failed(error)
  // When Python is lost while it only writes the story, every check is judged, and that is what counts.
  const { report, judged } = progress
  const watched = report.checks[report.traceIndex]
  if (watched && !judged) watched.error = error
  const events = await storyOfTheEnd(task, sub, report.traceIndex, watched?.error)
  return { ...report, trace: trace ? events : [], ...(judged ? { truncated: true } : {}) }
}

async function demoInRoom(here: Room, code: string, check?: Check, files?: Record<string, string>): Promise<DemoReport> {
  const end = await here.ask({ demo: [code, check, files] }, PATIENCE)
  if ('done' in end) return answer(end)
  replace()
  const error = whatHappened(end)
  const trace = await storyOfTheEnd({ id: 'demo', mode: 'stdout', checks: [check ?? {}] }, { code, files }, 0, error)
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
