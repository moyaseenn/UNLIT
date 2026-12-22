/**
 * library.txt as programs. Every line of it is one check, and a few dozen lines share a
 * program, so that the compiler has to run only once for all of them.
 */
import { readFileSync } from 'node:fs'
import type { Job } from './lab/judge.ts'

interface Line {
  /** statements that run first */
  first: string
  expression: string
  want: string
}

/** Lines to a program: enough to save time, and few enough to find the one that is wrong. */
const TOGETHER = 25

function linesOf(block: string): Line[] {
  const lines: Line[] = []
  let begun = ''
  // The result of a text block has line breaks too. An empty line ends it.
  let long: Line | undefined
  for (const row of block.split('\n')) {
    if (long) {
      if (row) long.want += `\n${row}`
      else long = undefined
      continue
    }
    const at = row.lastIndexOf(' -> ')
    if (at < 0) {
      if (row || begun) begun += `${row}\n`
      continue
    }
    const [expression = '', first] = (begun + row.slice(0, at)).split(' ;; ').reverse()
    const line = { first: first === undefined ? '' : first + (first.endsWith('}') ? '' : ';'), expression, want: row.slice(at + 4) }
    lines.push(line)
    if (begun.includes('"""')) long = line
    begun = ''
  }
  return lines
}

function* programs(): Generator<Job> {
  const [, ...blocks] = readFileSync(new URL('./library.txt', import.meta.url), 'utf8').split(/^=== /m)
  for (const block of blocks) {
    const name = block.slice(0, block.indexOf('\n'))
    const lines = linesOf(block.slice(name.length + 1))
    for (let at = 0; at < lines.length; at += TOGETHER) {
      const some = lines.slice(at, at + TOGETHER)
      const id = `${name} ${at + 1} to ${at + some.length}`
      // What is thrown is caught here, as a player would: a stop that no catch can see would show.
      const code = some.map(({ first, expression }, i) => `static void line${i}() {\ntry { ${first} System.out.print(${expression}); } catch (Throwable t) { System.out.print("!" + t); }\n}`).join('\n')
      const checks = some.map(({ expression, want }, i) => ({ call: `line${i}();`, want, label: expression }))
      yield { id, kind: `library.txt (${lines.length} lines on ${name})`, code, task: { id, mode: 'members', checks }, passes: true }
    }
  }
}

export const libraryJobs: Job[] = [...programs()]
