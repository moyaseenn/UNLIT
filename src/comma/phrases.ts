/** Looks for the phrases of a table in a row of words. */
import { isStop, tidy, type Vocabulary } from './tidy'
import type { Phrases } from './types'
import { groups } from './words/groups'
import { FILLERS, NEGATORS } from './words/small'

/** What stands for whoever the idea is about, and for everybody else: "only OTHERS", "not WHO". */
export const WHO = 'WHO', OTHERS = 'OTHERS'

export type Entry<T> = { words: string[]; means: T[] }
/** A phrase that was found: its own words stand at these places, with nothing much between them. */
export type Hit<T> = { at: number[]; from: number; to: number; means: T[] }

/** Writes out the ready-made groups: `{more} 10` becomes "more than 10", "over 10" and so on. */
function spellOut(phrase: string): string[] {
  const name = /\{(\w+)\}/.exec(phrase)
  if (!name) return [phrase]
  const group = groups[name[1]!]
  if (!group) throw new Error(`There is no group {${name[1]}} in words/groups.ts`)
  return group.split(',').flatMap(way => spellOut(phrase.replace(name[0], way.trim())))
}

export const phrasesIn = (table: Phrases): string[] => table.split(',').map(phrase => phrase.trim()).filter(Boolean).flatMap(spellOut)

/** All phrases of an idea in one list. A phrase that stands in several tables means several things. */
export class Table<T> {
  private readonly entries = new Map<string, Entry<T>>()

  constructor(private readonly words: Vocabulary) {}

  add(table: Phrases, meaning: T): void {
    for (const phrase of phrasesIn(table)) {
      const all = phrase.split(/\b(WHO|OTHERS)\b/).flatMap(bit => (bit === WHO || bit === OTHERS ? [bit] : tidy(bit, this.words)))
      // "Have a number" shall find "have no number" as well.
      const words = all.length > 1 ? all.filter(word => word !== 'a' && word !== 'the') : all
      const entry = this.entries.get(words.join(' ')) ?? { words, means: [] }
      entry.means.push(meaning)
      this.entries.set(words.join(' '), entry)
    }
  }

  /** Every phrase that stands in the row, the longest first. Two phrases never share a word. */
  find(row: string[], people: { who: Span[]; others: Span[] } = { who: [], others: [] }): Hit<T>[] {
    const all = [...this.entries.values()].flatMap(({ words, means }) =>
      row.flatMap((_, start) => {
        const at = follow(words, row, start, people)
        return at ? [{ at, from: at[0]!, to: at.at(-1)!, means }] : []
      }))
    all.sort((a, b) => b.at.length - a.at.length || (a.to - a.from) - (b.to - b.from) || a.from - b.from)
    const taken = new Set<number>()
    return all.filter(hit => {
      if (hit.at.some(place => taken.has(place))) return false
      hit.at.forEach(place => taken.add(place))
      return true
    }).sort((a, b) => a.from - b.from)
  }
}

export type Span = { from: number; to: number }
const upTo = ({ from, to }: Span): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

/** Up to two other words may stand between the words of a phrase: "leaves the ten year old out". */
function follow(words: string[], row: string[], start: number, people: { who: Span[]; others: Span[] }): number[] | undefined {
  const at: number[] = []
  let place = start, spare = 2
  for (const word of words) {
    for (;;) {
      if (place >= row.length || isStop(row[place]!)) return undefined
      const span = word === WHO || word === OTHERS ? people[word === WHO ? 'who' : 'others'].find(s => s.from === place) : row[place] === word ? { from: place, to: place } : undefined
      if (span) {
        at.push(...upTo(span))
        place = span.to + 1
        break
      }
      if (!at.length) return undefined
      if (!FILLERS.has(row[place]!) && !NEGATORS.has(row[place]!) && --spare < 0) return undefined
      place++
    }
  }
  return at
}
