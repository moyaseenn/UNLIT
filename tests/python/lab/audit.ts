/** Things that must hold for the story of any program at all, whatever it does. */
import type { DemoReport, RunReport, Submission, Task, TraceEvent } from '../../../src/engine/types'

/** A fault planted for the player to find: a line that must be reached with these values. */
export interface Watch { file: string; line: number; name: string; value: string; when: Record<string, string> }

const MAIN = 'flight.py'
/** 4000 steps and 4000 details, the text that ends the story, and an error. */
const MOST = 8002

const screenOf = (trace: TraceEvent[]) =>
  trace.map(event => event.k === 'out' || event.k === 'ask' ? event.s : '').join('')

/** The function called, when the whole text is one call and so the last value given back is its value. */
function onlyCall(text: string): string | undefined {
  const [start = '', name] = text.match(/^(\w+)\(/) ?? []
  let open = 1
  for (let at = start.length; at < text.length; at++) {
    if ('([{'.includes(text[at] ?? '')) open++
    if (')]}'.includes(text[at] ?? '')) open--
    if (!open) return at === text.length - 1 ? name : undefined
  }
  return undefined
}

/** Follows a story the way the stage does. After each event: the names on show at every depth, and the file played there. */
function* follow(trace: TraceEvent[]) {
  const levels = [{ file: MAIN, shown: new Map<string, string>() }]
  for (const event of trace) {
    if ('d' in event) {
      if (event.k === 'call') levels[event.d] = { file: event.file ?? MAIN, shown: new Map(event.args.map(([name, val]) => [name, val.r])) }
      const level = levels[event.d]
      if (event.k === 'line' && level) level.file = event.file ?? MAIN
      if (event.k === 'set') level?.shown.set(event.n, event.v.r)
      if (event.k === 'del') level?.shown.delete(event.n)
    }
    yield { event, levels }
  }
}

/** Every event must belong to the innermost function still running, once those an error ended are gone. */
function depthTrouble(trace: TraceEvent[]): string | undefined {
  let depth = 0
  for (const [at, event] of trace.entries()) {
    if (!('d' in event)) continue
    const where = `event ${at} (${JSON.stringify(event).slice(0, 90)}) at depth ${event.d}, in a function at depth ${depth}`
    if (event.k === 'call') {
      if (event.d > depth + 1 || event.d < 1) return where
      depth = event.d
    } else if (event.k === 'ret') {
      if (event.d !== depth) return where
      depth--
    } else if (event.d > depth) {
      return where
    } else if (event.k !== 'set' && event.k !== 'del') {
      depth = event.d
    }
  }
  return undefined
}

/** `read` and `calc` must stand where they say, and a name must be read with the value it was last shown with. */
function detailTrouble(trace: TraceEvent[], files: Record<string, string>): string | undefined {
  const rows = Object.fromEntries(Object.entries(files).map(([name, text]) => [name, text.split(/\r\n|\r|\n/)]))
  for (const { event, levels } of follow(trace)) {
    if (event.k !== 'read' && event.k !== 'calc') continue
    const text = rows[levels[event.d]?.file ?? '']?.[event.l - 1]?.slice(event.c0, event.c1) ?? ''
    const what = `${event.k} of ${JSON.stringify(text)} in line ${event.l} as ${event.v.r}`
    if (text.length !== event.c1 - event.c0 || !text.trim()) return `${what}: there is no such place`
    if (event.k === 'calc') continue
    if (text !== event.n) return `${what}: the name should be ${event.n}`
    const shown = levels.slice(0, event.d + 1).findLast(level => level.shown.has(event.n))?.shown.get(event.n)
    if (shown !== event.v.r) return `${what}: last shown as ${shown}`
  }
  return undefined
}

function common(trace: TraceEvent[], sub: Submission, task?: Task): string[] {
  const long = JSON.stringify(trace).match(/"r":"(?:[^"\\]|\\.){400,}/)
  return [
    depthTrouble(trace),
    detailTrouble(trace, { ...task?.files, ...sub.files, [MAIN]: sub.code }),
    trace.length > MOST ? `${trace.length} events` : undefined,
    long ? 'a value of more than 120 characters' : undefined,
  ].filter(words => words !== undefined)
}

export function auditRun(task: Task, sub: Submission, report: RunReport): string[] {
  const { trace, traceIndex } = report
  const found = common(trace, sub, task)
  for (const error of [report.error, ...report.checks.map(check => check.error)]) {
    if (error?.kind === 'Engine') found.push(error.message)
  }
  const check = report.checks[traceIndex]
  if (!check) return trace.length === 1 && trace[0]?.k === 'err' ? found : [...found, 'no check, and yet a story']
  const last = trace.at(-1)
  if (check.error) {
    const same = last?.k === 'err' && last.kind === check.error.kind && last.l === check.error.line && last.msg === check.error.message
    if (!same) found.push(`ends with ${JSON.stringify(last)} and not with ${JSON.stringify(check.error)}`)
  } else if (last?.k === 'err') {
    found.push(`ends with an error the run did not have: ${last.msg}`)
  }
  if (report.truncated) return found
  const screen = screenOf(trace), wanted = task.mode === 'function' ? check.printed ?? '' : check.gotText
  if (screen.replace(/\n$/, '') !== wanted.replace(/\n$/, '')) found.push(`the story shows ${JSON.stringify(screen)}, the run ${JSON.stringify(wanted)}`)
  const back = trace.findLast(event => event.k === 'ret' && event.d === 1)
  const called = onlyCall(task.checks[traceIndex]?.call ?? '')
  if (!check.error && check.gotText.length < 100 && back?.k === 'ret' && back.fn === called && back.v.r !== check.gotText) {
    found.push(`the story gives back ${back.v.r}, the run ${check.gotText}`)
  }
  return found
}

export function auditDemo(code: string, report: DemoReport): string[] {
  const found = common(report.trace, { code })
  const last = report.trace.at(-1)
  if (report.error ? last?.k !== 'err' || last.kind !== report.error.kind : last?.k === 'err') {
    found.push(`the story ends with ${JSON.stringify(last)}, the run with ${JSON.stringify(report.error)}`)
  }
  if (!report.truncated && screenOf(report.trace) !== report.out) {
    found.push(`the story shows ${JSON.stringify(screenOf(report.trace))}, the run ${JSON.stringify(report.out)}`)
  }
  return found
}

export function auditWatch({ file, line, name, value, when }: Watch, { trace }: RunReport): string[] {
  const wanted = Object.entries({ ...when, [name]: value })
  for (const { event, levels } of follow(trace)) {
    if (event.k !== 'line' || event.l !== line || (event.file ?? MAIN) !== file) continue
    if (wanted.every(([name, text]) => levels[event.d]?.shown.get(name) === text)) return []
  }
  return [`line ${line} of ${file} is never reached with ${JSON.stringify(Object.fromEntries(wanted))}`]
}
