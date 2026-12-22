/**
 * Wen, the Drawbridge. A bell with boots: a raincoat meant to be grown into, sleeves over her
 * hands, a cap pushed back so that nothing gets past her, and a cat on top of it all. She makes
 * the noises of the machine herself, and her sleeves are the two halves of the bridge.
 */
import { C } from '../act'
import { cat, catnap } from '../animals'
import { button, leg, mark, piece, shoe, trunk } from '../clothes'
import { cap } from '../hats'
import { head, type HeadLook, type Top } from '../head'
import { LEVEL, way } from '../paper'
import { arm, AUTO, BEFORE, Sway, type Design } from '../person'
import { step } from '../way'

const COAT = 'ochre'
const FACE: HeadLook = {
  skin: 'skinMid', blush: 'blush', hair: 'hair', wide: 1.04, jaw: 0.96, cheek: 0.55, chin: 0.84, crown: 1, age: 0, ear: 1.12, spots: true,
  eye: { w: 0.27, h: 0.315, pupil: 0.19, lash: 1, heavy: 0.02 }, gap: 1.02, eyeY: -0.02, brow: { mat: 'hair', w: 0.15, thick: 0.075, y: 0.42 }, nose: 4, noseK: 0.86, noseY: -0.3, mouthW: 0.25, mouthY: -0.62,
}
const CAP = cap({ mat: 'teal', trim: 'ochre', hair: 'hair', kind: 0, size: 1.04, back: 0.16, long: 0.02, fringe: true })
const TOP: Top = {
  // two bunches that stick out like handles
  back(P, W) {
    const H = W.H, k = H.key.bind(H)
    for (const [x, m] of [[k(0.86, 0.8, 0.66), 1], [k(-0.86, -0.86, -0.86), -1]] as const) {
      const a = m * (0.1 + W.S[1]!.a * H.m * m), p = way().all([0, 0.13, 0.22, 0.26, 0.5, 0.22, 0.72, 0.0, 0.6, -0.22, 0.4, -0.16, 0.24, -0.24, 0, -0.1], 0, 0, m, 1).turn(0, 0, a - m * 0.35).move(x, -0.12), f = P.curve(H.wear(p), true)
      P.group().dip('hair').bulge(0.7).outline(f, true, 0, 0.9).cut(f); const b = H.wear(way().round(x + m * 0.05, -0.1, 0.1, 0.14, P.fine ? 12 : 7)); P.group().dip('bloom').bulge(0.7).outline(b, true, 0, 0.7).blob(b)
    }
  },
  under: CAP.under,
  over(P, W, L) {
    CAP.over!(P, W, L)
    // the cat keeps its balance: it leans against the tilt of her head
    const H = W.H, k = H.key.bind(H), x = k(0, -0.12, -0.18), y = 1.5, a = H.tilt * 0.45 - W.S[0]!.a * 0.35
    cat(P, H.px(x, y), H.py(x, y) - 0.012, 0.23, H.m, a, W.S[0]!.a * 1.6, catnap(W.t + 5, 2), W.t, { fur: 'hairGrey', belly: 'cloth', stripes: 'iron', eyes: 'lime' })
  },
}

export const wen: Design = {
  frame: {
    slices: [
      { y: 0.775, z: 0.03, a: 0.11, b: 0.105 }, { y: 0.725, z: 0.0, a: 0.17, b: 0.14 }, { y: 0.61, z: -0.015, a: 0.215, b: 0.185 }, { y: 0.45, z: 0.0, a: 0.262, b: 0.235 }, { y: 0.29, z: 0.0, a: 0.322, b: 0.29 },
    ],
    hip: 0.37, arm: 1, armOut: 0.92, armDrop: 0.078, upper: 0.185, fore: 0.18, legX: 0.078, thigh: 0.155, shin: 0.16, shoe: 0.16,
  },
  R: 0.21, up: 0.17, ahead: 0.05, turn: 0.55,
  manner: {
    fold: 0.02, poke: 0, stand: 0.17, stagger: 0.06, pep: 1.3, lead: -1, hand: 0.185, stride: 0.19, lift: 0.07, rock: 0.05, bounce: 0.03, smile: 0.75,
    // the bridge goes up, the bridge comes down, and somebody has to do the noises
    busy: (A, t) => {
      const w = A.want, f = (t * 0.21 + A.seed * 0.31) % 1, up = step(0.05, 0.4, f) * (1 - step(0.62, 0.74, f)), shake = f > 0.05 && f < 0.4 ? Math.sin(t * 46) : 0, bump = f > 0.74 && f < 0.82 ? Math.sin(((f - 0.74) / 0.08) * Math.PI) : 0
      for (let k = 0; k < 2; k++) { A.R[k]!.air(0.34 - 0.06 * up, -0.52 + 0.62 * up, 0.62 - 0.22 * up, 'rest', AUTO); w[C.elbow + k] = 0.25 + 0.3 * up }
      w[C.jaw] = shake ? 0.16 + 0.05 * shake : bump * 0.5; w[C.round] = shake ? 0.95 : 0; w[C.nod] = -0.16 * up + 0.12 * bump; w[C.gy] = 0.5 * up; w[C.brow] = 0.6 * up; w[C.hipY] = 0.03 * bump; w[C.puff] = 0.01 * shake; w[C.tilt] = 0.06 * Math.sin(t * 0.9)
    },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'work') { const f = (t * 0.5) % 1, turn = f * Math.PI * 2; A.R[A.lead]!.air(0.02 + 0.2 * Math.cos(turn), -0.2 + 0.2 * Math.sin(turn), 0.75, 'fist', BEFORE); A.R[1 - A.lead]!.on(2.4, (A.lead ? -1 : 1) * 1.1, 'press'); w[C.jaw] = 0.2 + 0.08 * Math.sin(t * 40); w[C.round] = 0.9; w[C.brow] = 0.4; w[C.nod] = 0.08 + 0.06 * Math.sin(turn); w[C.side]! += 0.06 * Math.cos(turn); w[C.fold]! += 0.08; return true }
      return false
    },
  },
  sways: () => [new Sway(0.5, 1.6, 0.14), new Sway(0.6, 2.2, 0.16), new Sway(0.5, 1.4, 0.18)],
  swing: (W, dt) => { for (const s of W.S) s.to(dt, W.vx) },

  draw(P, W) {
    const { F, q, t } = W, near = F.near, far = 1 - near, boot = { mat: 'pine', sole: 'ink', len: 0.18, wide: 0.08, high: 0.09, toe: 1.12, shaft: 0.12, mouth: 0.068, trim: 'cloth' }
    P.level(LEVEL.legs); for (const k of [far, near]) { leg(P, F, k, { mat: 'navy', r: [0.055, 0.045, 0.045] }, F.ry[F.rn - 1]! - 0.02); shoe(P, F, k, q.foot, boot) }
    // ---- a hood she never wears lies on her back, behind her neck
    P.level(LEVEL.behind - 0.01).group(); { const s = F.s >= 0 ? 1 : -1, f = P.curve(way().all([-0.23, 0.05, -0.2, 0.12, -0.05, 0.13, 0.12, 0.12, 0.17, 0.03, 0.1, -0.08, -0.1, -0.12, -0.21, -0.07], F.nx - 0.03 * s, F.ny - 0.02, s, 1), true); P.dip(COAT).bulge(0.8).outline(f).blob(f) }
    P.level(LEVEL.trunk).group(); trunk(P, F, { mat: COAT, wave: 0.012 }, t)
    mark(P, F, [2.5, -1.0, 0, 3.2, -0.9, 0, 3.95, -1.0, 0], 0.5, 0.5); mark(P, F, [2.7, 0.9, 0, 3.3, 0.82, 0, 3.95, 0.92, 0], 0.5, 0.5)
    // a flap with three fat buttons, two pockets full of screws
    mark(P, F, [0.3, 0.2, 0, 2, 0.2, 0, 4, 0.2, 0], 0.75, 0); for (const j of [1.35, 2.2, 3.05]) button(P, F, j, 0.02, 0.026, 'pine')
    for (const s of [-1, 1]) piece(P, F, COAT, [2.62, 0.4 * s, 0, 2.62, 0.94 * s, 0, 3.4, 0.94 * s, 0, 3.4, 0.4 * s, 0], { ink: 0.6 })
    for (const s of [-1, 1]) piece(P, F, COAT, [2.5, 0.36 * s, 0, 2.5, 0.98 * s, 0, 2.8, 0.98 * s, 0, 2.86, 0.67 * s, 0, 2.8, 0.36 * s, 0], { ink: 0.6, soft: true })
    // collar
    for (const s of [-1, 1]) piece(P, F, COAT, [0, 1.3 * s, 0.03, 0, 0.15 * s, 0.02, 0.75, 0.3 * s, 0, 1.05, 0.85 * s, 0, 0.6, 1.35 * s, 0], { soft: true, ink: 0.7 })
    const look = { sleeve: { mat: COAT, r: [0.098, 0.092, 0.09, 0.092, 0.096] as const, end: 1.14 }, skin: FACE.skin, hand: 0.185 }
    arm(P, W, far, look); head(P, W, FACE, TOP); arm(P, W, near, look)
  },
}
