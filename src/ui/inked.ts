/**
 * What the page has laid out on a sheet of paper, letter by letter, so that the world can write it there with a brush (world/hung.ts). The page keeps the real words,
 * the fields to type in and everything that belongs to them, but it doesn't show them: what one sees is ink on paper, and it moves with the paper.
 */
import type { Letter, Stroke } from '../world/spell'

/** the ink of everything that is written on paper */
export const INK = 0x20122e

let pen: CanvasRenderingContext2D | null = null, foot = 0.25, head = 0.95
/** a pen that measures. foot and head: how far a line of the font reaches under and over the feet of its letters, in sizes of the font */
const measure = (font: string): CanvasRenderingContext2D => {
  if (!pen) { pen = document.createElement('canvas').getContext('2d')!; pen.font = '700 100px "Unlit Voice"'; const m = pen.measureText('x'); foot = m.fontBoundingBoxDescent / 100; head = m.fontBoundingBoxAscent / 100 }
  pen.font = font; return pen
}

/** Every letter of what's written in here. box: the sheet on the page, m: dots of the page in one of its metres. */
export function inked(root: Element, box: DOMRect, m: number, dim = 1): Letter[] {
  const out: Letter[] = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange(); measure('700 20px "Unlit Voice"')
  for (let t; (t = walk.nextNode() as Text | null); ) {
    const size = parseFloat(getComputedStyle(t.parentElement!).fontSize); let i = 0
    for (const ch of t.data) {
      range.setStart(t, i); range.setEnd(t, (i += ch.length)); if (!ch.trim()) continue
      const r = range.getBoundingClientRect(); if (r.width) out.push({ ch, x: (r.left - box.left) / m, wide: r.width / m, y: (r.bottom - foot * size - box.top) / m, z: 0, size: size / m, ink: INK, dim, face: 'voice' })
    }
  }
  return out
}

/** What somebody has typed into a field, or its example as long as it's empty, where the cursor stands, and the line it's written on. */
export function typed(el: HTMLInputElement, box: DOMRect, m: number, here: boolean): { letters: Letter[]; line: Stroke; cursor: Stroke; from: number } {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), size = parseFloat(s.fontSize), c = measure(`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`), n = (v: string): number => parseFloat(v) || 0
  const text = el.value || el.placeholder, left = r.left + n(s.paddingLeft) - el.scrollLeft, base = (r.top + n(s.paddingTop) + r.bottom - n(s.paddingBottom)) / 2 + ((head - foot) / 2) * size, end = r.right - n(s.paddingRight)
  const letters: Letter[] = []; let i = 0
  for (const ch of text) { const a = c.measureText(text.slice(0, i)).width, b = c.measureText(text.slice(0, (i += ch.length))).width; if (ch.trim() && left + b <= end + 1 && left + a >= r.left - 1) letters.push({ ch, x: (left + a - box.left) / m, wide: (b - a) / m, y: (base - box.top) / m, z: 0, size: size / m, ink: INK, dim: el.value ? 1 : 0.34, face: 'voice' }) }
  const at = left + c.measureText(el.value.slice(0, el.selectionEnd ?? el.value.length)).width + size * 0.05, y = (r.bottom - box.top) / m
  return { letters, from: (r.left - box.left) / m, line: { x0: (r.left - box.left) / m, y0: y, x1: (r.right - box.left) / m, y1: y, thick: here ? 0.062 : 0.036, ink: INK, dim: here ? 1 : 0.72 }, cursor: { x0: (at - box.left) / m, y0: (base - 0.8 * size - box.top) / m, x1: (at - box.left) / m, y1: (base + 0.14 * size - box.top) / m, thick: 0.05, ink: 0x8a2f14, dim: 1 } }
}
