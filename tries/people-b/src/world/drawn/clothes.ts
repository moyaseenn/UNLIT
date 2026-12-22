/**
 * Clothes: the big shape from neck to hem, sleeves that grow out of it, legs, shoes.
 * All of it asks the Figure where the body is and then draws a line an illustrator would.
 */
import { DEEP, LAMPS, LIGHT, SHADE, way, type Paper } from './paper'
import type { Figure } from './figure'
import { clamp, mix, round, sides, spine, step, type Way } from './way'

const HALF = Math.PI / 2

export interface TrunkLook {
  mat: string; pat?: number; mat2?: string
  /** the hem ripples by this much */
  wave?: number
  /** the cloth is stuffed: bumps along its edge */
  puff?: number
  /** only from one slice to another, for a skirt or trousers over a shirt, and how far off the body it lies */
  from?: number; to?: number; lift?: number
}
/** The big shape. One sheet from the neck to the hem, its cloth going round the body. */
export function trunk(P: Paper, F: Figure, o: TrunkLook, time: number): void {
  const end = F.rn - 1, i0 = Math.round((o.from ?? 0) * F.per), last = Math.min(end, Math.round((o.to ?? end / F.per) * F.per)), rows = last - i0 + 1, cols = P.fine ? 13 : 7, wave = last === end ? (o.wave ?? 0) : 0, puff = o.puff ?? 0, lift = o.lift ?? 0
  const hem = (psi: number, i: number): number => (i < last ? 0 : wave * (Math.sin(psi * 5 + time) * 0.6 + Math.sin(psi * 3 - time * 0.7 + 1) * 0.4))
  const wide = (i: number): number => F.rw[i]! * (puff ? 1 + puff * (Math.abs(Math.sin((i / end) * Math.PI * 5.5 + 0.3)) - 0.6) : 1) + lift
  P.dip(o.mat, o.pat ?? 0, o.mat2 ?? o.mat).bulge(0.92)
  P.cloth(rows, cols, (row, m, out) => {
    const i = i0 + row, psi = -HALF + (Math.PI * m) / (cols - 1), u = Math.sin(psi), k = Math.cos(psi), A = F.ra[i]!, c = Math.cos(A), s = Math.sin(A), w = wide(i), d = F.rd[i]!, ny = F.slope(i)
    out[0] = F.rx[i]! + u * w * c + k * d * s; out[1] = F.ry[i]! + u * w * s - k * d * c + hem(psi, i)
    out[2] = u * P.round * c - ny * s; out[3] = ny * c + u * P.round * s; out[4] = psi * Math.max(F.rA[i]!, F.rB[i]!); out[5] = F.rl[i]!
  })
  const e = way()
  for (let i = i0; i <= last; i++) { const A = F.ra[i]!, w = wide(i); e.to(F.rx[i]! - w * Math.cos(A), F.ry[i]! - w * Math.sin(A)) }
  const A = F.ra[last]!, n = P.fine ? 14 : 8
  for (let m = 1; m < n; m++) { const psi = -HALF + (Math.PI * m) / n, u = Math.sin(psi) * wide(last), k = Math.cos(psi) * F.rd[last]!; e.to(F.rx[last]! + u * Math.cos(A) + k * Math.sin(A), F.ry[last]! + u * Math.sin(A) - k * Math.cos(A) + hem(psi, last)) }
  for (let i = last; i >= i0; i--) { const B = F.ra[i]!, w = wide(i); e.to(F.rx[i]! + w * Math.cos(B), F.ry[i]! + w * Math.sin(B)) }
  P.outline(e, false, 1)
}
/** The front half of the hem, on the paper, from the reader's left to right: for bands and shadows. */
export function ring(P: Paper, F: Figure, j: number, lift = 0): Way {
  const g = clamp(j * F.per, 0, F.rn - 1), i = Math.min(F.rn - 2, Math.floor(g)), u = g - i, m = (r: Float64Array): number => r[i]! + (r[i + 1]! - r[i]!) * u, w = way(), n = P.fine ? 14 : 8
  const A = m(F.ra), c = Math.cos(A), s = Math.sin(A), W = m(F.rw) + lift, d = m(F.rd), x = m(F.rx), y = m(F.ry)
  for (let k = 0; k <= n; k++) { const psi = -HALF + (Math.PI * k) / n, a = Math.sin(psi) * W, b = Math.cos(psi) * d; w.to(x + a * c + b * s, y + a * s - b * c) }
  return w
}
/** A band all the way round: a belt, a border, a stripe. */
export function belt(P: Paper, F: Figure, a: number, b: number, mat: string, ink = 0.6, lift = 0.006): void {
  const t = ring(P, F, a, lift), l = ring(P, F, b, lift); P.dip(mat).bulge(0)
  P.cloth(2, t.n, (i, k, out) => { const w = i ? l : t, u = (k / (t.n - 1)) * 2 - 1; out[0] = w.x[k]!; out[1] = w.y[k]!; out[2] = Math.sin((u * Math.PI) / 2) * 0.92; out[3] = 0.05; out[4] = u * 0.3; out[5] = i * 0.05 })
  if (ink) P.stroke(t, ink, 0).stroke(l, ink, 0)
}
/** A line that runs down the coat, from slice a to slice b at an angle from the middle of the front. */
export function seam(P: Paper, F: Figure, phi: number | ((t: number) => number), a: number, b: number, width: number, soft = 0.5, lift = 0): void {
  let w = way(); const n = P.fine ? 14 : 7
  for (let i = 0; i <= n; i++) { const t = i / n, q = F.at(mix(a, b, t), typeof phi === 'number' ? phi : phi(t), lift); if (q[2]! < 0.05) { if (w.n > 1) P.stroke(w, width, soft); w = way(); continue } w.to(q[0]!, q[1]!) }
  if (w.n > 1) P.stroke(w, width, soft)
}
/** A line between two places on the coat, given as slice and angle. It bends round the body. */
export function crease(P: Paper, F: Figure, j0: number, a0: number, j1: number, a1: number, width: number, soft = 1, bow = 0): void {
  const w = way(), n = P.fine ? 10 : 5
  for (let i = 0; i <= n; i++) { const t = i / n, q = F.at(mix(j0, j1, t) + bow * Math.sin(Math.PI * t), mix(a0, a1, t)); if (q[2]! < 0.02) continue; w.to(q[0]!, q[1]!) }
  if (w.n > 1) P.stroke(w, width, soft)
}
/** A piece of cloth sewn onto the coat: slices a to b, angles l to r. */
export function patch(P: Paper, F: Figure, a: number, b: number, l: number, r: number, mat: string, o: { pat?: number; mat2?: string; ink?: number; sag?: number; lift?: number; wide?: number } = {}): void {
  const n = P.fine ? 8 : 4, m = P.fine ? 6 : 4, lift = o.lift ?? 0.004, e = way(), wide = o.wide ?? 0
  const at = (t: number, u: number): Float64Array => { const mid = (l + r) / 2, h = ((r - l) / 2) * (1 + wide * t); return F.at(mix(a, b, t) + (o.sag ?? 0) * t * (1 - (2 * u - 1) ** 2), mid + h * (2 * u - 1), lift) }
  P.dip(mat, o.pat ?? 0, o.mat2 ?? mat)
  P.cloth(n + 1, m + 1, (i, k, out) => { const q = at(i / n, k / m); out[0] = q[0]!; out[1] = q[1]!; out[2] = q[3]! * 0.92; out[3] = 0.05; out[4] = (k / m - 0.5) * (r - l) * 0.3; out[5] = q[4]! })
  if (o.ink === 0) return
  for (let i = 0; i <= n; i++) { const q = at(i / n, 0); e.to(q[0]!, q[1]!) }
  for (let k = 1; k <= m; k++) { const q = at(1, k / m); e.to(q[0]!, q[1]!) }
  for (let i = n - 1; i >= 0; i--) { const q = at(i / n, 1); e.to(q[0]!, q[1]!) }
  P.stroke(e, o.ink ?? 0.55, 0)
}
/** Places on the body, each a slice, an angle and metres up from there. What lies round the back is pulled to the edge we still see. Corners stay corners unless `soft`. */
export function places(P: Paper, F: Figure, p: readonly number[], soft = false, closed = true, lift = 0.004): Way {
  const w = way()
  for (let i = 0; i + 2 < p.length; i += 3) {
    const t = F.rt[Math.round(clamp(p[i]! * F.per, 0, F.rn - 1))]!, q = F.at(p[i]!, clamp(p[i + 1]!, -HALF - t + 0.04, HALF - t - 0.04), lift)
    w.to(q[0]! - F.na * p[i + 2]!, q[1]! + p[i + 2]!, soft ? 1 : -1)
  }
  return P.curve(w, closed, P.fine ? 4 : 2)
}
/** A piece of cloth cut to a shape and laid on the body: a lapel, a bib, a collar, a pocket. It's lit like the body under it. */
export function piece(P: Paper, F: Figure, mat: string, p: readonly number[], o: { soft?: boolean; ink?: number; pat?: number; mat2?: string; lift?: number; tone?: number } = {}): Way {
  const w = places(P, F, p, o.soft, true, o.lift ?? 0.004); P.group().dip(mat, o.pat ?? 0, o.mat2 ?? mat).tone(o.tone ?? LAMPS).laid((x, y) => F.under(x, y))
  if (o.ink !== 0) P.outline(w, true, 0, o.ink ?? 0.6)
  P.cut(w); return w
}
/** A line on the body through a few places. */
export function mark(P: Paper, F: Figure, p: readonly number[], width = 0.5, soft = 1): void { P.stroke(places(P, F, p, true, false), width, soft) }
/** A button that sits on the coat and turns away with it. */
export function button(P: Paper, F: Figure, j: number, phi: number, r: number, mat: string): void {
  const b = F.at(j, phi, 0.008); if (b[2]! < 0.18) return
  const o = way().round(b[0]!, b[1]!, r * (0.35 + 0.65 * b[2]!), r, P.fine ? 14 : 7); P.group().dip(mat).bulge(0.7).outline(o, true, 0, 0.55).blob(o)
  if (P.fine) P.tone(LIGHT).dot(b[0]! - r * 0.3, b[1]! + r * 0.34, r * 0.26, r * 0.2).tone(LAMPS)
}
/** A shape that throws its shadow on the coat: only the part that lands on the coat is drawn. */
export function shadowOn(P: Paper, F: Figure, w: Way, mat: string, pat = 0, mat2 = mat): void {
  for (let i = 0; i < w.n; i++) { const u = F.under(w.x[i]!, w.y[i]!), k = F.hit, lim = Math.max(-0.985, Math.min(0.985, u[3]!)); if (Math.abs(u[3]!) > 0.985) { const A = F.ra[k]!; w.x[i]! += (lim - u[3]!) * F.rw[k]! * Math.cos(A); w.y[i]! += (lim - u[3]!) * F.rw[k]! * Math.sin(A) } }
  P.dip(mat, pat, mat2).tone(SHADE).laid((x, y) => F.under(x, y)).blob(w).laid(null).tone(LAMPS)
}

export interface SleeveLook {
  mat: string; pat?: number; mat2?: string
  /** half thickness at the shoulder, above the elbow, at the elbow, below it, at the cuff */
  r: readonly [number, number, number, number, number]
  /** where the cloth ends, 1 at the wrist, 0.55 for rolled sleeves */
  end: number
  cuff?: string
  /** how long the cuff is, in metres, and the cloth it's knitted from */
  turn?: number; knit?: number
  /** the seam where the sleeve is sewn in, for shirts whose pattern doesn't run on */
  sewn?: boolean
}
/**
 * An arm in its sleeve. The shoulder is a round form that lies half inside the coat and has no line
 * there, so it is the coat's own shoulder. The line begins where the arm leaves the body, and on the
 * inside it fades in from the armpit, the way you'd draw it. `low` and `high` say how high in the pile the
 * shoulder and the wrist lie, so an arm can start in front of somebody and end behind their back.
 */
export function sleeve(P: Paper, F: Figure, k: number, o: SleeveLook, low: number, high: number): void {
  const sx = F.sx[k]!, sy = F.sy[k]!, ex = F.ex[k]!, ey = F.ey[k]!, wx = F.wx[k]!, wy = F.wy[k]!, per = P.fine ? 5 : 3, r = o.r, c = way(), long = o.end > 0.6
  const ul = Math.hypot(ex - sx, ey - sy) || 1e-3, fl = Math.hypot(wx - ex, wy - ey), cos = ((ex - sx) * (wx - ex) + (ey - sy) * (wy - ey)) / Math.max(1e-4, ul * fl), sharp = clamp(1 - cos, 0, 2) / 2
  // it begins a little way in, towards the chest and away from the elbow
  const g = F.frame.arm * F.per, cx = F.rx[g]! - sx, cy = F.ry[g]! - sy, far = Math.hypot(cx, cy), much = Math.min(1, far / 0.1), ix = (cx / (far || 1)) * much - ((ex - sx) / ul) * 0.4, iy = (cy / (far || 1)) * much - ((ey - sy) / ul) * 0.4, il = Math.hypot(ix, iy) || 1, deep = r[0] * 0.2
  c.to(sx + (ix / il) * deep, sy + (iy / il) * deep, r[0] * 0.86).to(sx, sy, r[0]).to(mix(sx, ex, 0.5), mix(sy, ey, 0.5), r[1])
  // the middle line goes round the elbow, not through a corner, and cloth is wider where it's bent
  // where the cloth ends: under the cuff, or where the opening is deepest when we look into it
  const lip = lipOf(F, k), cut = Math.min(fl * 0.3, (o.cuff ? (o.turn ?? 0.05) * 0.6 : 0) + Math.max(0, -lip) * r[long ? 4 : 2]), stop = (o.end - 0.5) * 2 - cut / (fl || 1)
  if (long) c.to(mix(sx, ex, 0.88), mix(sy, ey, 0.88), r[2] * (1 + 0.1 * sharp)).to(mix(ex, wx, 0.12), mix(ey, wy, 0.12), r[2] * (1 + 0.1 * sharp)).to(mix(ex, wx, stop * 0.6 + 0.05), mix(ey, wy, stop * 0.6 + 0.05), r[3]).to(mix(ex, wx, stop), mix(ey, wy, stop), r[4]); else c.to(mix(sx, ex, o.end * 2), mix(sy, ey, o.end * 2), r[2])
  const m0 = way(), l0 = way(), q0 = way(); round(spine(c, way(), per), m0, l0, q0)
  // the round end of the shoulder: a few rows that get narrower
  const caps = P.fine ? 4 : 2, mid = way(), l = way(), q = way(), bx = m0.x[0]! - m0.x[1]!, by = m0.y[0]! - m0.y[1]!, bl = Math.hypot(bx, by) || 1, w0 = m0.w[0]!
  for (let i = 0; i < caps; i++) { const a = (1 - i / caps) * HALF, x = m0.x[0]! + (bx / bl) * Math.sin(a) * w0, y = m0.y[0]! + (by / bl) * Math.sin(a) * w0, s = Math.cos(a), hx = (q0.x[0]! - l0.x[0]!) / 2, hy = (q0.y[0]! - l0.y[0]!) / 2; mid.to(x, y, w0 * s); l.to(x - hx * s, y - hy * s); q.to(x + hx * s, y + hy * s) }
  mid.add(m0); l.add(l0); q.add(q0)
  // how far along the sleeve each point is, 0 where it starts and 1 at the cuff
  const n = mid.n, cols = P.fine ? 7 : 5, T = LENGTH; T[0] = 0; for (let i = 1; i < n; i++) T[i] = T[i - 1]! + Math.hypot(mid.x[i]! - mid.x[i - 1]!, mid.y[i]! - mid.y[i - 1]!)
  const all = T[n - 1]! || 1, start = (w0 + deep) / all, half = start + (ul / all) * (long ? 0.72 : 0.8)
  // one line for all of it: up one side, round the shoulder and down the other, and only where the arm sticks out of the body
  const e = way().back(l).add(q), W = e.w, one = (i: number): number => Math.abs(i - n + 0.5) - 0.5
  for (let i = 0; i < e.n; i++) { const t = T[one(i)]! / all; W[i] = Math.max(F.under(e.x[i]!, e.y[i]!)[2]! > 1.0 ? 1 : 0, step(mix(start, half, 0.25), half, t)) }
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < e.n - 1; i++) if (T[one(i)]! / all < half) W[i] = (W[i]! + W[i + 1]! + W[i - 1]!) / 3
  P.level(low).slope(high - low, high > low ? 0.28 : 0.42, high > low ? 0.46 : 0.6).group().dip(o.mat, o.pat ?? 0, o.mat2 ?? o.mat)
  P.outline(e, false, 1, 1, true)
  let run = 0, tx = 0, ty = 0
  P.cloth(n, cols, (i, m, out) => {
    const u = (m / (cols - 1)) * 2 - 1, x = mix(l.x[i]!, q.x[i]!, m / (cols - 1)), y = mix(l.y[i]!, q.y[i]!, m / (cols - 1)), bend = Math.sin((u * Math.PI) / 2) * 0.92
    if (m === 0) {
      if (i) run += Math.hypot(mid.x[i]! - mid.x[i - 1]!, mid.y[i]! - mid.y[i - 1]!); else run = 0
      // which way is across is asked of the middle line: at a sharp elbow the edges cross each other
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = mid.x[b]! - mid.x[a]!, dy = mid.y[b]! - mid.y[a]!, d = Math.hypot(dx, dy) || 1; tx = dy / d; ty = -dx / d
    }
    out[0] = x; out[1] = y; out[2] = tx * bend; out[3] = ty * bend; out[4] = u * mid.w[i]!; out[5] = run
    // near the shoulder it's still the coat, so the light runs across without an edge
    const g = step(half * 1.05, start * 0.9, T[i]! / all); if (g > 0) { const b = F.under(x, y); out[2] = mix(out[2]!, b[0]! * 0.92, g); out[3] = mix(out[3]!, b[1]!, g) }
  }, n - 1)
  if (o.sewn && F.under(sx, sy)[2]! < 0.98) { const s = way(), i1 = caps + 1; for (let i = i1; i >= 0; i--) s.to(l.x[i]!, l.y[i]!, F.under(l.x[i]!, l.y[i]!)[2]! < 1 ? 1 : 0); for (let i = 1; i <= i1; i++) s.to(q.x[i]!, q.y[i]!, F.under(q.x[i]!, q.y[i]!)[2]! < 1 ? 1 : 0); P.pinned(0).stroke(P.curve(s, false, 2), 0.5, 1) }
  // cloth bunches where the elbow bends: the line of the inner edge runs on into it and opens like a fan
  if (long && sharp > 0.08) {
    const e = (ex - sx) * (wy - ey) - (ey - sy) * (wx - ex) > 0 ? l : q, i = bendAt(T, n, start + ul / all), [x, y] = crossing(e, i), d = Math.atan2(mid.y[i]! - y, mid.x[i]! - x), w = r[2], ink = Math.min(1, 0.3 + sharp * 1.8)
    P.pinned(0.5)
    for (const [t, len, wd] of P.fine ? [[0.42, 1.25, 0.8], [-0.55, 1.1, 0.62], [0.95, 0.7, 0.45]] as const : [[0.42, 1.2, 0.7], [-0.55, 1.0, 0.5]] as const) P.stroke(P.curve(way().to(x, y).to(x + Math.cos(d + t * 0.6) * w * len * 0.5, y + Math.sin(d + t * 0.6) * w * len * 0.5).to(x + Math.cos(d + t) * w * len, y + Math.sin(d + t) * w * len)), wd * ink, 0.5)
  }
  // and it gathers above the cuff
  if (long && P.fine) { P.pinned(1); const i = n - 1 - Math.floor(per * 0.55), j = n - 1 - Math.floor(per * 1.3), e = (F.wy[k]! - ey) * (F.wx[k]! - ex) > 0 ? l : q; for (const [a, len, w] of [[i, 0.95, 0.55], [j, 0.6, 0.42]] as const) { const cx = mid.x[a]!, cy = mid.y[a]!, vx = e.x[a]! - cx, vy = e.y[a]! - cy; P.stroke(P.curve(way().to(cx + vx * 0.94, cy + vy * 0.94).to(cx + vx * mix(0.94, 0.94 - len, 0.5) - vy * 0.14, cy + vy * mix(0.94, 0.94 - len, 0.5) + vx * 0.14).to(cx + vx * (0.94 - len), cy + vy * (0.94 - len))), w, 0.5) } }
  // the end of the sleeve, seen a little into
  const dx = mid.x[n - 1]! - mid.x[n - 2]!, dy = mid.y[n - 1]! - mid.y[n - 2]!, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, rr = r[long ? 4 : 2], bow = rr * lip, out = long ? cut : 0
  P.slope(0).level(high + 0.014)
  if (o.cuff) {
    const t = o.turn ?? 0.05, f = rr * 1.14, cx = mid.x[n - 1]! + ux * (out + 0.012), cy = mid.y[n - 1]! + uy * (out + 0.012), a = way(), b = way()
    for (let i = 0; i <= 6; i++) { const u = (i / 6) * 2 - 1, g = bow * (1 - u * u), x = -uy * u * f, y = ux * u * f; a.to(cx + x + ux * (g - t), cy + y + uy * (g - t)); b.to(cx + x + ux * g, cy + y + uy * g) }
    a.w[0] = a.w[6] = b.w[0] = b.w[6] = 0.7; P.group().dip(o.cuff).bulge(0.92).outline(way().add(a).back(b), true, 0, 0.8)
    P.cloth(2, 7, (i, m, out) => { const w = i ? b : a, u = (m / 6) * 2 - 1; out[0] = w.x[m]!; out[1] = w.y[m]!; out[2] = -uy * u * 0.92; out[3] = ux * u * 0.92; out[4] = u * f; out[5] = i * t })
    // ribs of a knitted cuff
    if (o.knit && P.fine) for (let i = 1; i < o.knit; i++) { const u = (i / o.knit) * 6, j = Math.min(5, Math.floor(u)), v = u - j, x0 = mix(a.x[j]!, a.x[j + 1]!, v), y0 = mix(a.y[j]!, a.y[j + 1]!, v), x1 = mix(b.x[j]!, b.x[j + 1]!, v), y1 = mix(b.y[j]!, b.y[j + 1]!, v); P.stroke(way().to(mix(x0, x1, 0.12), mix(y0, y1, 0.12)).to(mix(x0, x1, 0.9), mix(y0, y1, 0.9)), 0.42, 1) }
  } else {
    const end = way(); for (let i = 0; i <= 6; i++) { const u = (i / 6) * 2 - 1, g = bow * (1 - u * u); end.to(mid.x[n - 1]! - uy * u * rr + ux * (out + g), mid.y[n - 1]! + ux * u * rr + uy * (out + g)) }
    P.cloth(2, 7, (i, m, out) => { const u = (m / 6) * 2 - 1; out[0] = i ? end.x[m]! : mid.x[n - 1]! - uy * u * rr; out[1] = i ? end.y[m]! : mid.y[n - 1]! + ux * u * rr; out[2] = -uy * u * 0.92; out[3] = ux * u * 0.92; out[4] = 0; out[5] = 0 })
    P.stroke(end, 0.8, 0, true)
  }
}
const LENGTH = new Float64Array(256)
/** the point of a line that lies at `t` of its length */
const bendAt = (T: Float64Array, n: number, t: number): number => { let i = 1; while (i < n - 2 && T[i]! < t * T[n - 1]!) i++; return i }
/** An open sleeve is a ring. Pointing at us it curves back and we see into it, pointing away it curves forward. From about -0.5 to 0.4 of its half width. */
function lipOf(F: Figure, k: number): number { return clamp(0.2 - ((F.wz[k]! - F.ez[k]!) / F.frame.fore) * 0.95, -0.5, 0.4) }
/** The dark inside of a sleeve that points towards us. Drawn before the hand that comes out of it. */
export function inside(P: Paper, F: Figure, k: number, o: SleeveLook): void {
  const lip = lipOf(F, k); if (lip > -0.08 || o.end < 0.6) return
  const u = (o.end - 0.5) * 2, x = mix(F.ex[k]!, F.wx[k]!, u), y = mix(F.ey[k]!, F.wy[k]!, u), r = o.r[4] * (o.cuff ? 1.14 : 1), w = way().round(x, y, r * -lip, r, P.fine ? 18 : 9, handAngle(F, k))
  P.group().dip(o.cuff ?? o.mat).tone(DEEP).bulge(0).outline(w, true, 0, 0.8).blob(w).tone(LAMPS)
}
/** Where the inner edge of a bent limb runs into itself. Without a crossing it's the edge at the bend. */
function crossing(e: Way, bend: number): [number, number] {
  for (let i = bend - 1; i >= 1; i--) for (let j = bend + 1; j < e.n - 1; j++) {
    const ax = e.x[i]!, ay = e.y[i]!, bx = e.x[i + 1]! - ax, by = e.y[i + 1]! - ay, cx = e.x[j]!, cy = e.y[j]!, dx = e.x[j + 1]! - cx, dy = e.y[j + 1]! - cy, k = bx * dy - by * dx; if (Math.abs(k) < 1e-9) continue
    const t = ((cx - ax) * dy - (cy - ay) * dx) / k, u = ((cx - ax) * by - (cy - ay) * bx) / k; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [ax + bx * t, ay + by * t]
  }
  return [e.x[bend]!, e.y[bend]!]
}
/** A bare arm from the elbow on, or a whole one. In the same group as the hand, so nothing is drawn at the wrist. */
export function skinArm(P: Paper, F: Figure, k: number, skin: string, r: readonly [number, number, number, number]): void {
  const sx = F.sx[k]!, sy = F.sy[k]!, ex = F.ex[k]!, ey = F.ey[k]!, wx = F.wx[k]!, wy = F.wy[k]!
  const c = way().to(mix(sx, ex, 0.6), mix(sy, ey, 0.6), r[0]).to(ex, ey, r[1]).to(mix(ex, wx, 0.38), mix(ey, wy, 0.38), r[2]).to(mix(ex, wx, 1.02), mix(ey, wy, 1.02), r[3])
  const l = way(), q = way(); round(spine(c, way(), P.fine ? 5 : 3), way(), l, q)
  P.dip(skin).bulge(0.85).outline(l, false, -1, 0.9).outline(q, false, 1, 0.9).band(l, q)
}
/** A shoulder board: a stiff strip from the collar to the tip of the shoulder with a fringe at its end. It goes along when the arm goes up. */
export function board(P: Paper, F: Figure, k: number, mat: string, r: number): void {
  const side = k ? 1 : -1, sx = F.sx[k]!, sy = F.sy[k]!, ux = F.ex[k]! - sx, uy = F.ey[k]! - sy, ul = Math.hypot(ux, uy) || 1, d = sx >= F.nx ? 1 : -1
  // the tip lies on the outside of the shoulder, wherever the arm points. An arm across the chest leaves it where it is
  const across = Math.max(0, d * ux) / ul, down = d * ux < 0 ? -1 : uy / ul; let nx = -d * down, ny = across + 0.85; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl
  const a = F.at(0.5, 1.3 * side), ax = a[0]!, ay = a[1]!, tx = sx + nx * r * 0.99, ty = sy + ny * r * 0.99, dx = tx - ax, dy = ty - ay, l = Math.hypot(dx, dy) || 1, px = (d * dy) / l, py = (-d * dx) / l, w = 0.062
  if (a[2]! < 0.02 || l < 0.05) return
  // threads first, the strip lies on them
  const hx = d * 0.25 + (ux / ul) * 0.45, hy = -0.75 + Math.min(0, uy / ul) * 0.25, hang = 0.05, x0 = tx + (dx / l) * 0.012, y0 = ty + (dy / l) * 0.012, x1 = tx + px * w * 1.02, y1 = ty + py * w * 1.02, n = P.fine ? 5 : 3, f = way().to(x0, y0)
  for (let i = 0; i <= n; i++) { const u = i / n; f.to(mix(x0, x1, u) + hx * hang, mix(y0, y1, u) + hy * hang); if (i < n) f.to(mix(x0, x1, u + 0.5 / n) + hx * hang * 0.8, mix(y0, y1, u + 0.5 / n) + hy * hang * 0.8) }
  f.to(x1, y1); P.group().dip(mat).bulge(0.5).outline(f, true, 0, 0.6).cut(f)
  if (P.fine) for (let i = 1; i < n; i++) { const u = i / n; P.stroke(way().to(mix(x0, x1, u), mix(y0, y1, u)).to(mix(x0, x1, u) + hx * hang * 0.75, mix(y0, y1, u) + hy * hang * 0.75), 0.4, 0) }
  const e = P.curve(way().to(ax, ay).to(mix(ax, tx, 0.55), mix(ay, ty, 0.55) + 0.012).to(tx + (dx / l) * 0.006, ty + (dy / l) * 0.006).to(tx + px * w * 0.5 + (dx / l) * 0.02, ty + py * w * 0.5 + (dy / l) * 0.02).to(tx + px * w, ty + py * w).to(mix(ax, tx, 0.5) + px * w * 0.95, mix(ay, ty, 0.5) + py * w * 0.95 + 0.006).to(ax + px * w * 0.62, ay + py * w * 0.62), true)
  P.group().dip(mat).bulge(0.4, 0, 0.3).outline(e, true, 0, 0.7).blob(e)
  if (P.fine) P.stroke(P.curve(way().to(ax + px * w * 0.32, ay + py * w * 0.32).to(mix(ax, tx, 0.5) + px * w * 0.5, mix(ay, ty, 0.5) + py * w * 0.5 + 0.007).to(tx + px * w * 0.5, ty + py * w * 0.5)), 0.42, 0)
}
/** Which way the forearm points, on the paper. */
export const handAngle = (F: Figure, k: number): number => Math.atan2(F.wy[k]! - F.ey[k]!, F.wx[k]! - F.ex[k]!)

export interface LegLook { mat: string; pat?: number; mat2?: string; /** half thickness at the hip, knee and end */ r: readonly [number, number, number]; /** where the cloth ends, 1 at the ankle */ end?: number; cuff?: string; sock?: string; /** trousers: one cloth with what is above them, drawn in the same group, without a line in between */ join?: boolean }
/** A leg in a trouser or a stocking. The hem above it leaves its shadow on it. */
export function leg(P: Paper, F: Figure, k: number, o: LegLook, shade = 0): void {
  const hx = F.hx[k]!, hy = F.hy[k]!, kx = F.kx[k]!, ky = F.ky[k]!, end = o.end ?? 1, ax = mix(kx, F.ax[k]!, end), ay = mix(ky, F.ay[k]!, end), r = o.r, per = P.fine ? 5 : 2
  if (o.sock) { const c = way().to(mix(kx, F.ax[k]!, 0.4), mix(ky, F.ay[k]!, 0.4), 0.036).to(F.ax[k]!, F.ay[k]!, 0.032), l = way(), q = way(); sides(c, l, q); P.group().dip(o.sock).outline(l, false, -1).outline(q, false, 1).band(l, q) }
  const c = way().to(hx, hy, r[0]).to(mix(hx, kx, 0.55), mix(hy, ky, 0.55), mix(r[0], r[1], 0.6)).to(kx, ky, r[1]).to(mix(kx, ax, 0.45), mix(ky, ay, 0.45), mix(r[1], r[2], 0.35)).to(ax, ay, r[2])
  const mid = way(), l = way(), q = way(); round(spine(c, way(), per), mid, l, q)
  if (!o.join) P.group(); P.dip(o.mat, o.pat ?? 0, o.mat2 ?? o.mat).bulge(0.9).outline(l, false, -1).outline(q, false, 1)
  const hem = F.ry[F.rn - 1]!; P.band(l, q, o.join ? (x, y, N) => { const g = step(hem - 0.2, hem + 0.03, y); if (g > 0) { const b = F.under(x, y); N[0] = mix(N[0]!, b[0]! * 0.92, g); N[1] = mix(N[1]!, b[1]!, g) } } : undefined)
  if (shade > 0) { const a = way(), b = way(); for (let i = 0; i < mid.n; i++) if (mid.y[i]! > shade) { a.to(l.x[i]!, l.y[i]!); b.to(q.x[i]!, q.y[i]!) } if (a.n > 1) P.tone(SHADE).bulge(0).band(a, b).tone(LAMPS) }
  if (r[2] > 0.05) { const n = mid.n - 1, w = way().to(l.x[n]!, l.y[n]!).to(mix(l.x[n]!, q.x[n]!, 0.5), mix(l.y[n]!, q.y[n]!, 0.5) - r[2] * 0.3).to(q.x[n]!, q.y[n]!), e = P.curve(w); P.blob(e, mix(l.x[n]!, q.x[n]!, 0.5), mix(l.y[n]!, q.y[n]!, 0.5)); P.stroke(e, 0.85, 0, true) }
}
export interface ShoeLook { mat: string; sole: string; len: number; wide: number; high: number; toe?: number; /** a boot's shaft: how high it goes up the leg and how wide it is there */ shaft?: number; mouth?: number; trim?: string }
/** A shoe, from the heel to the toe, flat on the ground or tipped, and a boot if it has a shaft. */
export function shoe(P: Paper, F: Figure, k: number, foot: ArrayLike<number>, o: ShoeLook, out = 0.3): void {
  const fx = foot[k * 4]!, fy = foot[k * 4 + 1]!, fz = foot[k * 4 + 2]!, pitch = foot[k * 4 + 3]!, a = (k ? 1 : -1) * out, dx = Math.sin(a), dz = Math.cos(a), cp = Math.cos(pitch), sp = Math.sin(pitch)
  // the heel sits a third of the way back. Tipping goes round the ball of the foot, or round the heel when the toe comes up
  const back = o.len * 0.34, front = o.len * 0.66, Y = (d: number): number => fy + (pitch > 0 ? (front * 0.7 - d) * sp : (d + back) * -sp)
  const at = (d: number): [number, number] => [F.px(fx + dx * d * cp, fz + dz * d * cp), F.py(fx + dx * d * cp, Y(d), fz + dz * d * cp)]
  const [hx, hy] = at(-back), [tx, ty] = at(front), ax = F.ax[k]!, ay = F.ay[k]!, w = o.wide, toe = o.toe ?? 1
  const l = Math.hypot(tx - hx, ty - hy) || 1e-3, s = tx >= hx ? 1 : -1, ux = ((tx - hx) / l) * s, uy = ((ty - hy) / l) * s, nx = -uy, ny = ux, shaft = o.shaft ?? 0, m = o.mouth ?? w * 0.6
  const p = way(), at2 = (x: number, y: number, u: number, v: number, c = 1): void => { p.to(x + ux * s * u + nx * v, y + uy * s * u + ny * v, c) }
  const rh = w * 0.56, rt = w * 0.72 * toe, H = o.high
  // sole, heel, up the back, the tongue, down over the instep to a round toe
  at2(hx, hy, -rh * 0.5, 0, -1); at2(hx, hy, -rh, H * 0.3); at2(hx, hy, -rh * 0.72, H * 0.8)
  if (shaft) { const kx = F.kx[k]!, ky = F.ky[k]!, q = shaft / (Math.hypot(kx - ax, ky - ay) || 1), cx = mix(ax, kx, q), cy = mix(ay, ky, q); p.to(ax - s * w * 0.56, ay + 0.015).to(cx - s * m, cy, -1).to(cx, cy - 0.012).to(cx + s * m, cy + 0.004, -1).to(ax + s * w * 0.6, ay + 0.012) } else p.to(ax - s * w * 0.6, ay + 0.004).to(ax, ay + 0.022).to(ax + s * w * 0.55, ay)
  at2(mix(hx, tx, 0.62), mix(hy, ty, 0.62), 0, H * 0.8 * toe); at2(tx, ty, rt * 0.35, H * 0.66 * toe); at2(tx, ty, rt, H * 0.32); at2(tx, ty, rt * 0.72, 0, -1)
  const f = P.curve(p, true, P.fine ? 4 : 2)
  P.group().dip(o.mat).bulge(0.85).outline(f, true, 0, 1).cut(f)
  const sole = way(), sl = (x: number, y: number, u: number, v: number): void => { sole.to(x + ux * s * u + nx * v, y + uy * s * u + ny * v) }
  sl(hx, hy, -rh * 0.96, H * 0.2); sl(mix(hx, tx, 0.5), mix(hy, ty, 0.5), 0, H * 0.13); sl(tx, ty, rt * 0.97, H * 0.24)
  P.stroke(P.curve(sole), 0.6, 0.5)
  if (P.fine) { P.tone(LIGHT); const g = way(); g.to(tx + ux * s * rt * 0.1 + nx * H * 0.5, ty + uy * s * rt * 0.1 + ny * H * 0.5).to(tx + ux * s * rt * 0.62 + nx * H * 0.44, ty + uy * s * rt * 0.62 + ny * H * 0.44); P.stroke(g, 0.7, 1).tone(LAMPS) }
  if (shaft && o.trim) { const kx = F.kx[k]!, ky = F.ky[k]!, q = shaft / (Math.hypot(kx - ax, ky - ay) || 1), cx = mix(ax, kx, q), cy = mix(ay, ky, q), g = way(), h = way(); for (let i = 0; i <= 5; i++) { const u = (i / 5) * 2 - 1; g.to(cx + u * m * 1.12, cy + 0.012 - 0.012 * (1 - u * u)); h.to(cx + u * m * 1.1, cy - 0.022 - 0.014 * (1 - u * u)) } const all = way().add(g).back(h); P.group().dip(o.trim).bulge(0.5).outline(all, true, 0, 0.75).band(g, h) }
}
