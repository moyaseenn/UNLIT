/**
 * What the memory has to know about the town. Whoever owns the houses and builds hands them in like this, in
 * the order of the road. The memory reads nothing else about them.
 */
import type { CourseId, Skill } from '../content/skills/types.ts'

/** Skill id to its share of the work: 1 for what the job is about, less for older skills that help. */
export type Uses = Readonly<Record<string, number>>

/** What a job wears, so that an idea never comes back in clothes the player remembers. */
export interface Look {
  /** who wants what */
  readonly story: string
  /** the kind of values in it */
  readonly data: string
  /** what the answer looks like */
  readonly shape: string
}

/** One program to write or to mend, or one idea to explain to Comma. */
export interface Job extends Look {
  readonly id: string
  readonly uses: Uses
  /** for somebody who has everything it needs */
  readonly minutes: number
}

/** A job that can show something for the very first time. */
export interface Floor extends Job { readonly teaches: readonly string[] }

export interface House {
  readonly id: string
  readonly floors: readonly Floor[]
  /** its ideas again, alone, two or more nights later */
  readonly beacon: Job
  /** for the evening round, once the beacon is lit: programs to write, and some that almost work */
  readonly returns: readonly Job[]
  /** what Comma can learn here */
  readonly comma: readonly Job[]
}

export interface Street {
  readonly id: string
  readonly houses: readonly House[]
  /** the slices of its build, in order */
  readonly build: readonly Job[]
}

/** A big program from an empty file, the fault that turns up in it, what the owner wants changed, and Comma's three questions. */
export interface Final {
  readonly id: string
  readonly project: Job
  readonly fault: Job
  readonly change: Job
  readonly questions: readonly Job[]
}

export interface Course {
  readonly id: CourseId
  readonly streets: readonly Street[]
  /** in groups: one final from each of them closes the course */
  readonly finals: readonly (readonly Final[])[]
}

export interface Town {
  readonly courses: readonly Course[]
  readonly skills: ReadonlyMap<string, Skill>
}

/** The skills a job is about. */
export const about = (job: { readonly uses: Uses }): string[] => Object.keys(job.uses).filter(id => job.uses[id] === 1)

/** The skills a house teaches. */
export const taughtIn = (house: House): string[] => house.floors.flatMap(f => f.teaches)
