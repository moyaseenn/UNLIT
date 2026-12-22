/**
 * Two kinds of light, and the proof at the end of a course (docs/LEARNING.md).
 *
 * Borrowed light flickers: somebody got past, with help or by a shortcut, and nothing can be built on it. Your
 * own light is steady: you did it alone, days apart. No light ever goes back to dark, because all of them go by
 * what has happened and not by what the memory guesses.
 */
import { DAY, eveningOf } from './log.ts'
import type { Mind } from './mind.ts'
import { chance } from './skill.ts'
import { taughtIn, type Course, type Final, type House, type Job } from './town.ts'

/** Nights a new light needs to set. */
const NIGHTS = 2
/** Quiet days before a proof, and the days until the second one (M1). */
const QUIET = 28, AGAIN = 60
/** The chance that every skill of a course needs on the day its proof opens. */
const HOLDS = 0.85

export type Light = 'dark' | 'borrowed' | 'own'

export function lightOfSkill(id: string, mind: Mind): Light {
  const alone = mind.past.get(id)?.alone ?? []
  if (alone.length && alone.at(-1)! - alone[0]! >= NIGHTS) return 'own'
  return mind.skills.has(id) ? 'borrowed' : 'dark'
}

/** A house is as bright as the weakest skill it teaches. */
export function lightOfHouse(house: House, mind: Mind): Light {
  const lights = taughtIn(house).map(id => lightOfSkill(id, mind))
  return lights.every(l => l === 'own') ? 'own' : lights.every(l => l === 'dark') ? 'dark' : 'borrowed'
}

/** closed: not all floors are done. setting: the light needs its nights. ready: it can be lit. lit: they did it, alone. */
export type Beacon = 'closed' | 'setting' | 'ready' | 'lit'

export function beaconOf(house: House, mind: Mind, now: number): Beacon {
  if (ranAlone(house.beacon, mind)) return 'lit'
  const last = Math.max(...house.floors.map(f => mind.ran.get(f.id)?.evening ?? Infinity))
  return last === Infinity ? 'closed' : eveningOf(now) - last >= NIGHTS ? 'ready' : 'setting'
}

const ranAlone = (job: Job, mind: Mind): boolean => (mind.ran.get(job.id)?.alone ?? null) !== null

/**
 * How much life is in a house that has its own light. 1: people have moved in. 2: it lends you something, because
 * all of it was still there after a week without it. 3: after a month without it, so it runs without you.
 */
export function lifeOf(house: House, mind: Mind): 0 | 1 | 2 | 3 {
  if (lightOfHouse(house, mind) !== 'own') return 0
  const kept = Math.min(...taughtIn(house).map(id => mind.past.get(id)!.kept))
  return kept >= 28 ? 3 : kept >= 7 ? 2 : 1
}

export interface Proof {
  /** skills without their own light, or that won't last until it opens. When there are none, the course rests */
  readonly missing: readonly string[]
  /** the evening it opens, numbered like eveningOf(). Null while something is missing */
  readonly opens: number | null
  /** what is left to do of tonight's final, in order. Empty while it is closed */
  readonly left: readonly Job[]
  /** 1: the course is finished. 2: and it stood again, two or three months later */
  readonly stood: 0 | 1 | 2
}

export function proofOf(course: Course, mind: Mind, now: number): Proof {
  const ids = course.streets.flatMap(s => s.houses.flatMap(taughtIn)), all = course.finals.flat(), tonight = eveningOf(now)
  const parts = (f: Final): Job[] => [f.project, f.fault, f.change, ...f.questions]
  const passed = (f: Final): boolean => parts(f).every(job => ranAlone(job, mind))
  const when = (f: Final): number => Math.max(...parts(f).map(job => mind.ran.get(job.id)!.alone!))

  const open = course.finals.filter(group => !group.some(passed))
  const first = open.length || !all.length ? null : Math.max(...course.finals.map(group => Math.min(...group.filter(passed).map(when))))
  const stood = first === null ? 0 : all.some(f => passed(f) && when(f) >= first + AGAIN) ? 2 : 1

  const asked = Math.max(...ids.map(id => mind.past.get(id)?.asked ?? -Infinity))
  const opens = Math.max(asked + QUIET, first === null ? -Infinity : first + AGAIN)
  const missing = ids.filter(id => lightOfSkill(id, mind) !== 'own' || chance(mind.skills.get(id), now + (opens - tonight) * DAY) < HOLDS)
  if (missing.length || stood === 2) return { missing, opens: null, left: [], stood }

  // One that only ran with help proves nothing any more, so another one comes first. Then the one that asks for most that is still unproven.
  const helped = (f: Final): number => parts(f).filter(job => mind.ran.has(job.id) && !ranAlone(job, mind)).length
  const shown = new Set(all.filter(passed).flatMap(f => Object.keys(f.project.uses)))
  const unproven = (f: Final): number => Object.keys(f.project.uses).filter(id => !shown.has(id)).length
  const [next] = (open[0] ?? all).filter(f => !passed(f)).sort((a, b) => helped(a) - helped(b) || unproven(b) - unproven(a))
  return { missing, opens, left: next && tonight >= opens ? parts(next).filter(job => !ranAlone(job, mind)) : [], stood }
}
