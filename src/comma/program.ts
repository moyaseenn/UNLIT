/** Two small questions about programs: where do two of them differ, and what happens on the way? */
import type { Ran, Step } from './types'

/** The lines of a wrong program that make it wrong. Where a line is missing, its neighbors count. */
export function wrongLines(code: string, right: string): number[] {
  const mine = code.split('\n'), good = right.split('\n')
  let top = 0, end = 0
  while (top < mine.length && mine[top] === good[top]) top++
  while (end < mine.length - top && end < good.length - top && mine.at(-1 - end) === good.at(-1 - end)) end++
  const between = mine.slice(top, mine.length - end).map((_, i) => top + i + 1)
  return between.length ? between : [top, top + 1].filter(line => line >= 1 && line <= mine.length)
}

/** The steps worth a question, from the start: every name that changes, every yes or no, everything handed back. */
export const stepsOf = ({ steps }: Ran, most = 5): Step[] => steps.slice(0, most)
