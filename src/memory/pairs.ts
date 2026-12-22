/**
 * Which lookalikes this player still mixes up (S10 in scheduler.md, R13 in rivals-memory.md).
 *
 * People take some skills for each other, `mixes` in the skill map says which. Two of them never start on the
 * same evening. Once each has been written alone they come back side by side, in jobs that need both, until that
 * went well twice. Every mix-up starts the count again, also between two skills the map says nothing about.
 */
import type { Sign } from './evidence.ts'
import type { Entry } from './log.ts'
import type { SkillMap } from './skill.ts'
import { about } from './town.ts'

export interface Pair {
  /** how often one of them stood where the other belonged */
  mixed: number
  /** jobs that needed both and ran alone, since the last mix-up */
  apart: number
}

const ENOUGH = 2
const both = (a: string, b: string): string => (a < b ? `${a} ${b}` : `${b} ${a}`)

export function compare(pairs: Map<string, Pair>, go: Entry, signs: ReadonlyMap<string, Sign>): void {
  const pair = (a: string, b: string): Pair => {
    const name = both(a, b), p = pairs.get(name) ?? { mixed: 0, apart: 0 }
    pairs.set(name, p)
    return p
  }
  for (const { meant, used } of go.took) Object.assign(pair(meant, used), { mixed: pair(meant, used).mixed + 1, apart: 0 })
  const well = about(go).filter(id => signs.get(id)?.went === 'alone')
  well.forEach((a, i) => { for (const b of well.slice(i + 1)) pair(a, b).apart++ })
}

/** The lookalikes in a list of skills that this player can't tell apart for sure yet. */
export function mixedUp(ids: readonly string[], pairs: ReadonlyMap<string, Pair>, map: SkillMap): [string, string] | null {
  for (const a of ids) for (const b of ids) if (a < b) {
    const p = pairs.get(both(a, b))
    if ((alike(a, b, map) || p?.mixed) && (p?.apart ?? 0) < ENOUGH) return [a, b]
  }
  return null
}

/** The map may say it on one side only. */
export const alike = (a: string, b: string, map: SkillMap): boolean =>
  !!map.get(a)?.mixes?.includes(b) || !!map.get(b)?.mixes?.includes(a)
