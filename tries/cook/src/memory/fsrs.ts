/**
 * How one memory fades and grows: FSRS-7, the best open formula for "will they still know it?".
 *
 * A memory has a lasting part and a quick part. Both fade, the quick one within a day or two. Each time
 * something is fetched from memory both grow, and they grow most when it was nearly gone.
 *
 * Formulas and numbers are published in "The Algorithm", section FSRS-7, by Open Spaced Repetition:
 * https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm (read December 21, 2026).
 * The names w0 to w33 are theirs, so each line here can be laid beside the page. The numbers come from
 * millions of flashcards. What is different about programs is in evidence.ts and skill.ts, not here.
 */

export interface Memory {
  /** about how many days until the lasting part works 95 times in 100 */
  readonly lasting: number
  /** the same for the quick part, which only works 24 times in 100 by then */
  readonly quick: number
  /** from 1, sticks easily, to 10, hardly sticks */
  readonly toughness: number
}

/** How fetching it went: it was gone, it took trouble, it went well, or it was there at once. */
export type Went = 'gone' | 'trouble' | 'well' | 'at once'

/** How each part grows and shrinks. */
interface Part { grow: number; tire: number; space: number; left: number; bulk: number; faded: number; trouble: number; atOnce: number }

/** w7 to w14 */
const LASTING: Part = { grow: 1.9795, tire: 0, space: 1.3826, left: 0.7024, bulk: 0.5999, faded: 0.8146, trouble: 0.6398, atOnce: 1 }
/** w15 to w22 */
const QUICK: Part = { grow: 1.3207, tire: 0.6707, space: 3.8668, left: 0.4416, bulk: 0.0934, faded: 1.8631, trouble: 0.6162, atOnce: 1.0869 }
/** w0 to w3: the lasting part after the very first time */
const FIRST: Record<Went, number> = { gone: 0.1104, trouble: 2.2395, well: 3.9221, 'at once': 11.7841 }
const GRADE: Record<Went, number> = { gone: 1, trouble: 2, well: 3, 'at once': 4 }
/** w4 to w6 */
const TOUGH = { first: 6.1686, step: 0.6457, move: 3.6807 }
/** w23 to w33, the shape of the two curves and how much each of them counts */
const CURVE = {
  quickDecay: 0.1567, lastingDecay: 0.0801, quickBase: 0.2421, lastingBase: 0.9464,
  quickShare: 0.1433, lastingShare: 0.7145, quickShareFades: 0, lastingShareGrows: 0.5667,
  toughShare: 0.3734, toughSpeed: 0.5333, quickDecayGrows: 0.3048,
}

const { exp, max, min } = Math
const within = (x: number, low: number, high: number): number => min(high, max(low, x))
const LONGEST = 36_500
const SHORTEST = 0.0001

const firstToughness = (grade: number): number => TOUGH.first - exp(TOUGH.step * (grade - 1)) + 1

/** The memory right after the first time. */
export const begin = (went: Went): Memory => ({ lasting: FIRST[went], quick: 0.8 * FIRST[went], toughness: within(firstToughness(GRADE[went]), 1, 10) })

/** A curve that starts at 1 and has fallen to `base` when `time` is 1. */
const fall = (time: number, base: number, decay: number): number => (1 + (base ** (-1 / decay) - 1) * time) ** -decay

const quickRecall = (m: Memory, days: number): number =>
  fall(days / m.quick, CURVE.quickBase, CURVE.quickDecay * m.quick ** (CURVE.quickDecayGrows - 0.3))

/** The chance, from 0 to 1, that it still works after so many days without practice. */
export function recall(m: Memory, days: number): number {
  const d = max(0, days)
  const quick = quickRecall(m, d)
  const lasting = fall((d / m.lasting) * exp((CURVE.toughSpeed - 0.3) * (m.toughness - 5)), CURVE.lastingBase, CURVE.lastingDecay)
  const quickWeight = CURVE.quickShare * m.quick ** -CURVE.quickShareFades
  const lastingWeight = CURVE.lastingShare * m.lasting ** CURVE.lastingShareGrows * exp((CURVE.toughShare - 0.5) * (m.toughness - 5))
  return (quickWeight * quick + lastingWeight * lasting) / (quickWeight + lastingWeight)
}

/** One part after it worked. `chance` is how likely that was. */
const grown = (s: number, p: Part, chance: number, toughness: number, went: Went): number =>
  s * (1 + exp(p.grow - 1.5) * (11 - toughness) * s ** -p.tire * (exp((1 - chance) * p.space) - 1)
    * (went === 'trouble' ? p.trouble : 1) * (went === 'at once' ? p.atOnce : 1))

/** One part after it didn't work. It is never stronger than before. */
const shrunk = (s: number, p: Part, chance: number): number =>
  min(s, p.left * ((s + 1) ** p.bulk - 1) * exp((1 - chance) * p.faded))

/** The memory after it was needed again, `days` after the last time. */
export function review(m: Memory, days: number, went: Went): Memory {
  const chance = recall(m, days)
  const quickChance = quickRecall(m, max(0, days))
  const gone = went === 'gone'
  const lasting = within(gone ? shrunk(m.lasting, LASTING, chance) : grown(m.lasting, LASTING, chance, m.toughness, went), SHORTEST, LONGEST)
  const quick = within(gone ? shrunk(m.quick, QUICK, quickChance) : grown(m.quick, QUICK, quickChance, m.toughness, went), SHORTEST, LONGEST)
  const moved = m.toughness - (TOUGH.move * (GRADE[went] - 3) * (10 - m.toughness) / 9) * (gone ? chance + 0.1 : 1)
  return {
    lasting,
    quick: gone ? min(quick, 0.8 * lasting) : quick,
    toughness: within(0.01 * firstToughness(4) + 0.99 * moved, 1, 10),
  }
}
