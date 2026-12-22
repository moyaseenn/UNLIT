/**
 * Reads one or two typed sentences and looks for what they claim, never for key
 * words. It takes clumsy English and turns down fluent nonsense. How: tidy the
 * words (tidy.ts), throw out what explains nothing (junk.ts), listen clause by
 * clause (claims.ts), decide.
 */
import { Listener, type Said } from './claims'
import { clausesOf } from './clauses'
import { junkIn, Shown, type Junk } from './junk'
import { phrasesIn, Table } from './phrases'
import { Tables, type Part } from './tables'
import { tidy, UNSURE, Vocabulary } from './tidy'
import type { Idea, Job, Start } from './types'
import { NEGATORS } from './words/small'

export type { Part } from './tables'

/** 'both': said and denied in one message. 'half': true, but not enough. */
export type Verdict = 'right' | 'wrong' | 'both' | 'half' | 'nothing'

export type Reading = {
  /** Set when it explains nothing at all, and why. */
  junk?: Junk | 'short'
  rule: Verdict
  why: Verdict
  /** The question that gets the other half. */
  asks?: string
  /** It only says what to type. */
  fix: boolean
  /** Every claim that was heard, for the writer who tries his tables. */
  said: Said[]
}

const jobsOf = (idea: Idea): Job[] => [idea.job, ...idea.fresh]
const codesOf = (idea: Idea): string => jobsOf(idea).flatMap(job => [job.right, ...job.slips.map(slip => slip.code)]).join('\n')

export class Reader {
  private readonly words = new Vocabulary()
  private readonly tables: Tables
  private readonly names: Set<string>
  private readonly shown: Shown
  private readonly ends = new Map<Start, Table<boolean>>()

  /** `shown`: every text the player can have read in the game about this. Nobody gets anywhere by copying it. */
  constructor(readonly idea: Idea, shown: string[] = []) {
    const { rule, why, who, others, ways, fix } = idea
    this.names = new Set(codesOf(idea).match(/[a-z_]\w*/g))
    this.words.learn([...this.names].join(' '))
    const tables = [who, others, ways.right, ways.mine, fix, ...[rule, why].flatMap(c => [c.right, c.mine, c.always, c.never, ...(c.half ?? []).map(h => h.says)]),
      ...jobsOf(idea).flatMap(job => [job.rule, job.why].flatMap(start => [start.yes, start.no, start.says]))]
    for (const table of tables) for (const phrase of phrasesIn(table ?? '')) this.words.learn(phrase.replace(/\b(WHO|OTHERS)\b/g, ''))
    this.words.learn(shown.join(' '))
    this.tables = new Tables(idea, this.words)
    this.shown = new Shown([...shown, ...jobsOf(idea).map(job => job.wish), idea.wants, idea.got], this.words)
  }

  read(text: string, asked: Part): Reading {
    const row = tidy(text, this.words)
    const junk = junkIn(text, row, this.tied(row), this.idea[asked].asks, this.shown, this.words, this.names)
    if (junk) return { junk, rule: 'nothing', why: 'nothing', fix: false, said: [] }
    const heard = this.listen(row, asked)
    const rule = this.idea.rule.which ? named(heard) : decide(heard.said, 'rule')
    const why = decide(heard.said, 'why')
    const reading: Reading = { rule, why, fix: heard.fix, said: heard.said }
    if (heard.unsure || (row.length < 3 && rule === 'nothing' && why === 'nothing')) return { ...reading, junk: 'short' }
    const half = heard.halves.find(h => h.part === asked) ?? heard.halves[0]
    if (half && reading[half.part] === 'nothing') Object.assign(reading, { [half.part]: 'half', asks: half.asks })
    return reading
  }

  /** Reads the end of a sentence he has started. The start says what it is about, so the end may be short. */
  end(text: string, start: Start): 'right' | 'wrong' | 'unread' {
    const row = tidy(text, this.words)
    const table = this.ends.get(start) ?? new Table<boolean>(this.words)
    if (!this.ends.has(start)) {
      table.add(start.yes, true)
      table.add(start.no, false)
      this.ends.set(start, table)
    }
    const hits = table.find(row)
    if (row.includes(UNSURE) || !hits.length || junkIn(text, row, row.length, start.says, this.shown, this.words, this.names)) return 'unread'
    let free = 0
    const right = hits.every(hit => {
      const turned = row.slice(free, hit.to + 1).some((word, i) => NEGATORS.has(word) && !hit.at.includes(i + free))
      free = hit.to + 1
      return hit.means.includes(true) !== turned
    })
    return right ? 'right' : 'wrong'
  }

  /** Whoever has said the rule for certain is explaining from there on, so the rest is heard as an answer to "why". */
  private listen(row: string[], asked: Part): Listener {
    const clauses = clausesOf(row)
    const heard = new Listener(this.tables, asked).hear(clauses)
    const settled = asked === 'rule' && heard.said.some(s => s.part === 'rule' && s.right && !s.guessed)
    return settled ? new Listener(this.tables, 'why').hear(clauses) : heard
  }

  /** How many words stand next to each other in a phrase of his tables. */
  private tied(row: string[]): number {
    const phrases = [...this.tables.claims.find(row), ...this.tables.people.find(row)]
    return new Set(phrases.filter(({ at, from, to }) => at.length > 1 && to - from < at.length).flatMap(hit => hit.at)).size
  }
}

/** For a question with "which", naming the right one is enough, and saying something true of nobody is not. */
function named(heard: Listener): Verdict {
  const verdict = decide(heard.said, 'rule')
  if (verdict === 'nothing') return heard.answered === 'who' ? 'right' : heard.answered ? 'wrong' : 'nothing'
  return verdict === 'right' && !heard.named.has('who') ? 'nothing' : verdict
}

/** Right when something speaks for it and nothing against. */
function decide(said: Said[], part: Part): Verdict {
  const all = said.filter(s => s.part === part)
  const yes = all.some(s => s.right), no = all.some(s => !s.right)
  return yes && no ? 'both' : yes ? 'right' : no ? 'wrong' : 'nothing'
}
