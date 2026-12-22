/**
 * What Comma believes. He has one program in his head, and he would write that
 * one. He starts with a wrong one. An example takes away every idea that does
 * not fit it, and he goes on with the likeliest wrong idea that still does. The
 * right one comes last, when no wrong one is left. So he only gets it from
 * somebody who shows him the runs that matter.
 */
import { sameOutcome } from './outcome'
import type { Job, Ran, Run, Runner, Slip } from './types'

/** A run and what comes out, as somebody told him. He believes it, even when it is not so. */
export type Example = { run: Run; gives: string }
/** A program he can think of. Without a slip it is the right one. */
export type Belief = { code: string; slip?: Slip }

/** So many examples hang on his string. */
export const MOST = 6

export class Mind {
  readonly string: Example[] = []
  readonly beliefs: Belief[]
  /** What each belief does on a run, in the order of `beliefs`. */
  private readonly known = new Map<Run, Ran[]>()
  /** A wrong idea that words have put into his head. It goes when he has fallen over it. */
  private told: Slip | undefined

  constructor(job: Job, private readonly runner: Runner) {
    const slips = [...job.slips].sort((a, b) => b.likely - a.likely)
    this.beliefs = [...slips.map(slip => ({ code: slip.code, slip })), { code: job.right }]
  }

  /** Every idea that fits all examples on his string, the likeliest first and the right one last. */
  get standing(): Belief[] {
    return this.beliefs.filter((_, i) => this.string.every(({ run, gives }) => sameOutcome(gives, this.known.get(run)![i]!)))
  }

  /** What he would write now. Nothing, if the examples cannot all be so. */
  get acts(): Belief | undefined {
    return this.told ? { code: this.told.code, slip: this.told } : this.standing[0]
  }

  /** No wrong idea is left, and the right one still is. */
  get clear(): boolean {
    return !this.told && this.standing.length === 1 && !this.standing[0]!.slip
  }

  /** Hangs an example on his string. The same run again takes the place of the old one, a seventh pushes the oldest off. */
  async show(run: Run, gives: string): Promise<void> {
    await this.learn(run)
    const same = this.string.findIndex(example => example.run === run)
    if (same >= 0) this.string.splice(same, 1)
    this.string.push({ run, gives })
    if (this.string.length > MOST) this.string.shift()
  }

  untie(place: number): void {
    this.string.splice(place, 1)
  }

  tell(slip: Slip | undefined): void {
    this.told = slip
  }

  /** What the right program does on a run. */
  async truth(run: Run): Promise<Ran> {
    return (await this.learn(run)).at(-1)!
  }

  private async learn(run: Run): Promise<Ran[]> {
    const known = this.known.get(run) ?? await Promise.all(this.beliefs.map(belief => this.runner.run(belief.code, run)))
    this.known.set(run, known)
    return known
  }
}
