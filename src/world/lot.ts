/**
 * A building as something to climb. Whatever a front looks like, these places
 * are always where this file says, so the answers, the feet, the camera and the
 * people all agree without asking.
 *
 * Everything is in the building's own metres: x along the street with 0 in the
 * middle, y up from the pavement, z out from the wall towards the reader. Half
 * of the buildings are mirrored (flip -1); fronts are always drawn unmirrored.
 *
 *            beacon  14.4        T                a lamp on a mast
 *            sign           [ H E L L O ]         the fourth answer, against the sky
 *            roof    10.8   =============
 *            answer 2           H E L L O
 *            terrace  7.2   ====
 *            answer 1         H E L L O
 *            terrace  3.6                 ====
 *            answer 0       H E L L O    | door |
 *            street   0     ________________________
 */
import type { Board } from './shape'

/** one floor */
export const H = 3.6
/** half of the widest a building may be */
export const WIDE = 5.2
/** answers hang in this plane, and this is where feet stand on them */
export const SIGN_Z = 1.0
/** how far a terrace reaches out from the wall */
export const DEEP = 1.5
/** how wide an answer may be */
export const AREA = 6.4

export interface Span { x0: number; x1: number; y: number }
export const STREET: Span = { x0: -5.6, x1: 5.6, y: 0 }
export const LOW: Span = { x0: 1.7, x1: 5.2, y: H }
export const HIGH: Span = { x0: -5.2, x1: -1.7, y: 2 * H }
export const ROOF: Span = { x0: -3.0, x1: 3.0, y: 3 * H }
/** where the beacon hangs, and the perch under it */
export const BEACON = { x: 0, y: 4 * H + 1.5 }
export const PERCH: Span = { x0: -0.9, x1: 0.9, y: 4 * H }
export const DOOR = 3.45

/** Climb 0 to 2 are the floors, 3 is the beacon. */
export type Climb = 0 | 1 | 2 | 3
export const CLIMBS = 4

// The house's own answer never gets to where the two of them stand (shot.ts), or to where her lantern hangs.
const flat: Board[] = [
  { from: STREET, to: LOW, x0: -5.1, x1: 0.9 },
  { from: LOW, to: HIGH, x0: -AREA / 2, x1: 2.55 },
  { from: HIGH, to: ROOF, x0: -0.9, x1: 5.1 },
  { from: ROOF, to: PERCH, x0: -AREA / 2, x1: 1.6 }, // on the roof you stand beside the letters
]
const turn = (s: Span): Span => ({ x0: -s.x1, x1: -s.x0, y: s.y })
export const spanOf = (s: Span, flip: number): Span => (flip < 0 ? turn(s) : s)
/** The two ledges of a climb and the free wall between them, in metres from the building's middle. */
export function boardOf(n: Climb, flip: number): Board {
  const b = flat[n]!
  return flip < 0 ? { from: turn(b.from), to: turn(b.to), x0: -b.x1, x1: -b.x0 } : b
}
/** Where the lamp is plugged in for each climb, where its owner stands, and where you do. The last one you do alone: they watch from the first terrace. */
export const PLUG = [{ x: 1.75, y: 0 }, { x: 2.1, y: H }, { x: -2.1, y: 2 * H }, { x: 2.5, y: 3 * H }] as const
export const OWNER = [{ x: 2.35, y: 0 }, { x: 2.75, y: H }, { x: -2.75, y: 2 * H }, { x: 3.6, y: H }] as const
export const STAND = [{ x: 3.45, y: 0 }, { x: 3.75, y: H }, { x: -3.75, y: 2 * H }, { x: 1.9, y: 3 * H }] as const

/** What stays free so the answers can be read: nothing of the building may stand further out than `z` inside it. */
export const CLEAR = flat.map(b => ({ x0: b.x0 - 0.1, x1: b.x1 + 0.1, y0: b.from.y + 0.25, y1: b.to.y, z: 0.7 }))
