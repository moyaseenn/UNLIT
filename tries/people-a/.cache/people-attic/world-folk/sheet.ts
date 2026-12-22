/**
 * The sheets clothes are drawn on. A sheet holds distances instead of ink, so a line stays
 * sharp however close you come, and it can end in a point the way a brush stroke does.
 *
 * Four drawings lie on every sheet: the lines, a second colour, painted shadow, and fine
 * lines that only show from close by. Everything is given in metres from the bottom left,
 * and a sheet wraps round its garment with the front in the middle.
 */
import { ClampToEdgeWrapping, DataArrayTexture, LinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three'
import { REACH, SHEET } from '../../render/folk'

type P2 = [number, number]
export const SHEETS = 40
const N = SHEET

export class Paper {
  private d = [0, 1, 2, 3].map(() => new Float32Array(N * N).fill(REACH))
  constructor(readonly w: number, readonly h: number) {}

  /** Lower the distance at every dot near a box. */
  private each(plane: number, x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number) => number): void {
    const D = this.d[plane]!, sx = N / this.w, sy = N / this.h
    for (let j = Math.max(0, Math.floor((y0 - REACH) * sy)); j <= Math.min(N - 1, Math.ceil((y1 + REACH) * sy)); j++) for (let i = Math.floor((x0 - REACH) * sx); i <= Math.ceil((x1 + REACH) * sx); i++) {
      const v = f((i + 0.5) / sx, (j + 0.5) / sy), o = j * N + (((i % N) + N) % N); if (v < D[o]!) D[o] = v
    }
  }
  /** A stroke through points, `w` metres wide at its fullest. It swells and runs out like ink from a brush: `ends` says how much is left at the start and the end. */
  line(pts: P2[], w = 0.007, ends: [number, number] = [0, 0], plane = 0): this {
    const q = curve(pts, pts.length > 2 ? 5 : 1), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1]! + Math.hypot(q[i]![0] - q[i - 1]![0], q[i]![1] - q[i - 1]![1]))
    const all = L[L.length - 1]! || 1, wide = (s: number): number => { const t = s / all, a = ends[0] + (1 - ends[0]) * Math.min(1, t / 0.38), b = ends[1] + (1 - ends[1]) * Math.min(1, (1 - t) / 0.5); return (w / 2) * Math.min(a, b) ** 0.8 }
    for (let i = 1; i < q.length; i++) {
      const [ax, ay] = q[i - 1]!, [bx, by] = q[i]!, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-9
      this.each(plane, Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by), (x, y) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)); return Math.hypot(x - ax - dx * t, y - ay - dy * t) - wide(L[i - 1]! + Math.sqrt(l2) * t) })
    }
    return this
  }
  /** Fine lines for close by. */
  fine(pts: P2[], w = 0.004, ends: [number, number] = [0, 0]): this { return this.line(pts, w, ends, 3) }
  /** Stitches along a line. */
  stitch(pts: P2[], gap = 0.03, w = 0.004): this {
    const q = curve(pts, 8); let left = 0
    for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1]!, [bx, by] = q[i]!, l = Math.hypot(bx - ax, by - ay); let t = left; while (t < l) { const e = Math.min(l, t + gap * 0.55); this.fine([[ax + ((bx - ax) * t) / l, ay + ((by - ay) * t) / l], [ax + ((bx - ax) * e) / l, ay + ((by - ay) * e) / l]], w, [1, 1]); t += gap } left = t - l }
    return this
  }
  /** A filled shape: plane 1 is the second colour, plane 2 painted shadow, plane 0 solid ink. */
  fill(pts: P2[], plane: 0 | 1 | 2 = 1, round = pts.length > 4 ? 4 : 1): this {
    const q = round > 1 ? curve([...pts, pts[0]!], round, true) : [...pts, pts[0]!]
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
    this.each(plane, x0, y0, x1, y1, (x, y) => {
      let d = 1e9, inside = false
      for (let i = 1; i < q.length; i++) {
        const [ax, ay] = q[i - 1]!, [bx, by] = q[i]!, dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9)))
        d = Math.min(d, Math.hypot(x - ax - dx * t, y - ay - dy * t)); if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
      }
      return inside ? -d : d
    })
    return this
  }
  rect(x0: number, y0: number, x1: number, y1: number, plane: 0 | 1 | 2 = 1): this { return this.fill([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], plane, 1) }
  /** An outline with round corners, drawn as one line. */
  pocket(x0: number, y0: number, x1: number, y1: number, r = 0.03, w = 0.006): this { return this.line([[x0, y1], [x0, y0 + r], [x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1]], w, [0.7, 0.7]).line([[x0 - 0.004, y1], [(x0 + x1) / 2, y1 - 0.008], [x1 + 0.004, y1]], w * 1.25, [0.8, 0.6]) }
  dot(x: number, y: number, r: number, plane: 0 | 1 | 2 = 0): this { this.each(plane, x - r, y - r, x + r, y + r, (a, b) => Math.hypot(a - x, b - y) - r); return this }
  ring(x: number, y: number, r: number, w = 0.005, plane = 0): this { this.each(plane, x - r, y - r, x + r, y + r, (a, b) => Math.abs(Math.hypot(a - x, b - y) - r) - w / 2); return this }

  bytes(): Uint8Array {
    const out = new Uint8Array(N * N * 4)
    for (let p = 0; p < 4; p++) { const D = this.d[p]!; for (let i = 0; i < N * N; i++) out[i * 4 + p] = Math.max(0, Math.min(255, Math.round(255 * (0.5 - D[i]! / (2 * REACH))))) }
    return out
  }
}
/** A smooth line through points, `k` pieces between each two. */
function curve(p: P2[], k: number, closed = false): P2[] {
  if (p.length < 3 || k < 2) return p
  const n = p.length, at = (i: number): P2 => (closed ? p[((i % (n - 1)) + n - 1) % (n - 1)]! : p[Math.max(0, Math.min(n - 1, i))]!), out: P2[] = []
  for (let i = 0; i < n - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * t + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * t2 + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * t3)) as P2) } }
  out.push(p[n - 1]!); return out
}

/** All sheets, one above the other. Each is drawn the first time somebody wears it. */
export class Sheets {
  readonly tex: DataArrayTexture
  private data = new Uint8Array(N * N * 4 * SHEETS)
  private have = new Map<string, { i: number; size: [number, number] }>()
  constructor() {
    this.tex = new DataArrayTexture(this.data, N, N, SHEETS); this.tex.format = RGBAFormat; this.tex.type = UnsignedByteType
    this.tex.minFilter = this.tex.magFilter = LinearFilter; this.tex.wrapS = RepeatWrapping; this.tex.wrapT = ClampToEdgeWrapping; this.tex.needsUpdate = true
  }
  get(name: string, w: number, h: number, draw: (p: Paper) => void): { i: number; size: [number, number] } {
    const was = this.have.get(name); if (was) return was
    const i = this.have.size; if (i >= SHEETS) throw new Error('no more sheets')
    const p = new Paper(w, h); draw(p); this.data.set(p.bytes(), i * N * N * 4); this.tex.addLayerUpdate(i); this.tex.needsUpdate = true
    const got = { i, size: [w, h] as [number, number] }; this.have.set(name, got); return got
  }
}
