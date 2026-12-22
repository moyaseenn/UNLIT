/**
 * Faces. A head has a small space of its own: 0,0 in the middle of the face, 1 up at the
 * crown, -1 down at the chin, and it always looks to the right. Turned to the left it's
 * mirrored when it goes to the paper (the light isn't, that comes later from the lamps).
 *
 * Nothing here is turned in three dimensions. Like on an animator's model sheet, every
 * part is drawn for three turns (front, three quarters, nearly profile) and what we see
 * is somewhere between two of them.
 */
import type { Paper } from './paper'
import { way } from './paper'
import { clamp, mix, type Way } from './way'

/** Where a head is on the paper, and how it's held. */
export class Head {
  x = 0; y = 0
  /** half the height of the face, in metres */
  R = 0.19
  /** 1 looking to the right, -1 to the left; how far, 0 to about 1.2; tilt on the paper; nod, positive looks down */
  m = 1; t = 0.5; tilt = 0; nod = 0
  /** how wide this skull is, 1 is ordinary. Hair and hats have to fit it. */
  wide = 1
  put(w: Way): Way { return w.place(this.x, this.y, this.R * this.m, this.R, this.tilt) }
  /** the same for what is worn on the head */
  wear(w: Way): Way { return w.place(this.x, this.y, this.R * this.m * this.wide, this.R, this.tilt) }
  /** one point, in PX and PY */
  px(x: number, y: number): number { return this.x + this.R * (x * this.m * Math.cos(this.tilt) - y * Math.sin(this.tilt)) }
  py(x: number, y: number): number { return this.y + this.R * (x * this.m * Math.sin(this.tilt) + y * Math.cos(this.tilt)) }
  /** a number that was chosen for each of the three drawn turns */
  key(front: number, three: number, side: number): number { const t = this.t; return t < 0.7 ? mix(front, three, t / 0.7) : mix(three, side, Math.min(1.1, (t - 0.7) / 0.5)) }
  /** where the ear of one side is (0 right, 1 left), in head units */
  ear(k: number): number { return (k === 0) === (this.m > 0) ? this.key(-1.02, -0.74, -0.42) : this.key(1.02, 1.0, 0.84) }
  /** a shape that was drawn for each of the three turns */
  shape(front: number[], three: number[], side: number[], out = way()): Way {
    const t = this.t, a = t < 0.7 ? front : three, b = t < 0.7 ? three : side, u = t < 0.7 ? t / 0.7 : Math.min(1.1, (t - 0.7) / 0.5)
    for (let i = 0; i + 1 < a.length; i += 2) out.to(mix(a[i]!, b[i]!, u), mix(a[i + 1]!, b[i + 1]!, u))
    return out
  }
}

/** What a face is doing. All of it can be anywhere in between. */
export interface Mood {
  /** 0 shut, 1 open, 1.3 wide */
  lid: number
  /** the lid leans: positive is cross, negative is sad */
  lean: number
  /** cheeks push up from below, 0 to 1 */
  squint: number
  /** where the eyes go, -1 to 1 */
  gx: number; gy: number
  /** brows: up, and turned like the lids */
  brow: number; frown: number
  /** corners of the mouth, -1 to 1; how far the jaw drops; how round; how wide */
  smile: number; jaw: number; round: number; wide: number
  /** one corner higher than the other */
  skew: number
}
export const CALM: Mood = { lid: 1, lean: 0, squint: 0, gx: 0, gy: 0, brow: 0, frown: 0, smile: 0.4, jaw: 0, round: 0, wide: 1, skew: 0 }

export interface EyeLook { w: number; h: number; pupil: number; lash: number; /** how much of the eye the lid covers when nothing's the matter */ heavy: number }

/**
 * One eye: a white, a lid that comes down over it, a big dark pupil that stays inside, and a
 * thick line where the lashes are. `out` is 1 when the outer corner is on the right.
 */
export function eye(P: Paper, H: Head, cx: number, cy: number, squash: number, L: EyeLook, M: Mood, out: number, skin: string): void {
  const w = L.w * squash, h = L.h, n = P.fine ? 12 : 6, lidAt = 1 - 2 * L.heavy
  const open = M.lid <= 1 ? mix(-1, lidAt, M.lid) : mix(lidAt, 1.15, (M.lid - 1) / 0.3), low = -1 + M.squint * 1.25
  const round = (u: number): number => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), 1 / 2.3)
  const lid = (u: number): number => Math.min(round(u), open + M.lean * -0.5 * u * out + 0.22 * (1 - u * u) - 0.1), under = (u: number): number => Math.max(-round(u), low - 0.3 * M.squint * u * u)
  const shut = open < low + 0.16
  if (shut) { // a line: hanging down when it's shut, arched when it's laughing
    const joy = M.squint > 0.45, c = way(), y0 = joy ? -0.25 : -0.2 + 0.1 * M.squint, bow = joy ? 0.62 : -0.34
    for (let i = 0; i <= 4; i++) { const u = i / 2 - 1; c.to(cx + u * w * 1.02, cy + h * (y0 + bow * (1 - u * u)), 0.75 + 0.35 * (1 - u * u)) }
    P.dip(skin).stroke(H.put(P.curve(c)), 0.95 * L.lash, 1, true)
    return
  }
  const white = way(), top = way()
  for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1; white.to(cx + u * w, cy + h * Math.min(under(u), lid(u))) }
  for (let i = n; i >= 0; i--) { const u = (i / n) * 2 - 1; white.to(cx + u * w, cy + h * Math.max(under(u), lid(u))) }
  P.dip('eye').bulge(0.35).blob(H.put(white))
  // the pupil never leaves the white
  const pw = L.pupil * (0.55 + 0.45 * squash), ph = L.pupil * 1.12, px = cx + M.gx * Math.max(0, w - pw * 0.72), py = cy + h * (0.02 + M.gy * 0.42), pupil = way(), k = P.fine ? 16 : 8
  for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2, x = clamp(px + Math.cos(a) * pw, cx - w * 0.99, cx + w * 0.99), u = (x - cx) / w; pupil.to(x, clamp(py + Math.sin(a) * ph, cy + h * under(u), cy + h * lid(u))) }
  const mx = (px + cx * 0.02) , my = clamp(py, cy + h * (low + 0.1), cy + h * (open - 0.05))
  P.dip('pupil').bulge(0).blob(H.put(pupil), H.px(mx, my), H.py(mx, my))
  if (my + ph * 0.3 < cy + h * open) { P.dip('teeth').bulge(0); const q = way().round(px - H.m * pw * 0.32, py + ph * 0.36, pw * 0.34, ph * 0.3, P.fine ? 8 : 4); P.blob(H.put(q)) }
  for (let i = 0; i <= n; i++) { const u = (i / n) * 2.16 - 1.08, v = clamp(u, -1, 1); top.to(cx + u * w, cy + h * Math.max(under(v), lid(v)) - (Math.abs(u) > 1 ? h * 0.05 : 0), 0.72 + 0.4 * (1 - v * v) + (u * out > 0.5 ? 0.2 : 0)) }
  P.dip(skin).stroke(H.put(top), 1.0 * L.lash, 1, true)
  if (P.fine) { const u0 = way(); for (let i = 1; i < n; i++) { const u = (i / n) * 2 - 1; u0.to(cx + u * w, cy + h * Math.min(under(u), lid(u)), 0.8) } P.stroke(H.put(u0), 0.42, 1) }
}

/** A brow: thick where it starts near the nose, thin where it ends. */
export function brow(P: Paper, H: Head, cx: number, cy: number, w: number, thick: number, M: Mood, out: number, hair: string): void {
  const up = M.brow * 0.2, a = -M.frown * 0.34 * out, c = way()
  for (let i = 0; i <= 3; i++) { const u = (i / 3) * 2 - 1, v = u * out; c.to(cx + u * w, cy + up + a * u * w + 0.085 * (1 - u * u) + (v < -0.4 ? -M.frown * 0.05 : 0), v < 0 ? 1.15 + 0.1 * v : 1.15 - 0.75 * v) }
  const f = P.curve(c), L = way(), R = way()
  for (let i = 0; i < f.n; i++) { const h = thick * 0.5 * f.w[i]!; L.to(f.x[i]!, f.y[i]! + h); R.to(f.x[i]!, f.y[i]! - h) }
  P.dip(hair).bulge(0.3); const l = H.put(L), r = H.put(R)
  if (P.fine) { const o = way().add(l).back(r); P.group().outline(o, true, 0, 0.5) }
  P.band(l, r)
}

/** A mouth: a line that says something, or an open shape with teeth above and a tongue below. */
export function mouth(P: Paper, H: Head, cx: number, cy: number, w: number, squash: number, M: Mood, skin: string, teeth = true): void {
  const W = w * squash * M.wide * (1 - 0.42 * M.round) * (1 + 0.12 * Math.max(0, M.smile)), H0 = w * (0.95 + 0.4 * M.round), n = P.fine ? 10 : 6
  const curl = M.smile * 0.34 * w, mid = -M.smile * 0.1 * w
  const line = (u: number): number => cy + mid + curl * u * u + M.skew * 0.16 * w * u
  if (M.jaw < 0.07) {
    const c = way(); for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1; c.to(cx + u * W, line(u) + 0.03 * w * Math.sin(u * 5) * (1 - Math.abs(M.smile)), 0.7 + 0.45 * Math.abs(u)) }
    P.dip(skin).stroke(H.put(c), 0.82, 1, true)
    if (M.smile > 0.45 && P.fine) for (const q of [-1, 1]) { const x = cx + q * W * 1.03, y = line(q); P.stroke(H.put(way().to(x - q * 0.035, y + 0.055).to(x + q * 0.02, y + 0.01).to(x + q * 0.005, y - 0.045)), 0.55, 1) }
    return
  }
  const top = (u: number): number => line(u) + M.jaw * 0.1 * w * (1 - u * u), low = (u: number): number => line(u) - M.jaw * H0 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)), 0.62)
  const a = way(), b = way()
  for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1; a.to(cx + u * W, top(u)); b.to(cx + u * W, low(u)) }
  const A = H.put(a), B = H.put(b), all = way().add(A).back(B)
  P.dip('gape').bulge(0.1).band(A, B)
  if (M.jaw > 0.2) {
    const t = way(), s = way(); for (let i = 0; i <= n; i++) { const u = ((i / n) * 2 - 1) * 0.72; t.to(cx + u * W, Math.max(low(u), low(u * 0.4) + M.jaw * H0 * (0.34 - 0.2 * u * u))); s.to(cx + u * W, low(u) + 0.01) }
    P.dip('tongue').bulge(0.3).band(H.put(t), H.put(s))
  }
  if (teeth && M.jaw > 0.12) {
    const t = way(), s = way(), d = 0.05 + 0.13 * M.jaw * w * 2; for (let i = 0; i <= n; i++) { const u = ((i / n) * 2 - 1) * 0.86; t.to(cx + u * W, top(u) - 0.005); s.to(cx + u * W, Math.max(low(u), top(u) - d * (1 - 0.35 * u * u))) }
    P.dip('teeth').bulge(0.2).band(H.put(t), H.put(s))
  }
  for (let i = 0; i < all.n; i++) all.w[i] = i <= A.n ? 1 : 0.7
  const ring = way().add(all).to(all.x[0]!, all.y[0]!, 1)
  P.dip(skin).stroke(ring, 0.62, 0, true)
}

/** A round, soft spot of warmth. */
export function blush(P: Paper, H: Head, x: number, y: number, rx: number, ry: number, mat: string): void { P.dip(mat).bulge(0.25).blob(H.put(way().round(x, y, rx, ry, P.fine ? 14 : 8, -0.15))) }

/** A nose. The shape is only outlined where it turns away from the light and at its tip. Given as points from the bridge, round the tip, back under it. */
export function nose(P: Paper, H: Head, x: number, y: number, k: number, shape: number[], from: number, to: number, skin: string, width = 0.72): void {
  const c = way().all(shape, x, y, k, k), f = P.curve(c, true), n = f.n, line = way()
  for (let i = Math.round(from * n); i <= Math.round(to * n); i++) line.to(f.x[i % n]!, f.y[i % n]!, 0.8 + 0.35 * Math.sin((Math.PI * (i - from * n)) / Math.max(1, (to - from) * n)))
  P.dip(skin).bulge(0.6).blob(H.put(f)); P.stroke(H.put(line), width, 1, true)
}
