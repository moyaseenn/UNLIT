/**
 * Animals that live on people. A cat sits wherever it likes and does what cats do.
 */
import { LAMPS, LIGHT, way, type Paper } from './paper'
import { sides, spine, step, type Way } from './way'

export interface CatLook { fur: string; belly: string; stripes?: string; eyes?: string }
/** A cat sitting on something: x, y is under its middle, `s` its height, `flip` -1 when it looks to the left, `a` how it's tilted, `tail` where the tail swings, `open` how open its eyes are, `t` seconds. */
export function cat(P: Paper, x: number, y: number, s: number, flip: number, a: number, tail: number, open: number, t: number, o: CatLook): void {
  const put = (p: readonly number[], closed = true, w = way()): Way => P.curve(w.all(p).place(x, y, s * flip, s, a), closed), one = (u: number, v: number): Way => way().to(u, v).place(x, y, s * flip, s, a)
  const breath = 0.012 * Math.sin(t * 2.1), ear = Math.max(0, Math.sin(t * 0.9 + 2) - 0.96) * 5
  // the tail hangs down and the tip has a mind of its own
  P.group(); const tl = way(), tip = Math.sin(t * 1.7) * 0.5 + tail; for (const [u, v, k] of [[-0.42, 0.14, 0], [-0.66, 0.1, 0.05], [-0.82, -0.12, 0.2], [-0.84, -0.42, 0.55], [-0.8 - 0.1, -0.66, 1]] as const) tl.to(u + k * tip * 0.34, v + k * Math.abs(tip) * 0.12, 0.085)
  tl.place(x, y, s * flip, s, a); for (let i = 0; i < tl.n; i++) tl.w[i] = 0.085 * s; const m = spine(tl, way(), P.fine ? 5 : 3), l = way(), r = way(); sides(m, l, r)
  const e = m.n - 1, cap = way().round(m.x[e]!, m.y[e]!, 0.088 * s, 0.088 * s, P.fine ? 12 : 7); P.dip(o.fur).bulge(0.85).outline(l, false, -1, 0.85).outline(r, false, 1, 0.85).outline(cap, true, 0, 0.85).band(l, r); P.dip(o.belly).blob(cap)
  // ---- the body, front paws together
  P.group(); const body = put([-0.5, 0.0, -0.58, 0.2, -0.46, 0.5 + breath, -0.16, 0.7 + breath, 0.16, 0.7, 0.34, 0.44, 0.42, 0.16, 0.5, 0.06, 0.46, -0.02, 0.2, -0.03, -0.2, -0.04]); P.dip(o.fur).bulge(0.85).outline(body, true, 0, 0.9).cut(body)
  P.dip(o.belly).bulge(0.4).blob(put([0.08, 0.6, 0.26, 0.5, 0.3, 0.3, 0.2, 0.2, 0.08, 0.32]))
  if (o.stripes) for (const p of [[-0.46, 0.44, -0.34, 0.36, -0.3, 0.24], [-0.3, 0.6, -0.2, 0.48, -0.17, 0.34], [-0.55, 0.24, -0.44, 0.2, -0.4, 0.12]]) P.dip(o.stripes).stroke(put(p, false), 1.1, 0.5)
  if (P.fine) { P.dip(o.fur); P.stroke(put([0.14, 0.26, 0.2, 0.1, 0.24, 0], false), 0.5, 1).stroke(put([-0.1, 0.0, -0.02, 0.2, -0.16, 0.34], false), 0.55, 1); P.stroke(put([0.38, 0.08, 0.4, 0.03], false), 0.4, 0) }
  // ---- the head
  const hx = 0.2, hy = 0.94 + breath * 1.4, R = 0.36; P.group()
  const head = put([hx - 0.98 * R, hy - 0.1 * R, hx - 0.9 * R, hy + 0.45 * R, hx - 0.86 * R, hy + 1.16 * R, hx - 0.5 * R, hy + 0.98 * R, hx - 0.18 * R, hy + 0.76 * R, hx + 0.26 * R, hy + 0.76 * R, hx + 0.6 * R, hy + 0.98 * R + ear * 0.1, hx + 0.94 * R, hy + 1.12 * R - ear * 0.2, hx + 0.98 * R, hy + 0.42 * R, hx + 1.02 * R, hy - 0.12 * R, hx + 0.66 * R, hy - 0.66 * R, hx + 0.06 * R, hy - 0.8 * R, hx - 0.6 * R, hy - 0.62 * R], true, way())
  P.dip(o.fur).bulge(0.7).outline(head, true, 0, 0.9).cut(head)
  P.dip('tongue').bulge(0); for (const p of [[-0.74, 0.62, -0.72, 0.94, -0.46, 0.76], [0.6, 0.76, 0.84, 0.92, 0.84, 0.6]]) P.blob(put(p.map((v, i) => (i % 2 ? hy : hx) + v * R)))
  P.dip(o.belly).bulge(0.4).blob(put([-0.2, -0.16, 0.2, 0.02, 0.62, -0.16, 0.6, -0.5, 0.2, -0.66, -0.2, -0.5].map((v, i) => (i % 2 ? hy : hx) + v * R)))
  if (o.stripes) for (const p of [[-0.06, 0.72, -0.04, 0.42], [0.18, 0.74, 0.18, 0.36], [0.42, 0.72, 0.4, 0.42]]) P.dip(o.stripes).stroke(put(p.map((v, i) => (i % 2 ? hy : hx) + v * R), false), 0.9, 0.5)
  // eyes that are mostly not interested
  for (const [u, w] of [[-0.3, 0.2], [0.62, 0.17]] as const) {
    const ex = hx + u * R, ey = hy + 0.12 * R, h = 0.2 * R * open
    if (open > 0.25) { P.dip(o.eyes ?? 'lime').bulge(0.2).blob(put([ex - w * R, ey, ex, ey + h * 1.05, ex + w * R, ey + 0.03 * R, ex, ey - h * 0.9])); const p = one(ex + 0.02 * R, ey); P.dip('pupil').bulge(0).dot(p.x[0]!, p.y[0]!, 0.06 * R * s, h * 0.85 * s, a) }
    P.dip(o.fur).stroke(put([ex - w * R * 1.15, ey + (open > 0.25 ? 0.02 * R : 0.05 * R), ex, ey + (open > 0.25 ? h * 1.1 : -0.1 * R), ex + w * R * 1.15, ey + 0.05 * R], false), 0.7, 1, true)
  }
  const nose = put([0.12, -0.14, 0.3, -0.14, 0.21, -0.25].map((v, i) => (i % 2 ? hy : hx) + v * R), true); P.dip('tongue').bulge(0.4).blob(nose)
  P.dip(o.fur).stroke(put([-0.02, -0.4, 0.12, -0.44, 0.21, -0.28, 0.32, -0.44, 0.46, -0.38].map((v, i) => (i % 2 ? hy : hx) + v * R), false), 0.5, 1)
  if (P.fine) { for (const [v, k] of [[-0.2, 0.06], [-0.34, -0.1]] as const) { P.stroke(put([hx - 0.5 * R, hy + v * R, hx - 1.4 * R, hy + (v + k) * R], false), 0.32, 0.5).stroke(put([hx + 0.86 * R, hy + v * R, hx + 1.62 * R, hy + (v + k) * R], false), 0.32, 0.5) } P.tone(LIGHT).stroke(put([hx - 0.66 * R, hy + 0.5 * R, hx - 0.8 * R, hy + 0.2 * R], false), 0.7, 1).tone(LAMPS) }
}
/** Eyes of an animal that sleeps with one ear up: shut most of the time, and wide awake for no reason at all. */
export const catnap = (t: number, seed = 0): number => { const f = (t * 0.11 + seed * 0.37) % 1; return f < 0.55 ? 0 : step(0.55, 0.58, f) * (1 - step(0.93, 0.98, f)) * (Math.sin(t * 2.3) > 0.985 ? 0 : 1) }
