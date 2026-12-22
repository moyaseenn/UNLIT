/**
 * Reads the seed files: small programs written by hand, one stem per blank-line
 * block, with short marked lines around the code that say how it can be played.
 *
 *   @@ 65-loops          the lesson the stems below belong to
 *   : Add up the crates. the job, one short line, for mend, order and hunt
 *   < a = 1 || a = 2     what is there before the program runs, one per check
 *   <+ class Node:       a line of what is there every time, above the rest
 *   > f(3) || f(0)       calls that use the program's functions, one per check
 *   = why                why the right answer is right (the answer itself is run)
 *   = M  fare.py :: why  for Git: which piece of the last reply is the right answer
 *   ? 12\n4 :: why       a wrong answer for guess, written out
 *   ~3 code :: why :: moth: slip
 *                        line 3 as someone might misread or mistype it. With a
 *                        why it becomes a wrong answer for guess, with a slip it
 *                        becomes a hunt. A leading > or < moves the line one step
 *                        in or out, and nothing after it keeps the line's text.
 *   _3 w : x ; y ; z     a hole in line 3 where w stands, and fills that fail.
 *                        " && 4 n : x ; y" adds a second hole.
 *   & code               a line that belongs to some other program, for order
 *   ! no order           switches: no order, no step
 *
 * Everything else is code. In givens and answers \n is a line break, and \\n is
 * the two characters \n inside a text. Two short forms keep streams readable:
 * "<i 4 | red" is two typed replies, and "<f notes.txt Hi\nJo" is a file with
 * two lines.
 *
 * Git: the given line is a sentence about how the folder starts, "! exercise="
 * names the engine's folder and goals, and an answer that starts with a space
 * stands in "double quotes".
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export interface Trick {
  line: number
  text: string
  why?: string
  moth?: string
  slip?: string
}
export interface Spot {
  line: number
  fit: string
  near: string[]
}
export interface Seed {
  lesson: string
  /** file:line, for messages */
  at: string
  job: string
  code: string
  given: string[]
  calls: string[]
  why: string
  /** Git: the right answer, a piece of the last reply */
  says: string
  wrong: { text: string; why: string }[]
  tricks: Trick[]
  mends: Spot[][]
  extra?: string
  no: Set<string>
  more: Record<string, string>
}

// \n is a line break between givens; \\n stays \n, for a line break inside a text.
const breaks = (s: string) => s.replace(/\\?\\n/g, m => (m.length > 2 ? '\\n' : '\n'))
const step = '    '
/** Git's lists start with a space, which quotes keep in sight. */
const answerOf = (s: string) => breaks(s.replace(/^"(.*)"$/, '$1'))

function givens(line: string): string[] {
  if (line.startsWith('<i')) {
    return line.slice(2).split('||').map(alt =>
      ['# Scripted input', ...alt.trim().split(' | ').map(r => JSON.stringify(r === '""' ? '' : r))].join('\n'))
  }
  if (line.startsWith('<f')) {
    return line.slice(2).split('||').map(alt => {
      const [names, ...rest] = alt.trim().split(' ')
      const [from, to] = names!.split('>')
      const text = rest.join(' ')
      return [`# Memory file ${from}`, JSON.stringify(text === '""' ? '' : breaks(text)), ...(to ? [`# Save ${to}`] : [])].join('\n')
    })
  }
  return line.slice(1).split(' || ').map(s => breaks(s.trim()))
}

function indentOf(line: string): string {
  return line.slice(0, line.length - line.trimStart().length)
}

function parseSeeds(text: string, file: string): Seed[] {
  const out: Seed[] = []
  let lesson = ''
  let now: Seed | null = null
  let code: string[] = []
  let shared: string[] = []
  const pending: ((s: Seed, lines: string[]) => void)[] = []

  const finish = () => {
    if (now) {
      const seed = now
      seed.code = code.join('\n')
      if (shared.length) seed.given = (seed.given.length ? seed.given : ['']).map(g => [...shared, ...(g ? [g] : [])].join('\n'))
      for (const f of pending) f(seed, code)
      out.push(seed)
    }
    now = null
    code = []
    shared = []
    pending.length = 0
  }

  text.split('\n').forEach((raw, i) => {
    const at = `${file}:${i + 1}`
    const bad = (what: string): never => {
      throw new Error(`${at} ${what}: ${raw}`)
    }
    if (!raw.trim()) return finish()
    if (raw.startsWith('@@ ')) {
      finish()
      lesson = raw.slice(3).trim()
      return
    }
    now ??= { lesson, at, job: '', code: '', given: [], calls: [], why: '', says: '', wrong: [], tricks: [], mends: [], no: new Set(), more: {} }
    const seed = now
    const body = raw.slice(1).trim()
    switch (raw[0]) {
      case ':': seed.job = body; return
      case '<':
        if (raw.startsWith('<+ ')) shared.push(raw.slice(3))
        else seed.given = givens(raw)
        return
      case '>': seed.calls = raw.slice(1).split(' || ').map(s => breaks(s.trim())); return
      case '=': {
        const [says, why] = body.split(' :: ')
        seed.why = why ?? body
        if (why) seed.says = answerOf(says!)
        return
      }
      case '?': {
        const [answer, why] = body.split(' :: ')
        if (!why) bad('needs a reason')
        seed.wrong.push({ text: lesson.startsWith('git-') ? answerOf(answer!) : breaks(answer!), why: why! })
        return
      }
      case '&': seed.extra = raw.slice(2); return
      case '!':
        for (const word of body.split(', ')) {
          if (word.startsWith('no ')) seed.no.add(word.slice(3))
          else if (word.includes('=')) seed.more[word.split('=')[0]!] = word.slice(word.indexOf('=') + 1)
          else bad('unknown switch')
        }
        return
      case '~': {
        const [, n, rest] = /^~(\d+)(.*)$/.exec(raw) ?? bad('cannot read')
        // Two marks in a row leave the why out: "~3 code :: :: moth: slip".
        const [change, why, slip] = rest!.split(/ ::(?= |$)/).map(s => s.trim())
        pending.push((s, lines) => {
          const old = lines[Number(n) - 1] ?? bad('no such line')
          const move = /^[<>](?=$|\s)/.exec(change!)?.[0]
          const words = (move ? change!.slice(1).trim() : change!) || old.trim()
          const pad = indentOf(old)
          const text = (move === '>' ? pad + step : move === '<' ? pad.slice(step.length) : pad) + words
          const [, moth, said] = /^(\w+): (.*)$/.exec(slip ?? '') ?? []
          if (slip && !said) bad('a slip starts with its moth')
          s.tricks.push({ line: Number(n), text, ...(why ? { why } : {}), ...(said ? { moth, slip: said } : {}) })
        })
        return
      }
      case '_': {
        // The number tells a second hole from the "and" of Java.
        const spots = raw.slice(1).split(/ && (?=\d+ [^-+*/%<>=!&|])/).map(part => {
          const [, line, fit, near] = /^\s*(\d+) (.*?) : (.*)$/.exec(part) ?? bad('cannot read')
          return { line: Number(line), fit: fit!, near: near!.split(' ; ').map(s => s.trim()) }
        })
        seed.mends.push(spots)
        return
      }
    }
    code.push(raw)
  })
  finish()
  return out
}

/** Every seed file, in name order; the build sorts lessons by the deck. */
export function readSeeds(dir: string): Seed[] {
  return readdirSync(dir).filter(f => f.endsWith('.txt')).sort()
    .flatMap(f => parseSeeds(readFileSync(join(dir, f), 'utf8'), f))
}
