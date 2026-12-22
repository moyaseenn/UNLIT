/**
 * What the things in the picture are made of. views.ts says "a stone with a 7 on it" and where it stands, in the picture's own dots. In the street
 * it's built of the same wood, stone, rope and paper as the sign (world/shelf.ts). Here is the flat drawing of it, for the workshop page, where there is no street.
 *
 * Both ask `written` where the letters go, so a number sits in the same spot of its stone in both. The gap round it is the sign painter's: at least
 * one letter on both sides, a tenth of the height over and under it (docs/research/real/pictures-of-data.md).
 */
import { body, INK, text, TINT, type Tint } from './lantern'

/** 0 dark, 1 glowing, 2 burning. */
export type Glow = 0 | 1 | 2
/** One piece of a thing. x and y are its middle, seen from the spot where the thing is, y goes down. */
export interface Bit {
  /**
   * lamp: a paper lantern. tag: a wooden name plate, with a tip when it points at something. stone, card, loaf, crate: stand on 0. sliver: a stave without a number.
   * gap: an empty place. shelf: its top is y. rail: an iron rod. house: with one big window. room: a house without a front, for what's in it. tile, block: floor and wall.
   * frame: round the place where somebody is. disc: a number on a round plate. ring: iron, on the wall. nail: what a lantern hangs on. say: only the letters.
   */
  is: 'lamp' | 'tag' | 'stone' | 'card' | 'sliver' | 'loaf' | 'crate' | 'gap' | 'shelf' | 'rail' | 'house' | 'room' | 'tile' | 'block' | 'frame' | 'disc' | 'ring' | 'nail' | 'say'
  x: number; y: number; w: number; h: number
  say?: string
  /** how high its letters are, in dots of the picture */
  size?: number
  /** name, mark, gold, mint, warm: what a tag stands for. 0 to 3: which one of a few woods */
  look?: string
  glow?: Glow
  /** the program is here right now */
  here?: boolean
  /** out of the question */
  dim?: boolean
  seed?: number
  /** degrees */
  turn?: number
  tip?: 'up' | 'left'
  /** painted on the front of a shelf, and not on the planks behind it */
  front?: boolean
  /** painted letters that are being wiped off */
  off?: boolean
}

export const wide = (s: string, size = 13): number => s.length * size * 0.6
export const seedOf = (s: string): number => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

// ---- how to ask for them ----

export function lamp(s: string, glow: Glow = 2, here = false, x = 0, y = 0): Bit {
  const size = s.length <= 2 ? 15.5 : 12.5
  return { is: 'lamp', x, y, w: Math.max(29, wide(s, size) + 15), h: 27, say: s, size, glow, here }
}
export const tagWide = (name: string): number => wide(name, 11) + 13
export const tag = (name: string, look = 'name', x = 0, y = 0, turn = -1.6): Bit => ({ is: 'tag', x, y, w: tagWide(name), h: 16.5, say: name, size: 11, look, turn })
/** A name that points at a place over it. */
export const pointer = (name: string, look = 'mark'): Bit => ({ ...tag(name, look, 0, 0, 0), tip: 'up' })
export const stone = (s: string, w: number, h: number, seed: number): Bit => ({ is: 'stone', x: 0, y: -h / 2, w, h, say: s, size: Math.min(15, (w - 8) / Math.max(1, s.length * 0.6)), seed })
export const card = (s: string, w: number, seed: number, look = 'name'): Bit => ({ is: 'card', x: 0, y: -12.7, w, h: 25.4, say: s, size: s.length <= 2 ? 15 : 12, seed, look, turn: ((seed % 5) - 2) * 0.6 })
export const gap = (w: number): Bit => ({ is: 'gap', x: 0, y: -12.7, w, h: 25.4, say: 'None', size: Math.min(10.5, (w - 5) / 2.4) })
/** Its top is at y. If numbers come along its front it's as high as they need. */
export const shelf = (x0: number, x1: number, y: number, numbered = false): Bit => { const h = numbered ? 14.5 : 7; return { is: 'shelf', x: (x0 + x1) / 2, y: y + h / 2, w: x1 - x0, h } }
/** A number or a word on the front of that shelf, under whatever stands over it. */
export const front = (s: string): Bit => ({ is: 'say', x: 0, y: 7.25, w: wide(s, 10), h: 10, say: s, size: 10, front: true })
/** Only paint. It doesn't come from anywhere and can't be carried off: it's painted on, and wiped off. */
export const painted = (bits: readonly Bit[]): boolean => bits.every(b => b.is === 'say')
/** What is built into the board: that isn't turned round or carried about. */
export const built = (bits: readonly Bit[]): boolean => bits.some(b => b.is === 'shelf' || b.is === 'rail')
export const say = (s: string, x: number, y: number, size = 10): Bit => ({ is: 'say', x, y, w: wide(s, size), h: size, say: s, size })

// ---- the writing on them ----

export interface Written { s: string; x: number; y: number; size: number; /** light letters on something dark */ pale: boolean }
/** Where its letters stand: x is the middle of the line, y the middle of its height. */
export function written(b: Bit): Written[] {
  const pale = b.is === 'gap' || b.is === 'ring' || b.is === 'say' || ((b.is === 'lamp' || b.is === 'house') && !b.glow) || (b.is === 'tile' && !b.glow) || (b.is === 'disc' && b.look !== 'gold')
  if (!b.say || b.off) return []
  // in a house the letters stand in its window, under the roof
  return [{ s: b.say, x: b.x, y: b.is === 'house' ? b.y + ROOF / 2 - 0.5 : b.y, size: b.size ?? 12, pale }]
}
/** how high the roof of a house is, in dots */
export const ROOF = 12.5

// ---- drawn flat ----

const f = (n: number): string => String(+n.toFixed(1))
const HALF: Tint = { a: '#9a5a4c', b: '#d08f5c', c: '#f2c68c' }
const FILL: Record<string, string> = { name: '#fdf0d2', mark: '#a9d8ef', gold: '#ffd35c', mint: '#a8f0cb', warm: '#e0a878' }
const WOODS = ['#e8b27a', '#d9a0b4', '#9fc6dc', '#bfe3d2']
const box = (x0: number, y0: number, w: number, h: number, fill: string, line = 2.2): string => `<path d="M${f(x0)} ${f(y0)}h${f(w)}v${f(h)}h${f(-w)}z" fill="${fill}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>`

/** One piece as SVG. */
export function flat(b: Bit): string {
  const { w, h } = b, x0 = b.x - w / 2, y0 = b.y - h / 2, seed = b.seed ?? 0
  const words = written(b).map(q => text(q.s, q.x, q.y, q.size, q.pale ? '#f3ecff' : '#1a0f30')).join('')
  const draw = (): string => {
    switch (b.is) {
      case 'lamp': return (b.here ? `<ellipse cx="${f(b.x)}" cy="${f(b.y)}" rx="${f(w / 2 + 13)}" ry="${f(h / 2 + 13)}" fill="#ffce52" opacity=".3"/>` : '') + body(x0, y0, w, h, b.glow === 2 ? TINT.int! : b.glow ? HALF : TINT.off!, 0, 2.4)
      case 'tag': return (b.tip === 'up' ? `<path d="M${f(b.x)} ${f(y0 - 10)}l6 10h-12z" fill="${FILL[b.look!]}" stroke="${INK}" stroke-width="1.8"/>` : b.tip ? `<path d="M${f(x0 - 10)} ${f(b.y)}l10 -6v12z" fill="${FILL[b.look!]}" stroke="${INK}" stroke-width="1.8"/>` : '') + box(x0, y0, w, h, FILL[b.look!] ?? FILL.name!, 2)
      case 'stone': return box(x0, y0, w, h, '#b5a4dc', 2.4)
      case 'sliver': return box(x0, y0, w, h, '#b4a4dc', 0.7)
      case 'card': return box(x0, y0, w, h, /^\d$/.test(b.look ?? '') ? WOODS[+b.look!]! : FILL.name!)
      case 'loaf': return `<path d="M${f(x0 + 1)} ${f(y0 + h)}v${f(-h * 0.6)}q0 ${f(-h * 0.4)} ${f(Math.min(9, w / 2))} ${f(-h * 0.4)}h${f(Math.max(0, w - 2 - 2 * Math.min(9, w / 2)))}q${f(Math.min(9, w / 2))} 0 ${f(Math.min(9, w / 2))} ${f(h * 0.4)}v${f(h * 0.6)}z" fill="#e8a55a" stroke="${INK}" stroke-width="2.4"/>`
      case 'crate': return box(x0, y0, w, h, WOODS[seed % 3]!, 2.4)
      case 'gap': return box(x0, y0, w, h, '#1c1738')
      case 'shelf': return box(x0, y0, w, h, '#a8622f', 2.4)
      case 'rail': return `<path d="M${f(x0)} ${f(b.y)}h${f(w)}" stroke="${INK}" stroke-width="5"/><path d="M${f(x0)} ${f(b.y)}h${f(w)}" stroke="#8f92d6" stroke-width="2"/>`
      case 'house': return (b.here ? `<ellipse cx="${f(b.x)}" cy="${f(b.y)}" rx="${f(w / 2 + 16)}" ry="33" fill="#ffce52" opacity=".17"/>` : '') + box(x0, y0 + ROOF, w, h - ROOF, b.glow === 2 ? '#ffd35c' : b.glow ? '#c98650' : '#3a3f86', 2.4) + `<path d="M${f(x0 - 5)} ${f(y0 + ROOF)}l12 ${f(-ROOF)}h${f(w - 14)}l12 ${f(ROOF)}z" fill="${b.glow ? '#c4452f' : '#6a3a5c'}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      case 'room': return box(x0, y0 + 17, w, h - 17, b.here ? '#8a4a6a' : b.glow ? '#5a3a7c' : ['#2b2f6e', '#343a80', '#3d4490', '#484fa0'][seed % 4]!, 2.4) + `<path d="M${f(x0 - 4)} ${f(y0 + 17)}L${f(b.x)} ${f(y0)}L${f(x0 + w + 4)} ${f(y0 + 17)}z" fill="${b.glow ? '#f2674e' : '#a8443f'}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`
      case 'tile': return box(x0 + 0.5, y0 + 0.5, w - 1, h - 1, b.glow ? '#e8a13c' : '#2a2f72', 1.5)
      case 'block': return box(x0, y0 - 4, w, h + 4, '#5b4a86', 2)
      case 'frame': return `<path d="M${f(x0)} ${f(y0)}h${f(w)}v${f(h)}h${f(-w)}z" fill="none" stroke="#fdf0d2" stroke-width="3"/>`
      case 'disc': return `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(w / 2)}" fill="${b.look === 'gold' ? '#ffd35c' : '#1b1f58'}" stroke="${INK}" stroke-width="2"/>`
      case 'ring': return `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(w / 2)}" fill="#2b2f6e" stroke="#a9a4d8" stroke-width="4.2"/>`
      case 'nail': return `<path d="M${f(b.x)} ${f(b.y)}v${f(h)}" stroke="#f6e7c6" stroke-width="1.6"/><circle cx="${f(b.x)}" cy="${f(b.y)}" r="2.6" fill="#8f92d6" stroke="${INK}" stroke-width="1.4"/>`
      case 'say': return ''
    }
  }
  const all = draw() + words, turned = b.turn ? `<g transform="rotate(${f(b.turn)} ${f(b.x)} ${f(b.y)})">${all}</g>` : all
  return b.dim ? `<g opacity=".3">${turned}</g>` : turned
}
