/**
 * The roads a program did not take. "I walk one road only, the other one stays dark": then the other one has to be dark on the sign as well. Which lines
 * that are can be read off the run: a body that nobody stepped into, and the word in front of it when nobody asked it either.
 */
import type { TraceEvent } from '../engine/types'
import type { Editor } from './editor'

/** The lines that stay dark, from 1. Only where a program has a fork in it: everywhere else everything was walked. */
export function unwalked(code: string, trace: readonly TraceEvent[]): number[] {
  const rows = code.split('\n'), been = new Set(trace.flatMap(e => (e.k === 'line' && !e.file ? [e.l] : []))), edge = (r: string): number => r.search(/\S/), dark = new Set<number>()
  rows.forEach((r, i) => {
    if (!been.size || !FORK.test(r)) return
    const under = rows.slice(i + 1), end = under.findIndex(x => x.trim() && edge(x) <= edge(r)), body = under.slice(0, end < 0 ? undefined : end).flatMap((x, k) => (x.trim() ? [i + 2 + k] : []))
    if (!body.length || body.some(n => been.has(n))) return
    for (const n of body) dark.add(n)
    // `else` asks nothing, so it goes with its road. Any other word stays light when it was asked, also when the answer was no.
    if (!been.has(i + 1)) dark.add(i + 1)
  })
  return [...dark].sort((a, b) => a - b)
}
const FORK = /^\s*(?:}\s*)?(?:if|else|elif|for|while)\b/
/** Is there a road in it that somebody could miss? */
export const forks = (code: string): boolean => code.split('\n').some(r => FORK.test(r))

const DARK = 3, STEP = 45
/** The light on the lines goes from one road over to the other: in three small steps, because no light goes out all at once. */
export class Roads {
  /** how dark each line is, 0 to 3 */
  private now = new Map<number, number>()
  private goal: readonly number[] = []
  private timer = 0
  constructor(private editor: Editor) {}

  to(lines: readonly number[]): void {
    this.goal = lines
    if (!this.timer) this.step()
  }
  /** The program was written anew. Its lines are as dark as before until somebody has walked it again. */
  again(): void {
    this.editor.mark([...this.now].map(([line, how]) => ({ line, class: how < DARK ? `l-dim d${how}` : 'l-dim' })))
  }
  /** Nobody comes back to it: all of it at once. */
  stop(): void {
    clearTimeout(this.timer)
    this.timer = 0
  }
  private step = (): void => {
    let on = false
    for (const n of new Set([...this.now.keys(), ...this.goal])) {
      const is = this.now.get(n) ?? 0, to = this.goal.includes(n) ? DARK : 0
      if (is === to) continue
      on = true
      if (is + Math.sign(to - is)) this.now.set(n, is + Math.sign(to - is))
      else this.now.delete(n)
    }
    if (on) this.again()
    this.timer = on ? window.setTimeout(this.step, STEP) : 0
  }
}
