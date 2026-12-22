/** Words that explain nothing, however right they sound: code, copies, heaps of key words, nonsense. */
import { isStop, tidy, type Vocabulary } from './tidy'
import { CONJUNCTIONS, DETERMINERS, FILLERS, HELPERS, JOINTS, PREPOSITIONS, SUBJECTS } from './words/small'

export type Junk = 'code' | 'copied' | 'question' | 'heap' | 'nonsense'

/** Everything somebody could have copied, cut into runs of four words. */
export class Shown {
  private readonly runs = new Set<string>()
  private readonly whole = new Set<string>()

  constructor(texts: string[], private readonly words: Vocabulary) {
    for (const text of texts) {
      const row = plainRow(tidy(text, words))
      this.whole.add(row.join(' '))
      runsOf(row).forEach(run => this.runs.add(run))
    }
  }

  /** Half of it stands somewhere in the game. The words of his question do not count, any answer uses those. */
  has(row: string[], question: string): boolean {
    const asked = new Set(runsOf(plainRow(tidy(question, this.words))))
    const mine = runsOf(plainRow(row))
    const copied = mine.filter(run => this.runs.has(run) && !asked.has(run)).length
    return this.whole.has(plainRow(row).join(' ')) || (copied > 1 && copied * 2 >= mine.length)
  }
}

const plainRow = (row: string[]): string[] => row.filter(word => !isStop(word))
const runsOf = (row: string[]): string[] => row.slice(3).map((_, i) => row.slice(i, i + 4).join(' '))

const CODE = /[\w\])]\s*([-+*/]?=|==|!=|[<>]=)\s*[\w["'(]|\w\(.*\)|\w\[.*\]|[<>]=|\w\.\w+\(|^\s*(print|return|for|if|while|def)\b.*[:(=]/
const KEYWORDS = new Set(['if', 'for', 'in', 'while', 'def', 'return', 'print', 'else', 'elif', 'range', 'not', 'and', 'or', 'use', 'write', 'just', 'add', 'put', 'type'])

/** A line of code with hardly a word around it. `names` are the names in his programs. */
function isCode(text: string, names: Set<string>): boolean {
  if (!CODE.test(text)) return false
  const bare = text.toLowerCase()
    .replace(/[a-z_]\w*(\.\w+)?(\([^()]*\)|\[[^\]]*\])/g, ' ')
    .replace(/[a-z_]\w*\s*[-+*/]?=+\s*[\w.]+(\s*[-+*/]\s*\w+)*/g, ' ')
  return (bare.match(/[a-z]{2,}/g) ?? []).filter(word => !KEYWORDS.has(word) && !names.has(word)).length < 3
}

/** Words nobody would put next to each other. One such place can be a slip, two are a heap. */
function oddPlaces(row: string[]): number {
  let odd = 0
  row.forEach((word, i) => {
    const next = row[i + 1]
    const ends = next === undefined || isStop(next)
    if (isStop(word)) return
    if (DETERMINERS.has(word) && (ends || PREPOSITIONS.has(next) || CONJUNCTIONS.has(next) || HELPERS.has(next) || SUBJECTS.has(next) || DETERMINERS.has(next))) odd++
    if (PREPOSITIONS.has(word) && !ends && (CONJUNCTIONS.has(next) || next === 'be')) odd++
    if (CONJUNCTIONS.has(word) && (ends || (CONJUNCTIONS.has(next) && word === next) || next === 'of')) odd++
    if (SUBJECTS.has(word) && !ends && (SUBJECTS.has(next) || DETERMINERS.has(next) || PREPOSITIONS.has(next))) odd++
    if (HELPERS.has(word) && !ends && word === next) odd++
    if (!ends && word === next && !/^\d+$/.test(word) && !FILLERS.has(word)) odd++
  })
  return odd
}

/** `tied` is how many words stand together in a phrase of the tables, as in "3 coins". */
const isHeap = (row: string[], tied: number): boolean => {
  const words = plainRow(row)
  const joints = words.filter(word => JOINTS.has(word)).length
  return oddPlaces(row) > 1 || (words.length > 4 && joints === 0 && words.length - tied > 3) || (words.length > 6 && joints < 2)
}

export function junkIn(text: string, row: string[], tied: number, question: string, shown: Shown, words: Vocabulary, names: Set<string>): Junk | undefined {
  const plain = plainRow(row)
  if (plain.join(' ') === plainRow(tidy(question, words)).join(' ')) return 'question'
  if (isCode(text, names)) return 'code'
  if (plain.filter(word => words.knows(word)).length < plain.length * 0.6) return 'nonsense'
  if (shown.has(row, question)) return 'copied'
  return isHeap(row, tied) ? 'heap' : undefined
}
