/**
 * Turns what somebody typed into plain words: small letters, short forms spelled
 * out, slips of the finger mended, endings off. The tables of an idea go through
 * it as well, so both sides look the same.
 */
import { COMMON } from './words/common'
import { FORMS, IDIOMS, SHORT } from './words/short'
import { NEGATORS } from './words/small'

/** Ends of a clause stay in the row of words, as `,` and `.` */
export const isStop = (word: string): boolean => word === ',' || word === '.'
const isNumber = (word: string): boolean => /^\d+$/.test(word)
/** Stands where a slip of the finger may have been "not" or "only". Nobody can know, so he asks. */
export const UNSURE = '?not'

/** Words that only the idioms make. */
const WELDED = new Set(['notonly', 'insteadof', 'ifnot', UNSURE])

/** All words he knows while one idea is talked about, in their plain form. */
export class Vocabulary {
  private readonly words = new Set(COMMON.trim().split(/\s+/))

  /** Learns every word of a text. Names out of programs come along too. */
  learn(text: string): void {
    for (const word of split(text)) if (!isStop(word) && !isNumber(word)) this.words.add(this.plain(word))
  }

  knows = (word: string): boolean => this.words.has(word) || WELDED.has(word) || isNumber(word) || !/[a-z]/.test(word)

  /** The word without its ending, if that leaves a word he knows: pays and paying become pay. */
  plain(word: string): string {
    const known = FORMS.get(word) ?? word
    if (this.words.has(known)) return known
    const root = word.replace(/(ing|ed|es|s|d|ly)$/, '')
    if (root === word) return known
    return [word.replace(/(s|d)$/, ''), root, `${root}e`, root.replace(/(.)\1$/, '$1'), word.replace(/i(es|ed|ly)$/, 'y')]
      .find(way => way !== word && this.words.has(way) && !NEGATORS.has(way)) ?? word
  }

  /** The plain form of a word, also of one he only knows with a letter mended (two letters in a long word). */
  mend(written: string): string {
    const word = this.plain(written)
    if (this.knows(word) || word.length < 3) return word
    if (['not', 'never', 'only', 'without', 'nothing'].some(no => slips(word, no) === 1)) return UNSURE
    const turned = this.only(swapped(written).map(way => this.plain(way)))
    if (turned || word.length < 5) return turned ?? word
    const near = (most: number) => this.only([...this.words].filter(known => slips(word, known) <= most))
    return near(1) ?? (word.length > 7 ? near(2) : undefined) ?? word
  }

  /** The one word among these that he knows, or none if there are several. */
  private only(ways: string[]): string | undefined {
    const known = new Set(ways.filter(way => this.words.has(way) && !NEGATORS.has(way)))
    return known.size === 1 ? [...known][0] : undefined
  }
}

/** Every word with two neighbours changed over. */
const swapped = (word: string): string[] =>
  [...word].slice(1).map((letter, i) => word.slice(0, i) + letter + word[i] + word.slice(i + 2))

/** How many slips of the finger lie between two words: a letter too many, one missing, a wrong one, or two changed over. */
export function slips(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9
  let before: number[] = [], row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1
      let least = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + same)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) least = Math.min(least, before[j - 2]! + 1)
      next.push(least)
    }
    before = row
    row = next
  }
  return row[b.length]!
}

/** `10 > 10` is said as "10 more than 10". A sign alone stays a sign, together with the number it was written with. */
const SAID: Record<string, string> = { '>': 'more than', '<': 'less than' }

/** Programs in a sentence become words: `range(1, 5)` is range, `rang[bell]` is rang. */
const unwrap = (text: string): string => text
  .replace(/([a-z_]\w*)\([^()]*\)/g, '$1')
  .replace(/\[\s*:\s*\]/g, ' copy ')
  .replace(/(\w)\[[^\]]*\]/g, '$1')
  .replace(/\.(?=[a-z])/g, ' ')
  .replace(/\b([a-z_]\w*|\d+)\s*([<>])\s*(\d+|[a-z_]\w*)\b/g, (all, left: string, sign: string, right: string) =>
    isNumber(left) || isNumber(right) && !['the', 'a', 'your', 'ur', 'use', 'used', 'with', 'by', 'to', 'write', 'wrote'].includes(left) ? `${left} ${SAID[sign]} ${right}` : all)
  .replace(/([<>])\s*\d+/g, '$1')

/** Small letters, one word after the other. */
export function split(text: string): string[] {
  const plain = unwrap(text.toLowerCase().normalize('NFKC').replace(/[`"“”*_]/g, m => (m === '_' ? '_' : ' ')).replace(/[’‘´]/g, "'"))
    .replace(/'/g, '')
    .replace(/[.!?;:()\n]+/g, ' . ')
    .replace(/,/g, ' , ')
    .replace(/([<>=!]=|[<>=+/])/g, ' $1 ')
    .replace(/(\d)\s*-\s*(\d)/g, '$1 minus $2')
    .replace(/-/g, ' ')
    .replace(/(\d)(st|nd|rd|th)\b/g, '$1$2 ')
    .replace(/(\d)(?!st\b|nd\b|rd\b|th\b)([a-z])/g, '$1 $2')
  return plain.split(/\s+/).filter(Boolean).flatMap(word => (SHORT.get(word) ?? word).split(' '))
}

/** "greater then ten" means "than", and "than he can" means "then". */
const thanOrThen = (word: string, i: number, all: string[]): string => {
  if (word !== 'then' && word !== 'than') return word
  const before = all.slice(Math.max(0, i - 2), i)
  return before.some(w => /^(more|less|\w+er|same|different|rather)$/.test(w) && w !== 'number' && w !== 'after' && w !== 'never') ? 'than' : 'then'
}

const joined = (words: string[]): string[] => {
  let row = ` ${words.join(' ')} `
  for (const [said, means] of IDIOMS) row = row.replaceAll(` ${said} `, ` ${means} `)
  return row.trim().split(' ').filter(Boolean)
}

/** The words of a text, tidied. */
export const tidy = (text: string, words: Vocabulary): string[] =>
  joined(split(text).map(word => words.mend(word)).map(thanOrThen))
