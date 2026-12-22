/**
 * What one go says about each skill in it. A program needs five skills at once, so its pass or fail is shared out
 * (S4, S5 and S13 in docs/research/scheduler.md).
 *
 * - It ran: what the job is about gets a full review, an older skill inside it a part of one.
 * - With help the same, but less. If the answer was shown, what the job is about was gone.
 * - It broke: every line that broke has one culprit, the skill on it that was least likely to be there. Put right
 *   alone, that is half a review for the culprit. Otherwise it was gone. All others did their work.
 * - A typo is not forgetting (C6), and neither is taking a lookalike: that is half a review, and pairs.ts keeps it.
 */
import type { Help } from '../play/player.ts'
import { alone, type Entry } from './log.ts'

export interface Sign {
  /** they wrote it themselves and it worked, it took trouble or help, or it wasn't there */
  readonly went: 'alone' | 'shaky' | 'gone'
  /** how much of a full review this was, 0 to 1 */
  readonly share: number
}

/** What an older skill gets for its share of a job that is about something else. */
export const INSIDE = 0.8
const HALF = 0.5
const HELPED: Record<Help, number> = { night: 1, scrap: 0.6, pieces: 0.3, answer: 0 }

/** `chance` says how likely it was that a skill was there. */
export function evidence(go: Entry, chance: (id: string) => number): Map<string, Sign> {
  const broken = culprits(go, chance), swapped = new Set(go.took.map(t => t.meant))
  const help = go.help ? HELPED[go.help] : 1, solo = alone(go)
  const signs = new Map<string, Sign>()
  for (const [id, part] of Object.entries(go.uses)) {
    const full = (part === 1 ? 1 : INSIDE * part) * help
    if (go.help === 'answer' && part === 1) signs.set(id, { went: 'gone', share: 1 })
    else if (swapped.has(id)) signs.set(id, { went: 'shaky', share: HALF * full })
    else if (broken.has(id)) signs.set(id, solo ? { went: 'shaky', share: HALF * full } : { went: 'gone', share: 1 })
    else if (go.ran || go.broke.length) signs.set(id, { went: solo ? 'alone' : 'shaky', share: full })
  }
  return signs
}

/** The least likely skill on each line that broke. When the game can't tell what was on it, it can be any of them. */
function culprits(go: Entry, chance: (id: string) => number): Set<string> {
  const lines = new Map<number, readonly string[]>()
  for (const b of go.broke) if (!b.typo) lines.set(b.line, b.on.length ? b.on : Object.keys(go.uses))
  return new Set([...lines.values()].map(on => on.reduce((least, id) => (chance(id) < chance(least) ? id : least))))
}
