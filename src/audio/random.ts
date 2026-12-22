/**
 * Dice that can be thrown again: the same seed gives the same piece of music,
 * so a rendering can be measured, changed and measured again.
 */
export interface Dice {
  /** 0 up to, not including, 1 */
  next(): number
  between(low: number, high: number): number
  whole(below: number): number
  chance(odds: number): boolean
  pick<T>(from: readonly [T, ...T[]] | readonly T[]): T
  /** bell-shaped around 0, almost always within ±amount */
  near(amount: number): number
}

export function dice(seed: number): Dice {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    between: (low, high) => low + (high - low) * next(),
    whole: below => Math.floor(next() * below),
    chance: odds => next() < odds,
    pick: from => from[Math.floor(next() * from.length)]!,
    near: amount => ((next() + next() + next()) / 1.5 - 1) * amount,
  }
}

/** A steady number for a piece of text, so the same key or name always sounds the same. */
export function numberFor(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}
