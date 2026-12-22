/**
 * What the game writes down. One entry for one go at one job, and nothing is ever taken out again.
 *
 * Everything else in this folder is worked out from the list of entries, each time anew. So nothing here is a
 * verdict: an entry says what happened. If a better formula turns up, the whole past is simply read again.
 */
import { dayOf } from '../play/days.ts'
import type { Help } from '../play/player.ts'
import type { Kind, Look, Uses } from './jobs.ts'

export interface Entry extends Look {
  /** when they stopped, in milliseconds by the laptop's clock */
  readonly at: number
  readonly job: string
  readonly kind: Kind
  /** the house or the build it belongs to */
  readonly place: string
  /** what their program really used: 1 for what the job is about, less for older skills that helped */
  readonly uses: Uses
  /** skills this go showed for the first time */
  readonly taught?: readonly string[]
  /** the most help they took, if any */
  readonly help?: Help
  /** every night was right when they stopped */
  readonly ran: boolean
  /** every run that went wrong, in order. None: right the first time that day */
  readonly broke: readonly Break[]
  /** a lookalike stood where another skill belonged */
  readonly took: readonly { readonly meant: string; readonly used: string }[]
  /** hands on the keys, pauses left out */
  readonly minutes: number
}

export interface Break {
  /** the first night that was wrong, and the line the moth sat on, both from 1 */
  readonly night: number
  readonly line: number
  /** the skills on that line, when the game can tell */
  readonly on: readonly string[]
  /** a slip of the fingers, put right at the next try */
  readonly typo?: boolean
}

const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** The evening a moment belongs to. Half past midnight is still tonight, a new one begins at four in the morning. */
export const eveningOf = (at: number): number => dayOf(at - 4 * HOUR)

/**
 * The log evening by evening, oldest first.
 *
 * A date more than a day ahead was written while a laptop's clock was wrong. Nobody knows when that really was,
 * so it counts as the first evening, and what was practised then comes back early instead of never.
 */
export function evenings(log: readonly Entry[], now: number): Entry[][] {
  const latest = now + DAY
  let first = now
  for (const e of log) if (e.at < first) first = e.at
  const inOrder = log.map(e => (e.at > latest ? { ...e, at: first } : e)).sort((a, b) => a.at - b.at)
  const nights: Entry[][] = []
  for (const e of inOrder) {
    const last = nights.at(-1)
    if (last && eveningOf(last[0]!.at) === eveningOf(e.at)) last.push(e)
    else nights.push([e])
  }
  return nights
}
