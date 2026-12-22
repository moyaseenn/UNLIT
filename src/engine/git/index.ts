/**
 * Git for the game: real repositories in memory, and commands that answer in
 * real Git's words. Nothing here touches a disk or a network.
 *
 *   index.ts, git.worker.ts   the page's side, and the worker that does the work
 *   core.ts                   runs the lines and writes the report
 *   scenarios.ts, world.ts    how every exercise starts
 *   goals.ts                  what has to be true at the end
 *   commands/                 what each command does and says
 *   status.ts, history.ts, patch.ts, weave.ts   lists, logs, patches and merges as Git writes them
 *   repo.ts, files.ts, buffer.ts   Git objects (isomorphic-git) on a file system in memory
 *
 * A worker keeps the page smooth while objects are packed, and it keeps the
 * global Buffer that isomorphic-git asks for away from everything else.
 *
 * `demo` needs to know which folder to start in. It is the exercise id, given
 * as the check's `call`: demo('git', code, { call: 'git-start-1' }). Without
 * one, the lines run in a small finished project that has an origin.
 */
import type { DemoReport, Engine, RunError, RunReport, TraceEvent } from '../types'
import GitWorker from './git.worker?worker&inline'
import type { Ask, Question, Tell } from './git.worker'
import type { Lamp } from './goals'

export type { Lamp } from './goals'

/**
 * A run takes a few milliseconds. After this many without an answer the worker is lost, or the laptop is very busy.
 * Then a new one is asked the same, with more patience, and nobody hears of it (docs/research/real/busy-laptop.md).
 */
const PATIENCE = 10_000
const AGAIN = 30_000

interface Waiting { question: Question; end: (end: Tell | RunError) => void; late: ReturnType<typeof setTimeout> }

let worker: Worker | undefined
let serial = 0
const open = new Map<number, Waiting>()

/** Throws the worker away and tells everyone who still waits why. The next question starts a new one. */
function close(error: RunError): void {
  worker?.terminate()
  worker = undefined
  const waiting = [...open.values()]
  open.clear()
  for (const { end } of waiting) end(error)
}

/** Throws the worker away and asks a new one everything that is still open. */
function again(): void {
  worker?.terminate()
  worker = start()
  for (const [id, one] of open) {
    clearTimeout(one.late)
    one.late = setTimeout(() => close({ kind: 'Busy', message: 'Git gave no answer' }), AGAIN)
    worker.postMessage({ id, question: one.question } satisfies Ask)
  }
}

function start(): Worker {
  const made = new GitWorker()
  made.onmessage = ({ data }: MessageEvent<Tell>) => {
    const one = open.get(data.id)
    open.delete(data.id)
    one?.end(data)
  }
  made.onerror = event => close({ kind: 'Engine', message: event.message || 'the Git worker did not start' })
  return made
}

function ask<T>(question: Question, without: (error: RunError) => T): Promise<T> {
  return new Promise(resolve => {
    const id = ++serial
    const one: Waiting = {
      question,
      late: setTimeout(again, PATIENCE),
      end(end) {
        clearTimeout(one.late)
        resolve('done' in end ? (end.done as T) : without('broken' in end ? { kind: 'Engine', message: end.broken } : end))
      },
    }
    open.set(id, one)
    worker ??= start()
    worker.postMessage({ id, question } satisfies Ask)
  })
}

const asEvent = ({ kind, message }: RunError): TraceEvent => ({ k: 'err', kind, msg: message })
const noReport = (error: RunError): RunReport => ({ ok: false, checks: [], error, trace: [asEvent(error)], traceIndex: 0, work: 0, ms: 0 })
const noDemo = (error: RunError): DemoReport => ({ out: '', error, trace: [asEvent(error)] })

export const git: Engine = {
  lang: 'git',
  async warm() {
    // The first run of any code is the slow one, so that happens here.
    await ask<DemoReport>({ demo: [undefined, 'git status\ngit log --oneline'] }, noDemo)
  },
  run: (task, sub, { trace = true } = {}) => ask<RunReport>({ run: [task, sub, trace] }, noReport),
  demo: (_mode, code, check) => ask<DemoReport>({ demo: [check?.call, code] }, noDemo),
  stop() {
    if (open.size) close({ kind: 'Stopped', message: 'the run was stopped' })
  },
}

/**
 * The lamps of an exercise before anything ran, in the order of its checks. In
 * the deck all checks of one exercise carry the same label, so this is what
 * tells them apart.
 */
export const lampsOf = (exercise: string): Promise<Lamp[]> => ask<Lamp[]>({ lamps: [exercise] }, () => [])
