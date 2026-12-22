/**
 * Things people hold, wear and put down. Each one is drawn the way it's held: x, y is where the
 * hand has it, `a` which way its long side points, `s` how big it is in metres.
 */
import { LAMPS, LIGHT, SHADE, type Paper, way } from './paper'
import { mix, sides, spine, type Way } from './way'

/** a rounded bar from one point to another, thick at both ends as told */
export function bar(P: Paper, x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, mat: string, ink = 0.8): void {
  const a = Math.atan2(y1 - y0, x1 - x0), n = P.fine ? 6 : 3, w = way().arc(x0, y0, r0, r0, a + Math.PI / 2, a + Math.PI * 1.5, n).arc(x1, y1, r1, r1, a - Math.PI / 2, a + Math.PI / 2, n)
  P.dip(mat).bulge(0.85).outline(w, true, 0, ink).blob(w)
}
/** something long and thin that bends: a cable, a tail, a strap */
export function string(P: Paper, w: Way, thick: number, mat: string, ink = 0.7, end = 0): void {
  const m = spine(w, way(), P.fine ? 5 : 3), l = way(), r = way(); for (let i = 0; i < m.n; i++) m.w[i] = thick * (1 - (1 - (end || 1)) * (i / (m.n - 1)))
  sides(m, l, r); P.dip(mat).bulge(0.9).outline(l, false, -1, ink).outline(r, false, 1, ink).band(l, r)
}
/** A radio microphone: a handle, a ring, a round head with a grille. It points where `a` says. */
export function microphone(P: Paper, x: number, y: number, a: number, s: number): void {
  const c = Math.cos(a), d = Math.sin(a), at = (u: number, v: number): [number, number] => [x + (u * c - v * d) * s, y + (u * d + v * c) * s]
  const [ax, ay] = at(-0.62, 0), [bx, by] = at(0.42, 0), [hx, hy] = at(0.86, 0), [rx, ry] = at(0.46, 0)
  P.group(); bar(P, ax, ay, bx, by, s * 0.17, s * 0.23, 'navy', 0.75)
  const head = way().round(hx, hy, s * 0.46, s * 0.41, P.fine ? 20 : 10, a); P.group().dip('silver').bulge(0.9).outline(head, true, 0, 0.85).blob(head)
  for (const u of P.fine ? [-0.24, 0, 0.24] : [0]) { const e = way(); for (let i = 0; i <= 5; i++) { const v = (i / 5) * 2 - 1, b = Math.sqrt(1 - u * u * 3) * 0.38; const [px, py] = at(0.86 + u + 0.1 * (1 - v * v), v * b); e.to(px, py) } P.stroke(e, 0.42, 0) }
  if (P.fine) { const [gx, gy] = at(0.78, 0); P.tone(LIGHT).dot(gx - s * 0.12, gy + s * 0.2, s * 0.09, s * 0.06, 0.6).tone(LAMPS) }
  const [px, py] = at(0.46, 0.25), [qx, qy] = at(0.46, -0.25); P.group(); bar(P, px, py, qx, qy, s * 0.085, s * 0.085, 'mustard', 0.6); void rx; void ry
}
/** A curly cable that hangs from one place to another. */
export function curly(P: Paper, x0: number, y0: number, x1: number, y1: number, sag: number, r: number, mat: string): void {
  const loops = P.fine ? Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 0.062)) : 5, n = loops * (P.fine ? 12 : 4), w = way(), d = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(d), s = Math.sin(d)
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), f = t * loops * Math.PI * 2, e = Math.min(1, Math.min(t, 1 - t) * 7), u = (P.fine ? Math.sin(f) * r * 1.15 : 0) * e, v = Math.cos(f) * r * e; w.to(x + u * c - v * s, y + u * s + v * c) }
  P.dip(mat).stroke(w, P.fine ? 0.62 : 0.6, 0, true)
}
const from = (x: number, y: number, a: number, s: number, flip = 1) => { const c = Math.cos(a), d = Math.sin(a); return (p: readonly number[], corner = -1): Way => { const w = way(); for (let i = 0; i + 1 < p.length; i += 2) { const u = p[i]! * s * flip, v = p[i + 1]! * s; w.to(x + u * c - v * d, y + u * d + v * c, corner) } return w } }
/** a flat piece with corners, or a soft one */
function slab(P: Paper, w: Way, mat: string, ink = 0.8, soft = false, tilt = 0): Way { const f = soft ? P.curve(w, true) : P.curve(w, true, 1); P.dip(mat).bulge(0.25, tilt * 0.3, 0.15).outline(f, true, 0, ink).cut(f); return f }
/** An open book, seen from the side of its covers. x, y is where the spine rests in the hand. */
export function book(P: Paper, x: number, y: number, a: number, s: number, flip: number, mat: string, label = 'bone'): void {
  const at = from(x, y, a, s, flip)
  P.group(); slab(P, at([-0.6, 0.06, -0.6, 1.16, 0, 1.04, 0.56, 1.18, 0.56, 0.08, 0, 0]), 'cloth', 0.8)
  if (P.fine) for (const v of [1.1, 1.05]) P.stroke(P.curve(at([-0.58, v, -0.28, v - 0.09, 0, v - 0.08, 0.28, v - 0.08, 0.54, v + 0.02], 1)), 0.4, 0)
  P.group(); slab(P, at([0, 0, -0.68, 0.06, -0.68, 1.1, 0, 0.98]), mat, 0.9, false, -flip); slab(P, at([0, 0, 0.62, 0.08, 0.62, 1.12, 0, 0.98]), mat, 0.9, false, flip); P.stroke(at([0, 0.01, 0, 0.98]), 0.6, 0)
  P.group(); slab(P, at([-0.54, 0.6, -0.16, 0.55, -0.16, 0.82, -0.54, 0.88]), label, 0.45); if (P.fine) { P.stroke(at([-0.48, 0.77, -0.24, 0.735]), 0.4, 1); P.stroke(at([-0.46, 0.69, -0.28, 0.665]), 0.4, 1); P.dip(mat).tone(LIGHT).stroke(at([0.08, 0.9, 0.5, 0.98]), 0.7, 1).tone(LAMPS) }
}
/** A rubber stamp with a round knob. It points where `a` says, its rubber last. */
export function stamp(P: Paper, x: number, y: number, a: number, s: number): void {
  const at = from(x, y, a, s), k = at([-0.62, 0]); P.group(); { const q = at([-0.5, 0.12, 0.3, 0.1, 0.46, 0.2, 0.46, -0.2, 0.3, -0.1, -0.5, -0.12]); slab(P, q, 'wood', 0.8) }
  const o = way().round(k.x[0]!, k.y[0]!, s * 0.26, s * 0.26, P.fine ? 16 : 8); P.group().dip('gold').bulge(0.85).outline(o, true, 0, 0.8).blob(o); if (P.fine) P.tone(LIGHT).dot(k.x[0]! - s * 0.08, k.y[0]! + s * 0.1, s * 0.07, s * 0.05).tone(LAMPS)
  P.group(); slab(P, at([0.44, 0.34, 0.7, 0.34, 0.7, -0.34, 0.44, -0.34]), 'iron', 0.8)
}
/** A ring with keys that swings from a belt by the angle `sway`. */
export function keys(P: Paper, x: number, y: number, s: number, sway: number): void {
  P.group(); const o = way().round(x, y - s * 0.3, s * 0.3, s * 0.3, P.fine ? 16 : 9); o.to(o.x[0]!, o.y[0]!); P.dip('gold').stroke(o, 1.5, 0, true); P.dip('gold').tone(LIGHT).stroke(o, 0.7, 0).tone(LAMPS)
  for (const [a, l] of [[-0.42, 0.9], [0.02, 1.08], [0.44, 0.86]] as const) { const at = from(x, y - s * 0.5, a + sway, s); P.group(); slab(P, at([-0.055, 0, 0.055, 0, 0.055, -l + 0.2, 0.2, -l + 0.2, 0.2, -l + 0.08, 0.055, -l + 0.08, 0.055, -l, -0.055, -l]), a < 0 ? 'copper' : 'gold', 0.6); const e = at([0, 0]), r = way().round(e.x[0]!, e.y[0]!, s * 0.14, s * 0.14, P.fine ? 12 : 7); P.dip(a < 0 ? 'copper' : 'gold').bulge(0.6).outline(r, true, 0, 0.6).blob(r) }
}
/** A bow tie: `s` is half its width. */
export function bowTie(P: Paper, x: number, y: number, a: number, s: number, mat: string, squash = 1): void {
  const at = from(x, y, a, s); P.group(); for (const m of [-1, 1]) { const f = P.curve(at([0.1 * m, 0.1, 0.55 * m * squash, 0.42, 1.0 * m * squash, 0.5, 1.06 * m * squash, 0, 1.0 * m * squash, -0.46, 0.5 * m * squash, -0.36, 0.1 * m, -0.12], 1), true); P.dip(mat).bulge(0.7).outline(f, true, 0, 0.75).cut(f); if (P.fine) P.stroke(P.curve(at([0.2 * m, 0.02, 0.42 * m * squash, 0.1, 0.62 * m * squash, 0.08], 1)), 0.45, 1) }
  const k = P.curve(at([-0.2, 0.2, 0.2, 0.2, 0.22, -0.2, -0.22, -0.2], 1), true); P.group().dip(mat).bulge(0.7).outline(k, true, 0, 0.7).blob(k)
}
/** A brass speaking trumpet. The fist closes round its tube, `a` is where it shouts. */
export function trumpet(P: Paper, x: number, y: number, a: number, s: number): void {
  const at = from(x, y, a, s, 1), n = P.fine ? 22 : 11, ring = (u: number, rx: number, ry: number): Way => { const c = at([u, 0]); return way().round(c.x[0]!, c.y[0]!, s * rx, s * ry, n, a) }
  const tube = P.curve(at([-0.7, -0.1, -0.7, 0.1, 0.25, 0.16, 0.72, 0.34, 1.02, 0.58, 1.02, -0.58, 0.72, -0.34, 0.25, -0.16]), true, 2), bell = ring(1.02, 0.17, 0.59), lips = ring(-0.7, 0.09, 0.18)
  P.group().dip('gold').bulge(0.85).outline(tube, true, 0, 0.9).outline(bell, true, 0, 0.9).outline(lips, true, 0, 0.8).cut(tube).blob(lips).bulge(0).blob(bell); P.dip('plum').tone(SHADE).bulge(0).blob(ring(1.02, 0.11, 0.47)).tone(LAMPS)
  if (P.fine) { P.dip('gold').tone(LIGHT).stroke(P.curve(at([-0.5, 0.05, 0.2, 0.09, 0.66, 0.21], 1)), 0.9, 1).tone(LAMPS); for (const u of [-0.42, 0.42]) { const h = u < 0 ? 0.12 : 0.21; P.stroke(P.curve(at([u, -h, u + 0.04, 0, u, h], 1)), 0.5, 0) } }
}
/** A thin gold chain between two places, hanging through by `sag`. */
export function chain(P: Paper, x0: number, y0: number, x1: number, y1: number, sag: number): void {
  P.group(); string(P, way().to(x0, y0).to(mix(x0, x1, 0.25), mix(y0, y1, 0.25) - sag * 0.8).to(mix(x0, x1, 0.6), mix(y0, y1, 0.6) - sag).to(x1, y1), 0.0062, 'gold', 0.6)
}
/** A pocket watch, its chain running to x1, y1. */
export function watch(P: Paper, x: number, y: number, s: number, x1: number, y1: number, t: number): void {
  chain(P, x, y + s * 0.5, x1, y1, s * 0.7)
  const o = way().round(x, y, s * 0.5, s * 0.5, P.fine ? 20 : 10); P.group().dip('gold').bulge(0.8).outline(o, true, 0, 0.85).blob(o); P.dip('cloth').bulge(0.1).blob(way().round(x, y, s * 0.36, s * 0.36, P.fine ? 18 : 9))
  const a = -t * 0.5; P.dip('iron').stroke(way().to(x, y).to(x + Math.sin(-a) * s * 0.28, y + Math.cos(a) * s * 0.28), 0.6, 0, true).stroke(way().to(x, y).to(x + s * 0.12, y + s * 0.12), 0.6, 0, true)
}
/** A wrench. */
export function wrench(P: Paper, x: number, y: number, a: number, s: number): void {
  const at = from(x, y, a, s); P.group(); slab(P, at([-0.8, 0.1, 0.62, 0.075, 0.62, -0.075, -0.8, -0.1]), 'steel', 0.85); const j = P.curve(at([0.55, 0.13, 0.72, 0.28, 1.0, 0.3, 1.16, 0.2, 1.08, 0.1, 0.92, 0.09, 0.88, -0.07, 1.04, -0.12, 1.1, -0.24, 0.92, -0.32, 0.7, -0.26, 0.55, -0.12], 1), true, 2); P.group().dip('steel').bulge(0.6).outline(j, true, 0, 0.85).cut(j)
  const e = at([-0.84, 0]), r = way().round(e.x[0]!, e.y[0]!, s * 0.17, s * 0.17, P.fine ? 14 : 8); P.group().dip('steel').bulge(0.7).outline(r, true, 0, 0.8).blob(r); P.dip('iron').tone(SHADE).bulge(0).blob(way().round(e.x[0]!, e.y[0]!, s * 0.08, s * 0.08, P.fine ? 10 : 6)).tone(LAMPS); if (P.fine) P.dip('steel').tone(LIGHT).stroke(at([-0.6, 0.04, 0.4, 0.025]), 0.8, 1).tone(LAMPS)
}
/** A hammer that hangs from a belt by its head and swings by the angle `sway`. */
export function hammer(P: Paper, x: number, y: number, s: number, sway: number, grip = 'mustard'): void {
  const at = from(x, y, sway, s); P.group(); slab(P, at([-0.075, 0.05, 0.075, 0.05, 0.085, -0.5, -0.085, -0.5]), 'wood', 0.75); slab(P, at([-0.095, -0.45, 0.095, -0.45, 0.11, -1.0, -0.11, -1.0]), grip, 0.75); P.group(); slab(P, at([-0.42, 0.16, -0.18, 0.2, 0.3, 0.18, 0.3, -0.02, -0.18, 0, -0.44, 0.04]), 'steel', 0.8)
}
/** A glass jar of sweets with a lid. x, y is the middle of its bottom. */
export function jar(P: Paper, x: number, y: number, a: number, s: number): void {
  const at = from(x, y, a, s), body = P.curve(at([-0.36, 0.02, -0.42, 0.2, -0.42, 0.66, -0.3, 0.84, 0.3, 0.84, 0.42, 0.66, 0.42, 0.2, 0.36, 0.02], 1), true); P.group().dip('ice').bulge(0.6).outline(body, true, 0, 0.9).blob(body)
  const c = ['violet', 'mustard', 'mint', 'bloom', 'copper', 'cloth']; for (let i = 0; i < (P.fine ? 14 : 7); i++) { const u = -0.28 + 0.19 * (i % 4) + (Math.floor(i / 4) % 2) * 0.08, v = 0.14 + Math.floor(i / 4) * 0.15, q = at([Math.min(0.3, u), v]); P.dip(c[(i * 5) % 6]!).bulge(0.8).dot(q.x[0]!, q.y[0]!, s * 0.1, s * 0.09) }
  P.group(); slab(P, at([-0.34, 0.8, 0.34, 0.8, 0.36, 0.98, -0.36, 0.98]), 'mustard', 0.85); const k = at([0, 1.04]), o = way().round(k.x[0]!, k.y[0]!, s * 0.1, s * 0.09, P.fine ? 12 : 7); P.dip('mustard').outline(o, true, 0, 0.7).blob(o); if (P.fine) P.dip('teeth').bulge(0).stroke(P.curve(at([-0.3, 0.26, -0.33, 0.5, -0.27, 0.72], 1)), 1.1, 1)
}
/** A sweet in its paper, twisted at both ends. */
export function sweet(P: Paper, x: number, y: number, a: number, s: number, mat = 'bloom'): void {
  const at = from(x, y, a, s); P.group(); for (const m of [-1, 1]) slab(P, at([0.36 * m, 0.08, 0.86 * m, 0.34, 0.78 * m, 0, 0.86 * m, -0.32, 0.36 * m, -0.08]), 'mustard', 0.7); const o = way().round(x, y, s * 0.46, s * 0.4, P.fine ? 16 : 8, a); P.group().dip(mat).bulge(0.85).outline(o, true, 0, 0.8).blob(o); if (P.fine) { P.stroke(P.curve(at([-0.16, 0.34, 0.02, 0, -0.14, -0.34], 1)), 0.5, 1).stroke(P.curve(at([0.18, 0.32, 0.32, 0, 0.16, -0.32], 1)), 0.5, 1); P.tone(LIGHT).dot(x - s * 0.16, y + s * 0.16, s * 0.09, s * 0.06).tone(LAMPS) }
}
/** A lollipop, for pockets. */
export function lolly(P: Paper, x: number, y: number, a: number, s: number, mat: string): void {
  const at = from(x, y, a, s); P.group(); const k = at([0, 0, 0, 0.7], 1); P.dip('cloth').stroke(k, 1.5, 0, true).stroke(k, 0.7, 0); const c = at([0, 0.92]), o = way().round(c.x[0]!, c.y[0]!, s * 0.27, s * 0.27, P.fine ? 16 : 8); P.group().dip(mat).bulge(0.7).outline(o, true, 0, 0.8).blob(o); if (P.fine) { const w = way(); for (let i = 0; i <= 14; i++) { const r = 0.02 + i * 0.015, b = i * 0.7; w.to(c.x[0]! + Math.cos(b) * r * s, c.y[0]! + Math.sin(b) * r * s) } P.stroke(w, 0.5, 0.5) }
}
