/**
 * How a postcard from the town is painted (game/postcard.ts sends it).
 *
 * Like the old ones from the 1930s: a cream border, the name of the place in big letters with a side to them, "Greetings from" in handwriting before it, a small line that
 * says what you see, and a grain like cloth over everything (docs/research/real/saves.md). As long as a real one is, 5.5 to 3.5.
 *
 * Whoever lit the house is running on by then, so it's painted a few strokes at a time and no picture of the game comes late because of it.
 */
import type { IslandId } from '../content/town'
import { bites } from '../play/friends'
import { NAMES } from '../world/chart'

const INK = '#120a2a', W = 1200, H = 764, EDGE = 30, LOW = 98
interface Paint { base: string; strokes: string[] }
const CREAM: Paint = { base: '#f3e2b9', strokes: ['#fbf0d0', '#e9d09a', '#f7e8c2', '#dfc183'] }, WOOD: Paint = { base: '#a8693a', strokes: ['#c08048', '#8b5230', '#b3733f', '#7a4527'] }

type Brush = CanvasRenderingContext2D
const canvas = (w: number, h: number): [HTMLCanvasElement, Brush] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] }
const file = (c: HTMLCanvasElement, q: number): Promise<Blob> => new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('no picture came out of the canvas'))), 'image/webp', q))
/** the same numbers every time */
function dice(seed: number): () => number { let a = seed; return () => { a = (a * 16807) % 2147483647; return a / 2147483647 } }

/** Broad strokes from left to right, every one of them many bristles that run dry. */
async function strokes(x: Brush, w: number, h: number, paint: Paint, seed: number, n: number): Promise<void> {
  const r = dice(seed), pause = bites(3); x.fillStyle = paint.base; x.fillRect(0, 0, w, h); x.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    await pause()
    const at = r() * (w + 200) - 160, y = r() * h, long = 130 + r() * 330, fat = 8 + r() * 20, bow = (r() - 0.5) * 14, lean = (r() - 0.5) * 9, hairs = Math.round(fat / 1.6)
    x.strokeStyle = paint.strokes[Math.floor(r() * paint.strokes.length)]!
    for (let k = 0; k < hairs; k++) {
      const off = (k / Math.max(1, hairs - 1) - 0.5) * fat, dry = 0.55 + 0.45 * r()
      x.globalAlpha = 0.1 + 0.22 * r(); x.lineWidth = 0.9 + r() * 1.6; x.beginPath(); x.moveTo(at + r() * 14, y + off); x.quadraticCurveTo(at + (long * dry) / 2, y + off + bow, at + long * dry, y + off + lean); x.stroke()
    }
  }
  x.globalAlpha = 1
}
/** A line drawn by hand: never quite straight, and never the same width. */
function outline(x: Brush, x0: number, y0: number, x1: number, y1: number, fat: number, r: () => number): void {
  const p = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]) => [a! + (r() - 0.5) * 3, b! + (r() - 0.5) * 3] as const); x.strokeStyle = INK; x.lineCap = 'round'
  for (let i = 0; i < 4; i++) { const [a, b] = p[i]!, [c, d] = p[(i + 1) % 4]!; for (const k of [0, 0.7]) { x.lineWidth = fat * (0.8 + r() * 0.35); x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + (r() - 0.5) * 3 + k, (b + d) / 2 + (r() - 0.5) * 3 + k, c, d); x.stroke() } }
}
/** Letters as thick as wood: a dark side to the lower right, a face painted from light to dark, and ink around both. */
function letters(x: Brush, text: string, size: number, at: number, base: number, deep: number, light: string, dark: string, side: string): number {
  const type = `${size}px "Unlit Sign"`, [c, y] = canvas(1, 1), foot = size * 1.1; y.font = type
  const wide = Math.ceil(y.measureText(text).width); c.width = wide + 40; c.height = Math.ceil(size * 1.5)
  const g = y.createLinearGradient(0, foot - size * 0.75, 0, foot); g.addColorStop(0, light); g.addColorStop(1, dark); y.font = type; y.fillStyle = g; y.fillText(text, 20, foot)
  y.globalCompositeOperation = 'source-atop'; y.lineCap = 'round'; const r = dice(size)
  for (let i = 0; i < 90; i++) { const a = r() * c.width, b = r() * c.height, l = 20 + r() * 60; y.globalAlpha = 0.1 + r() * 0.16; y.strokeStyle = r() < 0.5 ? '#fff6d2' : side; y.lineWidth = 1 + r() * 2.4; y.beginPath(); y.moveTo(a, b); y.quadraticCurveTo(a + l / 2, b + (r() - 0.5) * 6, a + l, b + (r() - 0.5) * 5); y.stroke() }
  x.save(); x.font = type; x.lineJoin = 'round'
  x.strokeStyle = INK; x.lineWidth = size * 0.09; for (let k = deep; k >= 0; k -= 2) x.strokeText(text, at + k * 0.75, base + k * 0.7)
  x.fillStyle = side; for (let k = deep; k > 0; k--) x.fillText(text, at + k * 0.75, base + k * 0.7)
  x.strokeStyle = INK; x.lineWidth = size * 0.035; x.strokeText(text, at, base); x.drawImage(c, at - 20, base - foot); x.restore()
  return wide
}
/** Fine threads both ways, each with a light side and a dark one. */
function cloth(x: Brush, w: number, h: number): void {
  const [c, y] = canvas(4, 4); y.fillStyle = '#fff'; y.fillRect(0, 0, 4, 1); y.fillRect(0, 0, 1, 4); y.fillStyle = INK; y.fillRect(0, 2, 4, 1); y.fillRect(2, 0, 1, 4)
  x.save(); x.globalAlpha = 0.045; x.fillStyle = x.createPattern(c, 'repeat')!; x.fillRect(0, 0, w, h); x.restore()
}

/** The front of the card. what, when: two short lines about what's to be seen. */
export async function front(photo: CanvasImageSource & { width: number; height: number }, island: IslandId, what: string, when: string): Promise<Blob> {
  await Promise.all(['100px "Unlit Sign"', '40px "Unlit Hand"'].map(f => document.fonts.load(f)))
  const [c, x] = canvas(W, H), r = dice(71), w = W - 2 * EDGE, h = H - EDGE - LOW, k = Math.max(w / photo.width, h / photo.height), name = NAMES.find(([id]) => id === island)?.[1] ?? 'UNLIT', dusk = '#3a1d3f'
  const next = (): Promise<void> => new Promise(go => setTimeout(go))
  await strokes(x, W, H, CREAM, 23, 210)
  // hands have held it: the paper is darker towards its edges
  const old = x.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.62); old.addColorStop(0, '#a5682f00'); old.addColorStop(1, '#8f531f70'); x.fillStyle = old; x.fillRect(0, 0, W, H)
  x.save(); x.beginPath(); x.rect(EDGE, EDGE, w, h); x.clip(); x.drawImage(photo, EDGE + (w - photo.width * k) / 2, EDGE + (h - photo.height * k) / 2, photo.width * k, photo.height * k); x.restore()
  outline(x, EDGE, EDGE, W - EDGE, EDGE + h, 5, r); await next()
  const base = H - 30, left = EDGE + 12
  x.fillStyle = dusk; x.font = '46px "Unlit Hand"'; const greeting = x.measureText('Greetings from').width; x.save(); x.translate(left, base - 6); x.rotate(-0.055); x.fillText('Greetings from', 0, 0); x.restore()
  const wide = letters(x, name, 146, left + greeting + 24, base + 2, 11, '#ffe9a0', '#ec8f2e', '#8e2f2b'); await next()
  x.font = '34px "Unlit Hand"'; const room = W - EDGE - 8 - (left + greeting + 24 + wide + 34), small = Math.min(1, room / Math.max(x.measureText(what).width, x.measureText(when).width))
  x.fillStyle = dusk; x.font = `${Math.round(34 * small)}px "Unlit Hand"`; x.textAlign = 'right'; x.fillText(what, W - EDGE - 6, base - 34); x.fillText(when, W - EDGE - 6, base + 6)
  cloth(x, W, H)
  // corners go first when a card travels
  x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.roundRect(2, 2, W - 4, H - 4, [15, 10, 17, 12]); x.fill()
  return file(c, 0.84)
}

/** The board with words on it that somebody presses. */
export async function plank(text: string): Promise<Blob> {
  await document.fonts.load('60px "Unlit Sign"')
  const type = '56px "Unlit Sign"', [, m] = canvas(1, 1); m.font = type; const w = Math.ceil(m.measureText(text).width) + 150, h = 128, [c, x] = canvas(w, h + 12), r = dice(37)
  x.save(); x.beginPath(); x.roundRect(8, 8, w - 16, h - 14, 9); x.clip(); await strokes(x, w, h, WOOD, 5, 120)
  // lamplight from above, and the shade it leaves below
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd88a66'); g.addColorStop(0.28, '#ffd88a00'); g.addColorStop(0.7, '#2a154000'); g.addColorStop(1, '#2a154099'); x.fillStyle = g; x.fillRect(0, 0, w, h)
  x.strokeStyle = '#5a321c'; x.lineWidth = 2; x.globalAlpha = 0.5; for (const y of [h * 0.37, h * 0.68]) { x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y - 5, w * 0.6, y + 6, w, y - 2); x.stroke() }
  x.restore(); outline(x, 9, 9, w - 9, h - 7, 6.5, r)
  for (const a of [34, w - 34]) { x.fillStyle = INK; x.beginPath(); x.arc(a, h / 2 + 1, 8, 0, 7); x.fill(); x.fillStyle = '#c9b6a0'; x.beginPath(); x.arc(a - 1, h / 2 - 1, 5, 0, 7); x.fill() }
  x.font = type; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = 9; x.strokeText(text, 75, h / 2 + 19); x.fillStyle = '#fdf0d2'; x.fillText(text, 75, h / 2 + 19)
  return file(c, 0.86)
}
