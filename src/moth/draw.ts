/**
 * Moths, cut from paper. Every species is drawn from its `wings` alone (shape,
 * pattern, three colours and a seed), so the same moth can sit on a line of
 * code, in a window, in the Mothbook and on a balcony rail, at any size.
 *
 * The space is 120 wide and 100 high with the body in the middle. The right
 * side is drawn and the left one is its mirror, as with folded paper.
 */
import type { WingShape, Wings } from '../engine/explain/moths'

const INK = '#120a2a'

interface Cut {
  fore: string
  hind: string
  /** where the eye spots go: x, y, size on the fore wing, then on the hind wing */
  spots: [[number, number, number], [number, number, number]]
}

const CUTS: Record<WingShape, Cut> = {
  round: {
    fore: 'M3-5C7-26 22-41 38-39C53-37 57-21 49-9C42 1 26 5 15 4C8 3 4 0 3-3Z',
    hind: 'M3 1C12 4 28 3 36 11C44 19 41 33 30 37C19 40 8 27 4 14Z',
    spots: [[35, -21, 9.5], [25, 20, 7.5]],
  },
  long: {
    fore: 'M3-6C12-20 34-33 56-31C61-30 60-24 56-18C48-6 30 3 16 4C8 4 4 0 3-3Z',
    hind: 'M3 1C14 4 28 5 34 12C38 19 32 28 23 29C14 29 7 21 4 12Z',
    spots: [[41, -19, 7.5], [22, 16, 6]],
  },
  hook: {
    fore: 'M3-6C8-24 24-40 47-42C54-42 57-37 52-34C47-31 47-25 52-16C54-12 51-9 46-8C34-3 22 4 14 4C8 3 4 0 3-3Z',
    hind: 'M3 1C13 3 26 4 34 10C41 16 37 21 39 28C36 33 27 32 20 28C12 24 6 18 4 12Z',
    spots: [[34, -21, 8.5], [24, 16, 6.5]],
  },
  leaf: {
    fore: 'M3-5C9-20 24-35 50-44C52-28 48-13 36-3C28 3 18 5 12 4C7 3 4 0 3-3Z',
    hind: 'M3 1C13 1 27 3 37 10C44 15 47 23 48 33C35 36 21 33 13 25C8 20 5 13 4 9Z',
    spots: [[34, -19, 8.5], [29, 20, 7]],
  },
  fan: {
    fore: 'M3-6C5-22 14-40 27-45C31-40 36-41 40-37C43-32 48-32 50-26C50-20 55-17 54-11C44-4 24 4 14 4C8 3 4 0 3-3Z',
    hind: 'M3 1C14 2 32 0 45 3C46 9 41 11 41 17C37 20 36 26 30 27C26 32 20 32 16 34C9 28 5 18 4 10Z',
    spots: [[33, -21, 9], [25, 14, 7]],
  },
  swallow: {
    fore: 'M3-6C9-23 26-38 48-38C55-37 56-30 51-24C43-11 28 2 15 4C8 4 4 0 3-3Z',
    hind: 'M3 1C14 3 28 4 33 11C36 17 33 22 34 28C35 35 41 41 39 47C35 50 29 43 26 35C23 30 17 28 12 23C7 18 5 12 4 9Z',
    spots: [[34, -21, 8.5], [22, 14, 6.5]],
  },
}

/** A stream of numbers from 0 to 1 that is the same for the same seed. */
function dice(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const n = (x: number): string => String(+x.toFixed(1))
const ring = (x: number, y: number, r: number, fill: string, stroke = 'none', w = 0): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${n(w)}"/>`

/** What is cut into one wing. Everything is clipped to it, so it may run over the edge. */
function pattern(w: Wings, cut: Cut, roll: () => number): string {
  const [ground, mark, edge] = w.colours
  const [[fx, fy, fr], [hx, hy, hr]] = cut.spots
  let out = ''
  switch (w.pattern) {
    case 'eyes': {
      const slit = roll() > 0.5
      const eye = (x: number, y: number, r: number): string => ring(x, y, r + 2.6, INK) + ring(x, y, r + 1, edge) + ring(x, y, r * 0.78, mark) + (slit ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.2)}" ry="${n(r * 0.6)}" fill="${INK}"/>` : ring(x, y, r * 0.42, INK)) + ring(x + r * 0.26, y - r * 0.3, r * 0.16, '#fff')
      const k = 0.92 + roll() * 0.3
      out += `<path d="M0 0Q${n(fx * 0.7)} ${n(fy - 14)} 62 ${n(fy - 4)}" fill="none" stroke="${mark}" stroke-width="2.4" opacity=".6"/><path d="M0 4Q${n(hx * 0.9)} ${n(hy - 8)} 58 ${n(hy + 6)}" fill="none" stroke="${mark}" stroke-width="2" opacity=".6"/>`
      out += eye(fx, fy, fr * k) + eye(hx, hy, hr * k)
      break
    }
    case 'bands': {
      const many = 3 + Math.floor(roll() * 2)
      const lean = roll() * 6
      for (let i = 0; i < many; i++) {
        const r = 15 + i * (38 / many)
        out += `<path d="M${n(r * 0.7)} ${n(-r * 0.98 - 4)}Q${n(r * 1.22)} ${n(-r * 0.2 + lean)} ${n(r * 0.86)} ${n(r * 0.84 + 4)}" fill="none" stroke="${i % 2 ? edge : mark}" stroke-width="${n(i % 2 ? 2 : 5.4 - i * 0.7)}"/>`
      }
      break
    }
    case 'lace': {
      const gap = 6.4 + roll() * 1.6
      for (let r = 14; r < 62; r += gap) {
        const count = Math.round(r / 3.4)
        for (let i = 0; i <= count; i++) {
          const a = -1.35 + (2.7 * i) / count + ((r / gap) % 2 ? 1.35 / count : 0)
          out += ring(Math.cos(a) * r, Math.sin(a) * r, 1 + (r / 62) * 1.35, r > 44 ? edge : mark)
        }
      }
      out += `<path d="M4-4L56-34M4-2L52-12M4 2L38 14M4 5L28 34" stroke="${mark}" stroke-width="1.1" opacity=".8"/>`
      break
    }
    case 'letters': {
      const signs = ['a', '=', '"', '(', ')', ':', 'x', '+', '1', '0', '[', ']', '{', '}', '#', 'if', '*', '==', '?', ';']
      for (let i = 0; i < 26; i++) {
        const x = 10 + roll() * 46
        const y = -42 + roll() * 82
        out += `<text x="${n(x)}" y="${n(y)}" font-family="Unlit Code, monospace" font-weight="800" font-size="${n(7 + roll() * 7)}" fill="${roll() > 0.6 ? edge : mark}" transform="rotate(${n(roll() * 70 - 35)} ${n(x)} ${n(y)})">${signs[Math.floor(roll() * signs.length)]!.replace('"', '&quot;')}</text>`
      }
      break
    }
    case 'rings': {
      const x = 12 + roll() * 8
      const step = 6 + roll() * 2.4
      for (let r = 5, i = 0; r < 60; r += step, i++) out += ring(x + 6, -10, r, 'none', i % 3 === 2 ? edge : mark, i % 3 === 2 ? 1.6 : 3) + ring(x + 2, 15, r * 0.8, 'none', i % 3 === 2 ? edge : mark, i % 3 === 2 ? 1.3 : 2.2)
      break
    }
    case 'chequers': {
      const s = 7.2 + roll() * 2
      for (let i = 0; i < 10; i++)
        for (let j = -7; j < 7; j++) {
          if ((i + j) & 1) continue
          const x = i * s
          const y = j * s
          out += `<path d="M${n(x)} ${n(y)}l${n(s)} ${n(-s * 0.36)}l${n(s * 0.1)} ${n(s)}l${n(-s)} ${n(s * 0.36)}z" fill="${roll() > 0.82 ? edge : mark}"/>`
        }
      break
    }
  }
  void ground
  return out
}

let serial = 0

export interface MothOptions {
  /** 0 = wings pressed together above the back, 1 = wide open */
  open?: number
  /** the thin light rim that catches the lamp */
  rim?: boolean
}

/** The inside of an SVG, around 0,0. Wrap it in a <g transform> to place it. */
export function mothBody(w: Wings, o: MothOptions = {}): string {
  const cut = CUTS[w.shape]
  const roll = dice(w.seed + 11)
  const [ground, mark, edge] = w.colours
  const id = `moth${++serial}`
  const wing = (d: string, k: string): string => `<clipPath id="${id}${k}"><path d="${d}"/></clipPath>`
  const inside = pattern(w, cut, roll)
  const side =
    `<path d="${cut.hind}" fill="${ground}"/><g clip-path="url(#${id}h)"><path d="${cut.hind}" fill="#000" opacity=".16"/>${inside}</g><path d="${cut.hind}" fill="none" stroke="${edge}" stroke-width="5.6" clip-path="url(#${id}h)" opacity=".9"/><path d="${cut.hind}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="${cut.fore}" fill="${ground}"/><g clip-path="url(#${id}f)">${inside}</g><path d="${cut.fore}" fill="none" stroke="${edge}" stroke-width="6" clip-path="url(#${id}f)"/><path d="${cut.fore}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  const k = 0.16 + 0.84 * (o.open ?? 1)
  const combs = [0, 1, 2, 3, 4].map(i => `M${n(4 + i * 2.7)} ${n(-22 - i * 2.9)}l${n(3.6 - i * 0.3)} ${n(0.6 + i * 0.2)}`).join('')
  const feeler = `<g fill="none" stroke-linecap="round"><path d="M1.6-17C4-23 9-30 17-34${combs}" stroke="${INK}" stroke-width="4.6"/><path d="M1.6-17C4-23 9-30 17-34${combs}" stroke="${edge}" stroke-width="1.7"/></g>`
  return (
    `<defs>${wing(cut.fore, 'f')}${wing(cut.hind, 'h')}</defs>` +
    `<g class="wing r" transform="scale(${n(k * 100) + 'e-2'} 1)">${side}</g><g class="wing l" transform="scale(${'-' + n(k * 100) + 'e-2'} 1)">${side}</g>` +
    `<g>${feeler}</g><g transform="scale(-1 1)">${feeler}</g>` +
    `<path d="M0-13C6-13 7-6 6 0C6 10 4 23 0 29C-4 23-6 10-6 0C-7-6-6-13 0-13Z" fill="${mark}" stroke="${INK}" stroke-width="2.8"/>` +
    `<path d="M-5.4 6Q0 9 5.4 6M-4.8 12Q0 15 4.8 12M-3.8 18Q0 21 3.8 18" fill="none" stroke="${INK}" stroke-width="2" opacity=".75"/>` +
    `<path d="M-8-7C-8-14-4-15 0-15S8-14 8-7C8-2 4 0 0 0S-8-2-8-7Z" fill="${edge}" stroke="${INK}" stroke-width="2.8"/>` +
    `<circle cx="0" cy="-15.5" r="6.2" fill="${mark}" stroke="${INK}" stroke-width="2.8"/>` +
    `<circle cx="-3.4" cy="-16.4" r="2.5" fill="${INK}"/><circle cx="3.4" cy="-16.4" r="2.5" fill="${INK}"/><circle cx="-2.7" cy="-17.2" r=".8" fill="#fff"/><circle cx="4.1" cy="-17.2" r=".8" fill="#fff"/>`
  )
}

/** A whole picture of a moth, `size` CSS pixels wide. */
export function mothSvg(w: Wings, size = 120, o: MothOptions = {}): string {
  return `<svg class="moth" width="${n(size)}" height="${n(size * 0.86)}" viewBox="-62 -50 124 106.6" aria-hidden="true">${mothBody(w, o)}</svg>`
}
