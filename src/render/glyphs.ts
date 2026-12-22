/**
 * Letters for the world. Each one is drawn once with the real typeface, turned
 * into a distance field and kept in one small texture, so it stays sharp from
 * across the lagoon to right under your boots. Made on demand: a street uses
 * thirty letters, not a thousand.
 */
import { ClampToEdgeWrapping, DataTexture, LinearFilter, RedFormat, UnsignedByteType } from 'three'

export type Face = 'code' | 'sign' | 'voice'
export interface Glyph {
  /** corners in the texture */
  u0: number; v0: number; u1: number; v1: number
  /** corners round the pen's place on the line, in ems, y up */
  x0: number; y0: number; x1: number; y1: number
  /** how far the pen moves on */
  adv: number
}

/** room for about seven hundred letters: three typefaces, and whatever a player's name is written in */
const SIZE = 2048
const EM = 60
/** how far the field reaches past an edge, in pixels */
const SPREAD = 9
const ROW = 96

const FONT: Record<Face, string> = {
  code: `800 ${EM}px "Unlit Code", monospace`,
  sign: `400 ${EM}px "Unlit Sign", "Unlit Code", serif`,
  voice: `700 ${EM}px "Unlit Voice", "Unlit Code", sans-serif`,
}

const FAR = 1e20
/** One pass of the exact distance transform (Felzenszwalb and Huttenlocher). */
function pass(f: Float64Array, at: number, step: number, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  for (let q = 0; q < n; q++) d[q] = f[at + q * step]!
  let k = 0
  v[0] = 0; z[0] = -FAR; z[1] = FAR
  for (let q = 1; q < n; q++) {
    let s: number
    do { const r = v[k]!; s = (d[q]! - d[r]! + q * q - r * r) / (q - r) / 2 } while (s <= z[k]! && --k > -1)
    k++
    v[k] = q; z[k] = s; z[k + 1] = FAR
  }
  k = 0
  for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; const r = v[k]!; f[at + q * step] = d[r]! + (q - r) * (q - r) }
}
function transform(f: Float64Array, w: number, h: number) {
  const n = Math.max(w, h), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1)
  for (let x = 0; x < w; x++) pass(f, x, w, h, d, v, z)
  for (let y = 0; y < h; y++) pass(f, y * w, 1, w, d, v, z)
}

export class Glyphs {
  readonly tex: DataTexture
  private data = new Uint8Array(SIZE * SIZE)
  private made = new Map<string, Glyph>()
  private x = 2
  private y = 2
  private pen: CanvasRenderingContext2D | null = null

  constructor() {
    this.tex = new DataTexture(this.data, SIZE, SIZE, RedFormat, UnsignedByteType)
    this.tex.minFilter = this.tex.magFilter = LinearFilter
    this.tex.wrapS = this.tex.wrapT = ClampToEdgeWrapping
    this.tex.generateMipmaps = false
    this.tex.unpackAlignment = 1
    this.tex.needsUpdate = true
  }

  /** The typefaces have to be there before the first letter is cut. */
  static ready(): Promise<unknown> {
    return Promise.all([document.fonts.load(FONT.code, 'Aa0'), document.fonts.load(FONT.sign, 'Aa0'), document.fonts.load(FONT.voice, 'Aa0')])
  }

  get(ch: string, face: Face): Glyph {
    const key = face + ch
    const old = this.made.get(key)
    if (old) return old
    const c = (this.pen ??= Object.assign(document.createElement('canvas'), { width: 200, height: ROW }).getContext('2d', { willReadFrequently: true })!)
    c.font = FONT[face]
    c.textBaseline = 'alphabetic'
    c.fillStyle = '#fff'
    const m = c.measureText(ch), pad = SPREAD + 2
    const left = Math.ceil(m.actualBoundingBoxLeft), right = Math.ceil(m.actualBoundingBoxRight), up = Math.ceil(m.actualBoundingBoxAscent), down = Math.ceil(m.actualBoundingBoxDescent)
    const w = Math.min(200, Math.max(1, left + right) + pad * 2), h = Math.min(ROW, Math.max(1, up + down) + pad * 2)
    const g: Glyph = { u0: 0, v0: 0, u1: 0, v1: 0, x0: (-left - pad) / EM, x1: (-left - pad + w) / EM, y1: (up + pad) / EM, y0: (up + pad - h) / EM, adv: m.width / EM }
    if (this.x + w + 2 > SIZE) { this.x = 2; this.y += ROW + 2 }
    if (this.y + h > SIZE) { console.warn('no room left for the letter', ch); this.made.set(key, g); return g }
    c.clearRect(0, 0, 200, ROW)
    c.fillText(ch, left + pad, up + pad)
    const px = c.getImageData(0, 0, w, h).data
    const out = new Float64Array(w * h), inn = new Float64Array(w * h)
    for (let i = 0; i < w * h; i++) {
      const a = px[i * 4 + 3]! / 255
      out[i] = a >= 1 ? 0 : a <= 0 ? FAR : Math.max(0, 0.5 - a) ** 2
      inn[i] = a <= 0 ? 0 : a >= 1 ? FAR : Math.max(0, a - 0.5) ** 2
    }
    transform(out, w, h); transform(inn, w, h)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, d = Math.sqrt(out[i]!) - Math.sqrt(inn[i]!)
      this.data[(this.y + y) * SIZE + this.x + x] = Math.round(255 * Math.min(1, Math.max(0, 0.5 - d / SPREAD / 2)))
    }
    g.u0 = this.x / SIZE; g.u1 = (this.x + w) / SIZE; g.v1 = this.y / SIZE; g.v0 = (this.y + h) / SIZE
    this.x += w + 2
    this.tex.needsUpdate = true
    this.made.set(key, g)
    return g
  }

  /** Width of a line, in ems. */
  width(text: string, face: Face): number {
    let w = 0
    for (const ch of text) w += this.get(ch, face).adv
    return w
  }
}
