// Where every part of a player lies on the painted sheet (public/assets/paint/match.webp and drop.webp, painted by tools/paint/life/player.ts).
// The face lies there once at rest, with its brows, eyes and mouth again beside it for everything they can do (../face.ts). Hood, cape and sleeves are unrolled: across the sheet is round the body, 0 is in front.
import { Vector4 } from 'three'
import type { V2 } from '../flesh'
import { faceAgain } from '../face'
import { onSheet, type Place } from '../paper'
import type { HandPaper } from '../hand'
import type { Part, PlayerPaper } from './shape'

export const WIDE = 1280, HIGH = 880
const round = Math.PI * 2
/** unrolled parts are measured in turns of a circle times this, so that a dot is about as wide as it is high */
export const PLACE: Record<Part, Place> = {
  hood: { at: [0, 0], from: [-Math.PI, 0.78], k: 62, size: [round, 0.89 * 5.4] }, cape: { at: [394, 0], from: [-1.02, 0], k: 218, size: [2.04, 1.34] }, lining: { at: [842, 0], from: [-1.02, 0], k: 212, size: [2.04, 1.38] },
  torso: { at: [0, 304], from: [-Math.PI, 0.94], k: 37, size: [round, 0.52 * 7.4] }, leg: { at: [236, 304], from: [-Math.PI, 0.58], k: 26, size: [round, 0.44 * 11] }, boot: { at: [404, 304], from: [-0.1, 0.23], k: 500, size: [0.3, 0.25] },
  sleeve: { at: [558, 304], from: [-Math.PI, 0.85], k: 20, size: [round, 0.36 * 16] }, hand: { at: [688, 304], from: [-Math.PI, 0.55], k: 24, size: [round, 0.18 * 21] }, scarf: { at: [842, 304], from: [-Math.PI, Math.PI * 2], k: 33, size: [round, 3.6] },
  end: { at: [1054, 304], from: [0, 1], k: 200, size: [1, 0.36] }, pole: { at: [688, 402], from: [0, 0], k: 300, size: [1.55, 0.13] }, face: { at: [0, 448], from: [-0.18, 1.262], k: 700, size: [0.36, 0.385] },
  iron: { at: [640, 722], from: [-Math.PI, -0.05], k: 38, size: [round, 0.61 * 6.6] }, hair: { at: [885, 722], from: [-Math.PI, 0], k: 60, size: [round, 2.6] }, glass: { at: [0, 722], from: [-1.6, -0.198], k: 48, size: [3.2, 0.34 * 9.6] },
}
/** how much each unrolled part is stretched along the body, to fit the dots across */
const TALL: Partial<Record<Part, number>> = { hood: 5.4, torso: 7.4, leg: 11, sleeve: 16, hand: 21, iron: 6.6, glass: 9.6 }
export const GLASS_STEP = PLACE.glass.size[0] * PLACE.glass.k + 4
export const playerPaper: PlayerPaper = (part, x, y) => {
  if (part === 'pole') return [(PLACE.pole.at[0] + (y + 0.55) * 300) / WIDE, (PLACE.pole.at[1] + 3 + ((x + Math.PI) / round) * 32) / HIGH]
  if (part === 'glass') x = Math.max(-1.58, Math.min(1.58, x)) // the back of the glass is as bright as its edge
  const p = PLACE[part], tall = TALL[part] ?? 1, [u, v] = part === 'scarf' ? [p.at[0] + (x + Math.PI) * p.k, p.at[1] + 2 + (y / round) * 78] : part === 'cape' || part === 'lining' ? [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + y * 1.5 * p.k + 3] : part === 'hair' ? [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + 2 + y * (p.size[1] * p.k - 4)] : part === 'end' ? [p.at[0] + 2 + x * 196, p.at[1] + 2 + y * 44] : [onSheet(p, x, 0)[0], p.at[1] + (p.from[1] - y) * tall * p.k]
  return [u / WIDE, v / HIGH]
}
/** for the painter: the point of an unrolled part, `up` metres high on the body and `a` radians round it (0 in front) */
export const unrolled = (part: Part) => (a: number, up: number): V2 => { const top = PLACE[part].from[1]; return [a, top - (top - up) * (TALL[part] ?? 1)] }
const again = (p: Place): [Vector4, Vector4] => { const w = p.size[0] * p.k, h = p.size[1] * p.k; return [new Vector4((p.at[0] + 2) / WIDE, (p.at[1] + 2) / HIGH, (p.at[0] + w - 2) / WIDE, (p.at[1] + h - 2) / HIGH), new Vector4((p.at[0] + 2) / WIDE, (p.at[1] + 2) / HIGH, (w - 4) / WIDE, (h - 4) / HIGH)] }
/** places 0 to 2 of the body: brows, eyes, mouth. Place 3: the glass of the lantern, from lit to dark */
export const AGAIN: [Vector4, Vector4 | Vector4[]][] = [...faceAgain({ at: PLACE.face.at, sheet: [WIDE, HIGH] }), again(PLACE.glass)]
/** the hands: the palm in the upper half of their place, below it the three fingers and the thumb, each unrolled with the back of the hand in the middle */
export const handPaper: HandPaper = (part, a, along) => { const [x, y] = PLACE.hand.at, half = (a + 1) / 2; return part === 'palm' ? [(x + 2 + half * 146) / WIDE, (y + 2 + along * 42) / HIGH] : [(x + 2 + part * 37 + half * 34) / WIDE, (y + 48 + along * 40) / HIGH] }
