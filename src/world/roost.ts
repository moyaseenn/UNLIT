/**
 * Whatever sits on a house sits ON it. Somebody types in where a gull or a pot
 * goes, then the house gets a new roof, and a hand's breadth of sky shows under
 * its feet. So nobody trusts those numbers: when a house is finished, a line
 * from above finds what is really there.
 */
import type { V3 } from './pen'

/** How high the thing is that lies under (or just above) this place in the world, or null when there is only air. up, down: how far it may be from where somebody thought it was. */
export function under(drawn: readonly { p: ArrayLike<number>; i: ArrayLike<number> }[], at: V3, up = 0.5, down = 1.2): number | null {
  let best: number | null = null; const [x, y, z] = at
  for (const k of drawn) {
    const P = k.p, I = k.i
    for (let f = 0; f < I.length; f += 3) {
      const a = I[f]! * 3, b = I[f + 1]! * 3, c = I[f + 2]! * 3, ax = P[a]! - x, az = P[a + 2]! - z, bx = P[b]! - x, bz = P[b + 2]! - z, cx = P[c]! - x, cz = P[c + 2]! - z
      if ((ax > 0 && bx > 0 && cx > 0) || (ax < 0 && bx < 0 && cx < 0) || (az > 0 && bz > 0 && cz > 0) || (az < 0 && bz < 0 && cz < 0)) continue
      const u = bx * cz - cx * bz, v = cx * az - ax * cz, w = ax * bz - bx * az, all = u + v + w; if (Math.abs(all) < 1e-9 || Math.min(u / all, v / all, w / all) < -1e-6) continue
      const h = (P[a + 1]! * u + P[b + 1]! * v + P[c + 1]! * w) / all; if (h < y + up && h > y - down && (best === null || h > best)) best = h
    }
  }
  return best
}
