/**
 * The truth about one made-up player. No plan may look in here.
 *
 * They don't forget the way our memory thinks they do. Every practice leaves a trace, traces fade as a power of
 * time, and one that was laid while the skill was still fresh fades faster (Pavlik and Anderson). The numbers
 * were set so that something learned once still works 73, 54 and 41 times in 100 after 1, 7 and 30 days.
 */
import type { CourseId } from '../../src/content/skills/types.ts'
import type { Job } from '../../src/memory/jobs.ts'
import type { Entry } from '../../src/memory/log.ts'
import { Chance } from './chance.ts'
import { SIZES, type Nature, type World } from './world.ts'

interface Trace { at: number; strength: number; fades: number }

export interface Habits {
  /** share of each course they had once, and how many days ago */
  had: Partial<Record<CourseId, number>>
  ago: [number, number]
  /** how often a broken program runs in the end by trying things */
  guesses?: number
  /** how often they open the help before they have tried */
  help?: number
}

/** What came of one go, in the words of the log. */
export type Outcome = Pick<Entry, 'ran' | 'broke' | 'took' | 'help' | 'minutes'>

export class Player {
  private traces: Trace[][]
  /** how well the difference to the lookalike is understood, 0 to 1 */
  private told = new Map<number, number>()
  private chance: Chance
  private tau: number
  private a: number
  private pace: number
  private world: World
  private nature: Nature

  constructor(world: World, nature: Nature, habits: Habits, seed: number) {
    this.world = world
    this.nature = nature
    const c = this.chance = new Chance(seed * 104729 + 5)
    this.tau = nature.tau + c.normal(0, nature.spreadPlayers)
    this.a = Math.max(.005, nature.a + c.normal(0, nature.spreadForgetting))
    this.pace = Math.exp(c.normal(0, .15))
    this.traces = world.ids.map((_, k) => {
      const course = world.course[k]!, share = habits.had[course] ?? 0, depth = (k - world.start[course]) / SIZES[course]
      if (world.twin.has(k)) this.told.set(k, 0)
      if (!share || !c.happens(share * (1.25 - .5 * depth))) return []
      if (world.twin.has(k)) this.told.set(k, .5)
      return [{ at: -c.between(...habits.ago), strength: c.between(2, 14), fades: this.a + .06 }]
    })
  }

  met(k: number): boolean { return this.traces[k]!.length > 0 }

  private strength(k: number, day: number): number {
    let sum = 0
    for (const t of this.traces[k]!) if (day > t.at) sum += t.strength * Math.max(1, 86400 * this.nature.h * (day - t.at)) ** -t.fades
    return sum > 0 ? Math.log(sum) : -9
  }

  /** the chance that it is there, `cue` for with the error in front of them */
  private knows(k: number, day: number, cue = 0): number {
    return 1 / (1 + Math.exp(Math.max(-40, Math.min(40, (this.tau + this.world.hard[k]! - this.strength(k, day) - cue) / this.nature.s))))
  }

  private mixesUp(k: number, day: number): number {
    const twin = this.world.twin.get(k)
    return twin === undefined || !this.met(twin) ? 0 : this.nature.mixing * (1 - this.told.get(k)!) * this.knows(twin, day)
  }

  /** the chance of writing it right, from nothing, the first time */
  can(k: number, day: number): number { return this.knows(k, day) * (1 - this.mixesUp(k, day)) }

  private practise(k: number, day: number, strength: number): void {
    const fades = this.a + (this.met(k) ? this.nature.c * Math.exp(this.strength(k, day)) : 0)
    this.traces[k]!.push({ at: day, strength, fades })
  }

  /** A first lesson. Whoever has it already goes straight to the end, and then nothing was taught. */
  learn(job: Job, day: number): Outcome & { taught: boolean } {
    const { chance, world, nature } = this, k = world.number.get(job.teaches![0]!)!
    const older = Object.keys(job.uses).map(id => world.number.get(id)!).filter(q => q !== k)
    const straight = this.met(k) && chance.happens(this.can(k, day))
    let minutes = 3
    if (straight) this.practise(k, day, 1)
    else {
      const missing = world.town.skills.get(job.teaches![0]!)!.needs.filter(q => chance.next() > this.knows(world.number.get(q)!, day)).length
      for (let i = 0; i < 3; i++) this.practise(k, day + i * .003, .55 ** missing)      // what is missing underneath makes it stick less
      minutes = 8 + 2 * missing
    }
    for (const q of older) if (this.met(q)) this.practise(q, day, nature.inside)
    return { taught: !straight, ran: true, broke: [], took: [], minutes: minutes * this.pace }
  }

  /** One whole program, alone or with help. */
  work(job: Job, day: number, sideBySide: boolean): Outcome {
    const { chance, world, nature } = this
    const used = Object.entries(job.uses).map(([id, share]) => ({ id, k: world.number.get(id)!, main: share === 1, strength: share === 1 ? 1 : nature.inside }))
    const missing = new Set<number>(), swapped = new Set<number>()
    let weakest = 1
    for (const { k } of used) {
      if (chance.happens(this.mixesUp(k, day))) { missing.add(k); swapped.add(k) }
      else if (!chance.happens(this.knows(k, day))) missing.add(k)
      weakest = Math.min(weakest, this.knows(k, day))
    }
    let minutes = job.minutes * (1 + .6 * (1 - weakest)) * Math.exp(chance.normal(0, .15))
    const typo = !missing.size && chance.happens(nature.typo), clean = !missing.size || chance.happens(nature.luck)
    const alone = clean || [...missing].every(k => chance.happens(this.mends(k, day)))
    const broke: Outcome['broke'][number][] = typo ? [{ night: 1, line: 1, on: [], typo: true }] : [], took: Outcome['took'][number][] = []
    if (typo) minutes += 1
    const line = (k: number): string[] => [...new Set([k, ...(chance.happens(nature.beside) ? [chance.pick(used).k] : [])])].map(q => world.ids[q]!)
    if (clean && !typo && chance.happens(nature.stumble)) { broke.push({ night: 1, line: 1, on: line(chance.pick(used).k) }); minutes += 1.5 }
    for (const { k, strength } of used) {
      this.practise(k, day, missing.has(k) ? .8 * strength : strength)
      if (!missing.has(k) || clean) continue
      minutes += 2.5
      const named = chance.happens(nature.diagnosis) ? k : chance.pick(used).k
      broke.push({ night: 1, line: broke.length + 1, on: line(named) })
      if (swapped.has(k) && named === k && chance.happens(.8)) took.push({ meant: world.ids[k]!, used: world.ids[world.twin.get(k)!]! })
    }
    for (const { k, main } of used) if (this.told.has(k)) {
      const step = sideBySide && main ? .4 : swapped.has(k) && !clean ? .2 : .05
      this.told.set(k, this.told.get(k)! + (1 - this.told.get(k)!) * step)
    }
    return { ran: alone, broke, took, help: alone ? undefined : 'answer', minutes: minutes * this.pace }
  }

  /** the chance of putting it right alone after it broke */
  private mends(k: number, day: number): number {
    if (!this.nature.cue || !this.met(k)) return 0
    const alone = this.knows(k, day)
    return (this.knows(k, day, this.nature.cue) - alone) / (1 - alone)
  }
}
