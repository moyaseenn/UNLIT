/**
 * The roads a program did not take. "I walk one road only, the other one stays dark": then the other one has to be dark on the sign as well. Which lines
 * that are can be read off the run: a body that nobody stepped into, and the word in front of it when nobody asked it either.
 */
import type { TraceEvent } from '../engine/types'

/** The lines that stay dark, from 1. Only where a program has a fork in it: everywhere else everything was walked. */
export function unwalked(code: string, trace: readonly TraceEvent[]): number[] {
  const rows = code.split('\n'), been = new Set(trace.flatMap(e => (e.k === 'line' && !e.file ? [e.l] : []))), edge = (r: string): number => r.search(/\S/), dark = new Set<number>()
  rows.forEach((r, i) => {
    const word = /^\s*(?:}\s*)?(if|else|elif|for|while)\b/.exec(r)?.[1]
    if (!word || !been.size) return
    const under = rows.slice(i + 1), end = under.findIndex(x => x.trim() && edge(x) <= edge(r)), body = under.slice(0, end < 0 ? undefined : end).flatMap((x, k) => (x.trim() ? [i + 2 + k] : []))
    if (!body.length || body.some(n => been.has(n))) return
    for (const n of body) dark.add(n)
    // `else` asks nothing, so it goes with its road. Any other word stays light when it was asked, also when the answer was no.
    if (!been.has(i + 1)) dark.add(i + 1)
  })
  return [...dark].sort((a, b) => a - b)
}
