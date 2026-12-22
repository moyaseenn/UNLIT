/**
 * What the game writes down: one entry for one go at one job. Nothing is ever taken out again.
 *
 * Everything else in this folder is worked out from this list, each time anew. So an entry says what happened
 * and never what it means. If a better formula turns up, the whole past is simply read again.
 *
 * Only what the player made gets in here. Planks, dials and other things to pick from open a floor and count
 * for nothing (R11 in docs/research/rivals-memory.md).
 */
import { dayOf } from '../play/days.ts'
import type { Help } from '../play/player.ts'
import type { Look, Uses } from './town.ts'

/**
 * floor, beacon and return belong to a house, slice is a piece of a street's build, comma an idea explained to him.
 * The others are the proof at the end of a course, see Final in town.ts. It begins with one warm evening.
 */
export type Kind = 'floor' | 'beacon' | 'return' | 'slice' | 'comma' | 'warmup' | 'project' | 'fault' | 'change' | 'question'
const PROOF: readonly Kind[] = ['warmup', 'project', 'fault', 'change', 'question']
export const inProof = (go: Entry): boolean => PROOF.includes(go.kind)

export interface Entry extends Look {
  /** when they stopped, in milliseconds by the laptop's clock */
  readonly at: number
  readonly job: string
  readonly kind: Kind
  /** the house, the build or the final it belongs to */
  readonly place: string
  /** what is in their program: 1 for what the job is about, less for older skills that helped */
  readonly uses: Uses
  /** skills this go showed for the first time */
  readonly taught?: readonly string[]
  /** the most help they took. A floor that comes in pieces has 'pieces' */
  readonly help?: Help
  /** every night was right when they stopped */
  readonly ran: boolean
  /** every run that went wrong, in order. None at all: right the first time */
  readonly broke: readonly Break[]
  /** a lookalike stood where another skill belonged */
  readonly took: readonly Swap[]
  /** hands on the keys, pauses left out */
  readonly minutes: number
}

export interface Break {
  /** the first night that was wrong, and the line the moth sat on, both from 1 */
  readonly night: number
  readonly line: number
  /** the skills on that line, empty when the game can't tell */
  readonly on: readonly string[]
  /** a slip of the fingers, put right at the next try */
  readonly typo?: boolean
}

export interface Swap { readonly meant: string; readonly used: string }

/** It ran and they did it themselves. Setting another night by hand is not help. */
export const alone = (go: Entry): boolean => go.ran && (!go.help || go.help === 'night')

const HOUR = 3_600_000
export const DAY = 24 * HOUR

/** The evening a moment belongs to. Half past midnight is still tonight, a new one begins at four in the morning. */
export const eveningOf = (at: number): number => dayOf(at - 4 * HOUR)

/**
 * The log in the order it happened.
 *
 * A date more than a day ahead was written while a laptop's clock was wrong. Nobody knows when that really was,
 * so it counts as the very first evening. What was practised then comes back early instead of never.
 */
export function inOrder(log: readonly Entry[], now: number): Entry[] {
  let first = now
  for (const go of log) first = Math.min(first, go.at)
  return log.map(go => (go.at > now + DAY ? { ...go, at: first } : go)).sort((a, b) => a.at - b.at)
}
