/**
 * Auntie Bo, the Sweet Boat. A bean: all curve and no corner, a bun nearly as big as her head with a
 * wooden spoon through it, an apron with a full pocket. Hands you a sweet, thinks again, takes it back.
 */
import { C } from '../act'
import { belt, leg, mark, piece, shoe, trunk } from '../clothes'
import { bun } from '../hair'
import { head, type HeadLook, type Top } from '../head'
import { WEAVE } from '../../palette'
import { LEVEL, way } from '../paper'
import { arm, AUTO, BEFORE, Sway, type Design } from '../person'
import { jar, lolly, sweet } from '../things'
import { step } from '../way'

const DRESS = 'berry', APRON = 'cloth'
const FACE: HeadLook = {
  skin: 'skinDeep', blush: 'blushDark', hair: 'hairWhite', wide: 1.08, jaw: 1.02, cheek: 0.8, chin: 0.86, crown: 0.94, age: 0.55, ear: 0.9,
  eye: { w: 0.2, h: 0.21, pupil: 0.14, lash: 1.15, heavy: 0.06 }, gap: 1.02, eyeY: 0.05, brow: { mat: 'hairWhite', w: 0.15, thick: 0.085, y: 0.34 }, nose: 1, noseK: 1.35, noseY: -0.19, mouthW: 0.3, mouthY: -0.6,
}
const BUN = bun('hairWhite', 0.66, '', -0.3, 1.5, 0)
const TOP: Top = {
  back(P, W, L) {
    // the spoon goes in at the bottom and out at the top
    const H = W.H, x = H.key(-0.3, -0.45, -0.6), a = 0.62 + W.S[0]!.a * H.m * 0.7, s = P.curve(H.wear(way().all([-0.05, -1.1, 0.05, -1.1, 0.055, 0.7, 0.22, 0.86, 0.26, 1.12, 0.12, 1.34, -0.12, 1.34, -0.26, 1.12, -0.22, 0.86, -0.055, 0.7]).turn(0, 0, a).move(x, 1.5)), true)
    P.group().dip('wood').bulge(0.7).outline(s, true, 0, 0.9).cut(s); if (P.fine) P.stroke(P.curve(H.wear(way().all([-0.12, 0.94, -0.13, 1.12, 0, 1.22]).turn(0, 0, a).move(x, 1.5))), 0.6, 1)
    BUN.back!(P, W, L)
  },
  over: BUN.over,
}

export const bo: Design = {
  frame: {
    slices: [
      { y: 0.975, z: 0.09, a: 0.11, b: 0.105 }, { y: 0.92, z: 0.03, a: 0.2, b: 0.17 }, { y: 0.79, z: -0.035, a: 0.255, b: 0.23 }, { y: 0.6, z: -0.02, a: 0.295, b: 0.285 }, { y: 0.4, z: 0.01, a: 0.33, b: 0.32 }, { y: 0.2, z: 0.0, a: 0.31, b: 0.295 },
    ],
    hip: 0.42, arm: 1, armOut: 0.9, armDrop: 0.095, upper: 0.23, fore: 0.225, legX: 0.09, thigh: 0.18, shin: 0.18, shoe: 0.16,
  },
  R: 0.205, up: 0.155, ahead: 0.07, turn: 0.56,
  manner: {
    fold: 0.05, poke: 0, stand: 0.18, stagger: 0.06, pep: 0.95, lead: 0, hand: 0.21, stride: 0.18, lift: 0.05, rock: 0.05, bounce: 0.02, smile: 0.85,
    // here you are. Oh, wait ... no
    busy: (A, t) => {
      const w = A.want, f = (t * 0.16 + A.seed * 0.27) % 1, give = step(0.08, 0.16, f) * (1 - step(0.46, 0.54, f)), doubt = step(0.3, 0.36, f) * (1 - step(0.62, 0.7, f))
      A.R[0].air(0.02 + 0.34 * give, -0.24 + 0.12 * give, 0.62 + 0.18 * give, 'pinch', give > 0.5 ? BEFORE : AUTO); w[C.elbow] = 0.25; A.R[1].air(-0.16, -0.42, 0.66, 'press', AUTO); w[C.elbow + 1] = 0.35
      w[C.smile] = 0.9 - 0.75 * doubt; w[C.squint] = 0.5 * (1 - doubt); w[C.brow] = 0.3 + 0.5 * doubt; w[C.frown] = -0.5 * doubt; w[C.gy] = -0.6 * doubt; w[C.gx] = 0.3; w[C.fold]! += 0.07 * give; w[C.nod] = 0.1 * doubt; w[C.skew] = 0.7 * doubt; w[C.tilt] = 0.08 * give - 0.1 * doubt
    },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'work') { const a = t * 3.2; A.R[0].air(-0.04 + 0.12 * Math.cos(a), -0.3 + 0.05 * Math.sin(a), 0.72, 'pinch', BEFORE); A.R[1].air(-0.16, -0.42, 0.66, 'press', AUTO); w[C.squint] = 0.3; w[C.smile] = 0.7; w[C.nod] = 0.2; w[C.gy] = -0.6; w[C.side]! += 0.04 * Math.cos(a); return true }
      return false
    },
  },
  sways: () => [new Sway(0.42, 1.9, 0.14), new Sway(0.4, 1.4, 0.18)],
  swing: (W, dt) => { W.S[0]!.to(dt, W.vx); W.S[1]!.to(dt, W.hv) },

  draw(P, W) {
    const { F, q, t } = W, near = F.near, far = 1 - near
    P.level(LEVEL.legs); for (const k of [far, near]) { leg(P, F, k, { mat: 'teal', r: [0.06, 0.046, 0.04] }, F.ry[F.rn - 1]! - 0.02); shoe(P, F, k, q.foot, { mat: 'umber', sole: 'ink', len: 0.17, wide: 0.07, high: 0.078, toe: 1.15 }) }
    P.level(LEVEL.trunk).group(); trunk(P, F, { mat: DRESS, pat: WEAVE.dots, mat2: 'cream', wave: 0.014 }, t)
    belt(P, F, 4.62, 4.78, 'mustard', 0.5, 0.004); mark(P, F, [3.3, -1.2, 0, 4.0, -1.12, 0, 4.5, -1.2, 0], 0.5, 0.5)
    // ---- the apron, its pocket and what she has decided to keep
    piece(P, F, APRON, [1.0, -0.5, 0, 1.0, 0.5, 0, 1.95, 0.6, 0, 2.35, 1.05, 0, 3.6, 1.0, 0, 4.5, 0.9, -0.01, 4.72, 0.45, -0.02, 4.74, 0, -0.025, 4.72, -0.45, -0.02, 4.5, -0.9, -0.01, 3.6, -1.0, 0, 2.35, -1.05, 0, 1.95, -0.6, 0], { ink: 0.8, lift: 0.01, pat: WEAVE.along, mat2: 'rose' })
    belt(P, F, 2.26, 2.44, 'teal', 0.65, 0.014)
    for (const [u, a, m] of [[-0.42, 0.3, 'mustard'], [-0.12, 0.02, 'mint'], [0.2, -0.24, 'violet']] as const) { const p = F.at(3.05, u, 0.016); if (p[2]! > 0.15) lolly(P, p[0]!, p[1]! - 0.03, a + W.S[1]!.a * 0.3, 0.12, m) }
    piece(P, F, 'teal', [3.0, -0.62, 0, 3.0, 0.42, 0, 3.75, 0.4, 0, 3.95, -0.1, 0, 3.75, -0.6, 0], { soft: true, ink: 0.75, lift: 0.018 }); if (P.fine) mark(P, F, [3.12, -0.58, 0, 3.14, -0.1, 0, 3.12, 0.38, 0], 0.4, 0)
    // a lace collar
    for (const s of [-1, 1]) piece(P, F, APRON, [0, 1.3 * s, 0.02, 0, 0.1 * s, 0.015, 0.75, 0.12 * s, 0, 1.0, 0.55 * s, 0, 0.72, 1.15 * s, 0], { soft: true, ink: 0.65, lift: 0.012 })
    const look = { sleeve: { mat: DRESS, pat: WEAVE.dots, mat2: 'cream', r: [0.122, 0.112, 0.1, 0.088, 0.076] as const, end: 0.86, cuff: APRON, turn: 0.045 }, skin: FACE.skin, hand: 0.21 }
    const candy = (x: number, y: number, a: number): void => sweet(P, x, y, a + 1.2, 0.085), glass = (x: number, y: number): void => jar(P, x, y - 0.1, 0.05 * Math.sin(t), 0.21), held = [candy, glass] as const, form = ['pinch', 'press'] as const
    arm(P, W, far, look, held[far], form[far]); head(P, W, FACE, TOP); arm(P, W, near, look, held[near], form[near])
  },
}
