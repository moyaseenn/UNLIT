/**
 * Two pictures a moth is made from, both painted by code when it is first needed.
 * The wing sheet has the colours of its wings, and beside it how far every spot
 * is from the edge, so wings are cut out and outlined cleanly at any size.
 * The fur sheet holds a few strips of fur that all moths share.
 */
import { CanvasTexture, DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RGBAFormat, RepeatWrapping, UnsignedByteType, type Texture } from 'three'
import { WingBrush } from './brush'
import { dice, mix, mix2, through, type P2 } from './curve'
import type { Kind } from './kinds'
import { wingsOf, type Side, type Wing } from './wings'

/** How far from the edge the distances go, in wing units. */
export const REACH = 0.11
const ROOM = 0.05

/** Where one wing lies on its sheet. */
interface Place { x: number; y: number; k: number; left: number; top: number }
export interface WingSheet {
  wings: Record<Side, Wing>
  colour: Texture; edge: Texture
  /** a spot on the wing (seen from above, or from below) to a spot on the sheet */
  uv: (side: Side, p: P2, under?: boolean) => P2
  canvas: HTMLCanvasElement
  /** paint something on top, once the sheet exists: a program, a hole */
  touch: (side: Side, paint: (b: WingBrush) => void, under?: boolean) => void
}

const canvasOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] }
const trace = (g: CanvasRenderingContext2D, pts: P2[]): void => { pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath() }

export function wingSheet(kind: Kind, size = 512, seed = 5): WingSheet {
  const wings = wingsOf(kind.cut), rows = kind.under ? 2 : 1
  const [canvas, g] = canvasOf(size * 2, size * rows), [far, d] = canvasOf(size, (size * rows) / 2)
  const place = (side: Side, under: boolean): Place => {
    const b = wings[side].border, xs = b.map(p => p[0]), ys = b.map(p => p[1]), x0 = Math.min(...xs) - ROOM, x1 = Math.max(...xs) + ROOM, y0 = Math.min(...ys) - ROOM, y1 = Math.max(...ys) + ROOM
    const k = Math.min(size / (x1 - x0), size / (y1 - y0))
    return { x: x0, y: y1, k, left: side === 'fore' ? 0 : size, top: under ? size : 0 }
  }
  const on = (g: CanvasRenderingContext2D, p: Place, scale: number, paint: () => void): void => {
    g.save(); g.scale(scale, scale); g.beginPath(); g.rect(p.left, p.top, size, size); g.clip()
    g.translate(p.left, p.top); g.scale(p.k, -p.k); g.translate(-p.x, -p.y); paint(); g.restore()
  }
  d.fillStyle = '#000'; d.fillRect(0, 0, far.width, far.height)
  for (const under of rows > 1 ? [false, true] : [false]) for (const side of ['fore', 'hind'] as const) {
    const p = place(side, under), w = wings[side], paint = under ? kind.under![side] : kind[side], holes = kind.holes?.[side] ?? []
    on(g, p, 1, () => paint(new WingBrush(g, w, seed + (side === 'hind' ? 50 : 0) + (under ? 7 : 0))))
    // distances: ever thinner lines round the edge, first outside, then inside
    on(d, p, 0.5, () => {
      const N = 40, grey = (v: number): string => { const x = Math.round(v * 255); return `rgb(${x} ${x} ${x})` }
      const path = (): void => { d.beginPath(); trace(d, w.border); for (const h of holes) trace(d, h) }
      d.lineJoin = d.lineCap = 'round'
      for (let i = 0; i < N; i++) { d.strokeStyle = grey((0.5 * (i + 1)) / N); d.lineWidth = 2 * REACH * (1 - i / N); path(); d.stroke() }
      path(); d.clip('evenodd'); d.fillStyle = '#fff'; path(); d.fill('evenodd')
      for (let i = 0; i < N; i++) { d.strokeStyle = grey(1 - (0.5 * (i + 1)) / N); d.lineWidth = 2 * REACH * (1 - i / N); path(); d.stroke() }
    })
  }
  const texture = (c: HTMLCanvasElement): CanvasTexture => { const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.flipY = false; return t }
  const colour = texture(canvas), edge = texture(far)
  return {
    wings, colour, edge, canvas,
    uv: (side, [x, y], under = false) => { const p = place(side, under && rows > 1); return [(p.left + (x - p.x) * p.k) / (size * 2), (p.top + (p.y - y) * p.k) / (size * rows)] },
    touch: (side, paint, under = false) => { on(g, place(side, under), 1, () => paint(new WingBrush(g, wings[side], seed))); colour.needsUpdate = true },
  }
}

/** The strips of fur. Red is how light the hair is, green where a thin line runs, blue how far it is to the tips. */
export const STRIP = { long: 0, short: 1, comb: 2, wisp: 3 } as const
/** how many clumps of hair there are on one length of each strip */
export const TUFTS = [6, 9, 16, 5] as const

interface Blade { left: P2[]; right: P2[]; foot: number; wide: number; tip: P2; light: number }
let shared: DataArrayTexture | null = null
export function furSheet(): DataArrayTexture {
  if (shared) return shared
  const W = 512, H = 128, all = new Uint8Array(W * H * 4 * TUFTS.length)
  TUFTS.forEach((n, layer) => {
    const [, tone] = canvasOf(W, H), [, far] = canvasOf(W, H), r = dice(layer * 13 + 5), step = W / n, comb = layer === STRIP.comb
    /** one pointed lock of hair: its foot, how wide and how long it is, and how far its tip leans over */
    const blade = (foot: number, wide: number, long: number, lean: number, curl: number): Blade => {
      const y = (v: number): number => v * H * long, tip: P2 = [foot + lean, y(1)], w = wide / 2
      return { foot, wide, tip, light: r(), left: through([[foot - w, -6], [foot - w * 1.05 + lean * 0.05, y(0.35)], [foot - w * 0.62 + lean * (0.42 - curl), y(0.72)], tip], 16), right: through([tip, [foot + w * 0.55 + lean * (0.55 - curl), y(0.70)], [foot + w * 1.05 + lean * 0.08, y(0.32)], [foot + w, -6]], 16) }
    }
    const locks: Blade[] = []
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * step, way = (r() - 0.42) * step * 0.7
      if (comb) { locks.push(blade(x, step * 0.62, 0.86, step * 0.9, 0)); continue }
      // a clump: two or three short locks behind, a long one in front
      locks.push(blade(x - step * 0.34, step * 0.62, mix(0.44, 0.60, r()), way - step * 0.16, 0.1), blade(x + step * 0.36, step * 0.60, mix(0.46, 0.62, r()), way + step * 0.24, 0.1))
      if (layer === STRIP.wisp) locks.push(blade(x + step * 0.1, step * 0.4, 0.70, way + step * 0.5, 0.2))
      locks.push(blade(x, step * 0.70, mix(0.68, 0.80, r()), way, 0.14))
    }
    const each = (g: CanvasRenderingContext2D, f: (b: Blade) => void): void => { for (const shift of [-W, 0, W]) { g.save(); g.translate(shift, 0); locks.forEach(f); g.restore() } }
    const path = (g: CanvasRenderingContext2D, b: Blade): void => { g.beginPath(); trace(g, [...b.left, ...b.right.slice(1)]) }
    far.fillStyle = '#000'; far.fillRect(0, 0, W, H); far.lineJoin = 'round'
    const reach = comb ? 10 : 26, N = 26
    for (let i = 0; i < N; i++) { const v = Math.round((127 * (i + 1)) / N); far.strokeStyle = `rgb(${v} ${v} ${v})`; far.lineWidth = 2 * reach * (1 - i / N); each(far, b => { path(far, b); far.stroke() }) }
    far.fillStyle = '#fff'; each(far, b => { path(far, b); far.fill() })

    tone.fillStyle = 'rgb(70 0 0)'; tone.fillRect(0, 0, W, H); tone.lineCap = tone.lineJoin = 'round'
    const stroke = (pts: P2[], w: number, style: string): void => { tone.strokeStyle = style; tone.lineWidth = w; tone.beginPath(); pts.forEach(([x, y], i) => tone[i ? 'lineTo' : 'moveTo'](x, y)); tone.stroke() }
    each(tone, b => {
      path(tone, b); tone.fillStyle = `rgb(${b.light > 0.6 ? 168 : b.light < 0.25 ? 104 : 132} 0 0)`; tone.fill()
      if (comb) return
      // a hair between the two sides of a lock, a share `u` of the way across
      const hair = (u: number, a: number, z: number): P2[] => Array.from({ length: 9 }, (_, i) => { const t = mix(a, z, i / 8) * 16, k = Math.min(15, Math.floor(t)), l = mix2(b.left[k]!, b.left[k + 1]!, t - k), q = mix2(b.right[16 - k]!, b.right[15 - k]!, t - k); return mix2(l, q, u) })
      stroke(hair(0.30, 0.30, 0.92), step * 0.085, 'rgb(212 0 0)'); stroke(hair(0.74, 0.05, 0.66), step * 0.10, 'rgb(70 0 0)')
      stroke(hair(0.52, 0.14, 0.52 + b.light * 0.3), step * 0.030, 'rgb(84 190 0)')
      stroke(b.right.slice(0, 12), step * 0.045, 'rgb(84 255 0)'); stroke(b.left.slice(9, 17), step * 0.030, 'rgb(120 220 0)')
    })
    const a = tone.getImageData(0, 0, W, H).data, d = far.getImageData(0, 0, W, H).data
    for (let i = 0; i < W * H; i++) all.set([a[i * 4]!, a[i * 4 + 1]!, d[i * 4]!, 255], (layer * W * H + i) * 4)
  })
  const t = new DataArrayTexture(all, W, H, TUFTS.length)
  t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  return (shared = t)
}
