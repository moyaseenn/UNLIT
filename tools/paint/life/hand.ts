// Paints a hand: plain skin, redder at the knuckles and the tips, pale nails, and the dark lines between the fingers, which stay where they are however the hand closes (src/world/life/hand.ts).
import type { V2 } from '../../../src/world/life/flesh'
import { HAND_ROOM } from '../../../src/world/life/hand'
import type { Easel } from './easel'

/** the colours of somebody's skin. old: 0 a kid .. 1 very old, with knuckles, veins and spots */
export interface Skin { skin: string; skinPale: string; skinRed: string; skinDeep: string; old?: number; /** a painted glove instead */ glove?: boolean }

export function paintHand(e: Easel, at: V2, c: Skin): void {
  const old = c.old ?? 0
  // the palm. across: -1..1 round it, 0 is the back of the hand, more than 0 the thumb's side. down: 0..1 from the wrist to the knuckles
  const k = 47, p = (x: number, y: number): V2 => [x, -y * (52 / k) - 2 / k]
  e.on({ at, from: [-1 - 2 / k, 0], k, size: [98 / k, HAND_ROOM[1] / k] }, c.skin, () => {
    e.area([p(-0.32, 0.25), p(0.34, 0.25), p(0.3, 0.75), p(-0.3, 0.75)], c.skinPale, { alpha: 0.65, blur: 0.09 }); for (const s of [-1, 1]) e.area([p(s * 0.6, 0), p(s * 1.05, 0), p(s * 1.05, 1.05), p(s * 0.62, 1.05)], c.skinRed, { alpha: 0.42, blur: 0.1, round: false }) // the inside of a hand is redder
    e.area([p(-1.05, -0.05), p(1.05, -0.05), p(1.05, 0.14), p(-1.05, 0.14)], c.skinDeep, { alpha: 0.75, blur: 0.06, round: false }) // the sleeve's shade
    for (const x of [-0.24, 0, 0.24]) { e.spot(p(x, 0.86), [0.085, 0.1], c.skinRed, { alpha: 0.75, blur: 0.03 }); e.stroke([p(x - 0.05, 0.8), p(x, 0.765), p(x + 0.05, 0.8)], c.skinDeep, { wide: [0, 0.03 + 0.02 * old, 0] }); if (old > 0.3) e.stroke([p(x * 0.8, 0.74), p(x * 0.55 + 0.02, 0.5), p(x * 0.4, 0.3)], c.skinDeep, { wide: [0, 0.03, 0.02, 0] }) }
    if (old > 0.5) for (const [x, y] of [[-0.12, 0.42], [0.16, 0.55], [0.05, 0.3]] as const) e.spot(p(x, y), [0.028, 0.024], c.skinDeep, { alpha: 0.7 })
    e.stroke([p(0.62, 0.36), p(0.8, 0.5), p(0.92, 0.86)], c.skinDeep, { wide: [0, 0.045, 0.02] }); e.stroke([p(-0.66, 0.72), p(-0.85, 0.66), p(-1.02, 0.6)], c.skinDeep, { wide: [0, 0.04, 0.03] }) // two lines in the palm
  })
  // three fingers and the thumb. The black runs along the sides that lie against each other
  for (const f of [0, 1, 2, 3]) {
    const q = 20, r = (x: number, y: number): V2 => [x, -y * (52 / q) - 2 / q], j1 = f === 3 ? 0.4 : 0.45, j2 = f === 3 ? 0.71 : 0.72
    e.on({ at: [at[0] + 98 + f * 42, at[1]], from: [-1.1, 0], k: q, size: [2.1, HAND_ROOM[1] / q] }, c.skin, () => {
      e.area([r(-0.3, 0.05), r(0.3, 0.05), r(0.24, 0.8), r(-0.24, 0.8)], c.skinPale, { alpha: 0.5, blur: 0.1 }); for (const s of [-1, 1]) e.area([r(s * 0.66, 0), r(s * 1.1, 0), r(s * 1.1, 1.05), r(s * 0.66, 1.05)], c.skinRed, { alpha: 0.4, blur: 0.1, round: false })
      e.area([r(-1.1, 0.8), r(1.1, 0.8), r(1.1, 1.1), r(-1.1, 1.1)], c.skinRed, { alpha: 0.65, blur: 0.14, round: false })
      for (const j of [j1, j2]) { e.spot(r(0, j), [0.26, 0.14], c.skinRed, { alpha: 0.6, blur: 0.06 }); e.stroke([r(-0.24, j - 0.012), r(0, j - 0.03), r(0.24, j - 0.012)], c.skinDeep, { wide: [0, 0.07 + 0.05 * old, 0] }); if (old > 0.3) e.stroke([r(-0.18, j + 0.03), r(0, j + 0.016), r(0.18, j + 0.03)], c.skinDeep, { wide: [0, 0.07, 0] }); for (const s of [-1, 1]) e.stroke([r(s * 0.7, j), r(s * 1.05, j)], c.skinDeep, { wide: [0, 0.1] }) }
      if (!c.glove) { e.spot(r(0, 0.875), [0.27, 0.2], c.skinDeep); e.spot(r(0, 0.88), [0.215, 0.165], c.skinPale) }
      for (const s of f === 0 ? [-1] : f === 1 ? [-1, 1] : f === 2 ? [1] : []) e.stroke([r(s * 0.5, -0.02), r(s * 0.5, 0.3), r(s * 0.49, 0.62), r(s * 0.47, 0.88)], 'ink', { wide: [0.24, 0.3, 0.28, 0.06] })
    })
  }
}
