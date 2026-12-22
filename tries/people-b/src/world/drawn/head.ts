/**
 * Everybody's head except the few that are wrapped up: a skull with a jaw of its own, a neck, ears,
 * eyes, brows, a nose, a mouth, what grows around it and the lines of a long life. What sits on
 * top, hair or a hat, is a separate drawing (hair.ts, hats.ts) that gets three chances: behind the head,
 * on the forehead before the eyes, and in front of everything.
 */
import { blush, brow, eye, mouth, nose, type EyeLook } from './face'
import { LAMPS, LEVEL, LIGHT, SHADE, way, type Paper } from './paper'
import type { Who } from './person'
import { clamp, mix, type Way } from './way'

export interface HeadLook {
  skin: string; blush: string
  /** the skull, 1 is ordinary: how wide, how strong the jaw, how round the cheeks (0 to 1), how long the chin, how high the crown */
  wide?: number; jaw?: number; cheek?: number; chin?: number; crown?: number
  /** eyes: how they're built, how far apart (1), how high */
  eye: EyeLook; gap?: number; eyeY?: number
  brow: { mat: string; w: number; thick: number; y: number }
  /** which nose, how big, how high */
  nose: number; noseK?: number; noseY?: number
  /** the mouth: how wide, how high, does it show teeth */
  mouthW?: number; mouthY?: number; toothy?: boolean
  ear?: number
  /** 0 a child, 1 a grandmother: how many lines there are */
  age?: number
  /** freckles */
  spots?: boolean
  glasses?: 'round' | 'square' | 'half'
  moustache?: 'walrus' | 'curl' | 'brush' | 'thin'; moustacheK?: number
  beard?: 'full' | 'long' | 'goat' | 'chin'
  /** what the beard and the moustache are made of */
  hair: string
  /** half thickness of the neck, in metres. 0 when a collar or a scarf hides it */
  neck?: number
}
/** Hair or a hat: up to three layers around the face. */
export interface Top { /** hair that is tucked behind the ear: the ear on our side is drawn on top of it */ tucked?: boolean; back?(P: Paper, W: Who, L: HeadLook): void; under?(P: Paper, W: Who, L: HeadLook): void; over?(P: Paper, W: Who, L: HeadLook): void }

const FRONT = [0, 1, 0.48, 0.9, 0.78, 0.52, 0.82, 0.15, 0.82, -0.2, 0.66, -0.62, 0.34, -0.93, 0, -1, -0.34, -0.93, -0.66, -0.62, -0.82, -0.2, -0.82, 0.15, -0.78, 0.52, -0.48, 0.9]
const THREE = [0, 1, 0.46, 0.88, 0.7, 0.5, 0.65, 0.13, 0.72, -0.2, 0.62, -0.58, 0.42, -0.9, 0.15, -1, -0.2, -0.87, -0.52, -0.55, -0.74, -0.15, -0.86, 0.2, -0.86, 0.6, -0.5, 0.92]
const SIDE = [-0.05, 1, 0.4, 0.87, 0.66, 0.5, 0.58, 0.14, 0.62, -0.15, 0.6, -0.5, 0.52, -0.86, 0.28, -0.99, -0.05, -0.82, -0.32, -0.5, -0.6, -0.1, -0.9, 0.2, -0.95, 0.6, -0.6, 0.93]
/** noses, from the bridge round the tip and back under it, and which part of the line is drawn */
const NOSE: { p: number[]; from: number; to: number }[] = [
  { p: [-0.06, 0.16, 0.05, 0.1, 0.17, -0.06, 0.2, -0.2, 0.1, -0.31, -0.06, -0.29, -0.17, -0.22, -0.13, -0.08], from: 0.12, to: 0.86 }, // hooked
  { p: [-0.05, 0.08, 0.07, 0.07, 0.15, -0.02, 0.13, -0.13, 0.02, -0.18, -0.09, -0.14, -0.13, -0.03], from: 0.08, to: 0.8 }, // button
  { p: [-0.08, 0.3, 0.06, 0.2, 0.3, -0.04, 0.62, -0.27, 0.56, -0.37, 0.24, -0.33, -0.06, -0.3, -0.16, -0.12], from: 0.1, to: 0.8 }, // long
  { p: [-0.08, 0.15, 0.1, 0.16, 0.26, 0.03, 0.27, -0.15, 0.14, -0.28, -0.06, -0.29, -0.21, -0.19, -0.2, 0], from: 0.05, to: 0.86 }, // potato
  { p: [-0.05, 0.12, 0.04, 0.05, 0.17, 0.07, 0.2, -0.02, 0.1, -0.12, -0.04, -0.13, -0.11, -0.04], from: 0.1, to: 0.78 }, // turned up
  { p: [-0.06, 0.26, 0.05, 0.16, 0.2, -0.11, 0.22, -0.21, 0.08, -0.25, -0.1, -0.23, -0.13, -0.06], from: 0.1, to: 0.76 }, // straight
  { p: [-0.07, 0.12, 0.06, 0.1, 0.16, 0, 0.25, -0.12, 0.15, -0.21, -0.04, -0.22, -0.21, -0.17, -0.17, -0.04], from: 0.1, to: 0.86 }, // broad
  { p: [-0.07, 0.27, 0.1, 0.21, 0.19, 0.05, 0.27, -0.12, 0.23, -0.28, 0.09, -0.24, -0.08, -0.25, -0.14, -0.1], from: 0.06, to: 0.82 }, // with a bump
]

/** The outline of the face, bent to this person's bones. */
export function faceLine(P: Paper, W: Who, L: HeadLook): Way {
  const H = W.H, w = H.shape(FRONT, THREE, SIDE), wide = L.wide ?? 1, jaw = L.jaw ?? 1, chin = L.chin ?? 1, crown = L.crown ?? 1, cheek = L.cheek ?? 0, cx = H.key(0, 0.12, 0.2), drop = W.M.jaw * 0.12
  for (let i = 0; i < w.n; i++) {
    let x = w.x[i]! - cx, y = w.y[i]!; const low = clamp((-0.1 - y) / 0.55)
    x *= wide * mix(1, jaw, low); if (cheek) x += Math.sign(x) * cheek * 0.2 * Math.exp(-((y + 0.38) ** 2) / 0.05)
    if (y > 0.3) y = 0.3 + (y - 0.3) * crown; if (y < -0.4) y = -0.4 + (y + 0.4) * chin - drop * clamp((-0.4 - y) / 0.5)
    w.x[i] = x + cx; w.y[i] = y
  }
  return P.curve(H.put(w), true)
}

/** Where things sit on a face, for this turn and nod. */
export interface Spots { nx: number; fx: number; nq: number; fq: number; ey: number; noseX: number; noseY: number; mx: number; my: number; cx: number; nod: number }
export function spots(W: Who, L: HeadLook): Spots {
  const H = W.H, g = L.gap ?? 1, cx = H.key(0, 0.21, 0.35), nod = -H.nod, wide = L.wide ?? 1
  return { cx, nod, nx: cx + (H.key(-0.36, -0.06, 0.13) - cx) * g * wide, fx: cx + (H.key(0.36, 0.48, 0.55) - cx) * g * wide, nq: H.key(1, 0.97, 0.84), fq: H.key(1, 0.8, 0.34), ey: (L.eyeY ?? 0.06) + nod * 0.24, noseX: H.key(0.02, 0.33, 0.52), noseY: (L.noseY ?? -0.24) + nod * 0.26, mx: H.key(0, 0.26, 0.42), my: (L.mouthY ?? -0.62) + nod * 0.14 }
}

export function head(P: Paper, W: Who, L: HeadLook, top: Top): void {
  W.H.wide = L.wide ?? 1
  const { F, H, M } = W, skin = L.skin, s = spots(W, L), age = L.age ?? 0, near = H.m > 0 ? 0 : 1, key = H.key.bind(H)
  if (L.neck) {
    P.level(LEVEL.trunk - 0.012).group().dip(skin).bulge(0.85)
    const x0 = H.px(key(0, -0.1, -0.2), -0.62), y0 = H.py(key(0, -0.1, -0.2), -0.62), x1 = F.nx, y1 = F.ny - 0.05, d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d, a = way(), b = way()
    for (let i = 0; i <= 4; i++) { const t = i / 4, r = L.neck * (1 + 0.28 * (2 * t - 1) ** 2), x = mix(x0, x1, t), y = mix(y0, y1, t); a.to(x + nx * r, y + ny * r); b.to(x - nx * r, y - ny * r) }
    P.outline(a, false, -1, 0.9).outline(b, false, 1, 0.9).band(a, b); P.tone(SHADE).bulge(0); const c = way(), e = way(); for (let i = 0; i < 3; i++) { c.to(a.x[i]!, a.y[i]!); e.to(b.x[i]!, b.y[i]!) } P.band(c, e).tone(LAMPS)
  }
  P.level(LEVEL.head).shade(H.px(s.cx, -0.1), H.py(s.cx, -0.1), H.px(s.cx, -0.1), H.py(s.cx, -0.1), H.R * 0.92 * (L.wide ?? 1), undefined, H.R * 0.62)
  top.back?.(P, W, L)
  const ear = (k: number): void => {
    const e = (L.ear ?? 1), side = k === near, x = H.ear(k) * (L.wide ?? 1) + (side ? key(0.06, 0.16, 0.16) : -0.1), y = -0.02 + s.nod * 0.05, m = side ? 1 : -1
    const o = P.curve(H.put(way().all([0.12, 0.2, -0.02, 0.27, -0.16, 0.2, -0.2, 0.02, -0.12, -0.18, 0.02, -0.27, 0.12, -0.16], x, y, m * e * key(0.8, 1, 1), e)), true)
    P.group().dip(skin).bulge(0.6).outline(o, true, 0, 0.85).blob(o); if (P.fine) P.stroke(P.curve(H.put(way().all([0.05, 0.12, -0.07, 0.13, -0.1, 0, -0.03, -0.07, -0.05, -0.14], x, y, m * e * key(0.8, 1, 1), e))), 0.5, 1)
  }
  if (L.ear !== 0) { if (H.t < 0.62) ear(1 - near); if (H.t < 0.3) ear(near) }
  // ---- the face
  const f = faceLine(P, W, L)
  P.group().dip(skin).bulge(0.62, -0.04, 0.04).outline(f).blob(f, H.px(s.cx * 0.6, 0.02), H.py(s.cx * 0.6, 0.02))
  top.under?.(P, W, L)
  if (L.ear !== 0 && H.t >= 0.3 && !top.tucked) ear(near)
  const { nx, fx, nq, fq, ey, my, mx } = s, E = L.eye
  blush(P, H, nx - 0.08, -0.36 + s.nod * 0.16, 0.19, 0.125, L.blush); blush(P, H, fx + key(0.08, 0.02, -0.04), -0.36 + s.nod * 0.16, key(0.19, 0.12, 0.07), 0.12, L.blush)
  if (L.spots && P.fine) for (const [x, y] of [[-0.16, -0.24], [-0.02, -0.29], [0.1, -0.23], [-0.07, -0.37], [0.5, -0.25], [0.59, -0.31]] as const) P.dip(L.blush).bulge(0).dot(H.px(x + key(-0.15, 0, 0.12), y), H.py(x + key(-0.15, 0, 0.12), y), H.R * 0.026, H.R * 0.022)
  if (age > 0.4 && P.fine) { P.dip(skin); for (const [x, q] of [[nx, nq], [fx, fq]] as const) P.stroke(P.curve(H.put(way().to(x - E.w * q * 0.8, ey - E.h * 1.22).to(x, ey - E.h * 1.42).to(x + E.w * q * 0.8, ey - E.h * 1.2))), 0.42, 1) }
  if (L.glasses) for (const [x, w] of [[nx, nq], [fx, fq]] as const) P.dip(skin).tone(LIGHT).bulge(0.2).blob(H.put(glass(P, L, x, ey, w, E))).tone(LAMPS)
  eye(P, H, nx, ey, nq, E, M, -1, skin); eye(P, H, fx, ey, fq, E, M, 1, skin)
  // ---- the mouth, and the cheeks it pushes up
  const w = L.mouthW ?? 0.26, sq = key(1, 0.87, 0.55)
  if (L.beard) beard(P, W, L, s)
  mouth(P, H, mx, my, w, sq, M, L.beard ? L.hair : skin, L.toothy ?? true)
  if (P.fine && (age > 0.3 || M.smile > 0.8) && !L.beard) {
    const deep = clamp(0.25 + 0.6 * Math.max(0, M.smile) + 0.2 * M.squint) * (0.6 + 0.4 * age), W1 = w * sq; P.dip(skin)
    P.stroke(P.curve(H.put(way().to(mx - W1 * 0.95, s.noseY - 0.13).to(mx - W1 * 1.5, my + 0.13).to(mx - W1 * 1.42, my - 0.08))), 0.52 * deep, 1); P.stroke(P.curve(H.put(way().to(mx + W1 * 0.95, s.noseY - 0.13).to(mx + W1 * 1.4, my + 0.12).to(mx + W1 * 1.3, my - 0.08))), 0.44 * deep, 1)
  }
  if (P.fine && !L.beard) P.dip(skin).stroke(P.curve(H.put(way().to(mx - 0.09, my - 0.2 - M.jaw * 0.24).to(mx + 0.01, my - 0.23 - M.jaw * 0.24).to(mx + 0.09, my - 0.2 - M.jaw * 0.24))), 0.4, 1)
  // ---- the nose is in front of all that
  const N = NOSE[L.nose]!, k = L.noseK ?? 1
  nose(P, H, s.noseX, s.noseY, k, N.p, N.from, N.to, skin)
  if (P.fine && k > 0.8) P.dip(skin).tone(LIGHT).bulge(0).blob(P.curve(H.put(way().all([0.06, 0.02, 0.12, -0.04, 0.13, -0.12, 0.09, -0.07], s.noseX, s.noseY, k)), true)).tone(LAMPS)
  if (L.moustache) moustache(P, W, L, s)
  if (L.glasses) {
    const thick = L.glasses === 'half' ? 0.7 : 0.95
    for (const [x, g] of [[nx, nq], [fx, fq]] as const) { const c = H.put(glass(P, L, x, ey, g, E)); c.to(c.x[0]!, c.y[0]!); P.dip('iron').stroke(c, thick, 0, true) }
    const r = E.w * 1.34; P.stroke(P.curve(H.put(way().to(nx + r * nq * 0.94, ey + 0.05).to((nx + fx) / 2, ey + 0.1).to(fx - r * fq * 0.94, ey + 0.05))), 0.8, 0, true)
    P.stroke(H.put(way().to(nx - r * nq, ey + 0.04).to(H.ear(near) + 0.2, ey + 0.08)), 0.7, 0, true)
  }
  const B = L.brow, by = ey + B.y; brow(P, H, nx - 0.02, by, B.w * nq, B.thick, M, -1, B.mat); brow(P, H, fx + 0.01, by, B.w * mix(1, fq, 0.8), B.thick * 0.96, M, 1, B.mat)
  top.over?.(P, W, L)
  if (L.ear !== 0 && H.t >= 0.3 && top.tucked) ear(near)
}

function glass(P: Paper, L: HeadLook, x: number, y: number, q: number, E: EyeLook): Way {
  const w = E.w * 1.34 * q, h = E.h * 1.3
  if (L.glasses === 'round') return way().round(x, y, w, h, P.fine ? 26 : 13)
  if (L.glasses === 'half') return P.curve(way().to(x - w, y - h * 0.1, -1).to(x + w, y - h * 0.1, -1).to(x + w * 0.9, y - h * 0.75).to(x, y - h * 1.05).to(x - w * 0.9, y - h * 0.75), true)
  return P.curve(way().to(x - w * 0.9, y + h * 0.72).to(x + w * 0.9, y + h * 0.76).to(x + w, y - h * 0.5).to(x + w * 0.5, y - h * 0.84).to(x - w * 0.6, y - h * 0.82).to(x - w, y - h * 0.46), true)
}

/** A moustache moves with the mouth it hides. */
function moustache(P: Paper, W: Who, L: HeadLook, s: Spots): void {
  const { H, M } = W, x = s.noseX * 0.55 + s.mx * 0.45, y = s.noseY - 0.24 * (L.noseK ?? 1) + 0.02 + 0.03 * M.smile, up = 0.05 * M.smile - 0.04 * M.jaw, a = H.key(1, 1, 1.05), b = H.key(1, 0.78, 0.4), kind = L.moustache, big = L.moustacheK ?? 1
  const half = (m: number, q: number): Way => {
    const p = kind === 'walrus' ? [0, 0.07, 0.2, 0.1, 0.44, 0.02 + up, 0.62, -0.16 + up, 0.66, -0.34 + up, 0.54, -0.3 + up, 0.42, -0.24 + up * 0.5, 0.22, -0.2 - M.jaw * 0.05, 0, -0.15]
      : kind === 'curl' ? [0, 0.05, 0.2, 0.07, 0.42, 0, 0.62, 0.05 + up, 0.7, 0.18 + up, 0.6, 0.2 + up, 0.6, 0.1 + up, 0.46, -0.08, 0.22, -0.13, 0, -0.08]
        : kind === 'brush' ? [0, 0.07, 0.2, 0.06, 0.34, -0.04 + up, 0.32, -0.17 + up, 0.16, -0.17, 0, -0.16] : [0, 0.01, 0.14, 0.03, 0.32, -0.03 + up, 0.42, -0.02 + up, 0.3, -0.08 + up, 0.12, -0.05, 0, -0.05]
    return P.curve(H.put(way().all(p, x, y, m * q * big, big)), true)
  }
  const l = half(-1, a), r = half(1, b); P.group().dip(L.hair).bulge(0.7).outline(l, true, 0, 0.8).outline(r, true, 0, 0.8).blob(r).blob(l)
  if (P.fine && kind !== 'thin') for (const [m, q] of [[-1, a], [1, b]] as const) for (const [u, v, u2, v2] of [[0.1, 0.02, 0.4, -0.08], [0.08, -0.05, 0.3, -0.14]] as const) P.stroke(P.curve(H.put(way().to(x + m * q * u * big, y + v * big).to(x + m * q * (u + u2) * 0.52 * big, y + (v + v2) * 0.4 * big + 0.02).to(x + m * q * u2 * big, y + v2 * big + up))), 0.45, 1)
}
/** A beard goes from one ear round the chin to the other cheek and leaves the mouth alone. */
function beard(P: Paper, W: Who, L: HeadLook, s: Spots): void {
  const { H, M } = W, kind = L.beard, drop = M.jaw * 0.2, key = H.key.bind(H)
  let w: Way
  if (kind === 'goat' || kind === 'chin') { const long = kind === 'goat' ? 0.62 : 0.3, q = key(1, 0.9, 0.7); w = way().all([-0.2, -0.16, 0, -0.12, 0.2, -0.16, 0.24, -0.34, 0.12, -0.34 - long * 0.6, 0.02, -0.34 - long, -0.12, -0.34 - long * 0.55, -0.24, -0.34], s.mx, s.my - drop, q, 1) }
  else {
    const long = kind === 'long' ? 1.0 : 0.36, x0 = key(-0.84, -0.6, -0.32), x1 = key(0.84, 0.72, 0.62), cx = key(0, 0.18, 0.3), sway = W.vx * -0.12 * H.m
    w = way().to(x0 - 0.02, 0.06).to(x0 + 0.16, -0.12).to(mix(x0, s.mx, 0.62), s.my + 0.2).to(s.mx, s.my + 0.16).to(mix(x1, s.mx, 0.45), s.my + 0.2).to(x1 - 0.06, -0.14).to(x1 + 0.02, -0.02)
      .to(x1 + 0.08, -0.55).to(mix(x1, cx, 0.35) + sway * 0.4, -1.0 - long * 0.35 - drop).to(cx + 0.06 + sway, -1.04 - long - drop, -1).to(mix(x0, cx, 0.45) + sway * 0.5, -0.98 - long * 0.45 - drop).to(x0 - 0.02, -0.6)
  }
  const f = P.curve(H.put(w), true); P.group().dip(L.hair).bulge(0.75).outline(f, true, 0, 0.95).cut(f)
  if (P.fine) for (const [a, b, c, d] of kind === 'goat' || kind === 'chin' ? [[-0.06, -0.3, -0.03, -0.55], [0.08, -0.28, 0.05, -0.5]] as const : [[-0.38, -0.12, -0.24, -0.5], [-0.08, -0.32, -0.02, -0.68], [0.22, -0.3, 0.14, -0.62]] as const) P.stroke(P.curve(H.put(way().to(s.mx + a, s.my + b - drop).to(s.mx + (a + c) / 2 - 0.03, s.my + (b + d) / 2 - drop).to(s.mx + c, s.my + d - drop))), 0.5, 1)
}
