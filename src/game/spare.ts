/**
 * Two of us in front of one board. Whoever comes second gets a place of their own beside the first, on something that holds them,
 * so nobody stands inside anybody and nobody stands between two who talk.
 *
 * Only pure numbers in here (tests/spare.test.ts goes through every floor of the first ten houses). Who is drawn where: friend.ts.
 */
import { topAt, type Ledge } from '../move/body'

/** Somebody, or two who talk, and how much of the floor on either side of them is theirs. `who`: where they stand themselves */
export interface Taken { from: number; to: number; who: readonly number[] }
/** x: along the street. turn: the lantern would hang right before somebody's face, so they look the other way */
export interface Spare { x: number; turn: boolean }

/** two tops count as one floor when they're this near in height, and nobody stands closer to an edge than this */
const SAME = 0.35, EDGE = 0.25
/** the lantern hangs a meter in front of whoever carries it, and this much around it belongs to it */
const STICK = 1, LAMP = 0.45

/**
 * The nearest free place for somebody who'd like to stand at `x`, on the floor that is `y` high. `now`: where we see them right now, `face`: which way they look.
 * They only walk past somebody when there's no room on their own side, and with `past` false not even then. `edge`: how near to an end they may stand. null: no room at all.
 */
export function spare(x: number, y: number, now: number, face: number, ledges: readonly Ledge[], taken: readonly Taken[], past = true, edge = EDGE): Spare | null {
  let best: Spare | null = null, least = Infinity
  for (const l of ledges) {
    if (!(l.lit || l.stone) || Math.abs(topAt(l, Math.max(l.x0, Math.min(l.x1, x))) - y) > SAME) continue
    // what's left of it when everybody has their share
    let free: [number, number][] = [[l.x0 + edge, l.x1 - edge]]
    for (const t of taken) free = free.flatMap(([a, b]): [number, number][] => [[a, Math.min(b, t.from)], [Math.max(a, t.to), b]]).filter(([a, b]) => a <= b)
    for (const [a, b] of free) {
      // the nearest point of it, and the nearest one where the lantern hangs in nobody's face
      const hits = (p: number): boolean => taken.some(t => t.who.some(w => Math.abs(p + face * STICK - w) < LAMP)), near = Math.max(a, Math.min(b, x)), shy = near + (near > x ? 1 : -1) * 0.85
      for (const p of [near, Math.max(a, Math.min(b, shy))]) {
        const by = taken.some(t => t.who.some(w => (w - now) * (w - p) < 0)); if (by && !past) continue
        const turn = hits(p), cost = Math.abs(p - x) + (by ? 4 : 0) + (turn ? 1.2 : 0); if (cost < least) { least = cost; best = { x: p, turn } }
      }
    }
  }
  return best
}
