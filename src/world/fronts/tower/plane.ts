// @ts-nocheck -- shapes are long lists of corners read by number. Under the game's strict rules every single one would need a "!", so these files are checked in their own workshop instead.
// A flat plane in space, to cut shapes out on: s runs to the right on it, t up, and `out` steps off its front.
import { add, cross, dot, mul, norm, type V3 } from './math'

export interface Plane { n: V3; o: number; ex: V3; ey: V3 }
/** a plane by its normal and distance; ex runs right along it, ey up */
export function plane(n: V3, o: number): Plane { n = norm(n); const ex = norm(cross([0, 1, 0], n)); return { n, o, ex, ey: cross(n, ex) } }
/** a point of a plane from its own coordinates */
export const at = (p: Plane, s: number, t: number, out = 0): V3 => add(add(mul(p.n, p.o + out), mul(p.ex, s)), mul(p.ey, t))
export const flat = (p: Plane, q: V3): [number, number] => [dot(q, p.ex), dot(q, p.ey)]
