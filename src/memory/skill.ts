/**
 * How well one player holds each skill, today and later. fsrs.ts knows how a memory fades and grows, evidence.ts
 * what a program says about the skills in it. This file puts the two together, go by go.
 *
 * Part of a review moves the memory part of the way, and its clock too. So ten small uses in one evening never
 * add up to more than one full review, and nobody gets further by staying up (R6 in rivals-memory.md).
 */
import type { Skill } from '../content/skills/types.ts'
import type { Sign } from './evidence.ts'
import { AT_ONCE, recall, review, WENT_WELL, type Memory } from './fsrs.ts'
import { DAY, type Entry } from './log.ts'

export interface Held {
  readonly memory: Memory
  /** the moment its fading is counted from */
  readonly since: number
  /** something that rests on it ran, but nobody has seen this one yet */
  readonly believed: boolean
}

export type SkillMap = ReadonlyMap<string, Skill>

/** A skill shown tonight. Its 0.4 days are lower than the 3.9 of a flashcard, because a program is harder (S3). */
const SHOWN: Memory = { lasting: 0.4, quick: 0.32, toughness: 5 }
/** How far below something that ran everything is believed to be there, and as if last seen how long ago (S16). */
const BELIEVED = { steps: 2, days: 7 }

/** The chance that it works at the first try, from an empty file. 0 for a skill nobody has met. */
export const chance = (held: Held | undefined, at: number): number => (held ? recall(held.memory, (at - held.since) / DAY) : 0)

/** Takes in what one go said. Goes have to come in the order they happened. */
export function learn(skills: Map<string, Held>, go: Entry, signs: ReadonlyMap<string, Sign>, map: SkillMap): void {
  for (const [id, sign] of signs) {
    const held = skills.get(id)
    if (held?.believed && sign.went === 'gone') skills.delete(id)      // it was only believed, and it isn't there: it gets its lesson
    else if (held) skills.set(id, practise(held, go.at, sign))
    else if (go.taught?.includes(id) || (go.ran && sign.went !== 'alone')) skills.set(id, { memory: SHOWN, since: go.at, believed: false })
    else if (sign.went === 'alone') {                                  // nobody taught it, they had it already
      skills.set(id, { memory: AT_ONCE, since: go.at, believed: false })
      believe(skills, id, go.at, map, BELIEVED.steps)
    }
  }
}

function practise(held: Held, at: number, { went, share }: Sign): Held {
  const days = Math.max(0, (at - held.since) / DAY), m = held.memory, next = review(m, days, went !== 'gone')
  const partly = (from: number, to: number): number => from ** (1 - share) * to ** share
  return {
    memory: { lasting: partly(m.lasting, next.lasting), quick: partly(m.quick, next.quick), toughness: partly(m.toughness, next.toughness) },
    since: at - (1 - share) * days * DAY,
    believed: held.believed && went !== 'alone',
  }
}

/** What something that ran rests on is very likely there too. Nobody has seen it, so it is asked for soon. */
function believe(skills: Map<string, Held>, id: string, at: number, map: SkillMap, steps: number): void {
  for (const need of map.get(id)?.needs ?? []) if (!skills.has(need)) {
    skills.set(need, { memory: WENT_WELL, since: at - BELIEVED.days * DAY, believed: true })
    if (steps > 1) believe(skills, need, at, map, steps - 1)
  }
}
