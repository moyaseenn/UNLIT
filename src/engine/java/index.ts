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
 * machine.ts ends any program that runs on and on. What it cannot end is a single step
 * that never comes back from inside Java's library. So the worker is watched: when it has
 * been silent too long it is thrown away and another starts.
 */
import { assetBytes, assetText, forgetAsset } from '../../platform/assets'
import type { Check, DemoReport, Engine, Mode, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import type { Files } from './compiler'
import JavaWorker from './java.worker?worker&inline'
import type { Ask, Tell } from './java.worker'
import { asEvent, failed, type Progress } from './session'

/** Milliseconds of silence after which a worker is given up. machine.ts ends a program itself after 4 s, and speaks up when it does. */
const RUNNING = 7000
/** The same while the compiler works. An old laptop under load may take many seconds for it. */
const BUILDING = 90_000
/** The same while steps stream in, which they do all the time. */
const TELLING = 2000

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
    const end = await this.ask({ start: given }, BUILDING)
    if (!('ready' in end)) throw new Error(`Java did not start: ${'broken' in end ? end.broken : 'no answer'}`)
    given.compiler = end.ready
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
        if ('news' in data) patience = data.news === 'building' ? BUILDING : RUNNING
        else patience = TELLING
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

function whatHappened(end: Exclude<End, { done: unknown }>): RunError {
  if ('silent' in end) return { kind: 'TimeLimit', message: `still running after ${RUNNING / 1000} seconds` }
  const words = 'broken' in end ? end.broken : 'no answer'
  // The compiler reads brackets inside brackets by calling itself.
  if (/call stack|recursion/i.test(words)) return { kind: 'Compile', message: 'the code is nested too deeply' }
  return { kind: 'Engine', message: words }
}

/**
 * A program went silent. A new worker runs that check once more and tells every step as it
 * happens. If it ends the same way, the last line it told of is the one that did it. If the
 * program could be ended this time, the error says where.
 */
async function lastSteps(task: Task, sub: Submission, index: number, error: RunError): Promise<TraceEvent[]> {
  const events: TraceEvent[] = []
  const end = await (await enter()).ask({ tale: [task, sub, index] }, BUILDING, tell => {
    if ('events' in tell) events.push(...tell.events)
  })
  if (!('done' in end)) replace()
  const line = 'done' in end ? (end.done as RunError | undefined)?.line : events.findLast(event => event.k === 'line')?.l
  if (line) error.line = line
  return [...events, asEvent(error)]
}

async function runInRoom(here: Room, task: Task, sub: Submission, trace: boolean): Promise<RunReport> {
  let progress: Progress | undefined
  const end = await here.ask({ run: [task, sub, trace] }, BUILDING, tell => {
    if ('news' in tell && typeof tell.news === 'object') progress = tell.news
  })
  if ('done' in end) return end.done as RunReport
  replace()
  const error = whatHappened(end)
  if (!progress) return failed(error)
  // When Java is lost while it only writes the story, every check is judged, and that is what counts.
  const { report, judged } = progress
  if (judged) return { ...report, truncated: true }
  const stuck = report.checks[report.traceIndex]
  if (stuck) stuck.error = error
  const events = await lastSteps(task, sub, report.traceIndex, error)
  return { ...report, trace: trace ? events : [], truncated: true }
}

async function demoInRoom(here: Room, mode: Mode, code: string, check?: Check): Promise<DemoReport> {
  const end = await here.ask({ demo: [mode, code, check] }, BUILDING)
  if ('done' in end) return end.done as DemoReport
  replace()
  const error = whatHappened(end)
  if (error.kind !== 'TimeLimit') return { out: '', error, trace: [asEvent(error)] }
  const trace = await lastSteps({ id: 'demo', mode, checks: [check ?? {}] }, { code }, 0, error)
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
