/**
 * One step of a building, ready to be played: the words from the town plan and
 * the problem from the deck (or the building's own job), joined together.
 */
import { loadSkill, type Practice, type Step as DeckStep } from '../content/deck'
import type { Test } from '../content/build'
import { both, hooks } from '../content/judge'
import { mistakes } from '../content/mistakes'
import type { Drive, Job, Opener, Picture, Place, Queue, Ride, Step } from '../content/town'
import type { Known } from '../engine/explain'
import type { Lang, Task } from '../engine/types'
import type { Hole } from './editor'

export type StepName = 'floor0' | 'floor1' | 'floor2' | 'beacon' | 'return0' | 'return1' | 'return2'

export interface Spec {
  /** '65-loops/floor1' */
  id: string
  place: string
  step: StepName
  lang: Lang
  task: Task
  /** who is asking: the owner, or a visitor on a return */
  who: string
  ask: string
  job: string
  /** how the sign could look: a little sign beside the job */
  like?: string | null
  done: string
  given: Record<string, string>
  opener: Opener | null
  /** what the job's program works on, and what the small game's does */
  picture: Picture | null
  openPicture: Picture | null
  tell: string[]
  scrap: { code: string; notes: [string, string, string] } | null
  deep: string | null
  starter: string
  /** only these parts of the starter can change */
  holes: Hole[] | null
  any: boolean
  /** many answers are right, and this knows them */
  test: Test | null
  answers: string[]
  /** programs people write by mistake, and what slipped, in this house's own words */
  known?: Known[]
  queue: Queue | null
  ride: Ride | null
  drive: Drive | null
  /** Git only: the exercise whose folder the small game before the writing plays in */
  folder: string | null
}

/** The parts of a frame between « and » are where the player types. A gap that holds only spaces starts out empty. */
export function openFrame(frame: string): { code: string; holes: Hole[] } {
  const holes: Hole[] = []
  const code = frame.split('\n').map((text, i) => {
    let out = ''
    for (const [k, part] of text.split(/[«»]/).entries()) {
      if (k % 2) holes.push({ line: i + 1, c0: out.length, c1: out.length + (part.trim() ? part.length : 0), wide: Math.max(2, part.length) })
      if (part.trim() || !(k % 2)) out += part
    }
    return out
  })
  return { code: code.join('\n'), holes }
}

/** The gaps of a frame once something has been typed into them. null when this text can't have come from this frame. */
export function refill(starter: string, holes: readonly Hole[], code: string): Hole[] | null {
  const was = starter.split('\n'), now = code.split('\n'), out: Hole[] = []
  if (was.length !== now.length) return null
  for (const [i, line] of was.entries()) {
    const text = now[i]!, here = holes.filter(h => h.line === i + 1).sort((a, b) => a.c0 - b.c0)
    if (!here.length) { if (text !== line) return null; continue }
    let at = here[0]!.c0
    if (!text.startsWith(line.slice(0, at))) return null
    for (const [k, h] of here.entries()) {
      const next = here[k + 1], fixed = line.slice(h.c1, next?.c0), end = next ? text.indexOf(fixed, at) : text.length - fixed.length
      if (end < at || !text.startsWith(fixed, end)) return null
      out.push({ ...h, c0: at, c1: end }); at = end + fixed.length
    }
  }
  return out
}

const langOf = (id: string): Lang => (id.startsWith('67-') ? 'java' : id.startsWith('git-') ? 'git' : 'python')

/** `bare`: they have written this idea alone before, so nothing is filled in for them. */
export async function specOf(place: Place, step: StepName, bare = false): Promise<Spec> {
  const n = Number(step.slice(-1))
  const s: Step = step === 'beacon' ? place.beacon : step.startsWith('return') ? place.returns[n as 0 | 1 | 2] : place.floors[n as 0 | 1 | 2]
  const floor = step.startsWith('floor') ? place.floors[n as 0 | 1 | 2] : null
  let job: Job
  let id = `${place.id}/${step}`
  if (typeof s.task === 'string') {
    id = s.task
    const skill = await loadSkill(id.split('/')[0]!)
    const found: DeckStep | Practice | undefined = [...skill.steps, ...skill.practice].find(x => x.id === id)
    if (!found) throw new Error(`no problem called ${id}`)
    job = found
  } else job = s.task
  const frame = job.frame && !bare ? openFrame(job.frame) : null
  const { mode, files, list, recursive, method, form, memberRule, exercise } = job
  // Git has no nights. Its windows are the things that have to be true at the end.
  const checks = exercise ? (await (await import('../engine/git')).lampsOf(exercise)).map(l => ({ label: l.label })) : job.checks
  const hung = s.ride ? hooks(checks, s.ride) : null
  return {
    id: `${place.id}/${step}`,
    place: place.id,
    step,
    lang: langOf(place.id),
    task: { id, mode, checks, files, list, recursive, method, form, memberRule, exercise, starter: job.starter },
    who: 'who' in s ? (s as { who: string }).who : place.owner.name,
    ask: s.ask,
    job: s.job,
    like: s.like ?? null,
    done: s.done,
    given: s.given ?? {},
    opener: floor && floor.opener.kind !== 'none' ? floor.opener : null,
    picture: s.picture ?? null,
    openPicture: floor?.openPicture ?? null,
    tell: floor?.tell ?? [],
    scrap: floor?.scrap ?? null,
    deep: floor?.deep ?? null,
    starter: frame?.code ?? job.starter ?? '',
    holes: frame?.holes ?? null,
    any: !!job.any,
    test: hung && job.test ? both(job.test, hung) : (hung ?? job.test ?? null), // the house's own words come first, they know the story
    answers: job.answers,
    // The deck tells its mistakes in another story, so only a house's own job speaks up.
    known: typeof s.task === 'string' ? [] : mistakes(s.task),
    queue: s.queue ?? null,
    ride: s.ride ?? null,
    drive: s.drive ?? null,
    folder: floor?.folder ?? exercise ?? null,
  }
}
