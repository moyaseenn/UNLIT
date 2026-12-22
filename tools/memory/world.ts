/**
 * A made-up town for the simulation: 800 skills in seven courses, what each of them rests on, which ones get
 * mixed up, the jobs that use them, and the big problems at the end. Same recipe as docs/research/scheduler-sim.py.
 */
import type { CourseId, Skill } from '../../src/content/skills/types.ts'
import type { Job, Town } from '../../src/memory/jobs.ts'
import { Chance } from './chance.ts'

/** Everything that is assumed about people and memory. None of it is measured on our players. */
export interface Nature {
  /** forgetting: see player.ts */
  a: number; c: number; s: number; tau: number; h: number
  /** how much people, skills and people's forgetting differ */
  spreadPlayers: number; spreadSkills: number; spreadForgetting: number
  /** how strong a trace an older skill leaves when it only helps inside a bigger program */
  inside: number
  /** how often the game names the skill that really broke */
  diagnosis: number
  /** a program runs although a skill in it is missing */
  luck: number
  /** a typo: it fails although everything is there */
  typo: number
  /** share of the skills that have a lookalike, and how often it is taken before anybody showed the difference */
  lookalikes: number; mixing: number
  /** how much easier a skill is to find again with the error in front of you, 0 for not at all */
  cue: number
  /** it breaks at first although every skill is there: misread, an edge forgotten. Mended alone */
  stumble: number
  /** how many skills stand on the line that broke, beside the one the game means */
  beside: number
}

export const NATURE: Nature = {
  a: .0287, c: .1414, s: .1866, tau: .0147, h: .02398,
  spreadPlayers: .06, spreadSkills: .08, spreadForgetting: .008,
  inside: .7, diagnosis: .75, luck: .05, typo: .05, lookalikes: .25, mixing: .35, cue: .25, stumble: .4, beside: .5,
}

export const SIZES: Record<CourseId, number> = { base: 60, 65: 150, 67: 120, ai: 110, math: 110, ml: 100, 66: 150 }
const ROAD: CourseId[] = ['base', '65', '67', 'ai', 'math', 'ml', '66']
const BUILT_ON: Partial<Record<CourseId, CourseId[]>> = { 65: ['base'], 67: ['65'], ai: ['65'], math: ['base'], ml: ['math', '65'], 66: ['65'] }
/** one big problem for this many skills, and how many of them it needs */
const STREET = 40, PROBLEM = 22
const RETURNS = 8, PAIRS = 5

export interface World {
  town: Town
  /** the skills in the order of the road, and where each course starts */
  ids: string[]
  course: CourseId[]
  start: Record<CourseId, number>
  number: Map<string, number>
  hard: number[]
  twin: Map<number, number>
  /** the job that teaches a skill, the ones that bring it back, and the ones that need it beside its lookalike */
  lesson: Job[]
  returns: Job[][]
  both: Map<number, Job[]>
  problems: number[][]
}

export function makeWorld(seed: number, nature: Nature): World {
  const chance = new Chance(seed * 7919 + 1)
  const course: CourseId[] = [], start = {} as Record<CourseId, number>
  for (const c of ROAD) { start[c] = course.length; for (let i = 0; i < SIZES[c]; i++) course.push(c) }
  const n = course.length, ids = course.map((c, k) => `${c}.${k - start[c]}`), number = new Map(ids.map((id, k) => [id, k]))

  const needs: number[][] = [], guests: Map<number, number>[] = [], hard: number[] = []
  for (let k = 0; k < n; k++) {
    const c = course[k]!, first = start[c], at = k - first
    hard.push(chance.normal(0, nature.spreadSkills))
    const need = new Set<number>()
    if (at) for (let i = chance.pick([1, 2, 2, 3]); i > 0; i--) need.add(chance.whole(Math.max(first, k - 15), k))
    for (const other of BUILT_ON[c] ?? []) {
      if (!chance.happens(at === 0 ? 1 : .18)) continue
      const reach = other === 'base' ? SIZES[other] : Math.floor(SIZES[other] * Math.min(1, .5 + at / 100))
      need.add(start[other] + chance.whole(0, reach))
    }
    needs.push([...need].sort((x, y) => x - y))
    const inside = new Map<number, number>()
    for (const p of needs[k]!) if (chance.happens(.7)) inside.set(p, chance.between(.5, 1))
    for (const q of chance.some(needs[k]!.flatMap(p => [...guests[p]!.keys()]), 3)) if (!inside.has(q)) inside.set(q, chance.between(.3, .8))
    if (c !== 'base' && c !== 'math' && at > 20) for (let i = 0; i < 2; i++) {        // the everyday words of code turn up everywhere
      const q = start[65] + Math.min(Math.floor(-Math.log(1 - chance.next()) / .08), 60)
      if (!inside.has(q)) inside.set(q, chance.between(.3, .8))
    }
    inside.delete(k)
    guests.push(inside)
  }

  const twin = new Map<number, number>()
  for (let k = 0; k < n - 12; k++) if (!twin.has(k) && chance.happens(nature.lookalikes / 2 * 1.1)) {
    const j = k + chance.whole(2, 12)
    if (!twin.has(j) && course[j] === course[k]) { twin.set(k, j); twin.set(j, k) }
  }

  const skills = new Map(ids.map((id, k): [string, Skill] => [id, {
    id, can: id, shows: ['write'], needs: needs[k]!.map(q => ids[q]!), mixes: twin.has(k) ? [ids[twin.get(k)!]!] : [],
  }]))
  /** A program about some skills. Each older one is in it as often as its share says. */
  const program = (id: string, kind: Job['kind'], about: number[], teaches?: string[]): Job => {
    const uses: Record<string, number> = {}
    for (const k of about) uses[ids[k]!] = 1
    for (const k of about) for (const [q, share] of guests[k]!) if (!(ids[q]! in uses) && chance.happens(share)) uses[ids[q]!] = share
    const size = Object.keys(uses).length
    return { id, kind, place: ids[about[0]!]!, uses, teaches, minutes: teaches ? 8 : 2 + .5 * size, story: `${id} story`, data: `data ${chance.whole(0, 40)}`, shape: `shape ${chance.whole(0, 12)}` }
  }
  const lesson = ids.map((id, k) => program(`${id}/learn`, 'floor', [k], [id]))
  const returns = ids.map((id, k) => Array.from({ length: RETURNS }, (_, i) => program(`${id}/r${i}`, 'return', [k])))
  const both = new Map<number, Job[]>()
  for (const [k, j] of twin) if (k < j) {
    const jobs = Array.from({ length: PAIRS }, (_, i) => program(`${ids[k]}+${ids[j]}/${i}`, 'return', [k, j]))
    both.set(k, jobs); both.set(j, jobs)
  }
  const problems: number[][] = []
  for (const c of ROAD.slice(1)) for (let d = 0; d < SIZES[c] - STREET / 2; d += STREET)
    problems.push(chance.some(Array.from({ length: Math.min(STREET, SIZES[c] - d) }, (_, i) => start[c] + d + i), PROBLEM))

  const jobs = [...lesson, ...returns.flat(), ...new Set([...both.values()].flat())]
  return { town: { jobs, skills }, ids, course, start, number, hard, twin, lesson, returns, both, problems }
}
