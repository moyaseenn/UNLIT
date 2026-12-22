/** Our own memory in the simulation: it writes the log the game would write and asks the real code what comes next. */
import type { Job } from '../../src/memory/jobs.ts'
import { DAY, type Entry } from '../../src/memory/log.ts'
import { mixups, pick, type Mind } from '../../src/memory/next.ts'
import { weigh } from '../../src/memory/skill.ts'
import type { Outcome } from './player.ts'
import type { Plan } from './rivals.ts'
import type { World } from './world.ts'

/** Midnight at the start of the first day, by the clock on the wall. */
const START = new Date(2027, 0, 4).getTime()
export const clock = (day: number): number => START + day * DAY

export class Ours implements Plan {
  readonly log: Entry[] = []
  private w: World
  private mind: Mind = { held: new Map(), conf: new Map(), tonight: [], worn: new Map() }
  constructor(w: World) { this.w = w }
  evening(): void { this.mind.tonight = [] }
  next(day: number): Job | null { return pick(this.log, this.w.town, clock(day), this.mind)?.job ?? null }
  learned(job: Job, day: number, taught: boolean, o: Outcome): void { this.write(job, day, o, taught ? job.teaches : undefined) }
  worked(job: Job, day: number, o: Outcome): void { this.write(job, day, o) }
  private write(job: Job, day: number, o: Outcome, taught?: readonly string[]): void {
    const { story, data, shape, id, kind, place, uses } = job
    const go: Entry = { at: clock(day), job: id, kind, place, uses, taught, story, data, shape, ran: o.ran, broke: o.broke, took: o.took, help: o.help, minutes: o.minutes }
    this.log.push(go)
    weigh(this.mind.held, go, this.w.town.skills)
    mixups([go], this.w.town, this.mind.conf)
    this.mind.tonight.push(go)
    this.mind.worn.set(go.job, (this.mind.worn.get(go.job) ?? 0) + 1)
  }
}
