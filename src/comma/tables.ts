/** The tables of one idea, ready to be searched. */
import { OTHERS, Table, WHO } from './phrases'
import type { Vocabulary } from './tidy'
import type { Claim, Idea } from './types'

/** The two things a good explanation says. */
export type Part = 'rule' | 'why'
/** The two programs somebody can be talking about. */
export type Way = 'right' | 'mine'
export type Holds = Way | 'always' | 'never'

/** What a phrase says: something that holds in one of the programs, or which program is meant, or only half of the truth. */
export type Meaning = { part: Part; holds: Holds } | { way: Way } | { part: Part; asks: string }

export class Tables {
  readonly claims: Table<Meaning>
  readonly people: Table<typeof WHO | typeof OTHERS>
  readonly fixes: Table<'fix'>

  constructor(readonly idea: Idea, words: Vocabulary) {
    this.claims = new Table(words)
    this.people = new Table(words)
    this.fixes = new Table(words)
    this.people.add(idea.who, WHO)
    this.people.add(idea.others, OTHERS)
    this.fixes.add(idea.fix, 'fix')
    this.add('rule', idea.rule)
    this.add('why', idea.why)
    this.claims.add(idea.ways.right, { way: 'right' })
    this.claims.add(idea.ways.mine, { way: 'mine' })
  }

  private add(part: Part, { right, mine, always = '', never = '', half = [] }: Claim): void {
    const all: Record<Holds, string> = { right, mine, always, never }
    for (const holds of Object.keys(all) as Holds[]) this.claims.add(all[holds], { part, holds })
    for (const { says, asks } of half) this.claims.add(says, { part, asks })
  }
}
