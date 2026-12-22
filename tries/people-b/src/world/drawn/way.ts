/**
 * Lines in the making. Everything a person is drawn with starts as a few points,
 * and a curve is laid through them. The points move, so the drawing moves.
 *
 * Nothing in here makes garbage: a Way is made once and filled again every frame.
 */
const CAP = 512

export class Way {
  readonly x = new Float64Array(CAP)
  readonly y = new Float64Array(CAP)
  /** how hard the brush presses at each point, 1 unless somebody says otherwise */
  readonly w = new Float64Array(CAP)
  n = 0
  clear(): this { this.n = 0; return this }
  to(x: number, y: number, w = 1): this { const i = this.n++; this.x[i] = x; this.y[i] = y; this.w[i] = w; return this }
  /** a whole row of numbers: x, y, x, y ... shifted, turned and scaled */
  all(p: ArrayLike<number>, ox = 0, oy = 0, sx = 1, sy = sx, a = 0): this {
    const c = Math.cos(a), s = Math.sin(a)
    for (let i = 0; i + 1 < p.length; i += 2) { const x = p[i]! * sx, y = p[i + 1]! * sy; this.to(ox + x * c - y * s, oy + x * s + y * c) }
    return this
  }
  copy(o: Way): this { this.n = 0; return this.add(o) }
  add(o: Way): this { for (let i = 0; i < o.n; i++) this.to(o.x[i]!, o.y[i]!, o.w[i]!); return this }
  /** the other one, from its end to its start */
  back(o: Way): this { for (let i = o.n - 1; i >= 0; i--) this.to(o.x[i]!, o.y[i]!, o.w[i]!); return this }
  /** a cubic curve, without its first point when the way already ends there */
  cubic(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, n: number, skip = this.n > 0): this {
    for (let i = skip ? 1 : 0; i <= n; i++) {
      const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t
      this.to(a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3)
    }
    return this
  }
  /** part of an ellipse */
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, tilt = 0): this {
    const c = Math.cos(tilt), s = Math.sin(tilt)
    for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; this.to(cx + x * c - y * s, cy + x * s + y * c) }
    return this
  }
  /** a whole ellipse, the last point not said twice */
  round(cx: number, cy: number, rx: number, ry: number, n: number, tilt = 0): this {
    const c = Math.cos(tilt), s = Math.sin(tilt)
    for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; this.to(cx + x * c - y * s, cy + x * s + y * c) }
    return this
  }
  /** turn everything drawn so far round a point */
  turn(cx: number, cy: number, a: number, from = 0): this {
    const c = Math.cos(a), s = Math.sin(a)
    for (let i = from; i < this.n; i++) { const x = this.x[i]! - cx, y = this.y[i]! - cy; this.x[i] = cx + x * c - y * s; this.y[i] = cy + x * s + y * c }
    return this
  }
  /** from a small space of its own (a head, a hand) to the paper: made bigger, turned, put in its place. A negative sx mirrors it. */
  place(ox: number, oy: number, sx: number, sy: number, a = 0, from = 0): this {
    const c = Math.cos(a), s = Math.sin(a)
    for (let i = from; i < this.n; i++) { const x = this.x[i]! * sx, y = this.y[i]! * sy; this.x[i] = ox + x * c - y * s; this.y[i] = oy + x * s + y * c }
    return this
  }
  /** the pressure swells from one end of the way to the other, or anywhere between */
  press(f: (t: number) => number): this { const n = this.n - 1 || 1; for (let i = 0; i < this.n; i++) this.w[i]! *= f(i / n); return this }
  move(dx: number, dy: number): this { for (let i = 0; i < this.n; i++) { this.x[i]! += dx; this.y[i]! += dy } return this }
}

// how much each of four neighbours counts, for every number of steps between two points
const weights: Float64Array[] = []
function table(per: number): Float64Array {
  let t = weights[per]
  if (!t) {
    t = weights[per] = new Float64Array(per * 4)
    for (let i = 0; i < per; i++) {
      const u = i / per, u2 = u * u, u3 = u2 * u
      t[i * 4] = 0.5 * (-u + 2 * u2 - u3); t[i * 4 + 1] = 0.5 * (2 - 5 * u2 + 3 * u3); t[i * 4 + 2] = 0.5 * (u + 4 * u2 - 3 * u3); t[i * 4 + 3] = 0.5 * (-u2 + u3)
    }
  }
  return t
}

/** A curve through all the points of `c`, `per` steps between two of them. Points with w below zero are corners. */
export function curve(c: Way, out: Way, per: number, closed = false): Way {
  const n = c.n, W = table(per), X = c.x, Y = c.y, K = c.w
  out.n = 0
  if (n < 2) return out
  const spans = closed ? n : n - 1
  let o = 0
  for (let s = 0; s < spans; s++) {
    const b = s, d = (s + 1) % n
    let ax, ay, ex, ey
    const bx = X[b]!, by = Y[b]!, dx = X[d]!, dy = Y[d]!
    if (K[b]! < 0 || (!closed && s === 0)) { ax = 2 * bx - dx; ay = 2 * by - dy } else { const a = (s + n - 1) % n; ax = X[a]!; ay = Y[a]! }
    if (K[d]! < 0 || (!closed && s === spans - 1)) { ex = 2 * dx - bx; ey = 2 * dy - by } else { const e = (s + 2) % n; ex = X[e]!; ey = Y[e]! }
    const wb = Math.abs(K[b]!), wd = Math.abs(K[d]!)
    for (let i = 0; i < per; i++, o++) {
      const q = i * 4, p0 = W[q]!, p1 = W[q + 1]!, p2 = W[q + 2]!, p3 = W[q + 3]!
      out.x[o] = p0 * ax + p1 * bx + p2 * dx + p3 * ex; out.y[o] = p0 * ay + p1 * by + p2 * dy + p3 * ey
      out.w[o] = wb + ((wd - wb) * i) / per
    }
  }
  if (!closed) { out.x[o] = X[n - 1]!; out.y[o] = Y[n - 1]!; out.w[o] = Math.abs(K[n - 1]!); o++ }
  out.n = o
  return out
}

/** Like `curve`, open, but the third number (a thickness) runs smoothly as well. For limbs. */
export function spine(c: Way, out: Way, per: number): Way {
  const n = c.n, W = table(per), X = c.x, Y = c.y, K = c.w
  out.n = 0
  let o = 0
  for (let s = 0; s < n - 1; s++) {
    const d = s + 1, bx = X[s]!, by = Y[s]!, bk = K[s]!, dx = X[d]!, dy = Y[d]!, dk = K[d]!
    const ax = s ? X[s - 1]! : 2 * bx - dx, ay = s ? Y[s - 1]! : 2 * by - dy, ak = s ? K[s - 1]! : bk
    const ex = d < n - 1 ? X[d + 1]! : 2 * dx - bx, ey = d < n - 1 ? Y[d + 1]! : 2 * dy - by, ek = d < n - 1 ? K[d + 1]! : dk
    for (let i = 0; i < per; i++, o++) {
      const q = i * 4, p0 = W[q]!, p1 = W[q + 1]!, p2 = W[q + 2]!, p3 = W[q + 3]!
      out.x[o] = p0 * ax + p1 * bx + p2 * dx + p3 * ex; out.y[o] = p0 * ay + p1 * by + p2 * dy + p3 * ey; out.w[o] = p0 * ak + p1 * bk + p2 * dk + p3 * ek
    }
  }
  out.x[o] = X[n - 1]!; out.y[o] = Y[n - 1]!; out.w[o] = K[n - 1]!; out.n = o + 1
  return out
}
/** The two edges of a limb whose middle line and half thickness are in `mid`. L is on the left hand of somebody walking along it. Both edges get pressure 1. */
export function sides(mid: Way, L: Way, R: Way): void {
  const n = mid.n; L.n = R.n = n
  for (let i = 0; i < n; i++) {
    const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : n - 1
    const dx = mid.x[b]! - mid.x[a]!, dy = mid.y[b]! - mid.y[a]!, l = Math.sqrt(dx * dx + dy * dy) || 1, r = mid.w[i]! / l
    L.x[i] = mid.x[i]! - dy * r; L.y[i] = mid.y[i]! + dx * r; R.x[i] = mid.x[i]! + dy * r; R.y[i] = mid.y[i]! - dx * r; L.w[i] = R.w[i] = 1
  }
}

/**
 * Like `sides`, for limbs that may bend right back on themselves: the outer edge goes round the bend in an arc
 * instead of cutting it off. `M` gets the middle line with the same number of points as the edges.
 */
export function round(mid: Way, M: Way, L: Way, R: Way): void {
  M.n = L.n = R.n = 0
  const n = mid.n, put = (i: number, a: number): void => { const x = mid.x[i]!, y = mid.y[i]!, r = mid.w[i]!, nx = -Math.sin(a) * r, ny = Math.cos(a) * r; M.to(x, y, r); L.to(x + nx, y + ny); R.to(x - nx, y - ny) }
  let a = Math.atan2(mid.y[1]! - mid.y[0]!, mid.x[1]! - mid.x[0]!)
  put(0, a)
  for (let i = 1; i < n - 1; i++) {
    const b = Math.atan2(mid.y[i + 1]! - mid.y[i]!, mid.x[i + 1]! - mid.x[i]!), d = Math.atan2(Math.sin(b - a), Math.cos(b - a)), k = Math.floor(Math.abs(d) / 0.45)
    if (!k) put(i, a + d / 2); else for (let j = 0; j <= k; j++) put(i, a + (d * (j + 0.5)) / (k + 1))
    a = b
  }
  put(n - 1, a)
}

/** The same kind of curve through single numbers, for widths. */
export function along(v: ArrayLike<number>, t: number): number {
  const n = v.length, f = Math.max(0, Math.min(n - 1, t * (n - 1))), i = Math.min(n - 2, Math.floor(f)), u = f - i
  const b = v[i]!, c = v[i + 1]!, a = i ? v[i - 1]! : 2 * b - c, d = i + 2 < n ? v[i + 2]! : 2 * c - b
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
export const clamp = (v: number, lo = 0, hi = 1): number => (v < lo ? lo : v > hi ? hi : v)
/** 0 before a, 1 after b, and soft in between. b may be smaller than a. */
export const step = (a: number, b: number, v: number): number => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
