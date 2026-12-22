/** Chance from a seed, so every made-up player can be played again exactly. */
export class Chance {
  private state: number
  constructor(seed: number) { this.state = (seed * 2654435761) >>> 0 }

  /** mulberry32: a number from 0 up to 1 */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) | 0
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  happens(chance: number): boolean { return this.next() < chance }
  between(low: number, high: number): number { return low + (high - low) * this.next() }
  /** a whole number from low up to, but not including, high */
  whole(low: number, high: number): number { return low + Math.floor((high - low) * this.next()) }
  normal(middle: number, spread: number): number {
    return middle + spread * Math.sqrt(-2 * Math.log(1 - this.next())) * Math.cos(2 * Math.PI * this.next())
  }
  pick<T>(xs: readonly T[]): T { return xs[this.whole(0, xs.length)]! }
  /** n different ones, or all of them when there are fewer */
  some<T>(xs: readonly T[], n: number): T[] {
    const rest = [...xs], out: T[] = []
    while (out.length < n && rest.length) out.push(rest.splice(this.whole(0, rest.length), 1)[0]!)
    return out
  }
}
