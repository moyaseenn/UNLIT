/**
 * What went wrong, in Java's own words but without the parts a player never wrote:
 * package names, the class around their code, and lines that are not theirs.
 */
import type { RunError } from '../types.ts'
import { closest } from './nearby.ts'
import { liner, loose, type Program } from './source.ts'

/** One message of javac. Positions count characters of the compiled text from 0. */
export interface Diagnostic {
  severity: string
  lineNumber: number
  startPosition: number
  position: number
  endPosition: number
  message: string
}

/** `java.util.List<java.lang.Integer>` is List<Integer>, `Solution.Book` is Book. javac itself shortens names like this. */
const shorter = (text: string): string =>
  text
    .replace(/\bjava\.(?:\w+\.)*(?=[A-Z])/g, '')
    .replace(/\bSolution[.$](?:\d+)?(?=[A-Za-z])/g, '')
    .replace(/\bunlit\$\d+\(/g, 'main(')
    .replace(/ in class Solution\b/g, '')

/** javac says these before it knows any names: the text itself has no Java shape. */
const SHAPE = /expected$|^(illegal|unclosed|reached end of file|not a statement|orphaned|invalid method declaration|'\w+' without)/

/** The lines under the first one, `symbol: variable totl` and the like, by their first words. */
function notes(rows: string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const row of rows) {
    const [, what, words = ''] = /^\s*(symbol|location|required|found|reason|first|second)(?: type)?:\s*(.*)$/.exec(row) ?? []
    // The class around their code is not theirs to know.
    if (what && words !== 'class Solution') out[what] = words.trim()
  }
  return out
}

/** Where on its line an error ends, for the few that javac marks only at one letter. */
function reach(message: string, text: string, from: number, stop: number, end: number): number {
  if (/^unclosed (string|character) literal/.test(message)) return end
  const semicolon = text.indexOf(';', from)
  return message === 'not a statement' && semicolon > from && semicolon < end ? semicolon : stop
}

/**
 * A brace that closes more than the player opened ends the class around their code, and
 * javac would complain about lines they cannot see, or about nothing at all.
 */
export function extraBrace(code: string): RunError | null {
  const at = loose(code)
  if (!at?.closes) return null
  return { kind: 'Compile', message: 'class, interface, annotation type, enum, record, method or field expected', line: at.line, col: at.col, endCol: at.col + 1 }
}

/** The first error of the player's, or the first one at all. */
export function compileError(found: Diagnostic[], program: Program, code: string): RunError {
  const errors = found.filter(d => d.severity === 'error')
  const theirs = errors.find(d => program.line(d.lineNumber))
  const first = theirs ?? errors[0]
  if (!first) return { kind: 'Engine', message: 'javac stopped without a word' }

  const rows = shorter(first.message).split('\n')
  const detail = notes(rows.slice(1))
  let message = (rows[0] ?? '').replace(/;$/, '')
  if (detail.symbol) {
    message += `: ${detail.symbol}`
    const name = /([\w$]+)(?:\(.*\))?$/.exec(detail.symbol)?.[1]
    if (name) {
      detail.name = name
      const near = closest(name, code)
      if (near) detail.near = near
    }
  } else if (rows[1] && !Object.keys(detail).length) message += `: ${rows[1].trim()}`

  if (!theirs) {
    // Nothing in their lines is wrong. If javac could not even read what comes after them,
    // it is because of a brace that is never closed. Anything else is a check asking for
    // something that is not there.
    const open = SHAPE.test(message) ? loose(code) : null
    if (open) return { kind: 'Compile', message: 'reached end of file while parsing', line: code.trimEnd().split('\n').length, detail: { open: String(open.line) } }
    return { kind: 'Compile', message, ...withDetail(detail) }
  }
  if (message === 'reached end of file while parsing') {
    const open = loose(code)
    if (open && !open.closes) detail.open = String(open.line)
  }
  const { text } = program
  const { position, startPosition } = first
  const from = text.lastIndexOf('\n', position - 1) + 1
  const end = text.indexOf('\n', from) < 0 ? text.length : text.indexOf('\n', from)
  const start = startPosition >= from && startPosition < position ? startPosition : position
  const stop = reach(message, text, start, Math.min(first.endPosition, end), end)
  return {
    kind: 'Compile',
    message,
    line: program.line(liner(text)(position)) || program.line(first.lineNumber),
    col: start - from + 1,
    endCol: Math.max(stop, start + 1) - from + 1,
    ...withDetail(detail),
  }
}

const withDetail = (detail: Record<string, string>): { detail?: Record<string, string> } => (Object.keys(detail).length ? { detail } : {})

/** 'java.lang.ArithmeticException' and '/ by zero' as an error of the run. */
export function thrown(cls: string, words: string, line: number): RunError {
  const kind = cls.slice(Math.max(cls.lastIndexOf('.'), cls.lastIndexOf('$')) + 1).replace(/^\d+/, '')
  // A wrong cast ends in a long remark about modules and loaders, which no lesson has.
  const message = shorter(words.split('\n')[0] ?? '').replace(/ \([^()]* loader '\w+'\)$/, '')
  return { kind: kind === 'OutOfMemoryError' ? 'MemoryLimit' : kind, message, ...(line > 0 ? { line } : {}) }
}

/**
 * A stop that Java never saw: the library went wrong in a way it does not check, or ran out
 * of room. Every browser has words of its own for the same few things.
 */
export function trapped(error: unknown, line: number): RunError {
  const words = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  // 'unreachable' is what is left of a call through an interface when there is no object.
  const cls = /call stack|recursion/i.test(words)
    ? 'StackOverflowError'
    : /memory|too large|too many|array\.new/i.test(words)
      ? 'OutOfMemoryError'
      : /null|unreachable/i.test(words)
        ? 'NullPointerException'
        : /bounds/i.test(words)
          ? 'ArrayIndexOutOfBoundsException'
          : /cast/i.test(words)
            ? 'ClassCastException'
            : ''
  if (!cls) return { kind: 'Engine', message: words, ...(line > 0 ? { line } : {}) }
  return thrown(cls, cls === 'OutOfMemoryError' ? 'Java heap space' : '', line)
}
