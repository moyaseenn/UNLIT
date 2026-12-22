/**
 * Dials: values in a running program that the player can turn. They are written
 * in the code as {{6|1..9}}, {{0.5|0..1|0.1}} or {{"tea"|"tea","salt","rope"}}:
 * where it starts, then where it can go.
 */
import type { Hole } from './editor'

export interface Dial {
  /** as written in the program */
  start: string
  options: string[]
}

const MARK = /\{\{(.+?)\}\}/g

export function dialsOf(code: string): Dial[] {
  return [...code.matchAll(MARK)].map(m => {
    const [start = '', range = '', step] = m[1]!.split('|')
    const span = /^(-?\d+(?:\.\d+)?)\.\.(-?\d+(?:\.\d+)?)$/.exec(range)
    if (!span) return { start, options: range.match(/"[^"]*"|[^,]+/g) ?? [start] }
    const by = Number(step ?? 1)
    const places = (step?.split('.')[1] ?? '').length
    const options: string[] = []
    for (let v = Number(span[1]); v <= Number(span[2]) + 1e-9; v += by) options.push(places ? v.toFixed(places) : String(Math.round(v)))
    return { start, options }
  })
}

/** The program with these values in it. */
export function fill(code: string, values: readonly string[]): string {
  let i = 0
  return code.replace(MARK, () => values[i++] ?? '')
}

/** Where each dial stands once the values are in: 1-based line, columns. */
export function spotsOf(code: string, values: readonly string[]): { line: number; c0: number; c1: number }[] {
  const out: { line: number; c0: number; c1: number }[] = []
  let i = 0
  code.split('\n').forEach((text, n) => {
    let shift = 0
    for (const m of text.matchAll(MARK)) {
      const v = values[i++] ?? ''
      const c0 = m.index + shift
      out.push({ line: n + 1, c0, c1: c0 + v.length })
      shift += v.length - m[0].length
    }
  })
  return out
}

/** The dials as gaps in the program, each as wide as its longest word, so nothing beside it moves. at: which word each one shows, on: the one under the hand, -1 for none. */
export function rollers(code: string, at: readonly number[], on = -1): Hole[] {
  const dials = dialsOf(code)
  return spotsOf(code, dials.map((d, i) => d.options[at[i]!]!)).map((s, i) => ({ ...s, wide: Math.max(...dials[i]!.options.map(x => x.length)), dial: { at: at[i]!, of: dials[i]!.options.length, on: i === on } }))
}
/** which word each dial shows in the beginning */
export const starts = (code: string): number[] => dialsOf(code).map(d => Math.max(0, d.options.indexOf(d.start)))

/** Every combination, the first dial turning slowest. */
export function settings(dials: readonly Dial[]): string[][] {
  return dials.reduce<string[][]>((all, d) => all.flatMap(a => d.options.map(o => [...a, o])), [[]])
}
