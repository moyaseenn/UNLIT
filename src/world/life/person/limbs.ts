// Arms and legs: from where a hand or a boot has to be to the elbow or the knee that fits, and to the bones the skin hangs on.
import { add, bone, chain, cross, dot, knee, long, mix, shift, stick, sub, turn, unit, type Bone, type V3 } from '../flesh'
import type { Frame } from './frame'

const half = (a: V3, b: V3): V3 => unit(add(unit(a), unit(b)))
/** a way in the street, as a bone sees it */
export const aimBack = (b: Bone, d: V3): V3 => [b[0] * d[0] + b[4] * d[1] + b[8] * d[2], b[1] * d[0] + b[5] * d[1] + b[9] * d[2], b[2] * d[0] + b[6] * d[1] + b[10] * d[2]]
/** only how it is turned, without a place */
export const turned = (b: Bone): Bone => [b[0], b[1], b[2], 0, b[4], b[5], b[6], 0, b[8], b[9], b[10], 0]
/** Between two bones that are turned very differently: mixed, then made straight again, so nothing gets thin on the way */
export const swing = (a: Bone, b: Bone, k: number): Bone => { if (k <= 0) return a; if (k >= 1) return b; const m = a.map((x, i) => mix(x, b[i]!, k)), x = unit([m[0]!, m[4]!, m[8]!]), y0: V3 = [m[1]!, m[5]!, m[9]!], y = unit(add(y0, x, -dot(x, y0))); return bone(x, y, cross(x, y), [m[3]!, m[7]!, m[11]!]) }

/** A leg. z: 1 the right one, -1 the left one. hips: their bone. ankle: where it has to be, tip: how the boot tips. ahead: which way the knee points, yaw: how far the boot is turned (degrees) */
export function legOf(f: Frame, z: 1 | -1, hips: Bone, hip: V3, ankle: V3, tip: number, ahead: V3, front: V3, yaw: number): { thigh: Bone; knee: Bone; shin: Bone; foot: Bone; /** where the knee and the ankle are */ at: [V3, V3]; /** how far the thigh is swung forward, in degrees */ swung: number } {
  const [H, side] = f.hip, k = knee(hip, ankle, H - f.knee, f.knee - f.ankle, ahead), a = add(k, unit(sub(ankle, k)), f.knee - f.ankle), d = aimBack(hips, sub(k, hip)), swung = Math.atan2(d[0], -d[1]) * 57.3, lift = Math.min(1, Math.max(0, (swung - 15) / 70)), mid = half(sub(hip, k), sub(k, a))
  const back = shift([0, -H, -side * z]), low = shift([0, -f.knee, -side * z])
  return { thigh: chain(stick(add(hip, [0, (-0.052 * lift * lift * (3 - 2 * lift) * H) / 0.545, 0]), k, front), back), knee: chain(stick(k, sub(k, mid), front), low), shin: chain(stick(k, a, front), low), foot: chain(shift(a), turn('y', yaw), turn('z', tip), shift([0, -f.ankle, -side * z])), at: [k, a], swung }
}

/** An arm. shoulder: where it is, wrist: where the hand has to be, out: which way the elbow points. It gives back how the hand hangs on when it holds nothing */
export function armOf(f: Frame, z: 1 | -1, shoulder: V3, wrist: V3, out: V3): { upper: Bone; elbow: Bone; fore: Bone; /** where the elbow and the wrist are */ at: [V3, V3]; hanging: Bone } {
  const U = f.shoulder[0] - f.elbow, F = f.elbow - f.wrist, side = -f.shoulder[1] * z, e = knee(shoulder, wrist, U, F, out), w = add(e, unit(sub(wrist, e)), F), ahead = unit(sub(add(shoulder, sub(w, shoulder), 0.5), e)), look: V3 = long(ahead) > 0.5 ? ahead : [1, 0, 0], b = stick(e, w, look)
  return { upper: chain(stick(shoulder, e, look), shift([0, -f.shoulder[0], side])), elbow: chain(stick(e, sub(e, half(sub(shoulder, e), sub(e, w))), look), shift([0, -f.elbow, side])), fore: chain(b, shift([0, -f.elbow, side])), at: [e, w], hanging: chain(shift(w), turned(b), shift([0, -f.wrist, side])) }
}
