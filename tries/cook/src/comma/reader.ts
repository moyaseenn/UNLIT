/**
 * Reads one or two typed sentences and looks for what they claim, never for key
 * words. It takes clumsy English and turns down fluent nonsense. How: tidy the
 * words (tidy.ts), throw out what explains nothing (junk.ts), listen clause by
 * clause (claims.ts), decide.
 */
import { listen, Tables, type Part, type Said } from './claims'
import { clausesOf } from './clauses'
import { junkIn, Shown, type Junk } from './junk'
import { tidy, Vocabulary } from './tidy'
import type { Idea, Job } from './types'
import { phrasesIn } from './phrases'

export type { Part } from './claims'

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
}

const jobsOf = (idea: Idea): Job[] => [idea.job, ...idea.fresh]
const codesOf = (idea: Idea): string => jobsOf(idea).flatMap(job => [job.right, ...job.slips.map(slip => slip.code)]).join('\n')

export class Reader {
  private readonly words = new Vocabulary()
  private readonly tables: Tables
  private readonly names: Set<string>
  readonly shown: Shown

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
    const nothing = { rule: 'nothing', why: 'nothing', fix: false } as const
    const junk = junkIn(text, row, this.idea[asked].asks, this.shown, this.words, this.names)
    if (junk) return { ...nothing, junk }
    const heard = listen(clausesOf(row), this.tables, asked)
    const rule = decide(heard.said, 'rule'), why = decide(heard.said, 'why')
    const half = heard.halves.find(h => h.part === asked) ?? heard.halves[0]
    const reading = { rule, why, fix: heard.fix, ...(half ? { asks: half.asks } : {}) }
    if (half && reading[half.part] === 'nothing') reading[half.part] = 'half'
    if (heard.unsure || (row.length < 3 && rule === 'nothing' && why === 'nothing')) return { ...reading, junk: 'short' }
    return reading
  }
}

/** Right when something speaks for it and nothing against. What was meant for certain outweighs what was only guessed at. */
function decide(said: Said[], part: Part): Verdict {
  const all = said.filter(s => s.part === part)
  const sure = all.some(s => s.firm && s.right) ? all.filter(s => s.firm || s.right) : all
  const yes = sure.some(s => s.right), no = sure.some(s => !s.right)
  return yes && no ? 'both' : yes ? 'right' : no ? 'wrong' : 'nothing'
}
