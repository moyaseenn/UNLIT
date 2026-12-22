/** The game's own Python, as Comma needs it: one program, one run, what came out. */
import type { Check, DemoReport, TraceEvent } from '../engine/types'
import type { Ran, Run, Runner, Step } from './types'

/** Names set first (`crates = [3, 7]; last = 5`) go before the program, a call (`fare(10)`) goes after it. */
export const asCheck = (run: Run): Check => (/^\s*\w+\s*=(?!=)/.test(run) ? { setup: run.split(/;\s*/).join('\n') } : { call: run })

function toStep(event: TraceEvent, line: number): Step[] {
  switch (event.k) {
    case 'set': return [{ line, kind: 'holds', name: event.n, is: event.v.r }]
    case 'test': return [{ line: event.l, kind: 'asks', is: event.yes ? 'yes' : 'no' }]
    case 'ret': return [{ line, kind: 'gives', is: event.v.r }]
    default: return []
  }
}

export function toRan({ out, error, trace }: DemoReport): Ran {
  let line = 0
  const steps = trace.flatMap(event => {
    if (event.k === 'line') line = event.l
    return toStep(event, line)
  })
  return { out: out.trimEnd(), ...(error ? { error: error.kind } : {}), steps }
}

export const runnerOf = (demo: (code: string, check: Check) => Promise<DemoReport>): Runner => ({
  run: async (code, run) => toRan(await demo(code, asCheck(run))),
})
