/**
 * The brush that paints a wing: big simple strokes first, then bands, spots
 * and signs, thin broken lines last. Everything is placed with a wing's own
 * two numbers (how far out, how far round), so it bends with the wing.
 *
 * Colours here are the ones a lamp shows. The dark, the shade and the thick
 * line around the wing belong to the light, which is in `light.ts`.
 */
import { TAU, clamp, dice, mix, mix2, through, wobble, type P2 } from './curve'
import type { Wing } from './wings'

const rgb = (h: string): [number, number, number] => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
/** Two paints stirred together. */
export const stir = (a: string, b: string, t: number): string => '#' + rgb(a).map((x, i) => Math.round(mix(x, rgb(b)[i]!, t)).toString(16).padStart(2, '0')).join('')
/** The same paint one step into the shadow: darker and nearer to violet. */
export const deep = (h: string, k = 1): string => stir(h, css2hex(rgb(h).map((x, i) => x * [0.56, 0.42, 0.62][i]! + [6, 0, 16][i]!)), k)
/** And one step towards the lamp. */
export const pale = (h: string, k = 1): string => stir(h, css2hex(rgb(h).map((x, i) => x + (255 - x) * [0.42, 0.42, 0.3][i]!)), k)
const css2hex = (c: number[]): string => '#' + c.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('')

/** The signs of code, each a few strokes of a brush in a box one high. */
const SIGNS: Record<string, P2[][]> = {
  '{': [[[0.42, 1], [0.24, 0.92], [0.26, 0.66], [0.06, 0.5], [0.26, 0.34], [0.24, 0.08], [0.42, 0]]],
  '}': [[[0.06, 1], [0.24, 0.92], [0.22, 0.66], [0.42, 0.5], [0.22, 0.34], [0.24, 0.08], [0.06, 0]]],
  '(': [[[0.32, 1], [0.12, 0.72], [0.08, 0.5], [0.12, 0.28], [0.32, 0]]],
  ')': [[[0.08, 1], [0.28, 0.72], [0.32, 0.5], [0.28, 0.28], [0.08, 0]]],
  '[': [[[0.34, 1], [0.1, 0.98], [0.1, 0.02], [0.34, 0]]],
  ']': [[[0.06, 1], [0.3, 0.98], [0.3, 0.02], [0.06, 0]]],
  '<': [[[0.58, 0.86], [0.08, 0.5], [0.58, 0.14]]],
  '>': [[[0.08, 0.86], [0.58, 0.5], [0.08, 0.14]]],
  '=': [[[0.06, 0.66], [0.6, 0.68]], [[0.06, 0.34], [0.6, 0.32]]],
  '+': [[[0.06, 0.5], [0.62, 0.5]], [[0.34, 0.8], [0.34, 0.2]]],
  '-': [[[0.06, 0.5], [0.6, 0.5]]],
  '*': [[[0.32, 0.86], [0.32, 0.3]], [[0.1, 0.74], [0.54, 0.42]], [[0.54, 0.74], [0.1, 0.42]]],
  '/': [[[0.5, 1], [0.08, 0]]],
  '|': [[[0.1, 1], [0.1, 0]]],
  '"': [[[0.1, 1], [0.08, 0.66]], [[0.34, 1], [0.32, 0.66]]],
  "'": [[[0.1, 1], [0.08, 0.66]]],
  '_': [[[0.04, 0.04], [0.6, 0.02]]],
  '0': [[[0.32, 1], [0.08, 0.76], [0.08, 0.26], [0.32, 0], [0.56, 0.26], [0.56, 0.74], [0.34, 1]]],
  '1': [[[0.1, 0.78], [0.32, 1], [0.32, 0]]],
  '2': [[[0.08, 0.78], [0.3, 1], [0.54, 0.76], [0.36, 0.42], [0.06, 0.02], [0.58, 0.02]]],
  '3': [[[0.08, 0.96], [0.52, 0.96], [0.26, 0.6], [0.54, 0.34], [0.32, 0], [0.06, 0.12]]],
  '5': [[[0.52, 1], [0.14, 0.98], [0.12, 0.58], [0.44, 0.58], [0.54, 0.28], [0.32, 0], [0.06, 0.1]]],
  '7': [[[0.06, 0.98], [0.56, 0.98], [0.24, 0]]],
  A: [[[0.02, 0], [0.34, 1], [0.66, 0]], [[0.14, 0.34], [0.54, 0.34]]],
  a: [[[0.5, 0.58], [0.26, 0.66], [0.06, 0.34], [0.2, 0.02], [0.48, 0.22]], [[0.5, 0.64], [0.48, 0.1], [0.62, 0.02]]],
  n: [[[0.08, 0.64], [0.1, 0]], [[0.1, 0.4], [0.32, 0.66], [0.5, 0.44], [0.5, 0]]],
  m: [[[0.06, 0.64], [0.08, 0]], [[0.08, 0.42], [0.24, 0.66], [0.38, 0.44], [0.38, 0]], [[0.38, 0.42], [0.54, 0.66], [0.68, 0.44], [0.68, 0]]],
  i: [[[0.1, 0.62], [0.1, 0]]],
  x: [[[0.06, 0.64], [0.5, 0]], [[0.5, 0.64], [0.06, 0]]],
  y: [[[0.06, 0.64], [0.28, 0.16]], [[0.52, 0.64], [0.16, -0.3]]],
}
/** Signs that are, or have, a dot: where it sits and how big it is. */
const DOTS: Record<string, [number, number, number][]> = { ':': [[0.12, 0.72, 0.11], [0.12, 0.2, 0.11]], '.': [[0.12, 0.1, 0.11]], ';': [[0.14, 0.72, 0.11]], i: [[0.1, 0.9, 0.09]], '!': [[0.12, 0.08, 0.1]], '?': [[0.26, 0.08, 0.1]] }
SIGNS['!'] = [[[0.12, 1], [0.12, 0.34]]]
SIGNS['?'] = [[[0.06, 0.8], [0.26, 1], [0.48, 0.78], [0.28, 0.52], [0.26, 0.32]]]

interface Line { from?: number; to?: number; seed?: number; /** how much of it is missing */ broken?: number; butt?: boolean }

export class WingBrush {
  private r: () => number
  private round: (x: number) => number
  constructor(readonly g: CanvasRenderingContext2D, readonly wing: Wing, seed = 1) { this.r = dice(seed * 31 + 7); this.round = wobble(seed) }

  // ---------------------------------------------------------------- the hand
  /** A filled shape. */
  fill(pts: P2[], color: string): void {
    const g = this.g
    g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill()
  }
  /** One stroke of ink: thin where the brush comes down and lifts off, fat where it leans. */
  ink(line: P2[], width: number, color: string, o: Line = {}): void {
    const w = wobble((o.seed ?? this.r() * 99) + 1), n = line.length - 1, L: P2[] = [], R: P2[] = []
    line.forEach((p, i) => {
      const t = i / n, a = line[Math.max(0, i - 1)]!, b = line[Math.min(n, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const press = (o.butt ? 0.82 + 0.18 * Math.min(1, Math.min(t, 1 - t) * 9) : Math.pow(Math.sin(Math.PI * clamp(t * 0.94 + 0.03)), 0.55)) * (1 + 0.22 * w(t * 5))
      const x = (-(b[1] - a[1]) / l) * width * 0.5 * press, y = ((b[0] - a[0]) / l) * width * 0.5 * press
      L.push([p[0] + x, p[1] + y]); R.push([p[0] - x, p[1] - y])
    })
    this.fill([...L, ...R.reverse()], color)
  }
  /** The same with pieces missing, like a brush running dry. */
  dry(line: P2[], width: number, color: string, broken = 0.3): void {
    const n = line.length - 1
    let i = 0
    while (i < n) { const go = Math.round(n * (0.16 + this.r() * 0.34)), j = Math.min(n, i + Math.max(2, go)); if (j - i > 1) this.ink(line.slice(i, j + 1), width, color); i = j + Math.max(1, Math.round(n * broken * (0.1 + this.r() * 0.5))) }
  }
  dot(x: number, y: number, size: number, color: string, flat = 0.9, turn = 0): void {
    const k = this.r() * 9
    this.fill(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU, s = size * (1 + 0.05 * Math.sin(a * 2 + k) + 0.03 * Math.sin(a * 3 + k)), u = Math.cos(a) * s, v = Math.sin(a) * s * flat; return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)] as P2 }), color)
  }

  // ---------------------------------------------------------------- places on the wing
  /** From the body to the edge, `round` of the way round. */
  ray(round: number, from = 0, to = 1, n = 18): P2[] { return Array.from({ length: n + 1 }, (_, i) => this.wing.at(mix(from, to, i / n), round)) }
  /** Along the edge, `out` of the way out. Out may change on the way. */
  ring(out: number | ((round: number) => number), from = 0, to = 1, n = 48): P2[] { return Array.from({ length: n + 1 }, (_, i) => { const u = mix(from, to, i / n); return this.wing.at(typeof out === 'number' ? out : out(u), u) }) }
  /** Which way is out, at a spot. */
  way(out: number, round: number): number { const a = this.wing.at(out - 0.03, round), b = this.wing.at(Math.min(1, out + 0.03), round); return Math.atan2(b[1] - a[1], b[0] - a[0]) }

  // ---------------------------------------------------------------- the painting, in the order it is done
  /** One flat colour, a little over the edge. */
  ground(color: string): void {
    const g = this.g, b = this.wing.border
    g.fillStyle = g.strokeStyle = color; g.lineWidth = 0.14; g.lineJoin = 'round'
    g.beginPath(); b.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke()
  }
  /** Broad strokes that run from the body to the edge, in a colour close to the ground. */
  sweep(color: string, n: number, from = 0.2, to = 0.95, wide = 0.09): void {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.2 + this.r() * 0.6) / n, a = from + this.r() * 0.18, b = to - this.r() * 0.3
      // every stroke is two or three hairs of the brush that don't stop at the same place
      for (const k of [-1, 0, 1]) this.ink(this.ray(clamp(u + k * 0.014, 0.02, 0.98), a + this.r() * 0.05, b + this.r() * 0.08), wide * (0.5 + this.r() * 0.3), color, { butt: true })
    }
  }
  /** Everything between two lines that follow the edge. `wave` makes them swing, `teeth` how often. */
  band(from: number, to: number, color: string, o: { wave?: number; teeth?: number; a?: number; b?: number; drift?: number; seed?: number } = {}): void {
    const { wave = 0, teeth = 6, a = 0, b = 1, drift = 0, seed = 0 } = o
    const s = (base: number, k: number) => (u: number): number => clamp(base + drift * (u - 0.5) + wave * (Math.abs(Math.sin(u * teeth * Math.PI)) - 0.5) + 0.012 * this.round(u * 7 + k + seed), 0, 1.06)
    this.fill([...this.ring(s(from, 0), a, b, 90), ...this.ring(s(to, 3), a, b, 90).reverse()], color)
  }
  /** One thin line that follows the edge. */
  line(out: number, width: number, color: string, o: { wave?: number; teeth?: number; a?: number; b?: number; drift?: number; broken?: number } = {}): void {
    const { wave = 0, teeth = 6, a = 0.02, b = 0.98, drift = 0, broken = 0 } = o
    const l = this.ring(u => clamp(out + drift * (u - 0.5) + wave * (Math.abs(Math.sin(u * teeth * Math.PI)) - 0.5) + 0.010 * this.round(u * 7 + out * 9), 0, 1.02), a, b, 90)
    if (broken) this.dry(l, width, color, broken); else this.ink(l, width, color)
  }
  /** The veins, as a real moth has them: one long loop from the body, and fingers from its end to the edge. */
  veins(color: string, width = 0.012, o: { loop?: number; rays?: number[]; broken?: number } = {}): void {
    const { loop = 0.52, rays = [0.1, 0.22, 0.34, 0.47, 0.6, 0.74, 0.88], broken = 0.12 } = o
    const top = through([this.wing.at(0.04, 0.4), this.wing.at(loop * 0.5, 0.2), this.wing.at(loop, 0.26)], 16), low = through([this.wing.at(0.04, 0.5), this.wing.at(loop * 0.5, 0.52), this.wing.at(loop * 0.96, 0.56)], 16)
    this.dry(top, width, color, broken * 0.5); this.dry(low, width, color, broken * 0.5)
    this.ink(through([this.wing.at(loop, 0.26), this.wing.at(loop * 0.93, 0.4), this.wing.at(loop * 0.96, 0.56)], 10), width * 0.8, color)
    for (const u of rays) {
      const start = clamp(mix(0.27, 0.55, (u - 0.1) / 0.6), 0.27, 0.55), far = u > 0.8 ? 0.06 : loop
      this.dry(through([this.wing.at(far * 0.99, u > 0.8 ? 0.6 : start), this.wing.at(mix(far, 1, 0.45), mix(start, u, 0.7)), this.wing.at(0.985, u)], 16), width * 0.85, color, broken)
    }
  }
  /** The places between two veins at the edge, where moths wear their dots and moons. */
  static BETWEEN = [0.05, 0.16, 0.28, 0.405, 0.535, 0.67, 0.81, 0.94]
  /** One spot in every place between two veins. */
  row(out: number, at: number[], paint: (x: number, y: number, way: number, i: number) => void): void {
    at.forEach((u, i) => { const [x, y] = this.wing.at(out, u); paint(x, y, this.way(out, u), i) })
  }
  /** A small moon with its back to the edge. */
  moon(x: number, y: number, size: number, way: number, color: string, thick = 0.5): void {
    const arc = (k: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = way - 1.25 + (2.5 * i) / n; return [x + Math.cos(a) * size * k - Math.cos(way) * size * 0.35, y + Math.sin(a) * size * k - Math.sin(way) * size * 0.35] as P2 })
    const inner = arc(1 - thick, 12).map((p, i) => { const t = Math.sin((i / 12) * Math.PI), o = arc(1, 12)[i]!; return mix2(o, p, t) })
    this.fill([...arc(1, 12), ...inner.reverse()], color)
  }
  /** An eye: rings from the outside in, each a little off the middle, and one glint. */
  eye(x: number, y: number, size: number, rings: string[], o: { turn?: number; flat?: number; glint?: string } = {}): void {
    const { turn = 0.4, flat = 0.9, glint = '#fff6df' } = o
    rings.forEach((c, i) => { const k = 1 - i / rings.length * 0.92, off = size * 0.05 * i; this.dot(x + Math.cos(turn) * off, y + Math.sin(turn) * off, size * k, c, flat, turn) })
    if (glint) this.moon(x - size * 0.10, y + size * 0.16, size * 0.36, 2.2, glint, 0.62)
  }
  /** An eye that is shut: a lid, its fold and a few lashes. */
  lid(x: number, y: number, size: number, skin: string, fold: string, line: string, turn = 0): void {
    const at = (u: number, v: number): P2 => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * size, y + (u * Math.sin(turn) + v * Math.cos(turn)) * size]
    const curve = (k: number): P2[] => Array.from({ length: 17 }, (_, i) => { const u = -1 + i / 8; return at(u, k * (1 - u * u)) })
    this.dot(x, y, size, fold, 0.8, turn); this.fill([...curve(0.66), ...curve(-0.40).reverse()], skin)
    this.ink(curve(0.34), size * 0.10, fold); this.ink(curve(-0.42), size * 0.20, line)
    for (const u of [-0.72, -0.38, 0, 0.38, 0.72]) this.ink([at(u, -0.42 * (1 - u * u)), at(u * 1.14, -0.42 * (1 - u * u) - 0.16), at(u * 1.36, -0.42 * (1 - u * u) - 0.36)], size * 0.11, line)
  }
  /** Signs of code, brushed on. `size` is how tall they are, `turn` which way they lean. */
  write(text: string, x: number, y: number, size: number, color: string, o: { turn?: number; bold?: number } = {}): void {
    const { turn = 0, bold = 0.17 } = o, wide = (c: string): number => (SIGNS[c] ? Math.max(...SIGNS[c]!.flat().map(p => p[0])) : 0.24) + 0.2
    const all = [...text].reduce((a, c) => a + (c === ' ' ? 0.4 : wide(c)), -0.2)
    let left = -all / 2
    for (const c of text) {
      if (c === ' ') { left += 0.4; continue }
      const at = ([u, v]: P2): P2 => { const a = (left + u) * size, b = (v - 0.5) * size; return [x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn)] }
      if (c === ',' || c === ';') this.comma(...at([0.16, 0.16]), size * 0.3, color, turn)
      for (const s of SIGNS[c] ?? []) this.ink(through(s.map(at), 26), size * bold, color, { butt: true })
      for (const [u, v, k] of DOTS[c] ?? []) this.dot(...at([u, v]), size * k * (bold / 0.17), color, 1)
      left += wide(c)
    }
  }
  /** The mark Comma has his name from: a full round dot, and a tail that turns once. */
  comma(x: number, y: number, size: number, color: string, turn = 0): void {
    const at = (u: number, v: number): P2 => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * size, y + (u * Math.sin(turn) + v * Math.cos(turn)) * size]
    const head = Array.from({ length: 15 }, (_, i) => { const a = -0.55 + (i / 14) * (TAU * 0.74); return at(Math.cos(a) * 0.5, Math.sin(a) * 0.5) })
    const tail = through([at(-0.36, -0.36), at(-0.06, -0.50), at(0.02, -0.84), at(-0.44, -1.24)], 10), back = through([at(-0.44, -1.24), at(0.30, -0.98), at(0.52, -0.46), at(0.43, -0.26)], 14)
    this.fill([...head, ...tail, ...back.slice(1)], color)
  }
  /** Short strokes across the edge, two colours taking turns, like the fringe on a shawl. */
  fringe(a: string, b: string, n = 30, long = 0.07): void {
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; this.ink(this.ray(u, 1 - long * (0.75 + 0.5 * this.r()), 1.03, 4), (1.5 / n) * 0.62, Math.floor(i / 2) % 2 ? a : b, { butt: true }) }
  }
  /** The front edge, worn and lighter, with gaps where nobody touched it. */
  worn(color: string, width = 0.022, from = 0.12, to = 0.97): void {
    this.dry(this.ray(0.035, from, to, 40), width, color, 0.16)
  }
  /** The dark hairy corner where the wing grows out of the body. */
  root(color: string, reach = 0.3, n = 11): void {
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; this.ink(this.ray(u, 0, reach * (0.55 + 0.6 * this.r()), 8), 0.05, color) }
  }
}
