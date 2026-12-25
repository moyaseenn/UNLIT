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
/** how they fall, and how fast they get back up to something that is here as well (metres, seconds) */
const PULL = 26, MOST = 13, UP = 9
/** Where they are is told ten times a second. In between somebody still stands and is half a metre up already, or lands and isn't down yet. So they only fall when nothing has carried them for this long (seconds) */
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
  /** for how long nothing under them has carried */
  private lost = 0
  reset(): void { this.drop = this.speed = this.lost = 0 }
  /** y, by: how high they are over there and what holds them (friend.ts, Spot). carries: what is under a height here. fresh: they've only just come. Gives back the same two for here */
  step(dt: number, y: number, by: number, carries: (y: number) => number, fresh: boolean): [y: number, by: number] {
    if (fresh) this.reset()
    if (by < 0.5) {
      const floor = carries(y), low = y - floor > SAME ? y - floor : 0
      this.lost = low > this.drop ? this.lost + dt : 0
      if (fresh) this.drop = low
      else if (low > this.drop) { if (this.lost < SURE && this.speed === 0) return this.here(y, by, carries); this.speed = Math.min(MOST, this.speed + PULL * dt); this.drop = Math.min(low, this.drop + this.speed * dt); if (this.drop === low) this.speed = 0 }
      else { this.speed = 0; this.drop = Math.max(low, Math.min(this.drop - UP * dt, y - carries(y - this.drop))) } // (up again, and never out of the ground)
    } else if (by > 1.5) { this.speed = 0; this.drop = Math.max(0, this.drop - UP * dt) } // (a rope or a line is there on both sides, dark or not)
    else if (this.drop > 0) {
      // they jump again over there while they're still on their way down here
      if (this.speed > 0) { this.speed = Math.min(MOST, this.speed + PULL * dt); this.drop += this.speed * dt }
      const floor = carries(y - this.drop); if (y - this.drop <= floor) { this.drop = Math.max(0, y - floor); this.speed = 0 }
    }
    if (by >= 0.5) this.lost = 0
    return this.here(y, by, carries)
  }
  private here(y: number, by: number, carries: (y: number) => number): [y: number, by: number] {
    if (this.drop === 0) return [y, by]
    const here = y - this.drop; return [here, by > 1.5 ? by : here - carries(here) < 0.03 ? 0 : 1]
  }
}
