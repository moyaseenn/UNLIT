/**
 * Inspector Dov, Customs House. An exclamation mark: two metres of buttoned coat with a very
 * small head on top, a very flat hat and a nose that arrives first. Answers only yes or no.
 */
import { C, POSES, type Act } from '../act'
import { belt, button, leg, mark, piece, places, seam, shoe, trunk } from '../clothes'
import { hat } from '../hats'
import { head, type HeadLook } from '../head'
import { LEVEL, way } from '../paper'
import { arm, BEFORE, Sway, type Design } from '../person'
import { book, bowTie, keys, stamp } from '../things'

const COAT = 'plum', LINING = 'mustard'
const FACE: HeadLook = {
  skin: 'skinPale', blush: 'blush', hair: 'hairGrey', wide: 0.86, jaw: 0.84, chin: 1.12, age: 0.6, neck: 0.047, ear: 1.1,
  eye: { w: 0.215, h: 0.215, pupil: 0.125, lash: 1.1, heavy: 0.34 }, gap: 0.94, eyeY: 0.03, brow: { mat: 'hairGrey', w: 0.2, thick: 0.1, y: 0.32 }, nose: 2, noseK: 1.12, noseY: -0.14, mouthW: 0.21, mouthY: -0.69,
}
const TOP = hat({ mat: 'navy', band: LINING, hair: 'hairGrey', brim: 1.85, curl: 0.1, high: 0.46, taper: 0.98, tilt: 0.1, y: 0.84 })

const ledger = (A: Act, t: number): void => { A.R[1].air(-0.02, -0.4 + 0.01 * Math.sin(t * 1.6), 0.62, 'flat', BEFORE) }

export const dov: Design = {
  frame: {
    slices: [
      { y: 1.5, z: 0.07, a: 0.085, b: 0.08 }, { y: 1.42, z: 0.03, a: 0.165, b: 0.12 }, { y: 1.25, z: -0.02, a: 0.172, b: 0.142 }, { y: 1.0, z: -0.015, a: 0.142, b: 0.13 },
      { y: 0.8, z: 0.02, a: 0.165, b: 0.155 }, { y: 0.52, z: 0.01, a: 0.195, b: 0.18 }, { y: 0.27, z: -0.02, a: 0.225, b: 0.2 },
    ],
    hip: 0.92, arm: 1, armOut: 0.86, armDrop: 0.075, upper: 0.36, fore: 0.34, legX: 0.062, thigh: 0.42, shin: 0.44, shoe: 0.24,
  },
  R: 0.2, up: 0.3, ahead: 0.17, turn: 0.58,
  manner: {
    fold: 0.06, poke: 0, stand: 0.13, stagger: 0.12, pep: 0.85, lead: 0, hand: 0.255, stride: 0.36, lift: 0.07, rock: 0.02, bounce: 0.02, smile: 0.12,
    // the ledger open in the left hand, the stamp ready in the right one
    busy: (A, t) => { ledger(A, t); A.R[0].air(0.34, -0.2, 0.42, 'fist'); const w = A.want; w[C.elbow] = 0.1; w[C.elbow + 1] = 0.1; w[C.skew] = 0.5; w[C.brow] = 0.2 },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'work') { const f = (t * 0.62) % 1, down = f < 0.5 ? 0 : f < 0.58 ? (f - 0.5) / 0.08 : f < 0.72 ? 1 : 1 - (f - 0.72) / 0.28; A.R[0].air(-0.02 - 0.12 * down, 0.1 - 0.42 * down, 0.5 + 0.1 * down, 'fist', BEFORE); w[C.elbow] = 0.5; w[C.nod] = 0.2 + 0.1 * down; w[C.gy] = -0.8; w[C.fold]! += 0.08 * down; w[C.hipY] = 0.02 * down; w[C.lid] = 0.8; w[C.brow] = 0.9 * (1 - down); w[C.smile] = 0.3 * down; return true }
      // whatever happens, the ledger stays open
      if (pose === 'carry' || pose === 'sit' || pose === 'lean' || pose === 'think') { POSES[pose](A, t, A.who); if (pose === 'carry') A.R[0].air(0.34, -0.2, 0.42, 'fist'); ledger(A, t); return true }
      return false
    },
  },
  sways: () => [new Sway(0.7, 1.7, 0.12)],
  swing: (W, dt) => W.S[0]!.to(dt, W.hv + W.vx * 0.4),

  draw(P, W) {
    const { F, q, t } = W, near = F.near, far = 1 - near
    P.level(LEVEL.legs)
    for (const k of [far, near]) { leg(P, F, k, { mat: 'navy', r: [0.062, 0.047, 0.05] }, F.ry[F.rn - 1]! - 0.03); shoe(P, F, k, q.foot, { mat: 'umber', sole: 'ink', len: 0.27, wide: 0.066, high: 0.08, toe: 0.86 }) }
    // ---- the coat: closed by eight brass buttons, open below them
    P.level(LEVEL.trunk).group(); trunk(P, F, { mat: COAT, wave: 0.01 }, t)
    seam(P, F, 0.02, 3.2, 6, 0.7, 0); mark(P, F, [4.0, -1.15, 0, 4.7, -1.0, 0, 5.8, -1.1, 0], 0.5, 0.5); mark(P, F, [4.1, 0.95, 0, 4.9, 0.85, 0, 5.7, 0.95, 0], 0.5, 0.5)
    piece(P, F, 'cloth', [0, -0.8, 0.02, 0, 0.8, 0.02, 1.0, 0.36, 0, 1.75, 0.02, 0, 1.0, -0.36, 0], { ink: 0 })
    for (const s of [-1, 1]) piece(P, F, LINING, [0, 1.25 * s, 0.045, 0, 0.62 * s, 0.03, 1.0, 0.3 * s, 0, 1.85, 0.02 * s, 0, 1.2, 0.62 * s, 0, 1.02, 0.98 * s, 0, 0.72, 0.8 * s, 0], { ink: 0.65 })
    for (const j of [1.95, 2.45, 2.95]) for (const s of [-1, 1]) button(P, F, j, 0.44 * s, 0.022, 'gold')
    belt(P, F, 3.12, 3.34, COAT, 0.65, 0.01); const b = F.at(3.23, 0.02, 0.012); P.group(); { const o = way().all([-0.034, 0.03, 0.034, 0.03, 0.034, -0.03, -0.034, -0.03], b[0]!, b[1]!); P.dip('gold').bulge(0.4).outline(o, true, 0, 0.6).blob(o); P.dip(COAT).bulge(0).blob(way().all([-0.017, 0.014, 0.017, 0.014, 0.017, -0.014, -0.017, -0.014], b[0]!, b[1]!)) }
    for (const s of [-1, 1]) { const w = places(P, F, [3.75, 0.62 * s, 0, 3.75, 1.12 * s, 0, 3.98, 1.12 * s, 0, 3.98, 0.62 * s, 0]); P.dip(COAT).stroke(w, 0.55, 0) }
    { const k = F.at(3.3, -0.85, 0.01); if (k[2]! > 0.1) keys(P, k[0]!, k[1]!, 0.1, W.S[0]!.a) }
    // ---- arms, head
    const look = { sleeve: { mat: COAT, r: [0.092, 0.078, 0.07, 0.068, 0.07] as const, end: 0.92, cuff: LINING, turn: 0.085 }, skin: FACE.skin, hand: 0.255 }
    const pages = (x: number, y: number, _a: number, flip: number): void => book(P, x, y - 0.015, (F.s >= 0 ? -1 : 1) * 0.16, 0.25, flip, 'teal'), rubber = (x: number, y: number, a: number, flip: number): void => stamp(P, x, y, a - flip * 1.5, 0.16)
    const hands = [rubber, pages] as const, forms = ['fist', 'flat'] as const
    if (F.near === 0) arm(P, W, 1, look, hands[1], forms[1]); else arm(P, W, 0, look, hands[0], forms[0])
    head(P, W, FACE, TOP)
    P.level(LEVEL.trunk + 0.045); { const n = F.at(0.28, 0.0, 0.03); bowTie(P, n[0]!, n[1]!, F.na, 0.062, 'teal', 0.92) }
    arm(P, W, near, look, hands[near], forms[near])
  },
}
