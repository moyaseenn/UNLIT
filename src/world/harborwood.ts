/**
 * What the cut through the harbor is built of, under the sign of The Crane (harbor.ts moves it). Only shapes, so the helper beside the game draws them
 * (raise.worker.ts), the same way as the sign itself.
 *
 * Everything is measured in the units of the tide board: 0 is the water, -3 the sea floor, one crate is 2 high. The left post counts from the water, the
 * right one from the sea floor. Photos and numbers: docs/research/real/harbor-cut.md.
 */
import { cord, loaf, wood } from './fronts/tower/forms'
import { bolt, rod } from './fronts/tower/build'
import { FACE, oval } from './fronts/tower/kit'
import type { Rule } from './pieces'
import { rng, type V2, type V3 } from './pen'
import type { Put } from './prop'
import type { Face } from './signwood'

/** where the picture lies, in dots of the page: its left edge from the middle of the sign's face, and how wide and high it is. Its upper edge is the lower edge of the sign's frame */
export interface View { x: number; wide: number; high: number }
/** the lowest line of the picture, the sea floor, and the lower edge of the sign, in units. ACROSS: how many units it is wide */
export const LOW = -3.75, FLOOR = -3, TOP = 10.7, ACROSS = 17
/** how wide it is for its height */
export const SHAPE = ACROSS / (TOP - LOW)
/** the tide board, the post on the right, and the crates between them */
export const TIDE = { x0: 0, x1: 2.9 } as const, MAST = { x0: 14.35, x1: 17 } as const, PILE = { x: 8.3, wide: 4.4, high: 2 } as const
/** the yellow block over the hook: where its word stands */
export const BLOCK = { wide: 3.05, y0: 1.22, y1: 2.5 } as const
/** the board on the arm of the brass frame, from the arm up. It has the same yellow as the block, because the word on it is the same kind of word: a name of the program */
export const TAG = { x0: 10.95, x1: 14.05, y0: 0.13, y1: 1.4 } as const
/** how far each layer lies behind the face of the sign (less than 0) or in front of it, in metres */
export const DEEP = { front: 0.12, water: -0.17, hook: -0.24, ground: -0.2, crates: -0.62, wall: -1.2 } as const

// (it hangs in the shade under the sign and gets no lamp of its own, a weak computer has none left. So everything in it is painted a good bit paler than it should look)
const WET = '#2f6272 stone', DRY = '#4a5a98 stone', OLD = { wear: 0, lines: 0.25, ink: 0.8 }, NAME: Rule = ['#efb53c board', { wear: 0.3, lines: 0.15, ink: 1.6 }]
export const HARBOR: Record<string, Rule> = {
  quay: [DRY, OLD], deep: [WET, OLD], sand: ['#f0d8a0 plaster', { ink: 1 }], pebble: ['#7d7c93 stone', { ink: 0.8 }], shell: ['#e6c9b0 skin', { ink: 0.8 }], weed: ['#3f8a68 cloth', { ink: 0.8 }],
  tide: ['#f6e6c0 slate', { wear: 0.12, lines: 0.15, ink: 1.4 }], notch: ['#2b2440 plain', { ink: 0 }], sea: ['#2a63b8 plain', { ink: 0 }], pale: ['#ffefc6 plain', { ink: 0 }], pole: ['#6d4526 planks', { wear: 0.4, lines: 0.5, ink: 1.6 }], mast: ['#8a4f28 planks', { wear: 0.35, lines: 0.45, ink: 1.8 }], clasp: ['iron metal', { ink: 1.2 }], stud: ['iron metal', { ink: 0.8 }],
  crate: ['#e6b36c planks', { wear: 0.3, lines: 0.25, ink: 0.7 }], inside: ['#4a2f1c plain', { ink: 1 }], batten: ['#b0753c planks', { wear: 0.35, lines: 0.35, ink: 1.3 }],
  block: NAME, tag: NAME, claw: ['#c4cee4 metal', { wear: 0.1, ink: 1.4 }], wheel: ['iron metal', { ink: 1.2 }], fall: ['hemp rope', { ink: 1 }],
  brass: ['#f6c445 board', { wear: 0.1, lines: 0, ink: 1.5 }],
}

/** From units to metres of the sign. 0,0 of every piece is the left edge of the picture and the surface of the water. */
export const unitOf = (v: View, dots: number): number => v.high / dots / (TOP - LOW)
const pen = (f: Face): { U: number; box: (x0: number, y0: number, x1: number, y1: number) => V2[]; at: (x: number, y: number) => V2 } => {
  const U = f.view ? f.view.high / 62 / (TOP - LOW) : 0.3, at = (x: number, y: number): V2 => [x * U, y * U]
  return { U, at, box: (x0, y0, x1, y1) => [at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1)] }
}

/** The wall of the quay. */
function wall(f: Face, put: Put): void {
  const { box } = pen(f), r = rng(41), z = DEEP.wall
  // the quay: every course is one unit high, so its joints carry the marks of the tide board through the whole picture
  for (let y = FLOOR; y < TOP; y++) {
    let x = TIDE.x1 - 1.4 - r.range(0, 1.6)
    for (let i = 0; x < MAST.x0 + 0.3; i++) { const wide = Math.min(r.range(2.3, 3.9), MAST.x1 - 0.5 - x), top = Math.min(TOP + 0.4, y + 1); put(`quay${y}/${i}`, y < 0 ? 'deep' : 'quay', loaf(FACE, box(x + 0.04, y + 0.045, x + wide - 0.04, top - 0.045), z - 0.2, z + r.range(-0.03, 0.03), 0.028)); x += wide }
  }
}

/** The sea floor, with what lies on it. */
function ground(f: Face, put: Put): void {
  const { U, at } = pen(f), r = rng(47)
  const sand: V2[] = Array.from({ length: 13 }, (_, i) => { const x = TIDE.x1 - 0.3 + (i / 12) * (MAST.x0 - TIDE.x1 + 0.6); return at(x, FLOOR + (Math.abs(x - PILE.x) < PILE.wide / 2 + 0.4 ? 0 : r.range(-0.07, 0.09))) })
  put('sand', 'sand', loaf(FACE, [at(TIDE.x1 - 0.3, LOW + 0.3), at(MAST.x0 + 0.3, LOW + 0.3), ...sand.reverse()], DEEP.wall, DEEP.ground, 0.03))
  for (const [i, [x, w, h]] of ([[3.75, 0.52, 0.32], [4.35, 0.3, 0.2], [12.55, 0.42, 0.26], [13.2, 0.6, 0.36], [5.75, 0.24, 0.16]] as const).entries()) put('pebble' + i, i % 3 === 1 ? 'shell' : 'pebble', loaf(FACE, oval(x * U, (FLOOR + h * 0.7) * U, w * U, h * U, 12), -0.42, -0.24, 0.05))
  for (const [i, [x, tall, lean]] of ([[4.7, 1.7, 0.26], [5.05, 2.4, -0.18], [5.4, 1.4, 0.34], [11.5, 1.5, -0.24], [11.9, 2.1, 0.2]] as const).entries()) {
    const side = (s: number): V2[] => Array.from({ length: 6 }, (_, k) => { const t = k / 5; return at(x + lean * Math.sin(t * 2.6) + s * 0.17 * (1 - t) ** 0.6, FLOOR - 0.05 + tall * t) })
    put('weed' + i, 'weed', loaf(FACE, [...side(1), ...side(-1).reverse().slice(1)], -1.05, -1.01, 0.01))
  }
}

/** The two posts, the beam at the bottom, and iron over the frame of the sign that holds all of it. */
function posts(f: Face, put: Put): void {
  const { U, box, at } = pen(f), front = DEEP.front
  const stand = (name: string, of: string, x: number, wide: number, z1: number, d: number): void => put(name, of, wood([[x * U, (LOW + 0.05) * U, z1 - d / 2], [x * U, 3.5 * U, z1 - d / 2], [x * U, TOP * U, z1 - d / 2]], wide * U, d, [0, 0, 1], { seed: name, n: 3, edge: 0.03, crooked: 0.004, chip: 0.02 }))
  put('sill', 'pole', wood([[-0.12 * U, (LOW + 0.27) * U, front - 0.13], [ACROSS * 0.5 * U, (LOW + 0.27) * U, front - 0.13], [(ACROSS + 0.12) * U, (LOW + 0.27) * U, front - 0.13]], 0.54 * U, 0.22, [0, 0, 1], { seed: 'sill', n: 2, edge: 0.03, crooked: 0.004, chip: 0.03 }))
  stand('pole', 'pole', (TIDE.x0 + TIDE.x1) / 2, TIDE.x1 - TIDE.x0, front - 0.03, 0.2); stand('tide', 'tide', (TIDE.x0 + TIDE.x1) / 2, TIDE.x1 - TIDE.x0 - 0.34, front, 0.05); stand('mast', 'mast', (MAST.x0 + MAST.x1) / 2, MAST.x1 - MAST.x0, front, 0.22)
  // one wedge for every number, on the side of the picture. (A dash beside a number reads like a minus.)
  const wedge = (name: string, of: string, x: number, y: number, to: number): void => put(name, of, loaf(FACE, to > 0 ? [at(x, y - 0.2), at(x + 0.34, y), at(x, y + 0.2)] : [at(x, y - 0.2), at(x, y + 0.2), at(x - 0.34, y)], front - 0.01, front + 0.012, 0.004))
  for (let n = -3; n <= 9; n++) wedge('notch' + n, n ? 'notch' : 'sea', TIDE.x1 - 0.55, n, 1)
  for (let n = 0; n <= 12; n++) wedge('pale' + n, 'pale', MAST.x0 + 0.46, FLOOR + n, -1)
  for (const [i, x] of [(TIDE.x0 + TIDE.x1) / 2, MAST.x0 + 0.5].entries()) {
    put('clasp' + i, 'clasp', loaf(FACE, box(x - 0.34, TOP - 0.62, x + 0.34, TOP + 0.62), 0.12, 0.185, 0.014))
    for (const y of [-0.36, 0.36]) put(`stud${i}${y}`, 'stud', bolt([x * U, (TOP + y) * U, 0.18], [0, 0, 1], 0.13 * U))
  }
}

/** One crate, loaded and heavy: two boards in a frame of four with a brace across them, so one sees where it ends and the next one begins. 0,0,0 is the middle of its lower front edge. */
function crate(f: Face, put: Put): void {
  const { U, box } = pen(f), w = PILE.wide / 2, h = PILE.high, rim = 0.4, inner = h - 2 * rim
  put('inside', 'inside', loaf(FACE, box(-w + 0.05, 0.04, w - 0.05, h - 0.04), -0.42, -0.06, 0.01))
  for (let i = 0; i < 2; i++) { const y = rim + (inner / 2) * (i + 0.5); put('crate' + i, 'crate', wood([[(-w + 0.3) * U, y * U, -0.045], [0, y * U, -0.045], [(w - 0.3) * U, y * U, -0.045]], (inner / 2 - 0.04) * U, 0.05, [0, 0, 1], { seed: 'crate' + i, n: 2, edge: 0.012, crooked: 0.002, chip: 0 })) }
  put('brace', 'batten', wood([[(-w + 0.4) * U, (rim + 0.06) * U, -0.012], [0, (h / 2) * U, -0.012], [(w - 0.4) * U, (h - rim - 0.06) * U, -0.012]], 0.34 * U, 0.05, [0, 0, 1], { seed: 'brace', n: 2, edge: 0.012, crooked: 0.002, chip: 0 }))
  for (const s of [-1, 1]) {
    put('batten' + s, 'batten', wood([[s * (w - 0.25) * U, 0.03 * U, 0.005], [s * (w - 0.25) * U, 1 * U, 0.005], [s * (w - 0.25) * U, (h - 0.03) * U, 0.005]], 0.5 * U, 0.05, [0, 0, 1], { seed: 'batten' + s, n: 2, edge: 0.014, crooked: 0.003, chip: 0.012 }))
    const y = s < 0 ? rim / 2 + 0.02 : h - rim / 2 - 0.02
    put('rail' + s, 'batten', wood([[(-w + 0.48) * U, y * U, 0], [0, y * U, 0], [(w - 0.48) * U, y * U, 0]], (rim - 0.02) * U, 0.05, [0, 0, 1], { seed: 'rail' + s, n: 2, edge: 0.014, crooked: 0.003, chip: 0.012 }))
    for (const q of [rim / 2 + 0.02, h - rim / 2 - 0.02]) put(`stud${s}${q}`, 'stud', bolt([s * (w - 0.25) * U, q * U, 0.028], [0, 0, 1], 0.09 * U))
  }
}

/** The hook under its block, with the two ropes that go up behind the sign. 0,0,0 is the lowest point of the hook. */
function hook(f: Face, put: Put): void {
  const { U, box, at } = pen(f), b = BLOCK.wide / 2, { y0, y1 } = BLOCK, c = 0.32
  const bend: readonly [number, number, number][] = [[0, 1.35, 0.13], [0, 1.08, 0.13], [0.06, 0.95, 0.13], [0.34, 0.8, 0.145], [0.46, 0.54, 0.165], [0.32, 0.27, 0.175], [0, 0.175, 0.175], [-0.32, 0.26, 0.15], [-0.46, 0.49, 0.11], [-0.47, 0.72, 0.06]]
  put('claw', 'claw', rod(bend.map(([x, y]): V3 => [x * U, y * U, -0.03]), t => { const i = t * (bend.length - 1), k = Math.min(bend.length - 2, Math.floor(i)); return (bend[k]![2] + (bend[k + 1]![2] - bend[k]![2]) * (i - k)) * U }, 8))
  put('nut', 'claw', loaf(FACE, box(-0.36, 1.1, 0.36, 1.3), -0.09, 0.02, 0.012))
  put('wheel', 'wheel', loaf(FACE, oval(0, y1 * U, 0.74 * U, 0.62 * U, 18), -0.1, -0.05, 0.015))
  put('block', 'block', loaf(FACE, [at(-b + c, y0), at(b - c, y0), at(b, y0 + c), at(b, y1 - c), at(b - c, y1), at(-b + c, y1), at(-b, y1 - c), at(-b, y0 + c)], -0.12, 0, 0.02))
  for (const s of [-1, 1]) put('fall' + s, 'fall', cord(Array.from({ length: 9 }, (_, i): V3 => [s * 0.6 * U, (y1 - 0.2 + (i / 8) * 12) * U, -0.07]), 0.075 * U, { sides: 5, lump: 0.05, seed: 'fall' + s }))
}

/** A brass frame that slides on the right post and shows the number behind it, with an arm to the pile and a small board on it. y 0: the height it points at. */
function collar(f: Face, put: Put): void {
  const { box, at } = pen(f), z = DEEP.front, x0 = MAST.x0 - 0.12, x1 = MAST.x1 + 0.12, h = 0.585, t = 0.145 // its window is just as high as one number, so it never lies on the ones beside it
  put('brass-top', 'brass', loaf(FACE, box(x0, h - t, x1, h), z, z + 0.05, 0.01)); put('brass-low', 'brass', loaf(FACE, box(x0, -h, x1, -h + t), z, z + 0.05, 0.01))
  for (const [i, x] of [x0, x1 - t].entries()) put('brass-side' + i, 'brass', loaf(FACE, box(x, -h, x + t, h), z, z + 0.052, 0.01))
  put('arm', 'brass', loaf(FACE, [at(x0 + 0.05, -0.12), at(x0 + 0.05, 0.12), at(PILE.x + PILE.wide / 2 + 0.55, 0.09), at(PILE.x + PILE.wide / 2 + 0.12, 0), at(PILE.x + PILE.wide / 2 + 0.55, -0.09)], z - 0.02, z + 0.03, 0.008))
  const { x0: a, x1: b, y0, y1 } = TAG, c = 0.3; put('tag', 'tag', loaf(FACE, [at(a + c, y0), at(b - c, y0), at(b, y0 + c), at(b, y1 - c), at(b - c, y1), at(a + c, y1), at(a, y1 - c), at(a, y0 + c)], z - 0.02, z + 0.02, 0.014))
}

/** Two ropes round what is lifted, a ring, and the thin rope up behind the sign. 0,0,0 is the middle of the upper edge of the highest crate. */
function sling(f: Face, put: Put): void {
  const { U } = pen(f), w = PILE.wide / 2 - 0.42, up = 1.15, z = 0.05
  for (const s of [-1, 1]) put('rope' + s, 'fall', cord([[s * w * U, -0.35 * U, z], [s * w * U, 0.03 * U, z - 0.02], [s * w * 0.5 * U, up * 0.56 * U, -0.1], [s * 0.08 * U, up * U, -0.14]], 0.07 * U, { sides: 5, lump: 0.05, seed: 'sling' + s }))
  put('ring', 'claw', rod(Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 10) * Math.PI * 2; return [Math.cos(a) * 0.17 * U, (up + 0.14 + Math.sin(a) * 0.17) * U, -0.14] }), 0.05 * U, 5))
  put('line', 'fall', cord(Array.from({ length: 9 }, (_, i): V3 => [0, (up + 0.3 + (i / 8) * 12) * U, -0.14]), 0.06 * U, { sides: 5, lump: 0.05, seed: 'line' }))
}

export type Cut = 'wall' | 'ground' | 'posts' | 'crate' | 'hook' | 'collar' | 'sling'
export const CUTS: Record<Cut, [seed: number, draw: (f: Face, put: Put) => void]> = { wall: [131, wall], ground: [139, ground], posts: [149, posts], crate: [157, crate], hook: [177, hook], collar: [191, collar], sling: [211, sling] }
