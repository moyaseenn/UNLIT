/**
 * Whatever looks like something you can stand on holds, and whatever doesn't hold can't look like a ledge.
 *
 * A player who had never seen the game ran along the tower's long board and fell through the half of it that
 * was only painted, about ten times. The four big ledges of lot.ts are known to the feet already. Everything
 * else on a front that sticks out like a ledge says so here, and holds from the moment its floor is lit.
 * tools/fronts/edges.mjs drops somebody on every edge of every house and names the ones that don't hold.
 */
import type { Kit } from './kit'

/** Feet hold here from x0 to x1 at height y, in the metres of the house. */
export function holds(k: Kit, x0: number, x1: number, y: number): void {
  const p = k.p, a = p.s0 + p.local(x0, y, 0)[0], b = p.s0 + p.local(x1, y, 0)[0]
  k.n.platforms.push({ s0: Math.min(a, b), s1: Math.max(a, b), y: p.world(x0, y, 0)[1], r: 1.6, kind: 'roof' }) // on a mirrored house left is right
}

/** From x0 to x1 and y0 to y1 something stands out so far that nobody gets past behind it: she steps out and goes by in front, and her face stays free. */
export function passes(k: Kit, x0: number, x1: number, y0: number, y1: number): void {
  const p = k.p, a = p.s0 + p.local(x0, y0, 0)[0], b = p.s0 + p.local(x1, y0, 0)[0]
  k.n.bars.push({ x0: Math.min(a, b), x1: Math.max(a, b), y0: p.world(x0, y0, 0)[1], y1: p.world(x0, y1, 0)[1] })
}
