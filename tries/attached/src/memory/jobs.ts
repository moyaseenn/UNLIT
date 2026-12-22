/**
 * What the memory has to know about the town. Whoever owns the houses, builds and returns hands them in
 * as this list, in the order of the road. The memory reads nothing else about them.
 */
import type { Skill } from '../content/skills/types.ts'

/** What kind of go it is. In all of them the player writes a program or mends one. */
export type Kind = 'floor' | 'beacon' | 'return' | 'mend' | 'slice'

/** Skill id to its share of the work: 1 for what the job is about, less for older skills that help. */
export type Uses = Readonly<Record<string, number>>

/** What a job wears. The same idea never comes back in clothes the player remembers. */
export interface Look {
  /** who asks for what */
  readonly story: string
  /** the kind of values in it */
  readonly data: string
  /** what the answer looks like */
  readonly shape: string
}

export interface Job extends Look {
  readonly id: string
  readonly kind: Kind
  /** the house or the build it belongs to */
  readonly place: string
  readonly uses: Uses
  /** skills it shows for the very first time */
  readonly teaches?: readonly string[]
  /** for somebody who has everything it needs */
  readonly minutes: number
}

export interface Town {
  readonly jobs: readonly Job[]
  readonly skills: ReadonlyMap<string, Skill>
}
