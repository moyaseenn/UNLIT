// Where every part of the cat lies on her painted sheet (public/assets/paint/cat.webp, painted by tools/paint/life/cat.ts). The face is there three times: asleep, one eye a slit, awake and cross.
import { Vector4 } from 'three'
import { onSheet, type Place } from '../paper'
import type { CatPaper, Part } from './shape'

export const WIDE = 1024, HIGH = 736
export const PLACE: Record<Part, Place> = {
  body: { at: [0, 0], from: [-0.5, 0.56], k: 480, size: [1.36, 0.58] }, ear: { at: [664, 0], from: [-0.085, 0.165], k: 560, size: [0.17, 0.33] }, tail: { at: [768, 0], from: [-0.01, 0.23], k: 248, size: [1.03, 0.25] },
  face: { at: [0, 288], from: [-0.22, 0.2], k: 760, size: [0.44, 0.41] }, paw: { at: [0, 612], from: [-0.02, 0.15], k: 580, size: [1.74, 0.2] },
}
/** one drawing of the face beside the other */
export const FACE_STEP = Math.round(PLACE.face.size[0] * PLACE.face.k) + 4, EYES = { shut: 0, slit: 1, cross: 2 }
export const catPaper: CatPaper = (part, x, y) => { const [u, v] = onSheet(PLACE[part], x, part === 'tail' ? y * 0.2 : y); return [u / WIDE, v / HIGH] }
const f = PLACE.face, w = f.size[0] * f.k, h = f.size[1] * f.k
/** place 0 of the body: the face, one drawing for each of EYES */
export const AGAIN: [Vector4, Vector4][] = [[new Vector4((f.at[0] + 2) / WIDE, (f.at[1] + 2) / HIGH, (f.at[0] + w - 2) / WIDE, (f.at[1] + h - 2) / HIGH), new Vector4((f.at[0] + 2) / WIDE, (f.at[1] + 2) / HIGH, (w - 4) / WIDE, (h - 4) / HIGH)]]
