/** One wrong program, and what Glim has to find in it. */
import type { Check, Mode, Task } from '../../src/engine/types.ts'

export interface Try {
  /** what is wrong with it, in a few words */
  name: string
  species: string
  /** what `say` has to name */
  says: RegExp
  mode: Mode
  code: string
  checks: Check[]
  /** the way of working that the job asks for besides the answer */
  way?: Pick<Task, 'recursive' | 'method' | 'list' | 'form' | 'memberRule'>
  /** a program that does the job, when what's missing can only be seen next to it */
  answer?: string
  /** what `more` has to name */
  more?: RegExp
}

/** The same program on several nights: what is set before it, and what the sign needs. */
export const nights = (t: Try, ...checks: [setup: string, want: string][]): Try => ({ ...t, checks: checks.map(([setup, want]) => ({ setup, want })) })
/** The job as the engines and explain() get it. */
export const jobOf = (t: Try): Task => ({ id: 'case', mode: t.mode, checks: t.checks, ...t.way })
