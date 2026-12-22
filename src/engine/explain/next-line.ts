/**
 * The last help there is: one line of N.'s own.
 *
 * Somebody who has tried again and again and read every scrap still has to get through. So N. shows the first
 * line of a program that works which theirs doesn't have yet, in their own names, and the line before it, so
 * that they see where it goes. One line and not the program, and always with a question: hints in code help at
 * once, but on the next job without hints they only helped people who had to put the line into words as well
 * (Marwan, Williams and Price, An Evaluation of the Impact of Automated Programming Hints, ICER 2019).
 */
import type { Lang, Task } from '../types'

export interface NextLine {
  /** the line above it, unless it's the first one */
  before?: string
  line: string
}

interface Row { text: string; level: number; words: string[]; shape: string; note: boolean }

const TOKEN = /(?<text>[rbfRBF]{0,2}(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(?<word>[A-Za-z_]\w*)|\d[\d_.]*|\S/g
/** Words nobody makes up: the language's own ones, and what everybody calls the same. */
const OWN = new Set(('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self '
  + 'abs all any bool chr dict enumerate filter float input int isinstance iter len list map max min next object open ord print range repr reversed round set sorted str sum super tuple type zip key reverse end sep '
  + 'boolean byte case catch char default do double enum extends final implements instanceof interface long new null private protected public record short static switch this throw throws true false var void').split(' '))

/** What the job itself calls by name: those names are the same in every program. */
export function given(task: Task, ...texts: string[]): Set<string> {
  return new Set([...task.checks.map(c => `${c.setup ?? ''} ${c.call ?? ''}`), ...texts].join(' ').match(/[A-Za-z_]\w*/g) ?? [])
}

/** Is it a name somebody made up? What comes after a dot belongs to the thing before it, and a capital letter to a class. */
const made = (word: string, before: string, theirs: ReadonlySet<string>): boolean => before !== '.' && !OWN.has(word) && !theirs.has(word) && !/^[A-Z]/.test(word)

function rows(code: string, lang: Lang, theirs: ReadonlySet<string>): Row[] {
  const deep: number[] = [0], out: Row[] = []
  for (const raw of code.split('\n')) {
    const text = raw.trim(), note = /^(#|\/\/)/.test(text); if (!text) continue
    // a bracket that only closes something is no line of its own: whoever forgets one hears that from Glim
    if (lang === 'java' && !/\w/.test(text)) continue
    // a note for people says what it likes, wherever it stands. Only The Sweet Boat asks for one
    if (note) { out.push({ text, level: deep.length - 1, words: [], shape: 'note', note }); continue }
    const wide = raw.length - raw.trimStart().length
    while (deep.length > 1 && wide < deep.at(-1)!) deep.pop()
    if (wide > deep.at(-1)!) deep.push(wide)
    const words: string[] = [], shape: string[] = []
    let was = ''
    for (const m of text.matchAll(TOKEN)) {
      if (m[0] === '#' && lang === 'python') break
      if (m.groups!.word && lang !== 'git' && made(m[0], was, theirs)) { words.push(m[0]); shape.push('·') } else shape.push(m.groups!.text ? m[0].replace(/^([rbf]*)'(.*)'$/s, '$1"$2"') : m[0])
      was = m[0]
    }
    out.push({ text, level: lang === 'python' ? deep.length - 1 : 0, words, shape: `${lang === 'python' ? deep.length - 1 : ''}|${shape.join(' ')}`, note })
  }
  return out
}

/** The longest row of lines both have, in the same order: pairs of places. */
function both(a: Row[], b: Row[]): [number, number][] {
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i]![j] = a[i]!.shape === b[j]!.shape ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!)
  const out: [number, number][] = []
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i]!.shape === b[j]!.shape) out.push([i++, j++])
    else if (t[i + 1]![j]! >= t[i]![j + 1]!) i++
    else j++
  }
  return out
}

/** The line to show, 'extra' when every line is there and one is too much, null when there's nothing to say. `skip`: how many lines they have been shown since they last wrote something. */
export function nextLine(code: string, answers: readonly string[], lang: Lang, theirs: ReadonlySet<string>, skip = 0): NextLine | 'extra' | null {
  const mine = rows(code, lang, theirs)
  // the program that theirs is on the way to: the fewest lines that don't belong there, then the fewest that are missing. So N. never shows a line that is too much in the end.
  const best = answers.map(a => { const all = rows(a, lang, theirs), pairs = both(all, mine), used = new Set(pairs.map(([, j]) => j)); return { all, pairs, odd: mine.filter((r, j) => !r.note && !used.has(j)).length, left: all.length - pairs.length } }).sort((p, q) => p.odd - q.odd || p.left - q.left)[0]
  if (!best) return null
  const { all, pairs, odd } = best, have = new Set(pairs.map(([i]) => i)), missing = all.map((_, i) => i).filter(i => !have.has(i))
  if (!missing.length) return odd ? 'extra' : null
  // their own names, where the same line already stands in both programs
  const names = new Map<string, string>()
  for (const [i, j] of pairs) all[i]!.words.forEach((w, k) => { const theirs = mine[j]!.words[k]; if (theirs && !names.has(w)) names.set(w, theirs) })
  const at = missing[skip % missing.length]!, low = Math.min(all[at]!.level, all[at - 1]?.level ?? all[at]!.level)
  const say = (r: Row): string => {
    let was = ''
    return '    '.repeat(r.level - low) + r.text.replace(TOKEN, (m, _text, word) => { const now = word && was !== '.' ? names.get(m) ?? m : m; was = m; return now })
  }
  return { ...(at > 0 && { before: say(all[at - 1]!) }), line: say(all[at]!) }
}
