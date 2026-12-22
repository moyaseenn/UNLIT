/**
 * The plans we compare with. Each of them picks a job from the same town and hears how it went. All of them
 * teach new things in the order of the road, whatever is missing underneath first.
 */
import { begin, recall, review, type Memory } from '../../src/memory/fsrs.ts'
import type { Job } from '../../src/memory/jobs.ts'
import type { Outcome } from './player.ts'
import type { World } from './world.ts'

export interface Plan {
  evening(day: number): void
  next(day: number): Job | null
  learned(job: Job, day: number, taught: boolean, outcome: Outcome): void
  worked(job: Job, day: number, outcome: Outcome): void
}

const alone = (o: Outcome): boolean => o.ran && !o.help
/** Nothing went wrong but a typo, or it was put right without help. */
export const passed = alone

/** New things only. Nothing ever comes back. */
export class Road implements Plan {
  protected seen = new Map<number, number>()
  protected tonight = new Set<number>()
  private at: number
  private worn = new Map<number, number>()
  protected w: World
  constructor(w: World) { this.w = w; this.at = w.start[65] }

  evening(_day: number): void { this.tonight.clear() }

  /** the skills that should come back now, the most urgent first */
  protected due(_day: number): number[] { return [] }

  next(day: number): Job | null {
    for (const k of this.due(day)) if (!this.tonight.has(k)) {
      this.tonight.add(k)
      const turn = this.worn.get(k) ?? 0
      this.worn.set(k, turn + 1)
      return this.w.returns[k]![turn % this.w.returns[k]!.length]!
    }
    while (this.seen.has(this.at)) this.at++
    if (this.at >= this.w.ids.length) return null
    let k = this.at
    for (;;) {
      const low = this.w.town.skills.get(this.w.ids[k]!)!.needs.map(id => this.w.number.get(id)!).find(q => !this.seen.has(q))
      if (low === undefined) return this.w.lesson[k]!
      k = low
    }
  }

  protected about(job: Job): number { return this.w.number.get(job.place)! }
  learned(job: Job, day: number, _taught: boolean, _o: Outcome): void { this.seen.set(this.about(job), day) }
  worked(_job: Job, _day: number, _o: Outcome): void {}
}

/** Fixed days after the lesson, the longest wait first. A miss starts again. */
export class Fixed extends Road {
  private due_ = new Map<number, { day: number; step: number }>()
  private gaps: number[]
  private most: number
  constructor(w: World, gaps: number[], most = Infinity) { super(w); this.gaps = gaps; this.most = most }

  protected override due(day: number): number[] {
    if (this.tonight.size >= this.most) return []
    return [...this.due_].filter(([, x]) => x.day <= day + .5).sort((a, b) => a[1].day - b[1].day).map(([k]) => k)
  }
  override learned(job: Job, day: number, taught: boolean, o: Outcome): void {
    super.learned(job, day, taught, o)
    this.due_.set(this.about(job), { day: day + this.gaps[0]!, step: 0 })
  }
  override worked(job: Job, day: number, o: Outcome): void {
    const k = this.about(job), ok = passed(o), step = ok ? this.due_.get(k)!.step + 1 : 0
    if (step >= this.gaps.length) this.due_.delete(k)
    else {
      const onTime = this.seen.get(k)! + this.gaps[step]!
      this.due_.set(k, { step, day: ok && onTime > day ? onTime : day + this.gaps[step]! - (step ? this.gaps[step - 1]! : 0) })
    }
    if (!ok) this.seen.set(k, day)
  }
}

/** Plain FSRS-7: every skill is a flashcard, and the whole program is its grade. */
export class Cards extends Road {
  private cards = new Map<number, { memory: Memory; day: number }>()
  private list: number[] = []
  private want: number
  constructor(w: World, want: number) { super(w); this.want = want }

  override evening(day: number): void {
    super.evening(day)
    this.list = [...this.cards].map(([k, c]) => ({ k, chance: recall(c.memory, day - c.day) })).filter(x => x.chance < this.want).sort((a, b) => a.chance - b.chance).map(x => x.k)
  }
  protected override due(_day: number): number[] { return this.list }
  override learned(job: Job, day: number, taught: boolean, o: Outcome): void {
    super.learned(job, day, taught, o)
    this.cards.set(this.about(job), { memory: begin(taught ? 'well' : 'at once'), day })
  }
  override worked(job: Job, day: number, o: Outcome): void {
    const k = this.about(job), c = this.cards.get(k)!
    this.cards.set(k, { memory: review(c.memory, day - c.day, passed(o) ? 'well' : 'gone'), day })
  }
}
