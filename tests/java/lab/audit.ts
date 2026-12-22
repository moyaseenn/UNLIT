/** Things that must hold for the story of any Java program at all, whatever it does. */
import type { Check, RunError, RunReport, TraceEvent, Val } from '../../../src/engine/types.ts'

type Story = Pick<RunReport, 'trace' | 'truncated'>

/** 4000 events, what one call adds to them at most, the text that ends the story, and an error. */
const MOST = 4100
const LONGEST = 120

/** Rows with something on them that Java can run. */
const rowsOf = (code: string): string[] =>
  code.replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' ')).split(/\r\n|\r|\n/).map(row => row.replace(/\/\/.*/, '').trim())

export const screenOf = (trace: TraceEvent[]): string => trace.map(event => (event.k === 'out' ? event.s : '')).join('')

function valueTrouble({ r, xs = [], kv = [], n }: Val): string | undefined {
  if (r.length > LONGEST) return `a value of ${r.length} characters`
  if (xs.length > 16 || kv.length > 12) return `too many parts: ${r}`
  if (n !== undefined && n <= Math.max(xs.length, kv.length)) return `${r} has ${n} parts and shows ${xs.length || kv.length}`
  for (const part of [...xs, ...kv.map(([, val]) => val)]) {
    const trouble = valueTrouble(part)
    if (trouble) return trouble
  }
  return undefined
}

/** Follows the story as the stage does, and returns what no stage could play. `around` is the code of the check. */
function playTrouble(code: string, around: string, trace: TraceEvent[], finished: boolean): string | undefined {
  const rows = rowsOf(code)
  /** the names on show, one map for every open call */
  const shown = [new Map<string, Val>()]
  /** what a line that only prints a name must show next */
  let promise: string | undefined
  for (const [at, event] of trace.entries()) {
    const where = `event ${at}, ${JSON.stringify(event).slice(0, 120)}`
    // An error may point at the place where something is missing, and a file can end in an empty line.
    if (event.k === 'err' ? (event.l ?? 1) > rows.length : 'l' in event && !rows[event.l - 1]) return `${where}: nothing stands on that line`
    if (promise !== undefined && event.k === 'out') {
      if (!event.s.startsWith(promise)) return `${where}: the name shown as ${promise} was to be printed`
    }
    promise = undefined
    if (event.k === 'call') {
      if (event.d !== shown.length) return `${where}: called at depth ${shown.length - 1}`
      shown.push(new Map(event.args))
    } else if (event.k === 'ret') {
      if (event.d !== shown.length - 1 || !event.d) return `${where}: comes back at depth ${shown.length - 1}`
      shown.pop()
    } else if (event.k === 'line' || event.k === 'test') {
      if (event.d !== shown.length - 1) return `${where}: happens at depth ${shown.length - 1}`
      const name = event.k === 'line' ? rows[event.l - 1]?.match(/^System\.out\.println\((\w+)\);$/)?.[1] : undefined
      const val = name === undefined ? undefined : shown[event.d]?.get(name)
      if (val && 'int bool float str'.includes(val.t) && val.r.length < 60) promise = val.t === 'str' ? JSON.parse(val.r) : val.r
    } else if (event.k === 'set') {
      const names = shown[event.d]
      if (!names) return `${where}: no such depth`
      if (event.n !== 'this' && !new RegExp(`\\b${event.n}\\b`).test(`${code} ${around}`)) return `${where}: there is no such name`
      names.set(event.n, event.v)
    } else if (event.k === 'del' && !shown[event.d]?.delete(event.n)) return `${where}: that name was not on show`
    for (const val of 'v' in event ? [event.v] : event.k === 'call' ? event.args.map(([, v]) => v) : []) {
      const trouble = valueTrouble(val)
      if (trouble) return `${where}: ${trouble}`
    }
  }
  return finished && shown.length > 1 ? `ends inside ${shown.length - 1} calls` : undefined
}

/** `out` and `error` are what the run without a story gave. */
export function audit(code: string, check: Check | undefined, { trace, truncated }: Story, out: string, error?: RunError): string[] {
  const found: string[] = []
  if (error?.kind === 'Engine') found.push(`engine trouble: ${error.message}`)
  if (trace.length > MOST) found.push(`${trace.length} events`)
  const trouble = playTrouble(code, `${check?.setup} ${check?.call}`, trace, !error && !truncated)
  if (trouble) found.push(trouble)
  const last = trace.at(-1)
  if (error) {
    const same = last?.k === 'err' && last.kind === error.kind && last.l === error.line && last.msg === error.message
    if (!same) found.push(`the story ends with ${JSON.stringify(last)}, the run with ${JSON.stringify(error)}`)
  } else if (last?.k === 'err') found.push(`the story ends with an error that the run did not have: ${last.msg}`)
  const screen = screenOf(trace)
  // A report leaves out the line break at the very end.
  if (truncated ? !`${out}\n`.startsWith(screen.slice(0, out.length)) : screen !== out && screen !== `${out}\n`) {
    found.push(`the story shows ${JSON.stringify(screen.slice(0, 200))}, the run ${JSON.stringify(out.slice(0, 200))}`)
  }
  return found
}
