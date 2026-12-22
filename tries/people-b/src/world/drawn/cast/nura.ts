/**
 * Nura, Radio Tower. An egg in a quilted coat that leans forward on two thin legs, a scarf as big
 * as a cushion, headphones over it with an antenna that wobbles, one hand on her back and the
 * other one on the microphone. Over.
 */
import { C, POSES } from '../act'
import { button, crease, leg, patch, seam, shoe, trunk } from '../clothes'
import { blush, brow, eye, mouth, nose } from '../face'
import { LAMPS, LEVEL, LIGHT, SHADE, way, type Paper } from '../paper'
import { arm, AUTO, BEFORE, Sway, type Design, type Who } from '../person'
import { curly, microphone, string } from '../things'
import { mix } from '../way'

const SKIN = 'skinOlive', COAT = 'clay', SCARF = 'mint', HAIR = 'hairWhite'
const EYE = { w: 0.31, h: 0.33, pupil: 0.175, lash: 1, heavy: 0.1 }

export const nura: Design = {
  frame: {
    slices: [
      { y: 0.985, z: 0.15, a: 0.105, b: 0.095 }, { y: 0.93, z: 0.05, a: 0.2, b: 0.165 }, { y: 0.8, z: -0.05, a: 0.25, b: 0.215 }, { y: 0.63, z: -0.075, a: 0.28, b: 0.262 },
      { y: 0.46, z: -0.045, a: 0.288, b: 0.28 }, { y: 0.32, z: -0.005, a: 0.272, b: 0.262 }, { y: 0.215, z: 0.025, a: 0.235, b: 0.222 },
    ],
    hip: 0.44, arm: 1, armOut: 0.92, armDrop: 0.095, upper: 0.25, fore: 0.24, legX: 0.085, thigh: 0.19, shin: 0.2, shoe: 0.165,
  },
  R: 0.2, up: 0.16, ahead: 0.07, turn: 0.62,
  manner: {
    fold: 0.1, poke: 0, stand: 0.17, stagger: 0.07, pep: 0.75, lead: 1, hand: 0.225, stride: 0.2, lift: 0.05, rock: 0.035, bounce: 0.018, smile: 0.55,
    // one fist on her hip, the microphone in the left hand
    busy: A => { A.R[0].on(3.7, -1.08, 'fist', AUTO, 0.05); A.want[C.elbow] = 0.2; A.R[1].air(-0.12, -0.2, 0.72, 'fist', BEFORE) },
    own: (A, pose, t) => {
      const w = A.want
      if (pose === 'talk') { const b = Math.sin(t * 2.3); A.R[1].head(0.62, -1.3 + 0.03 * b, 'fist', BEFORE); w[C.nod] = 0.05 + 0.06 * Math.sin(t * 4.6); w[C.brow] = 0.5 + 0.4 * b; w[C.tilt]! += 0.07 * b; w[C.fold]! += 0.03 * b; w[C.gx] = 0.3; return true }
      if (pose === 'work') { A.R[0].ear(0, 0.05, 'press', BEFORE); w[C.elbow] = 0.6; A.R[1].air(-0.12, -0.12, 0.68, 'fist', BEFORE); w[C.lid] = 0.42; w[C.nod] = 0.06 + 0.05 * Math.sin(t * 3.6); w[C.tilt] = -0.12 + 0.03 * Math.sin(t * 1.8); w[C.brow] = 0.4; w[C.smile] = 0.8; w[C.gx] = -0.4; w[C.hipX]! += 0.015 * Math.sin(t * 1.8); return true }
      if (pose === 'wave') { const s = Math.sin(t * 7); A.R[0].air(0.66 + 0.18 * s, 0.74 - 0.05 * Math.abs(s), 0.05, 'splay'); w[C.wrist] = -0.42 * Math.sin(t * 7 - 0.9); w[C.elbow] = 0.55; w[C.smile] = 1; w[C.jaw] = 0.4 + 0.06 * s; w[C.brow] = 0.9; w[C.squint] = 0.2; w[C.tilt] = 0.08 + 0.03 * s; w[C.side]! += 0.05; return true }
      if (pose === 'cold') { POSES.cold(A, t, A.who); A.R[1].air(-0.05, -0.2, 0.62, 'fist', BEFORE); return true }
      return false
    },
  },
  sways: () => [new Sway(0.55, 2.6, 0.12), new Sway(0.35, 1.5, 0.2), new Sway(0.42, 1.25, 0.2), new Sway(0.4, 1.1, 0.16)],
  swing: (W, dt) => { const s = W.S; s[0]!.to(dt, W.vx); s[1]!.to(dt, W.vx); s[2]!.to(dt, W.vx); s[3]!.to(dt, W.vx) },

  draw(P, W) {
    const { F, q, t } = W, near = F.near, far = 1 - near
    // ---- legs
    P.level(LEVEL.legs)
    for (const k of [far, near]) {
      leg(P, F, k, { mat: 'plum', r: [0.055, 0.037, 0.031] }, F.ry[F.rn - 1]! - 0.03)
      if (P.fine) for (const u of [0.5, 0.8]) { const x = mix(F.kx[k]!, F.ax[k]!, u), y = mix(F.ky[k]!, F.ay[k]!, u), d = u > 0.6 ? 1 : -1; P.stroke(P.curve(way().to(x - 0.03 * d, y + 0.006).to(x - 0.006 * d, y - 0.004).to(x + 0.01 * d, y + 0.002)), 0.42, 0.5) }
      shoe(P, F, k, q.foot, { mat: 'navy', sole: 'navy', len: 0.165, wide: 0.066, high: 0.078, toe: 1.12 })
    }
    // ---- the coat
    P.level(LEVEL.trunk).group()
    trunk(P, F, { mat: COAT, wave: 0.007, puff: 0.035 }, t)
    for (const j of [2.05, 2.95, 3.85, 4.75, 5.5]) { crease(P, F, j, -1.52 - F.th, j + 0.05, -0.55 - F.th, 0.55, 0.5, 0.06); crease(P, F, j, 1.5 - F.th, j + 0.05, 0.98 - F.th, 0.5, 0.5, 0.06) }
    seam(P, F, 0.08, 1.3, 6, 0.62, 0.5)
    for (const j of [2.45, 3.35, 4.25, 5.1]) button(P, F, j, 0.23, 0.027, 'mustard')
    // a patch somebody sewed on, and a pocket
    P.group(); patch(P, F, 4.15, 5.05, -1.02, -0.52, 'mustard', { ink: 0.5 }); if (P.fine) for (const [a, b] of [[4.1, -0.9], [4.1, -0.66], [5.1, -0.86], [5.1, -0.62]] as const) { const u = F.at(a - 0.09, b), x = u[0]!, y = u[1]!, v = F.at(a + 0.09, b); P.stroke(way().to(x, y).to(v[0]!, v[1]!), 0.42, 0) }
    // ---- arms
    const look = { sleeve: { mat: COAT, r: [0.125, 0.112, 0.102, 0.094, 0.082] as const, end: 0.94, cuff: SCARF, turn: 0.062 }, skin: SKIN, hand: 0.225 }
    arm(P, W, 0, look)
    // ---- the head, and in front of it what hangs from it
    head(P, W)
    arm(P, W, 1, look, (x, y, a, flip) => {
      const b = a + flip * 1.45, s = 0.125, cx = x - Math.cos(b) * s * 0.7, cy = y - Math.sin(b) * s * 0.7, p = F.at(4.6, 0.75)
      curly(P, cx, cy, p[0]!, p[1]!, 0.09 + 0.05 * Math.sin(W.S[3]!.a), 0.02, 'navy'); microphone(P, x, y, b, s)
    }, 'fist')
  },
}

function head(P: Paper, W: Who): void {
  const { H, M, S } = W, key = (a: number, b: number, c: number): number => H.key(a, b, c), near = H.m > 0 ? 0 : 1
  P.level(LEVEL.head)
  // the cup on the far ear, half hidden
  const cup = (k: number): void => {
    const side = k === near, x = H.ear(k), rx = side ? key(0.17, 0.3, 0.36) : key(0.17, 0.09, 0.06), ry = side ? 0.42 : 0.38, off = side ? key(0.02, 0.1, 0.1) : -0.06
    P.group(); const pad = P.curve(H.put(way().round(x + off, -0.03, rx * 0.96, ry * 1.02, 10, -0.05)), true); P.dip('mustard').outline(pad, true, 0, 0.9).blob(pad)
    const shell = P.curve(H.put(way().round(x - off * 0.35, -0.02, rx, ry, 10, -0.05)), true); P.group().dip('navy').bulge(0.8).outline(shell, true, 0, 0.7).blob(shell)
    if (!side) return
    const cap = P.curve(H.put(way().round(x - off * 0.8, 0.0, rx * 0.52, ry * 0.52, 8, -0.05)), true); P.group().dip('mustard').bulge(0.6).outline(cap, true, 0, 0.45).blob(cap)
    if (P.fine) P.dip('navy').tone(LIGHT).blob(P.curve(H.put(way().all([x - rx * 0.8, 0.12, x - rx * 0.55, 0.3, x - rx * 0.2, 0.36, x - rx * 0.5, 0.2])), true)).tone(LAMPS)
  }
  // the antenna stands on her right cup, wherever that is
  const ax = H.ear(0), bend = S[0]!.a * H.m, aw = way()
  for (let i = 0; i <= 4; i++) { const u = i / 4, sway = bend * u * u; aw.to(ax - 0.05 - 0.42 * u + sway * 0.9, 0.3 + 1.42 * u - Math.abs(sway) * 0.25, 1) }
  P.group(); const line = H.put(aw); string(P, line, 0.0115, 'iron', 0.55, 0.6); P.group().dip('mustard').bulge(0.85); { const e = aw.n - 1, b = way().round(aw.x[e]!, aw.y[e]!, 0.03, 0.03, P.fine ? 14 : 8); P.outline(b, true, 0, 0.7).blob(b) }
  // ---- the scarf
  P.group()
  const outer = P.curve(H.put(H.shape(
    [0, 1.32, 0.5, 1.2, 0.92, 0.8, 1.06, 0.25, 1.0, -0.35, 0.8, -0.85, 0.42, -1.16, 0, -1.24, -0.42, -1.16, -0.8, -0.85, -1.0, -0.35, -1.06, 0.25, -0.92, 0.8, -0.5, 1.2],
    [0.05, 1.34, 0.5, 1.2, 0.86, 0.86, 1.0, 0.35, 0.97, -0.2, 0.86, -0.66, 0.6, -1.02, 0.22, -1.2, -0.3, -1.22, -0.82, -1.05, -1.2, -0.55, -1.4, 0.1, -1.25, 0.8, -0.72, 1.22],
    [-0.1, 1.34, 0.36, 1.22, 0.72, 0.86, 0.84, 0.35, 0.8, -0.2, 0.74, -0.66, 0.56, -1.0, 0.26, -1.18, -0.3, -1.2, -0.85, -1.05, -1.28, -0.55, -1.5, 0.15, -1.34, 0.85, -0.8, 1.24])), true)
  P.dip(SCARF).bulge(0.88).outline(outer).blob(outer, H.px(key(0, -0.1, -0.2), 0.1), H.py(key(0, -0.1, -0.2), 0.1))
  // folds that run from the knot round the back of her head
  const kx = key(0, 0.24, 0.3)
  for (const [x1, y1, x2, y2, w] of [[-0.5, -0.95, -0.98, -0.6, 0.55], [-0.62, -0.6, -1.06, -0.1, 0.5], [-0.2, 0.98, -0.72, 0.9, 0.5]] as const) P.stroke(P.curve(H.put(way().to(mix(kx, x1, 0.45), mix(-1.1, y1, 0.62)).to(x1 + key(0.1, 0, -0.1), y1).to(x2 + key(0.2, 0, -0.1), y2))), w, 1)
  // ---- the face looks out of it
  const window = P.curve(H.put(H.shape(
    [0, 0.8, 0.44, 0.72, 0.74, 0.42, 0.82, 0, 0.78, -0.45, 0.52, -0.84, 0, -1.0, -0.52, -0.84, -0.78, -0.45, -0.82, 0, -0.74, 0.42, -0.44, 0.72],
    [0.24, 0.8, 0.64, 0.7, 0.86, 0.42, 0.91, 0.02, 0.93, -0.42, 0.74, -0.82, 0.26, -1.0, -0.22, -0.84, -0.46, -0.45, -0.52, 0, -0.45, 0.44, -0.16, 0.72],
    [0.38, 0.8, 0.62, 0.72, 0.76, 0.42, 0.77, 0.04, 0.79, -0.4, 0.63, -0.82, 0.32, -1.0, 0.0, -0.84, -0.18, -0.45, -0.24, 0, -0.18, 0.44, 0.06, 0.72])), true)
  P.group().dip(SKIN).bulge(0.5, -0.08, 0.06).outline(window, true, 0, 0.72).blob(window)
  const cx = key(0, 0.21, 0.29), w0 = key(0.82, 0.7, 0.51), nod = -H.nod
  // the scarf shades her forehead
  P.dip(SKIN).tone(SHADE).bulge(0).blob(P.curve(H.put(way().all([cx - w0 * 0.99, 0.05, cx - w0 * 0.88, 0.46, cx - w0 * 0.42, 0.74, cx, 0.8, cx + w0 * 0.55, 0.7, cx + w0 * 0.92, 0.42, cx + w0 * 0.62, 0.55, cx, 0.62, cx - w0 * 0.55, 0.5])), true)).tone(LAMPS)
  // ---- what she looks at you with
  const ey = 0.06 + nod * 0.22, nx = key(-0.4, -0.11, 0.1), fx = key(0.4, 0.6, 0.63), nq = key(1, 0.98, 0.84), fq = key(1, 0.82, 0.32), my = -0.72 + nod * 0.12, mx = key(0, 0.29, 0.4)
  blush(P, H, key(-0.47, -0.18, 0.04), -0.46 + nod * 0.15, 0.2, 0.14, 'blush'); blush(P, H, key(0.47, 0.72, 0.66), -0.46 + nod * 0.15, key(0.2, 0.14, 0.08), 0.13, 'blush')
  // glass makes her eyes bigger
  for (const [x, w] of [[nx, nq], [fx, fq]] as const) P.dip(SKIN).tone(LIGHT).bulge(0.2).blob(H.put(way().round(x, ey, 0.39 * w, 0.4, P.fine ? 24 : 12))).tone(LAMPS)
  eye(P, H, nx, ey - 0.01, nq, EYE, M, -1, SKIN); eye(P, H, fx, ey - 0.01, fq, EYE, M, 1, SKIN)
  nose(P, H, key(0.02, 0.34, 0.5), -0.27 + nod * 0.24, 1.12, [-0.06, 0.16, 0.05, 0.1, 0.17, -0.06, 0.2, -0.2, 0.1, -0.31, -0.06, -0.29, -0.17, -0.22, -0.13, -0.08], 0.12, 0.86, SKIN)
  for (const [x, w] of [[nx, nq], [fx, fq]] as const) { const c = H.put(way().round(x, ey, 0.395 * w, 0.405, P.fine ? 28 : 14)); c.to(c.x[0]!, c.y[0]!); P.dip('iron').stroke(c, 1.05, 0, true) }
  P.stroke(P.curve(H.put(way().to(nx + 0.38 * nq, ey + 0.08).to((nx + 0.38 * nq + fx - 0.38 * fq) / 2, ey + 0.13).to(fx - 0.38 * fq, ey + 0.08))), 0.9, 0, true)
  if (P.fine) { P.dip('teeth').bulge(0); for (const [x, w] of [[nx, nq], [fx, fq]] as const) P.blob(P.curve(H.put(way().all([x - 0.25 * w * H.m, ey + 0.2, x - 0.12 * w * H.m, ey + 0.31, x - 0.07 * w * H.m, ey + 0.29, x - 0.2 * w * H.m, ey + 0.16])), true)) }
  brow(P, H, nx - 0.03, ey + 0.47, 0.22, 0.11, M, -1, HAIR); brow(P, H, fx + 0.02, ey + 0.47, 0.22 * fq, 0.105, M, 1, HAIR)
  mouth(P, H, mx, my, 0.27, key(1, 0.9, 0.62), M, SKIN)
  if (P.fine) {
    const deep = 0.3 + 0.7 * Math.max(0, M.smile); P.dip(SKIN)
    P.stroke(P.curve(H.put(way().to(key(-0.22, 0.06, 0.22), -0.42 + nod * 0.2).to(key(-0.38, -0.1, 0.1), -0.58 + nod * 0.15).to(key(-0.36, -0.08, 0.12), -0.78 + nod * 0.12))), 0.5 * deep, 1)
    P.stroke(P.curve(H.put(way().to(key(0.22, 0.56, 0.62), -0.44 + nod * 0.2).to(key(0.38, 0.64, 0.64), -0.6 + nod * 0.15).to(key(0.36, 0.6, 0.6), -0.76 + nod * 0.12))), 0.42 * deep, 1)
    P.stroke(P.curve(H.put(way().to(mx - 0.09, -0.9).to(mx + 0.01, -0.93).to(mx + 0.1, -0.9))), 0.4, 1)
  }
  // the band over the top
  const band = way(), x0 = H.ear(near), x1 = H.ear(1 - near)
  for (const [u, v] of [[0, 0.3], [0.06, 0.92], [0.36, 1.37], [0.7, 1.3], [0.97, 0.88], [1.03, 0.3]] as const) band.to(mix(x0 + key(-0.06, 0.02, 0.02), x1 + key(0.06, 0.02, 0.02), u), v, 0.018)
  P.group(); const m = H.put(band); string(P, m, 0.017, 'navy', 0.75)
  cup(1 - near); cup(near)
  // ---- the knot under her chin, and what's left of the scarf
  P.level(LEVEL.front - 0.02)
  const x = H.px(kx, -1.14), y = H.py(kx, -1.14)
  for (const [i, dx, len, a] of [[1, -0.03, 0.2, -0.34], [2, 0.03, 0.165, 0.3]] as const) {
    const e = P.curve(way().all([0, 0.02, 0.05, -len * 0.45, 0.07, -len * 0.95, 0.02, -len * 1.16, -0.06, -len * 1.0, -0.04, -len * 0.45]).place(x + dx * 0.5, y, 1, 1, a * H.m + S[i]!.a), true)
    P.group().dip(SCARF).bulge(0.8).outline(e, true, 0, 0.85).cut(e, 'end'); if (P.fine) { const r = way().all([0, -0.03, 0.006, -len * 0.5, -0.004, -len * 0.72]).place(x + dx * 0.5, y, 1, 1, a * H.m + S[i]!.a); P.stroke(P.curve(r), 0.5, 1) }
  }
  P.group().dip(SCARF).bulge(0.9); const knot = way().round(x, y + 0.004, 0.05, 0.04, P.fine ? 14 : 8, 0.1); P.outline(knot, true, 0, 0.85).blob(knot)
  if (P.fine) P.stroke(P.curve(way().to(x - 0.02, y + 0.022).to(x - 0.004, y).to(x - 0.014, y - 0.02)), 0.5, 1)
}
