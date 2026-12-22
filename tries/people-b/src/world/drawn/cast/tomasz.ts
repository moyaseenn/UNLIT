/**
 * Tomasz, Ferry Office. An egg in a uniform: buttons under tension, tiny feet turned out, a cap one
 * size too small and a moustache wider than his face. Says everything as if to a whole platform.
 */
import { C } from '../act'
import { belt, board, button, crease, leg, piece, seam, shoe, trunk } from '../clothes'
import { cap } from '../hats'
import { head, type HeadLook } from '../head'
import { LEVEL, way } from '../paper'
import { arm, AUTO, BEFORE, Sway, type Design } from '../person'
import { bowTie, chain, trumpet, watch } from '../things'

const COAT = 'navy', TRIM = 'gold'
const FACE: HeadLook = {
  skin: 'skinRose', blush: 'blush', hair: 'hairRed', wide: 1.1, jaw: 1.1, cheek: 0.75, chin: 0.88, crown: 1.02, age: 0.35, ear: 1.05, neck: 0.1,
  eye: { w: 0.17, h: 0.19, pupil: 0.125, lash: 1, heavy: 0.1 }, gap: 0.94, eyeY: 0.13, brow: { mat: 'hairRed', w: 0.2, thick: 0.14, y: 0.3 }, nose: 3, noseK: 1.12, noseY: -0.12, mouthW: 0.24, mouthY: -0.66, moustache: 'walrus', moustacheK: 1.28,
}
const TOP = cap({ mat: COAT, trim: TRIM, hair: 'hairRed', kind: 1, size: 0.86, back: 0.2, badge: TRIM })

export const tomasz: Design = {
  frame: {
    slices: [
      { y: 1.27, z: 0.02, a: 0.13, b: 0.12 }, { y: 1.205, z: 0.0, a: 0.25, b: 0.2 }, { y: 1.03, z: 0.04, a: 0.345, b: 0.33 }, { y: 0.79, z: 0.07, a: 0.42, b: 0.43 }, { y: 0.56, z: 0.04, a: 0.385, b: 0.385 }, { y: 0.38, z: 0.0, a: 0.305, b: 0.29 },
    ],
    hip: 0.52, arm: 1, armOut: 1.0, armDrop: 0.105, upper: 0.28, fore: 0.26, legX: 0.1, leg: 0.11, thigh: 0.215, shin: 0.235, shoe: 0.17,
  },
  R: 0.208, up: 0.17, ahead: 0.05, turn: 0.5,
  manner: {
    fold: -0.06, poke: 0, stand: 0.2, stagger: 0.05, pep: 0.85, lead: 0, hand: 0.225, stride: 0.2, lift: 0.05, rock: 0.07, bounce: 0.02, smile: 0.5,
    // looks at his watch, looks out to sea, looks at his watch
    busy: (A, t) => {
      const w = A.want, f = (t * 0.17 + A.seed * 0.4) % 1, look = f < 0.42; A.key += look ? 0 : 577
      A.R[1].air(0.1, -0.52, 0.6, 'fist', AUTO); w[C.elbow + 1] = 0.35
      if (look) { A.R[0].air(-0.28, -0.12, 0.86, 'pinch', BEFORE); w[C.elbow] = 0.35; w[C.gy] = -0.75; w[C.nod] = 0.2; w[C.brow] = f < 0.2 ? 0.1 : 0.9; w[C.gx] = 0.1 } else { A.R[0].on(3.3, -1.0, 'fist', AUTO, 0.05); w[C.elbow] = 0.35; w[C.nod] = -0.08; w[C.gx] = 0.55; w[C.puff] = 0.02; w[C.fold]! -= 0.05 }
    },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'talk') { const b = Math.sin(t * 2.6); A.R[1].head(1.72, -0.98 + 0.03 * b, 'fist', BEFORE); w[C.elbow + 1] = 0.5; A.R[0].air(0.52, 0.02 + 0.1 * b, 0.42, 'open'); w[C.elbow] = 0.3; w[C.nod] = -0.12 + 0.05 * b; w[C.fold]! -= 0.08; w[C.brow] = 0.7 + 0.3 * b; w[C.shrug] = 0.02; w[C.hipY] = 0.012 * b; w[C.gx] = 0.35; return true }
      return false
    },
  },
  sways: () => [new Sway(0.5, 1.6, 0.14)],
  swing: (W, dt) => W.S[0]!.to(dt, W.vx),

  draw(P, W) {
    const { F, q, H, t } = W, near = F.near, far = 1 - near
    P.level(LEVEL.legs); for (const k of [far, near]) { leg(P, F, k, { mat: 'cream', pat: 0, r: [0.105, 0.078, 0.07] }, F.ry[F.rn - 1]! - 0.03); shoe(P, F, k, q.foot, { mat: 'ink', sole: 'ink', len: 0.185, wide: 0.075, high: 0.085, toe: 1.05 }, 0.85) }
    // ---- a uniform from before the last hundred dinners
    P.level(LEVEL.trunk).group(); trunk(P, F, { mat: COAT, wave: 0.006 }, t)
    seam(P, F, 0.3, 0.5, 5, 0.75, 0)
    // the cloth is pulled from every button
    for (const [j, u] of [[1.7, 0.17], [2.45, 0.21], [3.2, 0.24]] as const) for (const s of [-1, 1]) { P.dip(COAT); crease(P, F, j + 0.02, (u + 0.09) * s, j - 0.12, 0.7 * s, 0.6, 0.5, 0.04); if (P.fine) crease(P, F, j + 0.1, (u + 0.08) * s, j + 0.2, 0.58 * s, 0.45, 0.5, 0.03); button(P, F, j, u * s, 0.031, TRIM) }
    piece(P, F, 'cloth', [0, -0.75, 0.03, 0, 0.75, 0.03, 0.8, 0.26, 0, 1.22, 0.02, 0, 0.8, -0.26, 0], { ink: 0.6 })
    for (const s of [-1, 1]) piece(P, F, COAT, [0, 1.2 * s, 0.035, 0, 0.6 * s, 0.03, 0.75, 0.24 * s, 0, 1.35, 0.04 * s, 0, 1.05, 0.5 * s, 0, 0.72, 0.85 * s, 0], { ink: 0.7 })
    { const n = F.at(0.5, 0.02, 0.02); bowTie(P, n[0]!, n[1]!, F.na, 0.072, 'mint', 0.95) }
    belt(P, F, 3.86, 4.14, 'cloth', 0.7, 0.012); { const b = F.at(4.0, 0.04, 0.02); P.group(); const o = way().round(b[0]!, b[1]!, 0.05, 0.047, P.fine ? 18 : 9); P.dip(TRIM).bulge(0.6).outline(o, true, 0, 0.7).blob(o); P.dip(COAT).bulge(0).blob(way().round(b[0]!, b[1]!, 0.024, 0.022, P.fine ? 12 : 7)) }
    const look = { sleeve: { mat: COAT, r: [0.135, 0.12, 0.108, 0.098, 0.086] as const, end: 0.93, cuff: TRIM, turn: 0.05 }, skin: FACE.skin, hand: 0.225 }
    const loud = W.A.R[1].kind === 2, ahead = F.s >= 0 ? 1 : -1, horn = (x: number, y: number, a: number): void => trumpet(P, x, y, loud ? H.tilt + (ahead > 0 ? 0.06 : Math.PI - 0.06) : a + 1.25 * ahead, 0.23)
    const p = F.at(3.0, -0.3, 0.02), px = p[0]!, py = p[1]!, clock = (x: number, y: number): void => { if (W.A.R[0].shape === 'pinch') watch(P, x, y - 0.05, 0.13, px, py, t) }
    const held = [clock, horn] as const, form = [undefined, 'fist'] as const
    if (W.A.R[0].shape !== 'pinch') { const q = F.at(3.05, -0.85, 0.015); chain(P, px, py, q[0]!, q[1]!, 0.05) }
    arm(P, W, far, look, held[far], form[far], far === 1); P.level(Math.abs(F.s) > 0.5 ? LEVEL.behind + 0.022 : LEVEL.arms + 0.02); board(P, F, far, TRIM, 0.135)
    head(P, W, FACE, TOP); arm(P, W, near, look, held[near], form[near], near === 1); P.level(LEVEL.arms + 0.044); board(P, F, near, TRIM, 0.135)
  },
}
