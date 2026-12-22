/**
 * How the explainer builds its sentences. Every finding offers a few ways to say
 * the same thing, longest first, and the first one short enough is used. So a
 * long name or a long list never pushes a sentence over its limit.
 */
import type { Check, CheckResult, Lang, RunError, RunReport, Task } from '../types'
import type { At } from './mini/tree'

/** Most words in `say` and in `more`. */
export const SAY = 24, MORE = 30

/** One sentence, or several ways to say it, longest first. Anything unknown along the way leaves its place empty. */
export type Ways = string | (string | false | undefined)[]

export interface Finding {
  species: string
  say: Ways
  more?: Ways
  /** where the moth sits, from 1 */
  line?: number
  span?: [number, number]
  /** a small example of the right form */
  fix?: string
  /** when the line is not in the main program */
  file?: string
}

/** Everything known about one failed run. */
export interface Case {
  lang: Lang
  task: Task
  code: string
  /** the player's other files, and the ones the task brings */
  files: Record<string, string>
  report: RunReport
  /** the first night that went wrong, and what was asked of it */
  bad: CheckResult
  check: Check
  /** does the night ask for a value, and not for a sign? */
  value: boolean
  /** a program that does this job, when it is known. It proves what is wanted, and it is never told */
  answer?: string
  /** names that hang there and stand in none of the nights */
  given?: readonly string[]
}

/** A value or a piece of code inside a sentence. */
export const tick = (text: string): string => '`' + text.replaceAll('`', "'").replace(/\s*\n\s*/g, ' ') + '`'

/** What a program was at when it was stopped, with the engine's own numbers. So nobody hears of 2 million lines when there were four. */
export function endedIn({ kind, message }: RunError): string {
  if (kind === 'OutputLimit') return 'printed more than 20,000 letters'
  if (kind === 'MemoryLimit') return 'used up all the memory'
  const [, digits = '', what] = /after ([\d,]+) (lines|seconds)/.exec(message) ?? [], n = Number(digits.replaceAll(',', ''))
  if (what === 'seconds') return `was still going after ${n} seconds`
  return what ? `was still going after ${n < 1e6 ? n.toLocaleString('en-US') : `${Math.floor(n / 1e5) / 10} million`} lines` : 'went on and on'
}
/** One single step that never came back, like \`10 ** 10 ** 10\`. No loop is to blame for that. */
export const hung = ({ detail }: RunError, line: number): { say: string; more: string } | undefined =>
  detail?.step ? { say: `I was at ${line ? `line ${line}` : 'one line'} for ${detail.step} seconds, and it was still not done. So I stopped.`, more: 'One step there is far too big for me. Look for a very big number.' } : undefined

const wordsIn = (text: string): number => text.trim().split(/\s+/).length
/** The first way that is short enough, and that `clear` has nothing against. */
export function fit(ways: Ways | undefined, limit: number, clear: (sentence: string) => boolean = () => true): string | undefined {
  return (typeof ways === 'string' ? [ways] : ways ?? []).find((w): w is string => Boolean(w) && wordsIn(w as string) <= limit && clear(w as string))
}

/** Cut to a size that can be read at a glance. */
export function short(text: string, most = 26): string {
  const letters = [...text]; if (letters.length <= most) return text
  // of a row only whole things are left, because half a name looks like one that is in it
  const cut = letters.slice(0, most - 1).join(''), item = /^[[({]/.test(text) ? cut.lastIndexOf(', ') : -1
  return (item > most / 3 ? cut.slice(0, item + 2) : cut) + '…'
}

/** Printed text inside a sentence. Spaces at its ends and empty lines cannot be seen, so they are named. */
export function printed(text: string, most = 26): string {
  if (!text) return 'an empty line'
  if (!text.trim()) return text.length === 1 ? 'one space' : `${text.length} spaces`
  return tick(short(/^\s|\s$/.test(text) ? `"${text}"` : text, most))
}

/** `a` becomes `an` where the name behind it is spoken with a vowel first. Names are put in late, so no sentence can know. */
export const spoken = (text: string): string => text.replace(/\ba `(?=[aefhilmnorsx]`|(?!us[aei]|uni|one\b|eu)[aeiou]|8|1[18]\b)/gi, article => article[0] + 'n `')

export const plural = (n: number, one: string, many = one + 's'): string => `${n} ${n === 1 ? one : many}`
export const rowsOf = (code: string): string[] => code.split('\n')
/** first letter small or tall, for putting two half sentences together */
export const tall = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)
/** The source of a stretch of code, on one line. */
export function source(code: string, at: At): string {
  const first = rowsOf(code)[at.line - 1] ?? ''
  return at.endLine === at.line ? first.slice(at.col - 1, at.end - 1) : first.slice(at.col - 1).trim() + ' …'
}
