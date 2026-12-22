// Round metal: pipes, pots, rings, wires. Its paint is drawn like a pipe that was rolled open (tools/paint/iron.ts): once round the thing is once down the strip. So a dark patch, a pale side, a cloud of rust lie where a painter would put them, seen from the lamp.
// Every corner of round metal says how far along the thing it is, how far round (0 where it mirrors the sky towards the lamp, + away from the lamp, pi at the back), and which way the thing runs there. The last one lets the lamp's white streak run along a pipe (shaders.ts, "pipe"): a bent tube is a mirror that's bent one way only (docs/research/real/metal.md). On a ball the streak stays a dot.
import type { V3 } from './pen'
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], TAU = Math.PI * 2
const unit = (v: V3): V3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
const TURN = unit([-0.4, 0.42, 0.81]), UP = unit([0.35, 1, 0.12])
/** The strip is drawn for a pipe 40 cm thick. A wire gets the same picture small, a big pot gets it big. */
export const HALF = 0.2
/** How far round a thing with the axis A the direction n looks, in radians. */
export function roundAt(n: V3, A: V3): number { const k = dot(TURN, A), L = unit([TURN[0] - A[0] * k, TURN[1] - A[1] * k, TURN[2] - A[2] * k]); return Math.atan2((L[1] * n[2] - L[2] * n[1]) * A[0] + (L[2] * n[0] - L[0] * n[2]) * A[1] + (L[0] * n[1] - L[1] * n[0]) * A[2], dot(L, n)) }
/** Which side is the one away from the lamp: on what stands the right one, on what lies the lower one. Where a bent pipe goes over from one to the other, both sides are the same to the lamp: there the paint gets calm and wide, and goes on mirrored. Multiply roundAt() by this, then it doesn't matter which way A points. */
export const sideOf = (A: V3): number => { const w = dot(UP, A); return w / Math.hypot(w, 0.08) }
export const pointed = (A: V3, like?: V3): V3 => ((like ? dot(like, A) : dot(UP, A)) < 0 ? [-A[0], -A[1], -A[2]] : A)
/** How far the white streak runs: 0.86 on a straight pipe, 0 on a ball. bend: how much the thing bends along itself, as a part of how much it bends round itself (0 a pipe, 1 a ball). */
export const runsOf = (bend: number): number => 0.86 * Math.max(0, 1 - 1.3 * Math.min(1, Math.abs(bend)))
/** The way it runs, packed into two numbers: `top` (how steep) and `v` (its compass angle, plus 16 for every fifteenth of how far the streak runs). near: the angle at the corner before, so that no number jumps inside a face. */
export function wayOf(A: V3, runs: number, near?: number): { top: number; v: number; angle: number } {
  let w = Math.abs(A[1]) > 0.9995 ? near ?? 0 : Math.atan2(A[2], A[0]); if (near !== undefined) { while (w - near > Math.PI) w -= TAU; while (near - w > Math.PI) w += TAU } if (Math.abs(w) > 7.5) w -= Math.sign(w) * TAU
  return { top: 20 + 10 * A[1], v: w + 16 * Math.round(runs * 15), angle: w }
}
