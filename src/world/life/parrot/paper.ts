// Where every part of the Admiral lies on his painted sheet (public/assets/paint/parrot.webp, painted by tools/paint/life/parrot.ts).
// His skin is cut open at the back and laid flat, half of it: his other side is the same. The face is there once for every way his eye can be.
import { Vector4 } from 'three'
import type { V2 } from '../flesh'
import { onSheet, type Place } from '../paper'
import type { Paper } from './shape'
import type { WingPaper } from './wing'

export const WIDE = 1280, HIGH = 1280
/** the folded wing on the sheet: across it goes from its front edge (0) to its back, down from the shoulder */
export const ACROSS = 0.5, DOWN = 0.95
export const PLACE: Record<Parameters<Paper>[0], Place> = {
  skin: { at: [0, 0], from: [-0.01, 1.31], k: 400, size: [0.79, 1.39] }, wing: { at: [324, 0], from: [-0.01, 0.01], k: 420, size: [0.52, 0.97] }, cover: { at: [548, 0], from: [-0.01, 0.01], k: 420, size: [0.52, 0.72] },
  under: { at: [772, 0], from: [-0.1, 0.01], k: 320, size: [0.2, 0.98] }, over: { at: [842, 0], from: [-0.1, 0.01], k: 320, size: [0.2, 0.98] }, beak: { at: [912, 0], from: [0.13, 0.95], k: 660, size: [0.3, 0.39] }, foot: { at: [912, 264], from: [-0.01, 0.1], k: 420, size: [0.33, 0.11] },
}
/** the open wing: its blue outside and its gold inside. Out from the shoulder to the right, forward up, in metres */
export const OPEN: [Place, Place] = [0, 440].map(x => ({ at: [x, 562], from: [-0.05, 0.12], k: 300, size: [1.46, 0.86] })) as [Place, Place]
/** the piece of the skin that is his face: left, top, wide, high */
export const FACE = [0, 1.07, 0.38, 0.37] as const, FACES: V2 = [0, 824], FACE_K = 600, PER_ROW = 5
export const parrotPaper: Paper = (part, x, y) => { const [a, b] = part === 'wing' || part === 'cover' ? [x * ACROSS, -y * DOWN] : [x, y], [u, v] = onSheet(PLACE[part], a, b); return [u / WIDE, v / HIGH] }
export const wingPaper: WingPaper = (out, forward, inside) => { const [u, v] = onSheet(OPEN[inside ? 1 : 0], out, forward); return [u / WIDE, v / HIGH] }
/** The faces, in the order they lie on the sheet. pin: a tiny pupil and the brow pulled down, he doesn't like it. wide: a big pupil, brow up. bored: the lid half way. film: the pale skin a bird blinks with. blush: wide, and his cheeks go red */
export const EYE = { calm: 0, pin: 1, wide: 2, bored: 3, film: 4, shut: 5, blush: 6 }
export const faceAt = (i: number): V2 => [FACES[0] + (i % PER_ROW) * FACE[2] * FACE_K, FACES[1] + Math.floor(i / PER_ROW) * FACE[3] * FACE_K]
/** what is there more than once: the face, one window on the body and a list of all its drawings */
export const AGAIN: [Vector4, Vector4[]][] = (() => {
  const [l, t, w, h] = FACE, rim = 2 / FACE_K, a = parrotPaper('skin', l + rim, t - rim), b = parrotPaper('skin', l + w - rim, t - h + rim)
  return [[new Vector4(...a, ...b), Object.values(EYE).map(i => { const at = faceAt(i); return new Vector4((at[0] + 2) / WIDE, (at[1] + 2) / HIGH, (w * FACE_K - 4) / WIDE, (h * FACE_K - 4) / HIGH) })]]
})()
