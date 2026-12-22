/** Cuts a row of words into pieces that each say one thing, and keeps what ties them together. */
import { isStop } from './tidy'
import { DETERMINERS, LINKS } from './words/small'

export type Link = 'start' | 'comma' | 'because' | 'so' | 'if' | 'but' | 'and' | 'or' | 'otherwise'
export type Clause = { link: Link; words: string[] }

/** When two come together ("so if", "and because") the later one here wins. */
const RANK: Link[] = ['start', 'comma', 'and', 'but', 'or', 'so', 'because', 'if', 'otherwise']

export function clausesOf(row: string[]): Clause[] {
  const clauses: Clause[] = []
  let link: Link = 'start', words: string[] = []
  const cut = (next: Link) => {
    if (!words.length) {
      if (RANK.indexOf(next) > RANK.indexOf(link)) link = next
      return
    }
    clauses.push({ link, words })
    link = next
    words = []
  }
  row.forEach((word, i) => {
    if (isStop(word)) cut(word === ',' ? 'comma' : 'start')
    // "the while" and "an if" are things in a program.
    else if (LINKS[word] && !DETERMINERS.has(row[i - 1] ?? '')) cut(LINKS[word])
    else words.push(word)
  })
  if (words.length) clauses.push({ link, words })
  return clauses
}
