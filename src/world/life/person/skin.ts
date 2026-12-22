// The body itself, for everybody: a jacket, sleeves, trousers and boots, cut on our girl's measures and fitted to whoever wears them (fit in frame.ts). It hangs on the bones of person.ts.
// Heads and hands come from life/town, whatever somebody wears over this from there too.
import { Flesh, type Mark, type V2, type V3 } from '../flesh'
import { INK, LINE } from '../ink'
import { fit, type Frame } from './frame'
import { BONE } from './person'

export type Part = 'torso' | 'leg' | 'boot' | 'sleeve'
/** Where a place of it lies on the painted sheet. round: -pi..pi, 0 in front (on a boot: metres along the foot). high: metres over the street, on our girl's measures, so a painted jacket fits everybody. s: 0 right, 1 left */
export type SkinPaper = (part: Part, round: number, high: number, s: 0 | 1) => V2
/** the numbers for the pen: two different ones meet in a line, a half grows out of its neighbour */
export interface Things { torso: number; legs: V2; arms: V2 }
export const THINGS: Things = { torso: 3, legs: [6.5, 7.5], arms: [4, 5] }

type Ring = [high: number, deep: number, wide: number, bone: number]
export function skin(f: Flesh, frame: Frame, paper: SkinPaper, only: readonly Part[] = ['torso', 'leg', 'boot', 'sleeve'], things = THINGS): void {
  const to = fit(frame), tau = Math.PI * 2, thick = frame.size.thick, foot = frame.size.foot, grown = Math.max(0, frame.weight - 0.3)
  /** level rings round a middle. thin: they grow with the thickness of the limb, not with the width of the body */
  const rings = (part: Part, s: 0 | 1, z: number, list: Ring[], n: number, thin: number, mark: Omit<Mark, 'bone'>): void => {
    f.sheet(list.map(([y, x, w, bone]) => Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * tau - Math.PI, c = Math.cos(a) * x, q = Math.sin(a) * w, m = thin ? to([0, y, z]) : null, at: V3 = m ? [m[0] + c * thin, m[1], m[2] + q * thin] : to([c, y, q]); return { at, paper: paper(part, a, y, s), mark: { ...mark, bone } } })), { back: list[0]![0] > list[list.length - 1]![0] })
  }
  if (only.includes('torso')) rings('torso', 0, 0, [[0.462, 0.06, 0.085, BONE.hips], [0.44, 0.104, 0.132, BONE.hips], [0.5, 0.106, 0.136, BONE.hips], [0.545, 0.1, 0.13, BONE.hips], [0.6, 0.098, 0.128, BONE.waist], [0.67, 0.102, 0.134, BONE.chest], [0.75, 0.1, 0.136, BONE.chest], [0.82, 0.088, 0.118, BONE.chest], [0.862, 0.062, 0.07, BONE.neck], [0.9, 0.05, 0.052, BONE.neck]], 16, 0, { thing: things.torso, line: LINE.full, round: 0.12 * thick, ink: INK.wing })
  for (const s of [0, 1] as const) {
    const z = s ? -1 : 1, T = BONE.thigh[s], K = BONE.knee[s], S = BONE.shin[s], F = BONE.foot[s], fat = thick * (1 + grown * 0.35)
    if (only.includes('leg')) rings('leg', s, 0.068 * z, [[0.57, 0.06, 0.05, T], [0.5, 0.068, 0.06, T], [0.42, 0.067, 0.063, T], [0.355, 0.06, 0.058, T], [0.31, 0.058, 0.056, K], [0.265, 0.056, 0.054, S], [0.2, 0.054, 0.052, S], [0.14, 0.05, 0.048, S]], 10, fat, { thing: things.legs[s], line: LINE.full, round: 0.06 * fat, ink: INK.wing })
    if (only.includes('boot')) {
      rings('boot', s, 0.068 * z, [[0.165, 0.045, 0.045, S], [0.172, 0.06, 0.058, S], [0.13, 0.06, 0.058, S], [0.085, 0.058, 0.056, F]], 10, Math.max(foot, thick * 0.95), { thing: things.legs[s], line: LINE.full, round: 0.06, ink: INK.small })
      const mid = to([0, 0.075, 0.068 * z]) // the shoe itself: from the heel to the toes, flat below
      f.sheet(([[-0.086, 0.03, 0.05, 0.02], [-0.078, 0.05, 0.088, 0.004], [-0.03, 0.057, 0.122, 0], [0.03, 0.058, 0.12, 0], [0.085, 0.062, 0.098, 0], [0.13, 0.062, 0.084, 0.003], [0.162, 0.05, 0.068, 0.01], [0.176, 0.022, 0.05, 0.022]] as [number, number, number, number][]).map(([x, w, h, low]) => Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * tau, c = Math.cos(a), sn = Math.sin(a), y = (h + low) / 2 + ((h - low) / 2) * (c < 0 ? -(Math.abs(c) ** 0.5) : c); return { at: [mid[0] + x * foot, y * foot, mid[2] + (sn * w * (c < 0 ? 1.04 : 1) + z * 0.006) * foot] as V3, paper: paper('boot', x, y, s), mark: { bone: F, thing: things.legs[s], line: LINE.full, round: 0.06, ink: INK.small } } })), { back: true })
    }
    if (only.includes('sleeve')) { const U = BONE.upper[s], E = BONE.elbow[s], A = BONE.fore[s]; rings('sleeve', s, 0.118 * z, [[0.835, 0.03, 0.03, U], [0.805, 0.055, 0.052, U], [0.745, 0.053, 0.051, U], [0.69, 0.049, 0.047, U], [0.65, 0.048, 0.046, E], [0.61, 0.046, 0.045, A], [0.555, 0.046, 0.045, A], [0.515, 0.047, 0.046, A], [0.518, 0.03, 0.03, A]], 10, thick, { thing: things.arms[s], line: LINE.full, round: 0.05 * thick, ink: INK.small }) }
  }
}
