/**
 * Turns a failed run into something a beginner can act on, and names the moth
 * that sits on it.
 *
 *   1. The program stopped: the errors of its language, in words about that line.
 *   2. It ran and said the wrong thing: the program is rehearsed, and if a single
 *      small change makes every night right, that slip is told with its real values.
 *   3. No such change exists: what came out is laid beside what was needed, and
 *      only what the two of them prove is said.
 *
 * Nothing here is ever a guess. When the cause is not known, Glim says what the
 * values were, what came out and what was needed.
 */
import type { Lang, RunError, RunReport, Task } from '../types'
import { compareText, compareValue, type Compare } from './compare'
import { typed } from './evidence'
import { partsAt, rehearse, type Rehearsal } from './mini/slips'
import { PLAIN } from './moths'
import { pythonError } from './python-errors'
import { ruleFinding } from './rules'
import { fit, MORE, rowsOf, SAY, type Case, type Finding, type Ways } from './say'
import { shapeFinding } from './shape'
import { slipFinding } from './slip-words'

export { MOTHS, mothOf, streetMoth, type Moth } from './moths'
export type { Compare, Mark } from './compare'

export interface Question {
  task: Task
  code: string
  report: RunReport
  lang: Lang
  /** the programs of the tries before this one, oldest first */
  history?: string[]
  /** the player's other files */
  files?: Record<string, string>
}

export interface Explanation {
  /** id of a species in moths.ts */
  species: string
  /** Glim's words, at most 24 */
  say: string
  /** one more sentence or two for those who ask, at most 30 words */
  more?: string
  /** where the moth sits, from 1 */
  line?: number
  /** the first column and the one after the last, from 1 */
  span?: [number, number]
  /** a small example of the right form, never the answer */
  fix?: string
  /** what came out beside what was needed */
  compare?: Compare
  /** the file the line is in, when it is not the main program */
  file?: string
}

export function explain({ task, code, report, lang, history = [], files = {} }: Question): Explanation {
  const bad = report.checks.find(c => !c.ok), all = { ...task.files, ...files }
  const finding = report.error ? stopped(report.error, lang, code, all)
    : bad ? wrong({ lang, task, code, files: all, report, bad, check: task.checks[bad.index] ?? {}, value: task.mode === 'function' })
    : report.rule ? ruleFinding(task, report.rule)
    : { species: PLAIN.id, say: 'Every night came out right. There is nothing here to fix.' }
  const shown = bad && !bad.error && !report.error && task.mode !== 'git'
  return {
    ...written(finding, history.at(-1) === code ? 'Not one letter has changed since the last try, so nothing else could come out.' : finding.more),
    ...(shown && { compare: task.mode === 'function' ? compareValue(bad.gotText, bad.wantText) : compareText(bad.gotText, bad.wantText) }),
  }
}

/** Picks the words that fit, and leaves out whatever is not known. */
function written(f: Finding, extra: Ways | undefined): Explanation {
  const more = fit(extra, MORE)
  return {
    species: f.species, say: fit(f.say, SAY) ?? 'I did what the lines say, and what came out is not what was needed.',
    ...(more && { more }), ...(f.line && { line: f.line }), ...(f.line && f.span && { span: f.span }), ...(f.fix && { fix: f.fix }), ...(f.file && { file: f.file }),
  }
}

/** Trouble that is not the player's. */
const OURS: Record<string, Finding> = {
  Stopped: { species: PLAIN.id, say: 'You stopped me in the middle, so nothing is settled yet.', more: 'Run it again when you are ready.' },
  Engine: { species: PLAIN.id, say: 'Something broke on my side. It was not your code.', more: 'Run it once more. If it breaks again, load the page again. Nothing you wrote is lost.' },
}

function stopped(error: RunError, lang: Lang, code: string, files: Record<string, string>, parts: string[] = [], replies: string[] = []): Finding {
  const ours = OURS[error.kind], text = error.file ? files[error.file] ?? '' : code
  if (ours) return ours
  if (lang === 'python') return pythonError({ error, code, rows: rowsOf(text), line: error.line ?? 0, parts, typed: replies })
  return { species: PLAIN.id, say: 'I stopped before the end.' }
}

function wrong(c: Case): Finding {
  const { bad } = c, rehearsal = rehearse(c.lang, c.code, c.task, c.report, c.files)
  if (bad.error) return withCause(stopped(bad.error, c.lang, c.code, c.files, rehearsal && bad.error.line ? partsAt(rehearsal, bad.error, bad.index) : [], typed(c.check)), c, rehearsal)
  return rehearsal?.slip ? slipFinding(c, rehearsal, rehearsal.slip) : shapeFinding(c, rehearsal)
}

/** The error says where it stopped. When the line that led there is proved as well, it is the second thing to say. */
function withCause(f: Finding, c: Case, rehearsal: Rehearsal | undefined): Finding {
  if (!rehearsal?.slip) return f
  const cause = slipFinding(c, rehearsal, rehearsal.slip), say = fit(cause.say, SAY)
  if (!say || cause.line === f.line) return f
  // An error in the night's own call has no line to sit on. The cause has one.
  return f.line ? { ...f, more: [say, ...[f.more ?? []].flat()] } : cause
}
