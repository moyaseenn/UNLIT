// Where every part of the gull lies on its painted sheet (public/assets/paint/gull.webp, painted by tools/paint/life/gull.ts).
// Body, wing, beak, foot and tail lie beside each other; the face is there six times, once for every way the eye can be. The eye is painted on the head: it can't come off.
import { Vector4 } from 'three'
import type { V2 } from '../flesh'
import { onSheet, type Place } from '../paper'
import type { Paper } from './shape'
import type { WingPaper } from './wing'

export const WIDE = 1280, HIGH = 1184
export const PLACE: Record<Parameters<Paper>[0], Place> = {
  body: { at: [0, 0], from: [-0.74, 1.46], k: 400, size: [1.46, 1.16] }, beak: { at: [604, 0], from: [0.53, 1.36], k: 540, size: [0.41, 0.2] }, foot: { at: [604, 172], from: [-0.06, 0.26], k: 480, size: [0.48, 0.52] }, tail: { at: [838, 236], from: [-0.97, 0.24], k: 480, size: [0.6, 0.48] },
  cover: { at: [0, 484], from: [-0.51, 1.12], k: 480, size: [0.945, 0.54] }, arm: { at: [457, 484], from: [-0.8, 1.05], k: 460, size: [0.94, 0.55] }, hand: { at: [893, 484], from: [-1.12, 0.93], k: 430, size: [0.86, 0.4] },
}
/** the open wing from above and from below: out from the shoulder to the right, forward up */
export const OPEN: [Place, Place] = [0, 640].map(x => ({ at: [x, 748], from: [-0.06, 0.13], k: 304, size: [2.08, 0.83] })) as [Place, Place]
/** the piece of the body that the face covers: left, top, wide, high */
export const FACE = [0.3, 1.46, 0.42, 0.34] as const, FACES: V2 = [0, 1006], FACE_K = 500
/** the side of the body, drawn a second time for when the wing is up: without the shadow of the wing */
export const SIDE = [-0.72, 1.08, 1.18, 0.72] as const, SIDES: V2 = [924, 0], SIDE_K = 300
export const gullPaper: Paper = (part, x, y) => { const [u, v] = onSheet(PLACE[part], x, y); return [u / WIDE, v / HIGH] }
export const wingPaper: WingPaper = (out, forward, below) => { const [u, v] = onSheet(OPEN[below ? 1 : 0], out, forward); return [u / WIDE, v / HIGH] }
/** The faces, in the order they lie on the sheet. film: the pale skin a bird blinks with, it slides across from the beak's side and the eye stays round. doze: the lower lid comes up, only when he's sleepy */
export const EYE = { open: 0, film: 1, filmed: 2, doze: 3, shut: 4, wide: 5 }

const again = ([l, t, w, h]: readonly [number, number, number, number], at: V2, k: number): [Vector4, Vector4] => { const rim = 2 / k, a = gullPaper('body', l + rim, t - rim), b = gullPaper('body', l + w - rim, t - h + rim); return [new Vector4(...a, ...b), new Vector4((at[0] + 2) / WIDE, (at[1] + 2) / HIGH, (w * k - 4) / WIDE, (h * k - 4) / HIGH)] } // what is swapped is two dots smaller than what is painted, or its edge would show
/** what is there more than once: the face (place 0 of the body, one drawing for each EYE), and the side without the wing's shadow (place 1) */
export const AGAIN: [Vector4, Vector4][] = [again(FACE, FACES, FACE_K), again(SIDE, SIDES, SIDE_K)]
