// The easel the animals are painted on: two sheets on top of each other, one for colour and one for black ink, and a few brushes that behave like a hand.
// Everything is given in metres of the view from the side, y up, so a brush stroke of .02 is two centimetres wide on the bird.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType } from 'three'
import { clamp, mix, type V2 } from './body'

/** A part's place on the sheet: left and top in dots, the corner of the side view that lies there (left, upper), dots to the metre, how much of the view there is room for */
export interface Place { at: V2; from: V2; k: number; size: V2 }
export const onSheet = (p: Place, x: number, y: number): V2 => [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + (p.from[1] - y) * p.k]

/** The paint that looks like this colour in the light of a lamp (LAMP in render/paint/light.ts). So a palette can be chosen by what we want to see. */
export function underLamp(seen: string): string {
  const lamp = [2.03, 1.83, 1.4], n = parseInt(seen.slice(1), 16), lin = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), srgb = (x: number) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)
  return '#' + [16, 8, 0].map((s, i) => Math.round(255 * Math.min(1, srgb(lin(((n >> s) & 255) / 255) / lamp[i]!))).toString(16).padStart(2, '0')).join('')
}

/** a hand that never does the same thing twice, but always the same way on every computer */
export function hand(seed: number): () => number { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

/** a round line through these points, n steps from one to the next */
export function round(points: V2[], n = 8, closed = false): V2[] {
  const out: V2[] = [], l = points.length, g = (i: number): V2 => (closed ? points[((i % l) + l) % l]! : points[clamp(i, 0, l - 1)]!)
  for (let i = 0; i < (closed ? l : l - 1); i++) for (let k = 0; k < n; k++) { const f = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; out.push([0, 1].map(q => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * f + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * f * f + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * f * f * f)) as V2) }
  if (!closed) out.push(points[l - 1]!); return out
}

export interface Stroke { /** how wide it is along its way, in metres: at the start, in between, at the end. 0 = it runs out in a point */ wide: number[]; alpha?: number; /** soft like a wet brush, metres */ blur?: number; seed?: number; /** straight from point to point, not round */ cut?: boolean }

export class Easel {
  private paint: OffscreenCanvasRenderingContext2D; private black: OffscreenCanvasRenderingContext2D; private p: Place = { at: [0, 0], from: [0, 0], k: 1, size: [1, 1] }
  readonly wide: number; readonly high: number
  constructor(wide: number, high: number) {
    this.wide = wide; this.high = high; const c = () => new OffscreenCanvas(wide, high).getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D; this.paint = c(); this.black = c()
  }
  /** Everything that `work` does lands on this place and nowhere else. */
  on(p: Place, base: string, work: () => void): void {
    this.p = p; const [x, y] = p.at, w = p.size[0] * p.k, h = p.size[1] * p.k
    for (const c of [this.paint, this.black]) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip() } this.paint.fillStyle = base; this.paint.fillRect(x, y, w, h); this.black.clearRect(x, y, w, h)
    work(); this.paint.restore(); this.black.restore()
  }
  private path(c: OffscreenCanvasRenderingContext2D, l: V2[]): void { c.beginPath(); l.forEach((q, i) => { const [x, y] = onSheet(this.p, q[0], q[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y) }); c.closePath() }
  private put(l: V2[], colour: string, alpha: number, blur: number, over = false): void { const c = colour === 'ink' ? this.black : this.paint; c.globalAlpha = alpha; c.filter = blur ? `blur(${blur * this.p.k}px)` : 'none'; c.fillStyle = colour === 'ink' ? '#000' : colour; this.path(c, l); c.fill(); c.filter = 'none'; c.globalAlpha = 1
    if (over) { this.black.globalCompositeOperation = 'destination-out'; this.path(this.black, l); this.black.fill(); this.black.globalCompositeOperation = 'source-over' } }

  /** an area filled with one colour ('ink' = the black sheet). round: a soft outline through the points, otherwise cut straight like with scissors */
  area(points: V2[], colour: string, o: { alpha?: number; blur?: number; round?: boolean } = {}): void { this.put(o.round === false ? points : round(points, 10, true), colour, o.alpha ?? 1, o.blur ?? 0) }
  /** a round dab. over: it also covers the ink that is already there, like white from a tube */
  spot(at: V2, r: V2, colour: string, o: { alpha?: number; blur?: number; turn?: number; over?: boolean } = {}): void { const a = ((o.turn ?? 0) * Math.PI) / 180; this.put(Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2, x = Math.cos(t) * r[0], y = Math.sin(t) * r[1]; return [at[0] + x * Math.cos(a) - y * Math.sin(a), at[1] + x * Math.sin(a) + y * Math.cos(a)] as V2 }), colour, o.alpha ?? 1, o.blur ?? 0, o.over) }
  /** One stroke. Its width swells and shrinks as the hand presses, its edges are never quite even. */
  stroke(points: V2[], colour: string, o: Stroke): void {
    const l = o.cut ? points.flatMap((q, i): V2[] => (i ? Array.from({ length: 8 }, (_, k) => [mix(points[i - 1]![0], q[0], (k + 1) / 8), mix(points[i - 1]![1], q[1], (k + 1) / 8)] as V2) : [q])) : round(points, 10), n = l.length - 1, rnd = hand((o.seed ?? 1) * 7919 + Math.round(points[0]![0] * 9973 + points[0]![1] * 7717)), w = o.wide.length - 1, up: V2[] = [], down: V2[] = []; let a = 0, b = 0
    l.forEach((q, i) => {
      const t = i / n, k = Math.min(w - 1e-6, t * w), j = Math.max(0, Math.floor(k)), half = (w ? mix(o.wide[j]!, o.wide[j + 1]!, k - j) : o.wide[0]!) / 2, before = l[Math.max(0, i - 1)]!, after = l[Math.min(n, i + 1)]!, d = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1, nx = -(after[1] - before[1]) / d, ny = (after[0] - before[0]) / d
      a = mix(a, rnd() - 0.5, 0.3); b = mix(b, rnd() - 0.5, 0.3); const u = half * (1 + a * 0.5), v = half * (1 + b * 0.5); up.push([q[0] + nx * u, q[1] + ny * u]); down.push([q[0] - nx * v, q[1] - ny * v])
    })
    this.put([...up, ...down.reverse()], colour, o.alpha ?? 1, o.blur ?? 0)
  }
  /** A broad brush that is nearly dry: many hairs side by side, each starts and lifts off somewhere else. */
  dry(points: V2[], wide: number, colour: string, o: { alpha?: number; hairs?: number; seed?: number; ragged?: number } = {}): void {
    const l = round(points, 10), n = l.length - 1, count = o.hairs ?? 9, rnd = hand((o.seed ?? 1) * 104729 + Math.round(points[0]![0] * 9973)), ragged = o.ragged ?? 0.3
    for (let h = 0; h < count; h++) {
      const s = ((h + 0.5) / count - 0.5) * wide + ((rnd() - 0.5) * wide) / count, i0 = Math.floor(rnd() * ragged * n), i1 = Math.ceil((1 - rnd() * ragged) * n), own: V2[] = []; if (i1 - i0 < 3) continue
      for (let i = i0; i <= i1; i++) { const b = l[Math.max(0, i - 1)]!, a = l[Math.min(n, i + 1)]!, d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; own.push([l[i]![0] - ((a[1] - b[1]) / d) * s, l[i]![1] + ((a[0] - b[0]) / d) * s]) }
      const thin = own.filter((_, i) => i % 5 === 0 || i === own.length - 1), w = (wide / count) * (0.7 + rnd() * 0.9); if (thin.length > 1) this.stroke(thin, colour, { wide: [w * 0.4, w, w * 0.8, 0], alpha: (o.alpha ?? 1) * (0.55 + rnd() * 0.45), seed: h + 1 })
    }
  }
  /** colour and ink as one picture: ink in the fourth channel */
  texture(): DataTexture {
    const c = this.paint.getImageData(0, 0, this.wide, this.high).data, b = this.black.getImageData(0, 0, this.wide, this.high).data, d = new Uint8Array(c.length); for (let i = 0; i < d.length; i += 4) { d[i] = c[i]!; d[i + 1] = c[i + 1]!; d[i + 2] = c[i + 2]!; d[i + 3] = b[i + 3]! }
    const t = new DataTexture(d, this.wide, this.high, RGBAFormat, UnsignedByteType); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t
  }
}
