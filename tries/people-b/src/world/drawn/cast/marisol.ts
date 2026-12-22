/**
 * Marisol, the Crane. A barrel on short legs in dungarees, with forearms like loaves and hands
 * that could hold a door. She counts under her breath and loses her place.
 */
import { C } from '../act'
import { button, leg, piece, seam, shoe, trunk } from '../clothes'
import { short } from '../hair'
import { head, type HeadLook, type Top } from '../head'
import { WEAVE } from '../../palette'
import { LEVEL, way } from '../paper'
import { arm, AUTO, BEFORE, Sway, type Design } from '../person'
import { hammer, wrench } from '../things'
import type { HandShape } from '../hands'

const CLOTH = 'pine', SHIRT = 'cloth'
const FACE: HeadLook = {
  skin: 'skinDark', blush: 'blushDark', hair: 'hair', wide: 1.06, jaw: 1.14, cheek: 0.2, chin: 0.96, crown: 0.98, age: 0.15, ear: 0.95, neck: 0.082, spots: true,
  eye: { w: 0.2, h: 0.215, pupil: 0.14, lash: 1.05, heavy: 0.12 }, gap: 1.0, eyeY: 0.06, brow: { mat: 'hair', w: 0.21, thick: 0.13, y: 0.31 }, nose: 6, noseK: 1.05, noseY: -0.2, mouthW: 0.31, mouthY: -0.6,
}
const HAIR = short('hair', 1, 1.05)
const TOP: Top = {
  tucked: true,
  over(P, W, L) {
    const H = W.H, k = H.key.bind(H)
    HAIR.over!(P, W, L)
    // a yellow cloth tied round it, its two ends stand up like ears
    const a = P.curve(H.wear(way().all([k(-1.06, -1.02, -1.04), 0.42, k(-0.6, -0.5, -0.46), 0.72, k(0, 0.12, 0.14), 0.82, k(0.6, 0.56, 0.48), 0.74, k(1.04, 0.84, 0.72), 0.48]))), b = P.curve(H.wear(way().all([k(-1.04, -1.0, -1.02), 0.2, k(-0.6, -0.5, -0.46), 0.5, k(0, 0.12, 0.14), 0.6, k(0.6, 0.56, 0.48), 0.52, k(1.02, 0.82, 0.7), 0.26])))
    P.group().dip('mustard').bulge(0.7).outline(way().add(a).back(b), true, 0, 0.85).band(a, b)
    const x = k(0.2, 0.42, 0.46), sway = W.S[0]!.a * H.m
    for (const [m, t] of [[-1, 0.5], [1, -0.42]] as const) { const e = P.curve(H.wear(way().all([-0.07, 0, -0.17, 0.24, -0.02, 0.42, 0.14, 0.22, 0.07, 0], 0, 0, m, 1).turn(0, 0, t + sway * 0.6).move(x, 0.72)), true); P.group().dip('mustard').bulge(0.7).outline(e, true, 0, 0.85).cut(e) }
    const n = H.wear(way().round(x, 0.7, 0.11, 0.1, P.fine ? 14 : 7)); P.group().dip('mustard').bulge(0.8).outline(n, true, 0, 0.8).blob(n)
    if (P.fine) for (const [u, v] of [[-0.7, 0.42], [-0.3, 0.62], [0.05, 0.67]] as const) P.dip('cloth').bulge(0).dot(H.px(k(u, u + 0.1, u + 0.16), v), H.py(k(u, u + 0.1, u + 0.16), v), H.R * 0.035)
  },
}
const COUNT: HandShape[] = ['fist', 'point', 'two', 'three', 'splay', 'splay', 'fist']

export const marisol: Design = {
  frame: {
    slices: [
      { y: 1.3, z: 0.03, a: 0.13, b: 0.12 }, { y: 1.225, z: 0.0, a: 0.31, b: 0.2 }, { y: 1.06, z: 0.02, a: 0.355, b: 0.275 }, { y: 0.86, z: 0.025, a: 0.33, b: 0.275 }, { y: 0.67, z: 0.0, a: 0.31, b: 0.27 }, { y: 0.52, z: -0.01, a: 0.27, b: 0.235 },
    ],
    hip: 0.62, arm: 1, armOut: 0.92, armDrop: 0.1, upper: 0.27, fore: 0.255, legX: 0.135, thigh: 0.27, shin: 0.29, shoe: 0.22,
  },
  R: 0.205, up: 0.2, ahead: 0.06, turn: 0.55,
  manner: {
    fold: 0.02, poke: 0, stand: 0.36, stagger: 0.08, pep: 1, lead: 1, hand: 0.27, stride: 0.3, lift: 0.06, rock: 0.045, bounce: 0.022, smile: 0.5,
    // one, two, three, five ... no. Again from the start.
    busy: (A, t) => {
      const w = A.want, f = (t * 0.75 + A.seed) % 7, i = Math.floor(f), lost = i > 4, bob = Math.max(0, 1 - (f - i) * 4)
      A.key += (i + 1) * 211; A.R[1].air(0.5, -0.02 + 0.06 * bob, 0.42, COUNT[i]!, AUTO); w[C.elbow + 1] = -0.1; w[C.wrist + 1] = 0.1; A.R[0].on(3.3, -1.0, 'fist', AUTO, 0.05); w[C.elbow] = 0.25
      if (lost) { w[C.gy] = 0.8; w[C.gx] = i === 5 ? -0.6 : 0.6; w[C.skew] = 0.8; w[C.brow] = 0.8; w[C.frown] = 0.3; w[C.smile] = 0; w[C.tilt] = -0.1 } else { w[C.gy] = -0.35; w[C.gx] = 0.4; w[C.jaw] = 0.12 * bob; w[C.nod] = 0.06 + 0.05 * bob }
    },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'work') { const s = Math.sin(t * 3.1); A.R[0].air(-0.1 + 0.08 * s, -0.5 + 0.13 * s, 0.66, 'fist', BEFORE); A.R[1].air(-0.12, -0.46, 0.68, 'fist', AUTO); w[C.elbow] = 0.5; w[C.fold]! += 0.08; w[C.side]! += 0.06 * s; w[C.twist] = 0.12 * s; w[C.frown] = 0.55; w[C.skew] = 0.6; w[C.lid] = 0.8; w[C.nod] = 0.14; w[C.gy] = -0.5; w[C.hipY] = 0.02; return true }
      if (pose === 'carry') { A.R[0].air(-0.16, -0.4, 0.72, 'fist', BEFORE); A.R[1].air(0.05, -0.3, 0.72, 'fist', BEFORE); w[C.elbow] = w[C.elbow + 1] = 0.3; return true }
      return false
    },
  },
  sways: () => [new Sway(0.6, 2.4, 0.14), new Sway(0.55, 1.5, 0.12), new Sway(0.6, 1.8, 0.12)],
  swing: (W, dt) => { W.S[0]!.to(dt, W.vx); W.S[1]!.to(dt, W.hv + W.vx * 0.5); W.S[2]!.to(dt, W.hv + W.vx * 0.5) },

  draw(P, W) {
    const { F, q, t } = W, near = F.near, far = 1 - near
    const boot = { mat: 'umber', sole: 'ink', len: 0.23, wide: 0.1, high: 0.105, toe: 1.12, shaft: 0.1, mouth: 0.085 }
    P.level(LEVEL.legs); for (const k of [far, near]) shoe(P, F, k, q.foot, boot, 0.42)
    // ---- dungarees: the legs and the body are one cloth
    P.level(LEVEL.trunk).group(); const pants = { mat: CLOTH, r: [0.155, 0.128, 0.118] as const, end: 0.84, join: true }
    leg(P, F, far, pants); leg(P, F, near, pants); trunk(P, F, { mat: CLOTH }, t)
    for (const k of [far, near]) { const x = F.kx[k]!, y = F.ky[k]!; if (P.fine) { P.dip(CLOTH).stroke(P.curve(way().to(x - 0.1, y + 0.03).to(x - 0.05, y + 0.012).to(x - 0.01, y + 0.016)), 0.5, 0.5).stroke(P.curve(way().to(x + 0.1, y - 0.03).to(x + 0.05, y - 0.04).to(x + 0.015, y - 0.03)), 0.45, 0.5) } }
    // ---- a striped shirt above them
    trunk(P, F, { mat: SHIRT, pat: WEAVE.across, mat2: 'navy', to: 2.45, lift: 0.004 }, t)
    piece(P, F, FACE.skin, [0, -0.7, 0.02, 0, 0.7, 0.02, 0.62, 0.32, 0, 0.85, 0, 0, 0.62, -0.32, 0], { soft: true, ink: 0.7 })
    // bib, straps, one of them has given up
    piece(P, F, CLOTH, [1.55, -0.62, 0, 1.55, 0.62, 0, 2.2, 0.72, 0, 2.5, 1.15, 0, 2.75, 1.2, 0, 2.75, -1.2, 0, 2.5, -1.15, 0, 2.2, -0.72, 0], { ink: 0.75, lift: 0.01 }); trunk(P, F, { mat: CLOTH, from: 2.5, to: 3.3, lift: 0.008 }, t)
    for (const s of [-1, 1]) { piece(P, F, CLOTH, [0.55, 0.95 * s, 0.01, 0.55, 0.62 * s, 0.01, 1.75, 0.34 * s, 0, 1.75, 0.6 * s, 0], { ink: 0.7, lift: 0.012 }); button(P, F, 1.75, 0.47 * s, 0.026, 'gold') }
    piece(P, F, CLOTH, [1.95, -0.3, 0, 1.95, 0.34, 0, 2.4, 0.32, 0, 2.5, 0.02, 0, 2.4, -0.28, 0], { ink: 0.6, lift: 0.012 })
    { const p = F.at(1.95, 0.16, 0.014); P.group(); const x = p[0]!, y = p[1]!, w = way().to(x - 0.012, y - 0.04).to(x + 0.012, y - 0.04).to(x + 0.03, y + 0.075).to(x + 0.006, y + 0.08), f = P.curve(w, true, 1); P.dip('mustard').bulge(0.3).outline(f, true, 0, 0.6).blob(f) }
    seam(P, F, 0.02, 3.4, 4.6, 0.55, 0.5)
    // ---- the belt with everything on it
    { const a = 3.02, b = 3.34; trunk(P, F, { mat: 'wood', from: a, to: b, lift: 0.02 }, t); const u = F.at(3.18, 0.05, 0.03); P.group(); const o = way().all([-0.042, 0.04, 0.042, 0.04, 0.042, -0.04, -0.042, -0.04], u[0]!, u[1]!); P.dip('gold').bulge(0.4).outline(o, true, 0, 0.7).blob(o); P.dip('wood').bulge(0).blob(way().all([-0.022, 0.02, 0.022, 0.02, 0.022, -0.02, -0.022, -0.02], u[0]!, u[1]!)) }
    piece(P, F, 'wood', [3.1, -0.95, 0, 3.1, -0.42, 0, 3.85, -0.46, 0, 3.95, -0.7, 0, 3.85, -0.92, 0], { ink: 0.75, lift: 0.024 }); piece(P, F, 'wood', [3.1, -1.0, 0, 3.1, -0.38, 0, 3.32, -0.4, 0, 3.4, -0.68, 0, 3.32, -0.96, 0], { ink: 0.6, lift: 0.028 })
    { const h = F.at(3.2, 0.95, 0.03); if (h[2]! > 0) hammer(P, h[0]!, h[1]!, 0.24, W.S[1]!.a * 0.9, 'pine') } { const h = F.at(3.2, -1.5, 0.03); if (h[2]! > 0) hammer(P, h[0]!, h[1]!, 0.2, W.S[2]!.a * 0.9, 'mustard') }
    // ---- arms, head
    const look = { sleeve: { mat: SHIRT, pat: WEAVE.across, mat2: 'navy', r: [0.132, 0.124, 0.108, 0.1, 0.1] as const, end: 0.47, cuff: SHIRT, turn: 0.045 }, skin: FACE.skin, hand: 0.27, bare: [0.082, 0.082, 0.1, 0.062] as const }
    const tool = (x: number, y: number, a: number, flip: number): void => wrench(P, x, y, a + flip * 1.35, 0.24), held = [tool, undefined] as const, form = ['fist', undefined] as const
    arm(P, W, far, look, held[far], form[far]); head(P, W, FACE, TOP); arm(P, W, near, look, held[near], form[near])
  },
}
