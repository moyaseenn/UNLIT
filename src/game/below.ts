/**
 * Where somebody is who stands on something over there that isn't here.
 *
 * Light is what holds people up in this town, and each of two players lights their own houses (Mo, 31). So the letters the other one climbs may be dark on this side.
 * Nobody hangs in the air for that: they come down to the next thing under them that does carry here, and while they jump from letter to letter over there they hop on it.
 *
 * Only pure numbers in here (tests/below.test.ts). Who is drawn: friend.ts.
 */
import { topAt, type Ledge } from '../move/body'

/** so far beyond an edge one boot is still on it, as in move/body.ts, and two heights this near are the same floor */
const HALF = 0.42, SAME = 0.4
/** how they fall, nearly as everybody does here (move/body.ts), and how fast they get back up to something that is here as well (metres, seconds) */
const PULL = 50, MOST = 16.5, UP = 9
/** A game from before December 24, 9 PM doesn't say what held them last. Then it's where they stand, and because we're told only ten times a second that can be half a metre off for a moment. So they only fall when it's true for this long (seconds) */
const SURE = 0.16

/** The highest thing at this spot that carries here and doesn't lie over `y`: whatever is alight or of stone, or else the street. */
export function under(ledges: readonly Ledge[], x: number, y: number, street: number): number {
  let best = street
  for (const l of ledges) {
    if (!(l.lit || l.stone) || x < l.x0 - HALF || x > l.x1 + HALF) continue
    const top = topAt(l, Math.max(l.x0, Math.min(l.x1, x))); if (top <= y + SAME && top > best) best = top
  }
  return best
}

export class Below {
  /** how much lower they are here than over there. 0 as long as what holds them over there holds here too, and then nothing changes at all */
  drop = 0
  private speed = 0
  private lost = 0
  /** how high we drew them in the last picture */
  private high = 0
  /** what held them last over there, and where. Null: a rope or a line, and those are there on both sides, dark or not */
  private foot: readonly [x: number, y: number] | null = null
  reset(): void { this.drop = this.speed = this.lost = 0; this.foot = null }
  /**
   * x, y, by: where they are over there and what holds them (friend.ts, Spot). told: what held them last, [x, y, 1] or [0, 0, 0] for a rope, and null when their game doesn't say it. carries: how high something carries here, at this place and not over this height.
   * fresh: they've only just come. Gives back how high they are here, and what holds them here.
   */
  step(dt: number, x: number, y: number, by: number, told: readonly number[] | null, carries: (x: number, y: number) => number, fresh: boolean): [y: number, by: number] {
    if (fresh) this.reset()
    if (by > 1.5 || (told && !told[2])) this.foot = null; else if (told) this.foot = [told[0]!, told[1]!]; else if (by < 0.5) this.foot = [x, y]
    const { foot } = this, gap = foot ? foot[1] - carries(...foot) : 0, low = gap > SAME ? gap : 0
    this.lost = low > this.drop && (told || by < 0.5) ? this.lost + dt : 0
    if (fresh) this.drop = low
    else if (low <= this.drop) { this.speed = 0; this.drop = Math.max(low, this.drop - UP * dt) }
    else if (this.speed > 0 || this.lost > (told ? 0 : SURE)) { this.speed = Math.min(MOST, this.speed + PULL * dt); this.drop = Math.min(low, this.drop + this.speed * dt); if (this.drop === low) this.speed = 0 }
    const from = this.high; this.high = y; if (this.drop === 0) return [y, by]
    // Never in the ground here, wherever they've jumped to meanwhile. What they pass on the way down catches them, and what they pass on the way up doesn't
    const fell = y - this.drop, floor = carries(x, Math.max(fell, fresh ? fell : from) - SAME + 0.02); if (fell <= floor) { this.drop = Math.max(0, y - floor); this.speed = 0 }
    const here = (this.high = y - this.drop); return [here, by > 1.5 ? by : here - floor < 0.03 ? 0 : 1]
  }
}
