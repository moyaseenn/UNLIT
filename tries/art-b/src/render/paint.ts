/**
 * The paint box. When the game starts, a dozen small sheets are painted here, stroke by stroke, with
 * one bristly brush and one thin pen: boards, plaster, stone, metal, tiles, cloth, leaves. They hold
 * no colour, only WHAT is there, so every material keeps its own colours and the lamps still decide
 * what is light:
 *
 *   R  how light the stroke is, 128 is the plain colour
 *   G  where the thin pen went: grain, cracks, joints, veins
 *   B  where something else shows: old paint, rust, moss, a few bricks
 *   A  a ragged field. "Closer to the edge than this much of it" makes worn, splintered edges
 *
 * Every sheet repeats without a seam. Nothing here needs a page, so it can be looked at from anywhere.
 */

/** Which sheet is which, shared with the shader. */
export const SHEETS = ['brush', 'wood', 'plaster', 'stone', 'metal', 'tile', 'cloth', 'leaf', 'rock', 'cobble', 'water'] as const
export type SheetName = (typeof SHEETS)[number]
export const SHEET = Object.fromEntries(SHEETS.map((n, i) => [n, i])) as Record<SheetName, number>

const TAU = Math.PI * 2
type P2 = [number, number]

class Sheet {
  readonly n: number
  private d: Uint8Array
  private o: number
  private a: number
  constructor(n: number, d: Uint8Array, o: number, seed: number) { this.n = n; this.d = d; this.o = o; this.a = seed * 7919 + 13 }
  r(): number { let t = (this.a = (this.a + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  in(lo: number, hi: number): number { return lo + (hi - lo) * this.r() }
  of<T>(l: readonly T[]): T { return l[Math.floor(this.r() * l.length)]! }
  fill(R: number, G: number, B: number, A: number): void { const { d, o, n } = this; for (let i = o; i < o + n * n * 4; i += 4) { d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = A } }

  /**
   * One pull of the brush. Place and size are parts of the sheet, `ang` its direction. The hairs are
   * not all loaded the same, and some of them run dry before the others do.
   */
  pull(ch: number, x: number, y: number, ang: number, len: number, wid: number, val: number, o: { streak?: number; bend?: number; dry?: number; load?: number } = {}): void {
    const { d, n } = this, m = n - 1, L = len * n, W = wid * n, cs = Math.cos(ang), sn = Math.sin(ang), hairs = Math.max(3, Math.round(W / 2.4))
    const streak = o.streak ?? 26, dry = o.dry ?? 0.3, bend = (o.bend ?? 0) * L, load = o.load ?? 1, X = x * n, Y = y * n
    const tone = new Float32Array(hairs + 2), from = new Float32Array(hairs + 2), to = new Float32Array(hairs + 2)
    for (let j = 0; j < hairs + 2; j++) { tone[j] = val + (this.r() - 0.5) * streak * 2; from[j] = this.r() * this.r() * dry; to[j] = 1 - this.r() * this.r() * dry * 1.7 }
    const nu = Math.max(2, Math.ceil(L * 1.35))
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, du = (u - 0.5) * L, e = 2 * u - 1, hw = (W / 2) * Math.sqrt(Math.max(0, 1 - e * e * e * e * e * e)), bow = bend * (1 - e * e), nv = Math.ceil(hw * 2.7)
      for (let k = 0; k <= nv; k++) {
        const v = (k / Math.max(1, nv) - 0.5) * 2 * hw, h = (v / W + 0.5) * hairs, j = h | 0, f = h - j
        if (u < from[j]! || u > to[j]!) continue
        const px = X + du * cs - (v + bow) * sn, py = Y + du * sn + (v + bow) * cs, q = this.o + (((Math.floor(py) & m) * n + (Math.floor(px) & m)) << 2) + ch
        const a = load * Math.min(1, (hw - Math.abs(v)) * 0.8 + 0.25)
        d[q] = Math.max(0, Math.min(255, d[q]! + (tone[j]! + (tone[j + 1]! - tone[j]!) * f - d[q]!) * a))
      }
    }
  }
  /** A line with the pen: it wavers, leans harder in places and thins out at both ends. */
  line(pts: P2[], wid: number, o: { ch?: number; dark?: number; taper?: 'both' | 'end' | 'none'; soft?: number } = {}): void {
    const { d, n } = this, m = n - 1, ch = o.ch ?? 1, soft = o.soft ?? 1.5, top = (o.dark ?? 1) * 255, seed = this.r() * 99
    let T = 0; const at = [0]
    for (let i = 1; i < pts.length; i++) at.push(T += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]))
    if (T <= 0) return
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!, L = at[i]! - at[i - 1]!, c = Math.max(1, Math.ceil(L * n * 1.6))
      for (let k = 0; k < c; k++) {
        const f = k / c, t = (at[i - 1]! + L * f) / T, thin = o.taper === 'none' ? 1 : o.taper === 'end' ? Math.pow(1 - t, 0.6) : Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, 0.03 + 0.94 * t))), 0.55)
        const R = (wid * n * 0.5) * thin * (0.82 + 0.34 * Math.sin(t * T * 41 + seed) * Math.sin(t * T * 17 + seed * 2)), x = (ax + (bx - ax) * f) * n, y = (ay + (by - ay) * f) * n, q = Math.ceil(R + soft)
        const X = Math.round(x), Y = Math.round(y)
        for (let j = -q; j <= q; j++) for (let l = -q; l <= q; l++) {
          const s = Math.min(1, (R - Math.hypot(X + l - x, Y + j - y)) / soft + 0.5); if (s <= 0) continue
          const w = this.o + ((((Y + j) & m) * n + ((X + l) & m)) << 2) + ch; if (d[w]! < s * top) d[w] = s * top
        }
      }
    }
  }
  /** Enough pulls to cover the sheet a couple of times, a few tones and no more. */
  cover(ch: number, times: number, len: P2, wid: P2, tones: readonly number[], o: { ang?: number; turn?: number; streak?: number; bend?: number; dry?: number; load?: number } = {}): void {
    const c = Math.round(times / (((len[0] + len[1]) / 2) * ((wid[0] + wid[1]) / 2)))
    for (let i = 0; i < c; i++) this.pull(ch, this.r(), this.r(), (o.ang ?? 0) + this.in(-1, 1) * (o.turn ?? 0.08), this.in(...len), this.in(...wid), this.of(tones), { ...o, bend: this.in(-1, 1) * (o.bend ?? 0.04) })
  }
}

/** A closed outline drawn the way one does it by hand: in two to five goes, not all of them meeting. */
function outline(s: Sheet, pts: P2[], wid: number, gaps: number, dark = 1): void {
  const n = pts.length, all = [...pts, ...pts], goes = 3 + Math.floor(s.r() * 2.5)
  let at = Math.floor(s.r() * n)
  for (let g = 0; g < goes; g++) { const len = Math.max(2, Math.round((n / goes) * s.in(0.8 - gaps, 1.12 - gaps * 0.5))), st = at % n; s.line(all.slice(st, st + len + 1), wid * s.in(0.75, 1.2), { dark }); at += Math.round(n / goes) }
}
/** A stone, a brick, a plank end: a box with soft corners and edges nobody measured. */
function lump(s: Sheet, x0: number, y0: number, x1: number, y1: number, r: number, rough: number): P2[] {
  const o: P2[] = [], w = x1 - x0, h = y1 - y0, c: [number, number, number][] = [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2], [x1 - r, y0 + r, 3]]
  for (let q = 0; q < 4; q++) {
    const [cx, cy, a] = c[q]!, [nx, ny, b] = c[(q + 1) % 4]!
    for (let i = 0; i <= 3; i++) { const t = (a + i / 3) * Math.PI / 2; o.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]) }
    const e: P2 = [nx + Math.cos(b * Math.PI / 2) * r, ny + Math.sin(b * Math.PI / 2) * r], f = o[o.length - 1]!, k = Math.max(2, Math.round((q % 2 ? h : w) / 0.03))
    for (let i = 1; i < k; i++) o.push([f[0] + (e[0] - f[0]) * i / k + s.in(-rough, rough), f[1] + (e[1] - f[1]) * i / k + s.in(-rough, rough)])
  }
  return o
}
const crack = (s: Sheet, x: number, y: number, len: number, ang: number, wid: number, fork = 0.6): void => {
  const p: P2[] = [[x, y]]; let a = ang
  for (let l = 0; l < len; l += len / 7) { a += s.in(-0.55, 0.55); a += (ang - a) * 0.35; const q = p[p.length - 1]!; p.push([q[0] + Math.cos(a) * len / 7, q[1] + Math.sin(a) * len / 7]) }
  s.line(p, wid, { taper: 'end' })
  if (s.r() < fork) { const q = p[3]!; s.line([q, [q[0] + Math.cos(ang + 0.9) * len * 0.22, q[1] + Math.sin(ang + 0.9) * len * 0.22]], wid * 0.7, { taper: 'end' }) }
}

const paint: Record<SheetName, (s: Sheet) => void> = {
  // broad pulls of a big flat brush, for anything that was simply painted
  brush(s) {
    s.fill(128, 0, 60, 128)
    s.cover(0, 2.6, [0.34, 0.62], [0.05, 0.1], [96, 118, 128, 138, 162], { streak: 13, turn: 0.07, dry: 0.34 })
    s.cover(0, 0.35, [0.2, 0.42], [0.012, 0.022], [70, 186], { streak: 8, dry: 0.5 })
    s.cover(2, 2.4, [0.12, 0.3], [0.04, 0.09], [10, 40, 90, 150, 235], { streak: 34, turn: 0.4, dry: 0.4 })
    s.cover(3, 2.4, [0.05, 0.13], [0.01, 0.022], [20, 80, 130, 180, 250], { streak: 30, dry: 0.5 })
    for (let i = 0; i < 9; i++) { const x = s.r(), y = s.r(), l = s.in(0.08, 0.24); s.line([[x, y], [x + l * 0.5, y + s.in(-0.004, 0.004)], [x + l, y + s.in(-0.01, 0.01)]], 0.0034, { dark: 0.8 }) }
  },
  // the grain runs along the sheet, bends round two knots, and no line goes the whole way
  wood(s) {
    s.fill(128, 0, 60, 128)
    s.cover(0, 2.4, [0.45, 0.95], [0.03, 0.065], [92, 114, 128, 140, 166], { streak: 16, turn: 0.012, bend: 0.012, dry: 0.3 })
    s.cover(2, 2, [0.3, 0.7], [0.02, 0.05], [10, 50, 100, 160, 240], { streak: 40, turn: 0.012, dry: 0.4 })
    s.cover(3, 3, [0.18, 0.4], [0.008, 0.02], [15, 60, 128, 190, 250], { streak: 20, turn: 0.01, bend: 0.01, dry: 0.2 })
    const knots: P2[] = [[0.27, 0.31], [0.76, 0.78]]
    const flow = (x: number, y: number): number => {
      let v = y + 0.011 * Math.sin(TAU * x + 5 * Math.sin(TAU * y)) + 0.005 * Math.sin(TAU * 2 * x + 9 * y)
      for (const [kx, ky] of knots) { const dx = ((x - kx + 1.5) % 1) - 0.5, dy = ((v - ky + 1.5) % 1) - 0.5; v += Math.sign(dy || 1) * 0.026 * Math.exp(-(dx * dx) / 0.004) * Math.exp(-Math.abs(dy) / 0.035) }
      return v
    }
    const rows = 15
    for (let i = 0; i < rows; i++) {
      const y = (i + 0.5) / rows + s.in(-0.012, 0.012); let x = s.r()
      const end = x + 1
      while (x < end - 0.12) {
        const l = Math.min(end - x, s.in(0.22, 0.72)), k = Math.ceil(l * 34), dive = s.r() < 0.35 ? s.in(-0.02, 0.02) : 0
        s.line(Array.from({ length: k + 1 }, (_, q) => { const t = q / k, u = x + l * t; return [u, flow(u, y) + dive * Math.max(0, t - 0.7) * 3.3] as P2 }), s.in(0.0042, 0.0085))
        x += l + s.in(0.05, 0.22)
      }
    }
    for (const [x, y] of knots) for (const [r, w] of [[0.021, 0.006], [0.0085, 0.009]] as const) s.line(Array.from({ length: 15 }, (_, i) => { const a = (i / 13) * TAU + 0.6; return [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 0.66] as P2 }), w)
  },
  // big close clouds of colour, four half-drawn bricks and one crack
  plaster(s) {
    s.fill(128, 0, 0, 128)
    s.cover(0, 3, [0.16, 0.34], [0.09, 0.17], [104, 120, 130, 140, 154], { streak: 5, turn: 1.2, bend: 0.15, dry: 0.3, load: 0.8 })
    s.cover(0, 0.25, [0.1, 0.22], [0.02, 0.04], [92, 168], { streak: 8, turn: 0.5, dry: 0.5 })
    s.cover(3, 2.6, [0.04, 0.1], [0.02, 0.045], [15, 80, 130, 180, 250], { streak: 30, turn: 1.5, dry: 0.4 })
    for (const [x, y, c] of [[0.16, 0.2, 2], [0.62, 0.36, 2], [0.36, 0.7, 1], [0.86, 0.82, 2]] as const) for (let i = 0; i < c; i++) {
      const bx = x + (i ? s.in(0.035, 0.06) * (s.r() < 0.5 ? -1 : 1) : 0), by = y + i * 0.052, w = s.in(0.082, 0.1), h = 0.037
      for (let q = 0; q < 4; q++) s.pull(2, bx + w / 2 + s.in(-0.012, 0.012), by + h * (0.16 + 0.22 * q), s.in(-0.05, 0.05), w * s.in(0.62, 0.95), h * 0.34, s.in(150, 240), { streak: 24, dry: 0.5 })
      outline(s, lump(s, bx, by, bx + w, by + h, 0.007, 0.0014), 0.0042, 0.34)
    }
    crack(s, 0.5, 0.98, 0.17, -1.75, 0.006); crack(s, 0.94, 0.55, 0.1, -1.4, 0.005)
  },
  // rows of big blocks, no two of them alike, cracks in some
  stone(s) {
    s.fill(128, 0, 40, 128)
    s.cover(3, 2.6, [0.04, 0.1], [0.02, 0.04], [15, 80, 130, 180, 250], { streak: 30, turn: 1.5, dry: 0.4 })
    const rows = 6
    for (let i = 0; i < rows; i++) {
      const y0 = i / rows, y1 = (i + 1) / rows, c = 3 + (i % 2), cuts = Array.from({ length: c }, (_, q) => (q + 0.5 * (i % 2) + s.in(-0.16, 0.16)) / c)
      for (let q = 0; q < c; q++) {
        const x0 = cuts[q]!, x1 = q + 1 < c ? cuts[q + 1]! : cuts[0]! + 1, tone = s.of([104, 120, 130, 142, 152]), w = x1 - x0, h = y1 - y0
        for (let e = 0; e < 9; e++) s.pull(0, s.in(x0 + w * 0.25, x1 - w * 0.25), y0 + h * (e + 0.5) / 9, s.in(-0.06, 0.06), w * s.in(0.7, 1), h * 0.2, tone + s.of([-16, 0, 0, 14]), { streak: 8, dry: 0.12 })
        s.pull(0, (x0 + x1) / 2, y1 - h * 0.12, 0, w * 0.82, h * 0.1, tone + 40, { streak: 10, dry: 0.6 }); s.pull(0, (x0 + x1) / 2, y0 + h * 0.1, 0, w * 0.86, h * 0.1, tone - 34, { streak: 8, dry: 0.4 })
        s.pull(2, s.in(x0, x1), y0 + h * 0.06, 0, w * s.in(0.4, 0.9), h * s.in(0.12, 0.3), s.of([90, 160, 230]), { streak: 40, dry: 0.6 })
        outline(s, lump(s, x0 + 0.006, y0 + 0.006, x1 - 0.006, y1 - 0.006, 0.02, 0.0022), 0.0082, 0.2)
        if (s.r() < 0.4) crack(s, s.in(x0 + 0.06, x1 - 0.06), y1 - 0.012, h * s.in(0.45, 0.8), -1.57 + s.in(-0.5, 0.5), 0.0062)
      }
    }
  },
  // long soft pulls, a scratch or two, and rust in big quiet patches
  metal(s) {
    s.fill(128, 0, 30, 128)
    s.cover(0, 2.6, [0.4, 0.9], [0.04, 0.09], [106, 120, 130, 140, 156], { streak: 8, turn: 0.03, dry: 0.3 })
    s.cover(2, 2.6, [0.1, 0.26], [0.06, 0.14], [0, 20, 60, 120, 230], { streak: 18, turn: 1.4, bend: 0.2, dry: 0.4 })
    s.cover(3, 2.6, [0.04, 0.1], [0.014, 0.03], [15, 80, 130, 180, 250], { streak: 30, turn: 1.2, dry: 0.4 })
    for (let i = 0; i < 7; i++) { const x = s.r(), y = s.r(), l = s.in(0.05, 0.16), a = s.in(-0.3, 0.3); s.line([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], 0.0034, { dark: 0.7 }) }
  },
  // eight by eight roof tiles: light down the middle, dirt where the next row lies on it, a lower lip that has lost bits
  tile(s) {
    s.fill(120, 0, 0, 128)
    s.cover(3, 2.6, [0.04, 0.09], [0.012, 0.024], [15, 80, 130, 180, 250], { streak: 30, ang: 1.57, turn: 0.2, dry: 0.4 })
    const N = 8, g = 1 / N
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + (j % 2) * 0.5 + 0.5) * g, y = j * g, tone = s.of([106, 122, 130, 146])
      for (let q = 0; q < 4; q++) s.pull(0, x + (q - 1.5) * g * 0.24, y + g * 0.5, 1.5708 + s.in(-0.05, 0.05), g * 0.98, g * 0.3, tone + (q === 1 ? 34 : q === 2 ? 12 : -18), { streak: 14, dry: 0.3 })
      s.pull(2, x, y + g * 0.9, s.in(-0.1, 0.1), g * 0.86, g * s.in(0.2, 0.34), s.of([130, 190, 240]), { streak: 40, dry: 0.5 })
      const lip: P2[] = Array.from({ length: 9 }, (_, q) => { const u = q / 8 - 0.5; return [x + u * g * 0.96, y + g * (0.05 + 0.32 * u * u) + s.in(-0.0016, 0.0016)] as P2 })
      const cut = s.r() < 0.35 ? s.of([2, 3, 5]) : 0; if (cut) { s.line(lip.slice(0, cut + 1), 0.0095); s.line(lip.slice(cut + 1), 0.0095) } else s.line(lip, 0.0098)
      for (let q = 0, c = 2 + Math.floor(s.r() * 3); q < c; q++) { const u = s.in(-0.36, 0.36); s.line([[x + u * g, y + g * 0.1], [x + u * g + s.in(-0.002, 0.002), y + g * s.in(0.2, 0.44)]], 0.0048, { taper: 'end' }) }
      if (s.r() < 0.8) s.line([[x + g * 0.48, y + g * 0.14], [x + g * 0.5, y + g * s.in(0.6, 0.95)]], 0.005, { taper: 'end' })
    }
  },
  // soft folds that hang, and a few threads
  cloth(s) {
    s.fill(128, 0, 40, 128)
    s.cover(0, 2.6, [0.3, 0.7], [0.05, 0.11], [100, 118, 130, 142, 160], { ang: 1.5708, streak: 8, turn: 0.12, bend: 0.06, dry: 0.3 })
    s.cover(2, 2.2, [0.1, 0.24], [0.05, 0.1], [0, 40, 90, 160, 230], { streak: 26, turn: 1.4, dry: 0.4 })
    s.cover(3, 2.6, [0.04, 0.1], [0.012, 0.024], [15, 80, 130, 180, 250], { streak: 30, ang: 1.5708, turn: 0.2, dry: 0.4 })
    for (let i = 0; i < 7; i++) { const x = s.r(), y = s.r(), l = s.in(0.12, 0.34), b = s.in(-0.03, 0.03); s.line([[x, y], [x + b, y + l * 0.5], [x + b * 0.4, y + l]], 0.0045, { dark: 0.8 }) }
  },
  // from the root (v = 0) to the tip (v = 1): a midrib, side veins, light strokes towards the tip
  leaf(s) {
    s.fill(128, 0, 20, 128)
    s.cover(0, 2.6, [0.2, 0.46], [0.03, 0.06], [92, 114, 130, 146, 170], { ang: 1.5708, turn: 0.24, streak: 14, dry: 0.4 })
    s.cover(2, 2, [0.08, 0.2], [0.03, 0.07], [0, 30, 80, 150, 230], { ang: 1.5708, turn: 0.5, streak: 26, dry: 0.4 })
    s.cover(3, 2.6, [0.05, 0.12], [0.012, 0.024], [15, 80, 130, 180, 250], { ang: 1.5708, turn: 0.3, streak: 30, dry: 0.4 })
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = (i + 0.5 + 0.5 * (j % 2)) / 4 + s.in(-0.04, 0.04), y = (j + s.in(0.1, 0.4)) / 3, r = s.in(0.045, 0.07), a = s.in(0.2, 0.8); s.line(Array.from({ length: 8 }, (_, q) => { const t = a + (q / 7) * 2.3; return [x + Math.cos(t) * r, y + Math.sin(t) * r * 0.8] as P2 }), 0.0072) }
  },
  // the way the rock was laid down: broken bands, and light on every upper lip
  rock(s) {
    s.fill(128, 0, 30, 128)
    s.cover(0, 2.6, [0.24, 0.5], [0.06, 0.12], [94, 116, 130, 144, 164], { streak: 12, turn: 0.2, bend: 0.08, dry: 0.36 })
    s.cover(2, 2.2, [0.14, 0.34], [0.05, 0.1], [0, 30, 80, 150, 230], { streak: 26, turn: 0.4, dry: 0.4 })
    s.cover(3, 2.6, [0.05, 0.12], [0.02, 0.04], [15, 80, 130, 180, 250], { streak: 30, turn: 0.6, dry: 0.4 })
    for (let i = 0; i < 9; i++) { let x = s.r(); const y = (i + 0.5) / 9 + s.in(-0.02, 0.02), c = 1 + Math.floor(s.r() * 2); for (let q = 0; q < c; q++) { const l = s.in(0.16, 0.4), k = 7, a = s.in(-0.06, 0.06); s.line(Array.from({ length: k + 1 }, (_, e) => [x + (l * e) / k, y + a * (e / k) + s.in(-0.007, 0.007)] as P2), 0.009); s.pull(0, x + l / 2, y + 0.016, a, l * 0.8, 0.02, 186, { streak: 14, dry: 0.6 }); x += l + s.in(0.1, 0.3) } }
    for (let i = 0; i < 4; i++) crack(s, s.r(), s.r(), s.in(0.08, 0.16), 1.2 + s.in(-0.6, 0.6), 0.0065)
  },
  // wide pulls of nearly one colour, and here and there a family of worn stones
  cobble(s) {
    s.fill(128, 0, 0, 128)
    s.cover(0, 2.8, [0.3, 0.62], [0.05, 0.1], [112, 122, 130, 138, 148], { streak: 9, turn: 0.05, dry: 0.36 })
    s.cover(3, 2.6, [0.05, 0.12], [0.02, 0.04], [15, 80, 130, 180, 250], { streak: 30, turn: 0.3, dry: 0.4 })
    for (const [cx, cy, c] of [[0.2, 0.18, 7], [0.68, 0.44, 8], [0.3, 0.74, 6], [0.88, 0.9, 5]] as const) for (let i = 0; i < c; i++) {
      const row = Math.floor(i / 3), x = cx + ((i % 3) - 1 + (row % 2) * 0.5) * 0.098 + s.in(-0.008, 0.008), y = cy + (row - 1) * 0.088, w = s.in(0.074, 0.094), h = s.in(0.066, 0.08), t = s.of([-24, -10, 10, 26])
      for (let q = 0; q < 4; q++) s.pull(0, x + s.in(-0.006, 0.006), y + h * (q - 1.5) * 0.24, s.in(-0.06, 0.06), w * 0.92, h * 0.32, 130 + t, { streak: 10, dry: 0.24 })
      s.pull(0, x, y + h * 0.3, 0, w * 0.6, h * 0.16, 178 + t * 0.4, { streak: 10, dry: 0.5 })
      outline(s, lump(s, x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.026, 0.0016), 0.0078, 0.22)
      if (s.r() < 0.5) s.pull(2, x + s.in(-0.02, 0.02), y - h * 0.5, 0, w * 0.8, 0.022, s.of([140, 220]), { streak: 40, dry: 0.6 })
    }
  },
  // long flat dabs, for the sea and for the sky
  water(s) {
    s.fill(128, 0, 0, 128)
    s.cover(0, 3, [0.24, 0.6], [0.03, 0.075], [100, 118, 130, 142, 160], { streak: 7, turn: 0.03, bend: 0.03, dry: 0.4 })
    s.cover(2, 2.2, [0.12, 0.3], [0.014, 0.034], [0, 20, 60, 130, 240], { streak: 16, turn: 0.03, bend: 0.03, dry: 0.4 })
    s.cover(3, 2.6, [0.06, 0.16], [0.012, 0.026], [15, 80, 130, 180, 250], { streak: 26, turn: 0.04, dry: 0.4 })
  },
}

/** All the sheets under each other, n by n points each, four numbers a point. */
export function paintSheets(n = 512): Uint8Array {
  const d = new Uint8Array(n * n * 4 * SHEETS.length)
  SHEETS.forEach((name, i) => paint[name](new Sheet(n, d, i * n * n * 4, i + 1)))
  return d
}
