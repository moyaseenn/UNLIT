/**
 * How one memory fades and grows: FSRS-7, the best open formula for "will they still know it?".
 *
 * A memory has a lasting part and a quick part. Both fade, the quick one within a day or two. Every time
 * something is fetched from memory both of them grow, and they grow most when it was nearly gone.
 *
 * Formulas and numbers are published by Open Spaced Repetition, in "The Algorithm", section FSRS-7:
 * https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm (read December 21, 2026).
 * w0 to w33 are their names, so every line here can be laid beside theirs. The numbers come from millions of
 * flashcards. What is different about programs is in evidence.ts and skill.ts, not here. Of their four grades
 * we use two, it worked or it didn't: grading trouble as well changed nothing in the simulation.
 */

export interface Memory {
  /** days until the lasting part alone works 95 times in 100 */
  readonly lasting: number
  /** days until the quick part alone works 24 times in 100 */
  readonly quick: number
  /** from 1, sticks easily, to 10, hardly sticks */
  readonly toughness: number
}

/** What decides how much one part grows when it worked, and what is left of it when it didn't. */
interface Part { grow: number; tire: number; space: number; left: number; bulk: number; faded: number }

/** w7 to w12 */
const LASTING: Part = { grow: 1.9795, tire: 0, space: 1.3826, left: 0.7024, bulk: 0.5999, faded: 0.8146 }
/** w15 to w20 */
const QUICK: Part = { grow: 1.3207, tire: 0.6707, space: 3.8668, left: 0.4416, bulk: 0.0934, faded: 1.8631 }
/** w4 to w6 */
const TOUGH = { start: 6.1686, step: 0.6457, miss: 3.6807 }
/** w23 to w33: the two curves, and how much each of them counts */
const CURVE = {
  quickDecay: 0.1567, lastingDecay: 0.0801, quickBase: 0.2421, lastingBase: 0.9464,
  quickWeight: 0.1433, lastingWeight: 0.7145, quickWeightFalls: 0, lastingWeightGrows: 0.5667,
  toughWeight: 0.3734, toughSpeed: 0.5333, quickDecayGrows: 0.3048,
}

const { exp, max, min } = Math
const within = (x: number, low: number, high: number): number => min(high, max(low, x))
const days = (x: number): number => within(x, 0.0001, 36_500)

const startToughness = (grade: number): number => TOUGH.start - exp(TOUGH.step * (grade - 1)) + 1

/** A memory after the very first time. `lasting` is their w0 to w3 for a grade of 1 to 4. */
const start = (lasting: number, grade: number): Memory => ({ lasting, quick: 0.8 * lasting, toughness: within(startToughness(grade), 1, 10) })
export const WENT_WELL = start(3.9221, 3)
export const AT_ONCE = start(11.7841, 4)

/** A curve that starts at 1 and has fallen to `base` when `time` is 1. */
const fall = (time: number, base: number, decay: number): number => (1 + (base ** (-1 / decay) - 1) * time) ** -decay

const quickChance = (m: Memory, after: number): number =>
  fall(after / m.quick, CURVE.quickBase, CURVE.quickDecay * m.quick ** (CURVE.quickDecayGrows - 0.3))

/** The chance, from 0 to 1, that it still works so many days after it was last practised. */
export function recall(m: Memory, after: number): number {
  const time = max(0, after), tough = m.toughness - 5
  const lasting = fall((time / m.lasting) * exp((CURVE.toughSpeed - 0.3) * tough), CURVE.lastingBase, CURVE.lastingDecay)
  const lastingWeight = CURVE.lastingWeight * m.lasting ** CURVE.lastingWeightGrows * exp((CURVE.toughWeight - 0.5) * tough)
  const quickWeight = CURVE.quickWeight * m.quick ** -CURVE.quickWeightFalls
  return (quickWeight * quickChance(m, time) + lastingWeight * lasting) / (quickWeight + lastingWeight)
}

const grown = (s: number, p: Part, chance: number, toughness: number): number =>
  s * (1 + exp(p.grow - 1.5) * (11 - toughness) * s ** -p.tire * (exp((1 - chance) * p.space) - 1))

const shrunk = (s: number, p: Part, chance: number): number =>
  min(s, p.left * ((s + 1) ** p.bulk - 1) * exp((1 - chance) * p.faded))

/** The memory after it was needed again, so many days after the last time. */
export function review(m: Memory, after: number, worked: boolean): Memory {
  const chance = recall(m, after), quick = quickChance(m, max(0, after)), part = worked ? grown : shrunk
  const lasting = days(part(m.lasting, LASTING, chance, m.toughness))
  const missed = worked ? 0 : 2 * TOUGH.miss * ((10 - m.toughness) / 9) * (chance + 0.1)
  return {
    lasting,
    quick: min(days(part(m.quick, QUICK, quick, m.toughness)), worked ? Infinity : 0.8 * lasting),
    toughness: within(0.01 * startToughness(4) + 0.99 * (m.toughness + missed), 1, 10),
  }
}
