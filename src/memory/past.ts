/**
 * What has happened with one skill so far, only counted. How well it is held is a guess and lives in skill.ts.
 * The lights, Comma and the search for another way of explaining something go by these plain facts.
 *
 * All dates in here are evenings, numbered like the days in ../play/days.ts.
 */
import type { Sign } from './evidence.ts'
import { eveningOf, inProof, type Entry } from './log.ts'
import type { Look } from './town.ts'

export interface Past {
  readonly met: number
  /** when it was last in a program */
  used: number
  /** when a job was last about it. The proof of a course doesn't count, it asks for everything */
  asked: number
  /** the evenings on which they wrote it alone */
  readonly alone: number[]
  /** the most nights without it after which it was still there */
  kept: number
  /** how many goes in a row it was there. Below zero: how many in a row it was gone */
  row: number
  /** goes about it since it was there three times in a row */
  tries: number
  /** what its last five jobs wore */
  looks: Look[]
}

export function note(past: Map<string, Past>, go: Entry, signs: ReadonlyMap<string, Sign>): void {
  const tonight = eveningOf(go.at)
  for (const [id, { went }] of signs) {
    let p = past.get(id)
    if (!p) past.set(id, p = { met: tonight, used: tonight, asked: -Infinity, alone: [], kept: 0, row: 0, tries: 0, looks: [] })
    if (went === 'alone') {
      p.kept = Math.max(p.kept, tonight - p.used)
      if (p.alone.at(-1) !== tonight) p.alone.push(tonight)
    }
    p.row = went === 'alone' ? Math.max(1, p.row + 1) : went === 'gone' ? Math.min(-1, p.row - 1) : Math.min(0, p.row)
    p.used = tonight
    if (go.uses[id] !== 1) continue
    if (!inProof(go)) p.asked = tonight
    p.tries = p.row >= 3 ? 0 : p.tries + 1
    p.looks = [...p.looks.slice(-4), { story: go.story, data: go.data, shape: go.shape }]
  }
}
