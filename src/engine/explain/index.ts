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
 * Git has no wrong values, only refused lines and things that are not so yet, so
 * it has two small tables of its own.
 *
 * Nothing here is ever a guess. When the cause is not known, Glim says what the
 * values were, what came out and what was needed.
 */
import type { Lang, RunError, RunReport, Task } from '../types'
import { compareText, compareValue, type Compare } from './compare'
import { settings, typed } from './evidence'
import { gitError } from './git-errors'
import { goalFinding } from './git-goals'
import { javaError } from './java-errors'
import { known, type Known } from './known'
import { culprit, rehearse, type Culprit, type Rehearsal } from './mini/slips'
import { PLAIN } from './moths'
import { pythonError } from './python-errors'
import { ruleFinding } from './rules'
import { fit, MORE, rowsOf, SAY, source, spoken, tick, type Case, type Finding, type Ways } from './say'
import { before, forgotten, halfAsked, idleLine, shapeFinding } from './shape'
import { onceMore, slipFinding } from './slip-words'

export { MOTHS, mothOf, streetMoth, type Moth } from './moths'
export type { Compare, Mark } from './compare'
export { known, type Known } from './known'

export interface Question {
  task: Task
  code: string
  report: RunReport
  lang: Lang
  /** the programs of the tries before this one, oldest first */
  history?: string[]
  /** the player's other files */
  files?: Record<string, string>
  /** names that hang there tonight and stand in none of the job's own nights */
  given?: readonly string[]
  /** a program that does this job. It is never told, it only shows what kind of thing is wanted here */
  answer?: string
  /** does a sentence only use what the game has shown by now? (content/taught.ts) Of several ways to say it the first of those is taken */
  clear?: (sentence: string) => boolean
  /** the mistakes this house knows by heart, each with a sentence of its own */
  known?: readonly Known[]
}

export interface Explanation {
  /** id of a species in moths.ts */
  species: string
  /** Glim's words, at most 24 */
  say: string
  /** what slipped, told in the house's own story, when it is a mistake the house knows. At most 24 words */
  story?: string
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

/** What these say is the cause, and there is no second one. */
const PROVED = new Set(['shouter', 'silent-bell', 'name-tag', 'dead-end', 'dropped-result', 'half-quote', 'paper-number', 'bare-word'])

export function explain({ task, code, report, lang, history = [], files = {}, given = [], known: slips = [], answer, clear = () => true }: Question): Explanation {
  const bad = report.checks.find(c => !c.ok), all = { ...task.files, ...files }
  const finding = report.error ? stopped({ task, code, report, lang, files: all, given, answer }, report.error)
    : bad ? wrong({ lang, task, code, files: all, given, report, bad, check: task.checks[bad.index] ?? {}, value: task.mode === 'function', ...(answer !== undefined && { answer }) })
    : report.rule ? ruleFinding(task, report.rule)
    : { species: PLAIN.id, say: 'Every night came out right. There is nothing here to fix.' }
  const shown = bad && !bad.error && !report.error && task.mode !== 'git'
  const own = (bad || report.error) && known(lang, code, task, report, all, slips)
  // The house says what it looks like from outside only when nothing is proved from inside. With two causes for one mistake nobody knows which one to look at.
  const story = own && own.startsWith('It comes out as if') && PROVED.has(finding.species) ? undefined : own
  return {
    ...written(finding, history.at(-1) === code ? again(finding.more) : finding.more, clear, lang === 'python' ? asTyped(code, shown && task.mode !== 'function' ? [bad.gotText, bad.wantText] : []) : undefined),
    ...(story && { story }),
    ...(shown && { compare: task.mode === 'function' ? compareValue(bad.gotText, bad.wantText) : compareText(bad.gotText, bad.wantText) }),
  }
}

/**
 * For a job with many right answers, where only the house can tell what is wrong with what came out: a line that can be read and does nothing, or one that
 * forgets the old value. With such a line in it a program never does all that was meant, so it is told before anything else.
 */
export function idle({ code, lang, answer, clear = () => true }: Pick<Question, 'code' | 'lang' | 'clear'> & { answer: string }): Explanation | null {
  const f = lang === 'python' ? idleLine(code, answer) ?? forgotten(code, answer) : undefined
  return f ? written(f, f.more, clear) : null
}

/** Whoever runs the same program twice still gets the advice, with the reason in front of it when both fit. */
function again(advice: Ways = []): Ways {
  const same = 'Not one letter has changed since the last try', more = [advice].flat()
  return [...more.map(m => `${same}. ${m}`), ...more, `${same}, so nothing else could come out.`]
}

/** Python writes a text with `'` around it, and everybody here types `"`. What stands on the sign or in the program itself stays as it is. */
function asTyped(code: string, signs: string[]): (sentence: string) => string {
  const rows = signs.flatMap(rowsOf)
  return text => text.replace(/`[^`]*`/g, part => {
    const inside = part.slice(1, -1)
    return !inside.includes("'") || inside.includes('"') || rows.some(r => r.startsWith(inside.replace(/…$/, ''))) ? part : part.replace(/'([^'\\]*)('|(?=…))/g, (all, x: string, end: string) => (code.includes(`'${x}'`) ? all : `"${x}${end && '"'}`))
  })
}

/** Picks the words that fit, and leaves out whatever is not known. */
function written(f: Finding, extra: Ways | undefined, clear: (sentence: string) => boolean, look: (sentence: string) => string = t => t): Explanation {
  // What went wrong has to be said in any case. Advice that needs something nobody has shown yet helps nobody, so then there is none.
  const say = fit(f.say, SAY, clear) ?? fit(f.say, SAY), more = fit(extra, MORE, clear), fix = f.fix && more && clear(tick(f.fix)) ? f.fix : undefined
  return {
    species: f.species, say: look(spoken(say ?? 'I did what the lines say, and what came out is not what was needed.')),
    ...(more && { more: look(spoken(more)) }), ...(f.line && { line: f.line }), ...(f.line && f.span && { span: f.span }), ...(fix && { fix }), ...(f.file && { file: f.file }),
  }
}

/** Trouble that is not the player's. It never counts as a try, and nothing they wrote is called wrong. */
export const ours = (error: RunError | undefined): boolean => !!error && error.kind in OURS
const OURS: Record<string, Finding> = {
  Busy: { species: PLAIN.id, say: 'This laptop is very busy right now, so I never got to the end. It was not your code. Light it once more.', more: 'Close what you do not need. Nothing you wrote is lost.' },
  Stopped: { species: PLAIN.id, say: 'You stopped me in the middle, so nothing is settled yet.', more: 'Run it again when you are ready.' },
  Engine: { species: PLAIN.id, say: 'Something broke on my side. It was not your code.', more: 'Run it once more. If it breaks again, load the page again. Nothing you wrote is lost.' },
}

/** The program could not be read, or an error ended it. `at` is what is known about the piece that failed. */
function stopped({ task, lang, code, report, files = {}, given = [], answer = 'print("tea")' }: Question, error: RunError, at: Culprit = { parts: [] }, replies: string[] = []): Finding {
  const text = error.file ? files[error.file] ?? '' : code, rows = rowsOf(text), line = error.line ?? 0
  return OURS[error.kind] ?? (lang === 'git' ? gitError(error, code, report.trace) : lang === 'java' ? javaError({ error, rows, line, piece: at.at ? source(text, at.at) : '', parts: at.parts, file: task.mode === 'java-file' }) : pythonError({ error, code, rows, line, parts: at.parts, typed: replies, known: [...task.checks.flatMap(n => [...settings(n.setup ?? '').map(g => g.name), ...[...(n.setup ?? '').matchAll(/^def (\w+)/gm)].map(m => m[1]!)]), ...given], answer }))
}

function wrong(c: Case): Finding {
  const { bad } = c
  if (c.lang === 'git') return bad.error ? stopped(c, bad.error) : goalFinding(bad.gotText, bad.wantText, c.code, c.report.trace)
  const rehearsal = rehearse(c.lang, c.code, c.task, c.report, c.files)
  if (bad.error) return withCause(stopped(c, bad.error, rehearsal && bad.error.line ? culprit(rehearsal, c.lang, bad.error, bad.index) : undefined, typed(c.check)), c, rehearsal)
  return rehearsal?.slip ? halfAsked(c, rehearsal) ?? (onceMore(c, rehearsal.slip) ? shapeFinding(c, rehearsal) : slipFinding(c, rehearsal, rehearsal.slip)) : shapeFinding(c, rehearsal)
}

/** errors that say the whole of what went wrong */
const WHOLE = new Set(['twin', 'unsaid-warning'])

/**
 * The error says where it stopped. When one change on another line makes every night right, that is the line to look at: the moth sits there, its line is
 * told first, and where the program stopped comes after it.
 */
function withCause(f: Finding, c: Case, rehearsal: Rehearsal | undefined): Finding {
  if (!rehearsal) return f
  const kind = c.bad.error?.kind ?? '', unknown = /^(?:NameError|UnboundLocalError)$/.test(kind), first = unknown || WHOLE.has(f.species) ? undefined : before(c, rehearsal)
  if (first?.line && first.line !== f.line) return after(first, f)
  if (first || !rehearsal.slip) return f
  const cause = slipFinding(c, rehearsal, rehearsal.slip), say = fit(cause.say, SAY)
  if (!say || !cause.line || cause.line === f.line) return f
  // An error in the night's own call has no line to sit on. The cause has one.
  if (!f.line) return cause
  const { slip, at, was } = rehearsal.slip
  // `if best is None and far < least`: the question went too far, and `least` is fine.
  if (unknown && slip === 'logic' && f.species === 'empty-jar') return { ...cause, more: [fit(f.say, SAY) ?? '', ...[cause.more ?? []].flat()] }
  // Of a name that nobody knows, the error says more than any change does. And two lines the wrong way round are both of them wrong: the moth stays on the one that stopped.
  if (unknown || (slip === 'order' && (was === String(f.line) || at.line === f.line))) return { ...f, more: [...(slip === 'name' ? [] : [say]), ...[f.more ?? []].flat()] }
  // What keeps a loop going stands inside it, and how many values a call hands over can be counted right there.
  if ((f.species === 'round-rider' && cause.line < f.line) || f.species === 'extra-guest') return f
  // A change where the program stopped would do as well, or the error itself is all there is to say. Then nothing proves the other line.
  const here = f.line ? rehearsal.on(f.line) : undefined
  if (WHOLE.has(f.species) || (here && here.rank <= rehearsal.slip.rank + 1)) return { ...f, more: [say, ...[f.more ?? []].flat()] }
  return after(cause, f)
}
/** The cause first, and then where the program stopped because of it. */
function after(cause: Finding, f: Finding): Finding {
  const say = fit(cause.say, SAY), end = fit(f.say, SAY)
  return say && end ? { ...cause, say: [`${say} ${end}`, say], more: [end, ...[cause.more ?? []].flat()] } : cause
}
