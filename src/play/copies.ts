/**
 * Which older copies of the save are kept.
 *
 * A copy is made at the start of a session, of everything exactly as it was
 * found, and before anything big happens to the save (a file brought in, a copy
 * brought back). The last ten are kept, and besides those the last one of each of
 * the last fourteen days somebody played, so a mistake made during one long
 * evening can never push the good copies out.
 */
import { dayOf } from './days'

export interface CopyInfo {
  /** goes up by one with each copy. Copies are ordered by this and never by date, because a clock can jump back */
  readonly id: number
  readonly at: number
  readonly why: 'session' | 'import' | 'restore'
  /** the checksum of what is in it */
  readonly sum: string
  /** enough to recognise it by: who was in it, and how far they were */
  readonly who: readonly { readonly name: string; readonly beacons: number }[]
}

export const SESSIONS = 10
export const DAYS = 14
/** Reopening the game this soon is the same session. */
const SAME_SESSION = 5 * 60_000

const newestFirst = (all: readonly CopyInfo[]): CopyInfo[] => [...all].sort((a, b) => b.id - a.id)

/** The ids of the copies to let go. */
export function toDrop(all: readonly CopyInfo[]): number[] {
  const sorted = newestFirst(all)
  const keep = new Set(sorted.slice(0, SESSIONS).map(c => c.id))
  const days = new Set<number>()
  for (const copy of sorted) {
    const day = dayOf(copy.at)
    if (days.has(day) || days.size === DAYS) continue
    days.add(day)
    keep.add(copy.id)
  }
  return sorted.filter(c => !keep.has(c.id)).map(c => c.id)
}

/** Whether a new session needs a copy: not when nothing changed since the last one, nor when that one was minutes ago. */
export function isWorthACopy(all: readonly CopyInfo[], sum: string, now: number): boolean {
  const [last] = newestFirst(all)
  if (!last) return true
  const ago = now - last.at
  return last.sum !== sum && !(ago >= 0 && ago < SAME_SESSION)
}
