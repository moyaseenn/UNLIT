/**
 * One job for Python: every check of a task, or an example. This part knows
 * nothing about workers, so the tests can run it in Node as it is.
 */
import type { Check, CheckResult, DemoReport, Json, RunError, RunReport, Submission, Task, TraceEvent } from '../types'
import { sameScreen, sameValue } from './compare'
import { methodRule, recursionRule, TUPLE, TUPLE_INSIDE } from './rules'

/** The functions of driver.py. JSON goes in and comes out. */
export interface Driver {
  load(job: string): string
  check(n: number, brief: boolean, alive?: () => void): string
  story(n: number, error: string, tell?: (event: string) => void, alive?: () => void): string
}

/** What driver.check() says about one check. */
interface Outcome {
  out: string
  work: number
  recursive: boolean
  error?: RunError
  value?: Json
  text?: string
  want?: string
  tuple?: boolean
  fits?: boolean
  complaint?: string | null
}

interface Loaded { error?: RunError; wants: string[] }
interface Story { events: TraceEvent[]; truncated: boolean; trouble?: string | null; error?: RunError | null }

/**
 * Told before each check, so that a run which never comes back still leaves what it had: the checks so
 * far, the last of them not yet judged. Once `judged`, all that is missing is the story.
 */
export interface Progress { report: RunReport; judged: boolean }

/** How a job shows that it is still in hand. Called without news when all there is to say is that it takes a little longer. */
export type TellProgress = (progress?: Progress) => void

const MAIN = 'flight.py'

/** The screen of a program ends with a line break that no task writes down. */
const screenText = (out: string) => out.replaceAll('\r\n', '\n').replace(/\n$/, '')

const definedIn = (code: string, name: string) =>
  code.split('\n').findIndex(row => new RegExp(`^\\s*(async\\s+)?def\\s+${name}\\b`).test(row)) + 1 || undefined

export function failed(error: RunError): RunReport {
  return { ok: false, checks: [], error, trace: [asEvent(error)], traceIndex: 0, work: 0, ms: 0 }
}

export function asEvent({ line, kind, message, file }: RunError): TraceEvent {
  return { k: 'err', ...(line ? { l: line } : {}), kind, msg: message, ...(file ? { file } : {}) }
}

function load(driver: Driver, task: Partial<Task>, checks: Check[], sub: Submission, show: boolean): Loaded {
  const { [MAIN]: _, ...others } = { ...task.files, ...sub.files }
  return JSON.parse(driver.load(JSON.stringify({
    files: { [MAIN]: sub.code, ...others },
    checks, show, list: task.list, recursive: task.recursive, method: task.method,
    // Programs that draw random numbers without a seed differ from run to run, but not between a run and its story.
    seed: Math.random(),
  }))) as Loaded
}

function judge(task: Task, check: Check, index: number, outcome: Outcome, wantText: string): CheckResult {
  const { error, value, out } = outcome
  if (task.mode === 'function') {
    const wrongKind = task.list && Array.isArray(check.want) && outcome.tuple
    return {
      index,
      ok: !error && !wrongKind && sameValue(value, check.want),
      gotText: outcome.text ?? '',
      wantText: outcome.want ?? wantText,
      ...(value === undefined ? {} : { got: value }),
      ...(out ? { printed: out } : {}),
      ...(error ? { error } : {}),
    }
  }
  const got = screenText(out)
  return { index, ok: !error && sameScreen(got, wantText), got, gotText: got, wantText, ...(error ? { error } : {}) }
}

/** What is missing although every value is right: the check to look at, and the words. */
function missing(task: Task, sub: Submission, outcomes: Outcome[]): { at: number; message: string; line?: number } | undefined {
  const complaint = outcomes.findIndex(outcome => outcome.complaint)
  if (complaint >= 0) return { at: complaint, message: outcomes[complaint]?.complaint ?? '' }
  const name = task.checks[0]?.call?.match(/^\s*([A-Za-z_]\w*)\s*\(/)?.[1] ?? 'your function'
  const line = definedIn(sub.code, name)
  if (task.recursive && !outcomes.some(outcome => outcome.recursive)) return { at: 0, message: recursionRule(name), line }
  const misfit = outcomes.findIndex(outcome => outcome.fits === false)
  if (task.method && misfit >= 0) return { at: misfit, message: methodRule(task.method), line }
  return undefined
}

export function runTask(driver: Driver, task: Task, sub: Submission, trace: boolean, tell: TellProgress = () => {}): RunReport {
  const start = performance.now()
  const spent = () => performance.now() - start
  const { error, wants } = load(driver, task, task.checks, sub, false)
  if (error) return { ...failed(error), ms: spent() }

  const outcomes: Outcome[] = []
  const checks: CheckResult[] = []
  let work = 0
  let endless = false
  for (const [index, check] of task.checks.entries()) {
    const wantText = task.mode === 'function' ? wants[index] ?? '' : String(check.want ?? '')
    const unknown = { index, ok: false, gotText: '', wantText }
    tell({ judged: false, report: { ok: false, checks: [...checks, unknown], trace: [], traceIndex: index, work, ms: spent() } })
    // One check that never ends usually means they all do. The rest get a short turn, so nobody waits long.
    const outcome = JSON.parse(driver.check(index, endless, () => tell())) as Outcome
    endless ||= outcome.error?.kind === 'TimeLimit'
    outcomes.push(outcome)
    checks.push(judge(task, check, index, outcome, wantText))
    work += outcome.work
  }

  const wrong = checks.find(check => !check.ok)
  const rule = wrong ? undefined : missing(task, sub, outcomes)
  const tuple = wrong && !wrong.error && task.list && outcomes[wrong.index]?.tuple
  const words = rule?.message ?? (tuple ? (wrong.gotText.startsWith('(') ? TUPLE : TUPLE_INSIDE) : undefined)
  const traceIndex = wrong?.index ?? rule?.at ?? 0
  const report: RunReport = {
    ok: !wrong && !rule, checks, trace: [], traceIndex, work, ms: spent(),
    ...(words ? { rule: { message: words, ...(rule?.line ? { line: rule.line } : {}) } } : {}),
  }
  if (!trace || !checks.length) return report
  tell({ judged: true, report })
  return { ...report, ...traceOf(story(driver, traceIndex, () => tell(), checks[traceIndex]?.error)), ms: spent() }
}

function story(driver: Driver, index: number, alive: () => void, error?: RunError, tell?: (event: string) => void): Story {
  const told = JSON.parse(driver.story(index, error ? JSON.stringify(error) : '', tell, alive)) as Story
  if (told.trouble) console.error('the story broke off:', told.trouble)
  return told
}

const traceOf = ({ events, truncated }: Story) => ({ trace: events, ...(truncated ? { truncated } : {}) })

/**
 * For a program that never came back from the plain run: runs that check again and tells every event as it
 * happens. Should it come back this time, it gives the error that ended it, if there was one.
 */
export function runStory(
  driver: Driver, task: Task, sub: Submission, index: number, tell: (event: string) => void, alive: () => void = () => {},
): RunError | undefined {
  load(driver, task, task.checks, sub, false)
  return story(driver, index, alive, undefined, tell).error ?? undefined
}

export function runDemo(
  driver: Driver, code: string, check: Check = {}, files?: Record<string, string>, tell: TellProgress = () => {},
): DemoReport {
  // What the call gives is printed too, so an example without a print still has something to show.
  const { error } = load(driver, {}, [{ setup: check.setup, call: check.call }], { code, files }, true)
  if (error) return { out: '', error, trace: [asEvent(error)] }
  const alive = () => tell()
  alive() // it has been read, and now it runs
  const outcome = JSON.parse(driver.check(0, false, alive)) as Outcome
  alive()
  return { out: outcome.out, ...(outcome.error ? { error: outcome.error } : {}), ...traceOf(story(driver, 0, alive, outcome.error)) }
}
