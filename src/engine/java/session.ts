/**
 * One job for Java: every check of a task, or an example. This part knows nothing about
 * workers, so the tests can run it in Node as it is.
 */
import type { Check, CheckResult, DemoReport, Mode, RunError, RunReport, Submission, Task, TraceEvent } from '../types.ts'
import { sameScreen } from './compare.ts'
import type { Compiler } from './compiler.ts'
import { extraBrace } from './errors.ts'
import { Machine, type Built, type Start, type Story } from './machine.ts'
import { cannotStart, formRule, memberProbe, packageLine, type Missing } from './rules.ts'
import { tidy, wrap } from './source.ts'

/**
 * Told before each check, so that a run which never comes back still leaves what it had:
 * the checks so far, the last of them not yet judged. Once `judged`, all that is missing
 * is the story.
 */
export interface Progress {
  report: RunReport
  judged: boolean
}

/**
 * Shows that the job is still in hand. 'building' says that the compiler works, which may
 * take long on a slow laptop; anything else that a program runs, which may not.
 */
export type TellProgress = (news: Progress | 'building' | 'running') => void

const quiet: TellProgress = () => {}

/** A program that compiled, with what the rules may ask about it. */
interface Ready {
  built: Built
  /** says what is missing in the way of working; only asked when every answer is right */
  rule: () => Promise<Missing | null>
}

/** The screen of a program ends with a line break that no task writes down. */
const screenText = (out: string) => out.replace(/\r\n/g, '\n').replace(/\n$/, '')

export function asEvent({ line, kind, message }: RunError): TraceEvent {
  return { k: 'err', ...(line ? { l: line } : {}), kind, msg: message }
}

export function failed(error: RunError): RunReport {
  return { ok: false, checks: [], error, trace: [asEvent(error)], traceIndex: 0, work: 0, ms: 0 }
}

const asError = (m: Missing): RunError => ({ kind: 'Compile', message: m.message, ...(m.line ? { line: m.line } : {}) })

/** Where check number `index` starts, and what it reads. */
function startOf(mode: Mode, checks: Check[], index: number, brief = false): Start {
  const whole = mode === 'java-file'
  return { check: whole ? 0 : index, stdin: whole ? tidy(checks[index]?.setup ?? '') : '', seed: 0x2f6e2b1 + index * 7919, brief }
}

export class Session {
  private readonly compiler: Compiler
  private readonly machine: Machine
  /** The last few programs, for the player who presses the button again. */
  private readonly known = new Map<string, Ready | RunError>()

  constructor(compiler: Compiler) {
    this.compiler = compiler
    this.machine = new Machine(compiler.base)
  }

  private async ready(mode: Mode, code: string, checks: Check[], ways: Pick<Task, 'form' | 'memberRule'>, tell: TellProgress): Promise<Ready | RunError> {
    const key = JSON.stringify([mode, code, checks.map(c => [c.setup, c.call]), ways.form, ways.memberRule])
    const known = this.known.get(key)
    if (known) return known
    tell('building')
    const made = await this.make(mode, code, checks, ways)
    this.known.set(key, made)
    const [oldest] = this.known.keys()
    if (this.known.size > 12 && oldest !== undefined) this.known.delete(oldest)
    return made
  }

  private async make(mode: Mode, code: string, checks: Check[], ways: Pick<Task, 'form' | 'memberRule'>): Promise<Ready | RunError> {
    const whole = mode === 'java-file'
    const early = whole ? packageLine(code) : null
    if (early) return asError(early)
    const brace = whole ? null : extraBrace(code)
    if (brace) return brace

    const program = wrap(mode, code, checks)
    const classes = this.compiler.classes(program, code)
    if (!(classes instanceof Map)) return classes
    const stuck = whole ? cannotStart(classes, program.text) : null
    if (stuck) return asError(stuck)
    const built = await this.compiler.build(program, classes, whole)
    if (!('module' in built)) return built
    const rule = async () => (whole ? formRule(ways.form, classes, program.text) : mode === 'members' ? this.probe(ways.memberRule, code) : null)
    return { built, rule }
  }

  /** Tries the player's classes out next to a stand-in that watches them. */
  private async probe(rule: string | undefined, code: string): Promise<Missing | null> {
    const probe = memberProbe(rule, code)
    if (!probe) return null
    if (!probe.program) return probe.missing
    const classes = this.compiler.classes(probe.program, '')
    const built = classes instanceof Map ? await this.compiler.build(probe.program, classes, false) : classes
    if (!('module' in built)) return probe.missing
    const end = await this.machine.run(built, startOf('members', [], 0))
    return end.error ? probe.missing : null
  }

  private async watch(built: Built, start: Start, alive: () => void, error?: RunError): Promise<Pick<RunReport, 'trace' | 'truncated'>> {
    const story = await this.machine.story(built, start, undefined, alive)
    return { trace: ended(story, error), ...(story.truncated ? { truncated: true } : {}) }
  }

  async run(task: Task, sub: Submission, trace: boolean, tell: TellProgress = quiet): Promise<RunReport> {
    const began = performance.now()
    const spent = () => performance.now() - began
    const alive = () => tell('running')
    const ready = await this.ready(task.mode, sub.code, task.checks, task, tell)
    if (!('built' in ready)) return { ...failed(ready), ms: spent() }

    const checks: CheckResult[] = []
    let work = 0
    let endless = false
    for (const [index, check] of task.checks.entries()) {
      const wantText = String(check.want ?? '')
      const unknown = { index, ok: false, gotText: '', wantText }
      tell({ judged: false, report: { ok: false, checks: [...checks, unknown], trace: [], traceIndex: index, work, ms: spent() } })
      // One check that never ends usually means they all do. The rest get a short turn, so nobody waits long.
      const end = await this.machine.run(ready.built, startOf(task.mode, task.checks, index, endless), alive)
      endless ||= end.error?.kind === 'TimeLimit'
      const got = screenText(end.out)
      checks.push({ index, ok: !end.error && sameScreen(got, wantText), got, gotText: got, wantText, ...(end.error ? { error: end.error } : {}) })
      work += end.work
    }

    const wrong = checks.find(c => !c.ok)
    tell('building')
    const rule = wrong || !checks.length ? null : await ready.rule()
    const traceIndex = wrong?.index ?? 0
    const report: RunReport = {
      ok: !wrong && !rule,
      checks,
      trace: [],
      traceIndex,
      work,
      ms: spent(),
      ...(rule ? { rule } : {}),
    }
    if (!trace || !checks.length) return report
    tell({ judged: true, report })
    return { ...report, ...(await this.watch(ready.built, startOf(task.mode, task.checks, traceIndex), alive, checks[traceIndex]?.error)), ms: spent() }
  }

  /** The story of a check that never came back, told as it happens. It may not come back this time either. */
  async tale(task: Task, sub: Submission, index: number, hear: (events: TraceEvent[]) => void, tell: TellProgress = quiet): Promise<RunError | undefined> {
    const ready = await this.ready(task.mode, sub.code, task.checks, task, tell)
    if (!('built' in ready)) return ready
    const alive = () => tell('running')
    alive()
    return (await this.machine.story(ready.built, startOf(task.mode, task.checks, index), hear, alive)).error
  }

  /** Worked examples and predictions: a few loose lines, the inside of a class, or a whole program. */
  async demo(mode: Mode, code: string, check: Check = {}, tell: TellProgress = quiet): Promise<DemoReport> {
    const ready = await this.ready(mode, code, [check], {}, tell)
    if (!('built' in ready)) return { out: '', error: ready, trace: [asEvent(ready)] }
    const alive = () => tell('running')
    alive()
    const start = startOf(mode, [check], 0)
    const end = await this.machine.run(ready.built, start, alive)
    return { out: end.out, ...(end.error ? { error: end.error } : {}), ...(await this.watch(ready.built, start, alive, end.error)) }
  }
}

/** A story with its last page: the error that ended the run, even when the telling stopped before it. */
function ended(story: Story, error?: RunError): TraceEvent[] {
  const last = error ?? story.error
  return last ? [...story.events, asEvent(last)] : story.events
}
