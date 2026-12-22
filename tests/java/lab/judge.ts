/** Does one job with an engine and says what is surprising about the outcome. */
import { sameScreen } from '../../../src/engine/java/compare.ts'
import type { Check, DemoReport, Engine, Mode, RunReport, Task, TraceEvent } from '../../../src/engine/types.ts'
import { audit } from './audit.ts'

export interface Job {
  id: string
  /** what sort of program it is, for the totals */
  kind: string
  code: string
  /** something to judge */
  task?: Task
  /** something to show */
  show?: { mode: Mode; check?: Check }
  note?: string
  /** the verdict it has to get */
  passes?: boolean
  /** what the screen has to show */
  prints?: string
  /** parts of the report, which have to be exactly so */
  report?: object
  /** the whole story, one event to a line, as `spelled` writes it */
  story?: string
}

export interface Verdict {
  surprises: string[]
  work: number
  events: number
  truncated: boolean
  ms: number
}

const short = (value: unknown): string => JSON.stringify(value)?.slice(0, 400) ?? 'nothing'

/** The first place where `got` is not what `want` asks for. What `want` does not mention may be anything. */
export function misses(got: unknown, want: unknown, path = 'the report'): string | undefined {
  if (typeof want !== 'object' || want === null) return Object.is(got, want) ? undefined : `${path} is ${short(got)} and not ${short(want)}`
  if (typeof got !== 'object' || got === null) return `${path} is ${short(got)} and not ${short(want)}`
  if (Array.isArray(want) && (!Array.isArray(got) || got.length !== want.length)) return `${path} is ${short(got)} and not ${short(want)}`
  for (const [key, part] of Object.entries(want)) {
    const miss = misses((got as Record<string, unknown>)[key], part, `${path}.${key}`)
    if (miss) return miss
  }
  return undefined
}

/** An event in a few words, moved in by its depth. */
export function spelled(event: TraceEvent): string {
  const text = () => {
    switch (event.k) {
      case 'line': return `line ${event.l}`
      case 'test': return `test ${event.l} ${event.yes ? 'yes' : 'no'}`
      case 'set': return `${event.v.t} ${event.n} = ${event.v.r}`
      case 'del': return `drop ${event.n}`
      case 'call': return `call ${event.fn}(${event.args.map(([name, { t, r }]) => `${t} ${name} = ${r}`).join(', ')}) on ${event.l}`
      case 'ret': return `${event.fn} gives ${event.v.t} ${event.v.r}`
      case 'out': return `out ${JSON.stringify(event.s)}`
      case 'ask': return `ask ${JSON.stringify(event.reply)}`
      case 'err': return `err ${event.l ?? '-'} ${event.kind}: ${event.msg}`
      default: return JSON.stringify(event)
    }
  }
  return ('d' in event ? '  '.repeat(event.d) : '') + text()
}

/** The first line where a story is another one. */
function strays(trace: TraceEvent[], want: string): string | undefined {
  const [got, wanted] = [trace.map(spelled), want.split('\n')]
  const at = wanted.findIndex((line, i) => got[i] !== line)
  if (at < 0 && got.length === wanted.length) return undefined
  const from = at < 0 ? wanted.length : at
  return `the story goes on with ${short(got.slice(from, from + 3))} and not ${short(wanted.slice(from, from + 3))} at ${from}`
}

const whatWentWrong = ({ checks, error, rule }: RunReport): string => {
  const bad = checks.find(check => !check.ok)
  return short(rule ?? error ?? (bad && { check: bad.index, got: bad.gotText, want: bad.wantText, error: bad.error }))
}

export async function judge(java: Pick<Engine, 'run' | 'demo'>, job: Job): Promise<Verdict> {
  const began = performance.now()
  const surprises: string[] = []
  let report: RunReport | DemoReport
  let work = 0
  if (job.task) {
    const { task, code, passes } = job
    const run = (report = await java.run(task, { code }))
    work = run.work
    if (passes !== undefined && run.ok !== passes) surprises.push(run.ok ? `passes, but should not: ${job.note ?? ''}` : `fails: ${whatWentWrong(run)}`)
    const told = run.checks[run.traceIndex]
    surprises.push(...audit(code, task.checks[run.traceIndex], run, told?.gotText ?? '', told ? told.error : run.error))
  } else {
    const { mode, check } = job.show ?? { mode: 'body' }
    const shown = (report = await java.demo(mode, job.code, check))
    const text = shown.out + (shown.error ? `${shown.error.kind}: ${shown.error.message}` : '')
    if (job.prints !== undefined && !sameScreen(text, job.prints)) surprises.push(`shows ${short(text)} and not ${short(job.prints)}`)
    surprises.push(...audit(job.code, check, shown, shown.out, shown.error))
  }
  const miss = (job.report && misses(report, job.report)) ?? (job.story === undefined ? undefined : strays(report.trace, job.story))
  if (miss) surprises.push(miss)
  return { surprises, work, events: report.trace.length, truncated: !!report.truncated, ms: performance.now() - began }
}
