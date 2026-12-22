/** draft 2 for the lab */
import type { Skill } from '../content/skills/types.ts'
import { DIAL } from './dials.ts'
import { begin, recall, review, type Memory } from './fsrs.ts'
import { DAY, evenings, type Entry } from './log.ts'

export interface Known {
  readonly memory: Memory
  readonly since: number
  readonly believed: boolean
}
export type Skills = ReadonlyMap<string, Known>

export const chanceNow = (k: Known | undefined, now: number, least = 0): number => (k ? recall(k.memory, Math.max(least, (now - k.since) / DAY)) : 0)
const HELP = { night: 1, scrap: .6, pieces: .3, answer: 0 }
const mix = (a: number, b: number, c: number): number => (c === 1 ? b : a ** (1 - c) * b ** c)
const blend = (a: Memory, b: Memory, c: number): Memory => ({ lasting: mix(a.lasting, b.lasting, c), quick: mix(a.quick, b.quick, c), toughness: mix(a.toughness, b.toughness, c) })

function part(k: Known, at: number, share: number, went: 'gone' | 'trouble' | 'well'): Known {
  const days = Math.max(0, (at - k.since) / DAY)
  return { memory: blend(k.memory, review(k.memory, days, went), share), since: at - (1 - share) * days * DAY, believed: false }
}

export function weigh(held: Map<string, Known>, go: Entry, skills: ReadonlyMap<string, Skill>): void {
  const alone = go.ran && (!go.help || go.help === 'night')
  const breaks = go.broke.filter(b => !b.typo), ids = Object.keys(go.uses)
  const on = new Set(breaks.flatMap(b => b.on)), swapped = new Set(go.took.map(t => t.meant))
  const odds = ids.map(id => (1 - chanceNow(held.get(id), go.at, DIAL.fresh) + .02) * (on.has(id) ? DIAL.evidence : 1))
  const sum = odds.reduce((a, b) => a + b, 0), places = new Set(breaks.map(b => b.line)).size
  const newOnes: string[] = []
  const guilty = new Set<string>()
  if (DIAL.culprit) for (const b of breaks) {
    const on = b.on.length ? b.on : ids
    guilty.add([...on].sort((x, y) => chanceNow(held.get(x), go.at, DIAL.fresh) - chanceNow(held.get(y), go.at, DIAL.fresh))[0]!)
  }
  ids.forEach((id, i) => {
    const w = go.uses[id]!, main = w === 1, full = main ? 1 : DIAL.inside * (DIAL.weights ? w : 1), k = held.get(id)
    if (!k) {
      const taught = go.taught?.includes(id) || (go.ran && !alone)
      if (taught) held.set(id, { memory: { lasting: DIAL.taught, quick: .8 * DIAL.taught, toughness: 5 }, since: go.at, believed: false })
      else if (alone && !breaks.length) { held.set(id, { memory: begin('at once'), since: go.at, believed: false }); newOnes.push(id) }
      return
    }
    const set = (share: number, went: 'gone' | 'trouble' | 'well'): void => { if (share > 0) held.set(id, part(k, go.at, share, went)) }
    if (go.help === 'answer' && !breaks.length) { if (main) set(1, 'gone'); return }
    const help = go.help ? HELP[go.help] : 1
    if (!breaks.length) return set(full * help, go.help === 'scrap' && main && DIAL.hard ? 'trouble' : 'well')
    if (swapped.has(id)) return set(.5, 'well')
    const blame = DIAL.culprit ? (guilty.has(id) ? 1 : 0) : Math.min(1, odds[i]! / sum * places)
    if (blame <= .4) return set(full * DIAL.others * (1 - blame), 'well')
    if (alone) return set(DIAL.mended * full, DIAL.mendedHard ? 'trouble' : 'well')
    if (k.believed) held.delete(id)
    else set(blame, 'gone')
  })
  if (DIAL.believe) for (const id of newOnes) believe(held, id, go.at, skills, 2)
}

function believe(held: Map<string, Known>, id: string, at: number, skills: ReadonlyMap<string, Skill>, deep: number): void {
  for (const q of skills.get(id)?.needs ?? []) if (!held.has(q)) {
    held.set(q, { memory: begin('well'), since: at - 7 * DAY, believed: true })
    if (deep > 1) believe(held, q, at, skills, deep - 1)
  }
}

export function readSkills(log: readonly Entry[], skills: ReadonlyMap<string, Skill>, now: number): Map<string, Known> {
  const held = new Map<string, Known>()
  for (const night of evenings(log, now)) for (const go of night) weigh(held, go, skills)
  return held
}
