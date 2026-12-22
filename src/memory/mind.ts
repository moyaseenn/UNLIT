/**
 * Everything the log says about one player, read once. next.ts and light.ts answer from it.
 *
 * read() goes through the whole past, a few milliseconds for thousands of goes. add() takes in one more go, for
 * whoever keeps the Mind between two jobs.
 */
import { evidence } from './evidence.ts'
import { alone, DAY, eveningOf, inOrder, type Entry } from './log.ts'
import { compare, type Pair } from './pairs.ts'
import { note, type Past } from './past.ts'
import { chance, learn, type Held, type SkillMap } from './skill.ts'

export interface Mind {
  /** how well each skill is held */
  readonly skills: Map<string, Held>
  /** what has happened with it */
  readonly past: Map<string, Past>
  readonly pairs: Map<string, Pair>
  /** the jobs that ran: the first evening they did, and the first one without help */
  readonly ran: Map<string, { evening: number; alone: number | null }>
  /** the last evening they played, and the one before it */
  last: { evening: number; goes: Entry[]; before: number }
}

export function read(log: readonly Entry[], map: SkillMap, now: number): Mind {
  const mind: Mind = { skills: new Map(), past: new Map(), pairs: new Map(), ran: new Map(), last: { evening: -Infinity, goes: [], before: -Infinity } }
  for (const go of inOrder(log, now)) add(mind, go, map)
  return mind
}

export function add(mind: Mind, go: Entry, map: SkillMap): void {
  // The chance of tomorrow at the earliest, because right after a practice everything looks certain.
  const signs = evidence(go, id => { const held = mind.skills.get(id); return chance(held, Math.max(go.at, (held?.since ?? 0) + DAY)) })
  learn(mind.skills, go, signs, map)
  note(mind.past, go, signs)
  compare(mind.pairs, go, signs)
  const evening = eveningOf(go.at)
  if (go.ran) {
    const before = mind.ran.get(go.job)
    mind.ran.set(go.job, { evening: before?.evening ?? evening, alone: before?.alone ?? (alone(go) ? evening : null) })
  }
  if (evening !== mind.last.evening) mind.last = { evening, goes: [], before: mind.last.evening }
  mind.last.goes.push(go)
}
