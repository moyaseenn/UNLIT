/** Cuts a row of words into pieces that each say one thing, and keeps what ties them together. */
import { isStop } from './tidy'
import { DETERMINERS, LINKS, type Tie } from './words/small'

/** `start` and `comma` are stops. `supposed` stands behind what it belongs to: "it stops when far is 0". */
export type Link = 'start' | 'comma' | Tie | 'supposed'
export type Clause = { link: Link; words: string[] }

/** When two come together ("so if", "and because") the later one here wins. */
const RANK: Link[] = ['start', 'comma', 'and', 'but', 'or', 'so', 'because', 'if', 'otherwise']

export function clausesOf(row: string[]): Clause[] {
  const clauses: Clause[] = []
  let link: Link = 'start', words: string[] = []
  const cut = (next: Link) => {
    if (words.length) {
      clauses.push({ link, words })
      link = next === 'if' ? 'supposed' : next
      words = []
    } else if (RANK.indexOf(next) > RANK.indexOf(link)) link = next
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
