// The two sheets the ink test paints for itself, all in code:
// `brush` holds the teeth a dry brush leaves along an edge, `drawn` holds one drawn shadow per kind of body part.
import { DataArrayTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, RGFormat, UnsignedByteType } from 'three'

type Dice = () => number
const dice = (seed: number): Dice => { let s = seed * 7919 + 17; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff } }

/** Every stroke is a thorn: wide where it leaves the edge, then a long thin tip. Its height says how far the edge reaches out there, so a threshold cuts clean strokes, never grain. */
export const brush = (): DataTexture => {
  const N = 512, d = new Uint8Array(N * N * 4), wrap = (x: number): number => x - Math.round(x)
  for (let ch = 0; ch < 3; ch++) {
    const r = dice(ch * 5 + 3), strokes: { u: number; v: number; long: number; half: number; high: number; lean: number }[] = []
    // three to five strokes make a group, and between two groups the edge stays calm
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) { const u = (col + r() * 0.4) / 3, v = (row + 0.25 + r() * 0.3 + (col === 1 ? 0.4 : 0)) / 2, n = 3 + Math.floor(r() * 3), lean = (r() - 0.5) * 0.4, gap = 0.042 + r() * 0.016, up = r() < 0.5; for (let i = 0; i < n; i++) { const t = (i + 0.7) / (n + 0.4); strokes.push({ u: u + (r() - 0.5) * 0.04, v: v + (i - n / 2) * gap, long: 0.17 + r() * 0.04, half: gap * (0.5 + r() * 0.12), high: Math.sin((up ? t : 1 - t) ** 1.4 * Math.PI) * (0.7 + r() * 0.3), lean }) } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let best = 0; for (const s of strokes) { const du = wrap(x / N - s.u); if (Math.abs(du) > s.long) continue; const dv = Math.abs(wrap(y / N - s.v - du * s.lean)); if (dv > s.half) continue; best = Math.max(best, s.high * (1 - dv / s.half) ** 1.55 * Math.min(1, (s.long - Math.abs(du)) / 0.07)) }
      d[(y * N + x) * 4 + ch] = Math.round(best * 255)
    }
  }
  // fourth sheet: broad flat strokes of paint
  const r = dice(11), flat = Array.from({ length: 70 }, () => ({ u: r(), v: r(), long: 0.1 + r() * 0.2, half: 0.015 + r() * 0.03, tone: r(), lean: (r() - 0.5) * 0.3 })), tone = new Float32Array(N * N).fill(0.5)
  for (const s of flat) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const du = wrap(x / N - s.u), dv = Math.abs(wrap(y / N - s.v - du * s.lean)); if (Math.abs(du) < s.long && dv < s.half * (1 - (Math.abs(du) / s.long) ** 4)) tone[y * N + x] = s.tone }
  for (let i = 0; i < N * N; i++) d[i * 4 + 3] = Math.round(tone[i]! * 255)
  const t = new DataTexture(d, N, N, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}

/** One edge of a drawn shadow: where it runs (0..1 down the part, degrees away from the light) and where the brush was flicked out of it. */
interface Edge { run: [number, number][]; flicks: { from: number; to: number; n: number; long: number; down?: number }[] }
interface Drawing { round: number; long: number; ink: [Edge, Edge]; lit: [Edge, Edge] }
/** How far from the edge the sheet still knows the distance, in metres. */
export const REACH = 0.06
const SIZE = 512, OUT = 256, PAD = 96

const litOf = (deg: number): [Edge, Edge] => [{ run: [[0, deg + 3], [0.3, deg - 6], [0.6, deg + 7], [1, deg]], flicks: [] }, { run: [[0, deg], [0.4, deg + 7], [0.7, deg - 6], [1, deg + 3]], flicks: [] }]
export const drawings: Record<string, Drawing> = {
  // for a ball the sheet is wound round the lamp: down = once round it, across = away from it
  ball: { round: 0.12, long: 0.7, ink: [{ run: [[0, 112], [0.18, 100], [0.4, 122], [0.6, 102], [0.82, 120], [1, 112]], flicks: [{ from: 0.24, to: 0.4, n: 7, long: 0.34, down: 0.5 }, { from: 0.7, to: 0.86, n: 6, long: 0.3, down: 0.5 }] }, { run: [[0, 112], [0.5, 112], [1, 112]], flicks: [] }], lit: litOf(80) },
  limb: { round: 0.055, long: 0.27, ink: [{ run: [[0, 118], [0.14, 100], [0.36, 80], [0.6, 98], [0.84, 126], [1, 118]], flicks: [{ from: 0.44, to: 0.78, n: 6, long: 0.85, down: 0.6 }] }, { run: [[0, 118], [0.18, 126], [0.46, 98], [0.7, 80], [0.88, 100], [1, 118]], flicks: [{ from: 0.22, to: 0.54, n: 6, long: 0.85, down: -0.6 }] }], lit: litOf(72) },
  trunk: { round: 0.13, long: 0.5, ink: [{ run: [[0, 112], [0.12, 88], [0.34, 98], [0.56, 128], [0.74, 100], [1, 96]], flicks: [{ from: 0.24, to: 0.52, n: 6, long: 0.95, down: 0.6 }] }, { run: [[0, 110], [0.2, 88], [0.5, 128], [0.8, 92], [1, 100]], flicks: [{ from: 0.28, to: 0.54, n: 6, long: 0.95, down: 0.6 }] }], lit: litOf(76) },
  skirt: { round: 0.16, long: 0.81, ink: [{ run: [[0, 120], [0.07, 98], [0.18, 80], [0.3, 92], [0.47, 130], [0.62, 112], [0.8, 94], [1, 82]], flicks: [{ from: 0.22, to: 0.42, n: 7, long: 0.55, down: 0.6 }] }, { run: [[0, 118], [0.08, 96], [0.2, 82], [0.35, 104], [0.5, 132], [0.68, 104], [1, 80]], flicks: [{ from: 0.56, to: 0.76, n: 7, long: 0.5, down: -0.6 }] }], lit: litOf(76) },
  // its real folds make the points, so the brush stays calm
  coat: { round: 0.2, long: 1.12, ink: [{ run: [[0, 120], [0.08, 96], [0.22, 88], [0.42, 128], [0.6, 108], [1, 84]], flicks: [] }, { run: [[0, 118], [0.1, 92], [0.28, 98], [0.44, 130], [0.7, 98], [1, 86]], flicks: [] }], lit: litOf(76) },
  hat: { round: 0.14, long: 0.24, ink: [{ run: [[0, 116], [0.3, 100], [0.6, 92], [1, 118]], flicks: [{ from: 0.15, to: 0.55, n: 6, long: 0.8 }] }, { run: [[0, 114], [0.4, 94], [1, 118]], flicks: [{ from: 0.15, to: 0.55, n: 6, long: 0.8 }] }], lit: litOf(78) },
}
export const VARIANTS = 3

/** A smooth line through points, sampled finely. */
const through = (p: [number, number][], n = 64): [number, number][] => Array.from({ length: n + 1 }, (_, i) => {
  const v = p[0]![0] + (p[p.length - 1]![0] - p[0]![0]) * i / n; let k = 0; while (k < p.length - 2 && v > p[k + 1]![0]) k++
  const a = p[Math.max(0, k - 1)]!, b = p[k]!, c = p[k + 1]!, d = p[Math.min(p.length - 1, k + 2)]!, h = c[0] - b[0], t = (v - b[0]) / h, m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h
  return [v, (2 * t ** 3 - 3 * t * t + 1) * b[1] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * c[1] + (t ** 3 - t * t) * m1]
})

/** Paints both edges and their flicks, then measures how far every place is from the edge. Plus is inside the shadow. */
const field = (g: OffscreenCanvasRenderingContext2D, d: Drawing, edges: [Edge, Edge], roll: Dice): Float32Array => {
  const W = 2 * Math.PI * d.round, sx = SIZE / W, sy = SIZE / d.long, full = SIZE + PAD * 2, X = (deg: number): number => deg / 180 * W / 2
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, full, SIZE); g.fillStyle = '#000'
  for (const [i, e] of edges.entries()) {
    const s = i ? -1 : 1, run = through(e.run.map(([v, deg]) => [v, deg + (roll() - 0.5) * 9]))
    // the ink of one side lies between its edge and the back, which is the seam of the sheet: draw it on both ends
    for (const shift of [0, -s * W]) {
      g.setTransform(sx, 0, 0, sy, PAD + (W / 2 + shift) * sx, 0); g.beginPath(); g.moveTo(s * W * 0.502, -0.1); run.forEach(([v, deg]) => g.lineTo(s * X(deg), v * d.long * 1.0001)); g.lineTo(s * W * 0.502, d.long + 0.1); g.lineTo(s * W * 0.502, -0.1); g.fill()
      const again = dice(i * 31 + 5 + Math.floor(run[9]![1] * 100))
      const slide = (roll() - 0.5) * 0.3
      for (const f of e.flicks) for (let k = 0; k < f.n; k++) {
        const t = (k + 0.5 + (again() - 0.5) * 0.35) / f.n, v = Math.min(0.97, Math.max(0.03, f.from + slide + (f.to - f.from) * t)), at = run[Math.round(v * 64)]!, reach = f.long * d.round * (0.4 + 0.6 * Math.sin(t ** 0.8 * Math.PI)) * (0.75 + again() * 0.4) * 0.62, half = (f.to - f.from) / f.n * d.long * (0.44 + again() * 0.16), x = s * X(at[1]), y = v * d.long, drop = (f.down ?? 0) * reach
        g.beginPath(); g.moveTo(x + s * 0.014, y - half * 1.2); g.quadraticCurveTo(x - s * reach * 0.3, y - half * 0.4 + drop * 0.1, x - s * reach, y + drop); g.quadraticCurveTo(x - s * reach * 0.24, y + half * 0.6 + drop * 0.2, x + s * 0.014, y + half * 1.2); g.fill()
      }
    }
  }
  const px = g.getImageData(0, 0, full, SIZE).data, inside = new Float32Array(full * SIZE), outside = new Float32Array(full * SIZE)
  for (let i = 0; i < full * SIZE; i++) { const a = px[i * 4 + 3]! > 127; inside[i] = a ? 1e9 : 0; outside[i] = a ? 0 : 1e9 }
  spread(inside, full, SIZE, 1 / sx, 1 / sy); spread(outside, full, SIZE, 1 / sx, 1 / sy)
  const out = new Float32Array(OUT * OUT), k = SIZE / OUT
  for (let y = 0; y < OUT; y++) for (let x = 0; x < OUT; x++) { let s = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) { const i = (y * k + b) * full + PAD + x * k + a; s += Math.sqrt(inside[i]!) - Math.sqrt(outside[i]!) } out[y * OUT + x] = s / (k * k) }
  return out
}
/** Squared distance to the nearest zero, first down the columns, then along the rows. */
const spread = (f: Float32Array, w: number, h: number, dx: number, dy: number): void => {
  const n = Math.max(w, h), a = new Float32Array(n), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1)
  const line = (m: number, step: number): void => {
    const q = step * step; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20
    for (let i = 1; i < m; i++) { let s = 0; do { const r = v[k]!; s = (a[i]! + q * i * i - a[r]! - q * r * r) / (2 * q * (i - r)) } while (s <= z[k]! && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = 1e20 }
    k = 0; for (let i = 0; i < m; i++) { while (z[k + 1]! < i) k++; const r = v[k]!; d[i] = q * (i - r) * (i - r) + a[r]! }
  }
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) a[y] = f[y * w + x]!; line(h, dy); for (let y = 0; y < h; y++) f[y * w + x] = d[y]! }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) a[x] = f[y * w + x]!; line(w, dx); for (let x = 0; x < w; x++) f[y * w + x] = d[x]! }
}

/** All drawings as distances: red = ink, green = where the light ends. The smaller copies of the sheet are blurred distances,
    and a blurred distance cut again is a simpler shape: far away the drawing leaves its small strokes out by itself. */
export const drawn = (): DataArrayTexture => {
  const kinds = Object.values(drawings), layers = kinds.length * VARIANTS, out = new Uint8Array(OUT * OUT * layers * 2), g = new OffscreenCanvas(SIZE + PAD * 2, SIZE).getContext('2d', { willReadFrequently: true })!
  kinds.forEach((d, i) => { for (let n = 0; n < VARIANTS; n++) { const roll = dice(i * 13 + n * 101 + 1), ink = field(g, d, d.ink, roll), lit = field(g, d, d.lit, roll), at = (i * VARIANTS + n) * OUT * OUT * 2; for (let k = 0; k < OUT * OUT; k++) { out[at + k * 2] = Math.max(0, Math.min(255, Math.round(127.5 + ink[k]! / REACH * 127.5))); out[at + k * 2 + 1] = Math.max(0, Math.min(255, Math.round(127.5 + lit[k]! / REACH * 127.5))) } } })
  const t = new DataArrayTexture(out, OUT, OUT, layers); t.format = RGFormat; t.type = UnsignedByteType; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t
}
