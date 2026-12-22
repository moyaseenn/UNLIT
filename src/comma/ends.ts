/**
 * The second road, for somebody who understands it and cannot say it so that he
 * follows. He starts the sentence, the player types the end. It is enough when
 * the rule and the reason both come out right in two different stories, one
 * right after the other.
 */
import type { Part, Reader } from './reader'
import type { Job } from './types'

/** So many wrong ends, or so many he cannot read, and it is enough for one evening. */
const WRONG = 3, UNREAD = 6

export class Ends {
  /** What was said in the last story, his part and the player's. */
  readonly said = new Map<Part, string>()
  private story = 0
  private part: Part = 'rule'
  private stories = 0
  private wrong = 0
  private unread = 0

  constructor(private readonly jobs: Job[], private readonly reader: Reader) {}

  get start(): string {
    return this.job[this.part].says
  }

  end(text: string): 'enough' | 'right' | 'wrong' | 'unread' | 'tired' {
    const verdict = this.reader.end(text, this.job[this.part])
    if (verdict === 'right') {
      this.said.set(this.part, `${this.start} ${text.trim()}`)
      if (this.part === 'rule') {
        this.part = 'why'
        return 'right'
      }
      this.stories++
      if (this.stories > 1) return 'enough'
      this.turn()
      return 'right'
    }
    if (verdict === 'wrong') {
      this.stories = 0
      this.wrong++
    } else this.unread++
    this.turn()
    return this.wrong >= WRONG || this.unread >= UNREAD ? 'tired' : verdict
  }

  private get job(): Job {
    return this.jobs[this.story % this.jobs.length]!
  }

  /** On to another story, from its first half. */
  private turn(): void {
    this.story++
    this.part = 'rule'
  }
}
