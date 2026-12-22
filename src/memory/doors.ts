/**
 * Which doors are open tonight, and what each of them is worth.
 *
 * A job is worth what has faded of the skills in it, per minute (S6). A skill that would work 70 times in 100 adds
 * 30, one that is certain adds nothing. Something new counts as much as a skill that has faded to 70. So a job that
 * brings five shaky things back at once beats five small ones, and new things that hide old ones come first (S8).
 */
import { INSIDE } from './evidence.ts'
import { beaconOf, proofOf } from './light.ts'
import { DAY, eveningOf, type Kind } from './log.ts'
import type { Mind } from './mind.ts'
import { alike, mixedUp } from './pairs.ts'
import { chance } from './skill.ts'
import { about, type Course, type Floor, type House, type Job, type Town } from './town.ts'

export interface Door {
  readonly kind: Kind
  /** the house or the build it belongs to */
  readonly place: string
  readonly job: Job
  readonly worth: number
  /** One plain sentence for us, in a debug view. Never for the player: which idea a job needs is theirs to find (S11) */
  readonly why: string
  /** it missed three times, so before this job that skill needs another way of explaining it (S18) */
  readonly anotherWay?: string
}

/** Above this chance a skill is left alone (S7). */
const FINE = 0.9
/** What a new skill is worth, and two lookalikes side by side. */
const NEW = 0.3, SIDE_BY_SIDE = 0.3
/** What each thing leaves of a job's worth that one of its last five jobs wore as well: the story, the data, the shape (S12). */
const WORN = 0.5

export class Doors {
  /** over your own roofs */
  readonly rounds: Door[]
  readonly news: Door[]
  /** the next slice of a build */
  readonly build: Door[]
  readonly comma: Door[]

  private readonly mind: Mind
  private readonly town: Town
  private readonly now: number
  private readonly tonight: number
  private readonly chances = new Map<string, number>()

  constructor(mind: Mind, town: Town, now: number) {
    this.mind = mind
    this.town = town
    this.now = now
    this.tonight = eveningOf(now)
    this.rounds = this.openRounds().sort(best)
    this.news = this.openNews()
    this.build = this.openBuild()
    this.comma = this.openComma().sort(best)
  }
}

const best = (a: Door, b: Door): number => b.worth - a.worth
