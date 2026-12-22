/**
 * Runs what the player typed on a fresh practice computer and reports on it.
 * Knows nothing about pages and workers, so tests and tools can use it as it is.
 */

import type { CheckResult, DemoReport, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import { perform } from './commands'
import { look, type Computer, type Scene } from './computer'
import { judge, lamps, type Lamp, type Step } from './goals'
import { Refusal } from './refusal'
import { scenarios, type Scenario } from './scenarios'
import { viewOf } from './view'
import { split } from './words'
import { worldOf } from './world'

/** Far more than any answer needs. */
const MOST_LETTERS = 4000
const MOST_COMMANDS = 40

interface Play {
  start: Scene
  end: Scene
  steps: Step[]
  trace: TraceEvent[]
  /** everything the terminal showed, a refusal included */
  out: string
  /** the line that did not run. Nothing after it ran either */
  error?: RunError
}

function errorOf(refusal: Refusal, line: number): RunError {
  const { reason, word, name, near } = refusal.why
  return {
    kind: 'Git',
    message: refusal.message,
    line,
    ...(word && { col: word.at + 1, endCol: word.end + 1 }),
    detail: { help: refusal.help, reason, ...(name && { name }), ...(near && { near }) },
  }
}

const tooMuch = (what: string): Refusal =>
  new Refusal(`that is too much ${what} for one run`, 'A few short lines are enough here. Take some out.', { reason: 'too-long' })

/** A command joined with && to one that stopped halfway, such as a merge with a conflict. */
const chainStopped = (words: readonly { text: string }[]): Refusal => {
  const line = words.map(word => word.text).join(' ')
  return new Refusal('', 'The command before && stopped, so this one never ran. Give it a line of its own.', { reason: 'chain-stopped', key: `${line}: did not run` })
}

async function play(computer: Computer, code: string): Promise<Play> {
  const start = await look(computer)
  const steps: Step[] = []
  const trace: TraceEvent[] = [{ k: 'repo', repo: viewOf(start) }]
  let end = start
  let out = ''
  let line = 1
  try {
    if (code.length > MOST_LETTERS) throw tooMuch('text')
    for (const [i, text] of code.split(/\r?\n/).entries()) {
      line = i + 1
      let stopped = false
      for (const command of split(text)) {
        if (steps.length === MOST_COMMANDS) throw tooMuch('work')
        if (stopped && command.chained) throw chainStopped(command.words)
        trace.push({ k: 'line', l: line, d: 0 })
        const done = await perform(computer, command)
        const now = await look(computer)
        steps.push({ facts: done.facts, before: end, after: now })
        end = now
        out += done.out
        if (done.out) trace.push({ k: 'out', s: done.out })
        trace.push({ k: 'repo', repo: viewOf(now) })
        if (done.refusal) throw done.refusal
        stopped = done.stopped
      }
    }
  } catch (refusal) {
    if (!(refusal instanceof Refusal)) throw refusal
    const { said, help } = refusal
    if (said) out += said + '\n'
    trace.push({ k: 'err', l: line, kind: 'Git', msg: said ? `${said}\n${help}` : help })
    return { start, end, steps, trace, out, error: errorOf(refusal, line) }
  }
  return { start, end, steps, trace, out }
}

function scenarioOf(exercise: string | undefined): Scenario {
  const scenario = scenarios[exercise ?? '']
  if (!scenario) throw new Error(`there is no Git scenario called ${exercise}`)
  return scenario
}

/** One result for each goal of the exercise, in the order of the deck. */
export async function run({ exercise }: Task, { code }: Submission, trace = true): Promise<RunReport> {
  const began = performance.now()
  const scenario = scenarioOf(exercise)
  const played = await play(await worldOf(exercise), code)
  const { steps, error } = played
  const checks = judge({ ...scenario, ...played }).map(({ ok, got, want }, index): CheckResult => ({ index, ok, gotText: got, wantText: want }))
  const missed = checks.find(check => !check.ok)
  if (error && missed) missed.error = error
  // Every goal may be met already. A line that Git refused still has to go.
  else if (error) Object.assign(checks.at(-1)!, { ok: false, gotText: `Line ${error.line} did not run.`, error })
  const empty = !steps.length && !error
  return {
    ok: checks.every(check => check.ok) && !empty,
    checks,
    ...(empty && { error: { kind: 'Git', message: 'nothing was typed yet', detail: { help: 'Type one command on each line.', reason: 'empty' } } }),
    trace: trace ? played.trace : [],
    traceIndex: Math.max(0, checks.findIndex(check => !check.ok)),
    work: steps.length,
    ms: performance.now() - began,
  }
}

/** Runs lines without judging them. With no lines, the trace holds only how the folder starts. */
export async function demo(exercise: string | undefined, code: string): Promise<DemoReport> {
  if (exercise) scenarioOf(exercise)
  const { out, error, trace } = await play(await worldOf(exercise), code)
  return { out, ...(error && { error }), trace }
}

export const lampsOf = (exercise: string): Lamp[] => lamps(scenarioOf(exercise))
