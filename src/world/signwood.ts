/**
 * What the sign with the code is built of: the arm of a harbour crane with its lamps, the board with one plank for every line, and the chains between them.
 *
 * All of it follows from how big the letters of the page are (Face) and from nothing else, so the helper beside the game draws it while the camera is on
 * its way to the sign (raise.worker.ts). On a weak laptop that takes more than half a second, and the game used to stand still for it, just when the
 * coding screen opened. Where there is no helper, sign.ts draws it itself from the same lines.
 */
import { loaf, wood } from './fronts/tower/forms'
import { bolt, lathe, rod } from './fronts/tower/build'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Shape } from './fronts/tower/shape'
import type { Built } from './island'
import { Notes } from './kit'
import { Make } from './make'
import type { Piece, Rule } from './pieces'
import { Pen, rng, Sink, type V2, type V3 } from './pen'
import { LIT, type Put } from './prop'
import { CUTS, HARBOR, type Cut, type View } from './harborwood'

/** What the page says about the letters, in its dots: how wide and high the face is, how much bare wood is over the first line, its lines and how high one is, how far in the first letter stands, how wide one is and how big the font, how much of the picture is above the face and to the right of its middle.
 *  reach: how far things hang to the left of its middle, on the arm. values: some hang beside the order. says, tell, most: the room under the sign for what the program says, how wide one of those letters may get, and how many of them stand side by side at most. deep: and the room down to the keys, for a program that says too much. */
export interface Face { wide: number; high: number; top: number; rows: number; row: number; left: number; letter: number; size: number; over: number; right: number; reach: number; /** how far a picture beside it goes to the left of its middle (shelf.ts), 0 when there is none */ wing?: number; values: boolean; says: number; deep: number; tell: number; most: number; /** a picture that hangs under it (harborwood.ts) */ view?: View }

/** one metre of the sign is so many dots of the page */
export const DOTS = 62
/** half the face, how thick the frame is, and how high the arm is over the middle of the face, in own metres */
export const sizeOf = (f: Face): { w2: number; h2: number; rim: number; arm: number } => { const h2 = f.high / DOTS / 2; return { w2: f.wide / DOTS / 2, h2, rim: Math.min(0.42, Math.max(0.24, (f.row / DOTS) * 0.34)), arm: h2 + f.over / DOTS - 0.2 } }
/** Where along the board the two chains are. */
export const hooksOf = (f: Face): number[] => { const { w2 } = sizeOf(f), x = w2 - Math.min(2.05, w2 * 0.42), end = w2 - 0.32; return f.values ? [-end, end] : [-x, x] } // (where values hang too, the chains are out of their way)
/** Where along the arm its lamps are. Where values hang, those have the right half of the arm, and shine themselves. */
const necks = (f: Face): number[] => { const { w2 } = sizeOf(f), left = f.values ? -f.reach / DOTS : -w2, wide = f.values ? (w2 - left) * 0.52 : 2 * w2, many = Math.max(1, Math.round(wide / 3.6)); return Array.from({ length: many }, (_, i) => left + (wide * (i + 0.5)) / many) }
/** where the light of those lamps comes from, and how far it reaches */
export const bulbsOf = (f: Face): { at: V3; r: number }[] => necks(f).map(x => ({ at: [x, sizeOf(f).arm - 0.66, 1.15], r: 9 }))

const TIMBER = '#a8622f planks', ROUGH = { wear: 0.35, lines: 0.5, ink: 2 }
const RULES: Record<string, Rule> = {
  'line#': ['#262f3c slate', { wear: 0.35, lines: 0.2, ink: 1 }], back: ['#0c0f16 plain', { ink: 0 }],
  frame: [TIMBER, ROUGH], arm: [TIMBER, { ...ROUGH, lines: 0.6 }], shoe: ['iron metal', { ink: 1.6 }], strap: ['iron metal', { ink: 1.2 }], nail: ['iron metal', { ink: 0.8 }],
  chain: ['steel metal', { ink: 1 }], lamp: ['iron metal', { ink: 1.2 }], shade: ['bone skin', { wear: 0.5, ink: 1.4 }], bulb: ['glass skin', { lines: 0, ink: 0.5 }],
}
const plate = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.03): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)

/** The crane's arm. We see its iron tip, the rest goes out of the picture to where the crane stands. */
function crane(f: Face, put: Put): void {
  const y = sizeOf(f).arm, hooks = hooksOf(f), tip = Math.min(hooks[0]! - 0.95, -f.reach / DOTS, f.wing ? -f.wing / DOTS - 0.45 : 0), end = f.right / DOTS + 1.5, n = 8
  put('crane-arm', 'arm', wood(Array.from({ length: n + 1 }, (_, i): V3 => [tip + ((end - tip) * i) / n, y - 0.03 * Math.sin((i / n) * Math.PI), 0]), 0.42, 0.44, [0, 0, 1], { seed: 'arm', n, edge: 0.06, crooked: 0.02, chip: [0.05, 0.05] }))
  put('shoe', 'shoe', loaf(FACE, [[tip - 0.06, y - 0.2], [tip + 0.3, y - 0.24], [tip + 0.3, y + 0.24], [tip - 0.06, y + 0.2]], -0.25, 0.25, 0.04))
  for (const s of [-0.13, 0.13]) put('nail-tip' + s, 'nail', bolt([tip + 0.16, y + s, 0.25], [0, 0, 1], 0.045))
  // Enamel lamps on the arm look down on the letters and on the order. They hang far out, so nothing is ever behind them
  necks(f).forEach((x, i) => {
    const low = y - 0.2
    put('lamp-neck' + i, 'lamp', rod([[x, low + 0.2, 0.2], [x, low + 0.24, 0.6], [x, low + 0.16, 1.02], [x, low, 1.1]], 0.032, 7)); shade(put, [x, low, 1.1], 'a' + i)
  })
  for (const x of hooks) { put('band' + x, 'strap', plate(x - 0.08, y - 0.27, x + 0.08, y + 0.26, -0.27, 0.27)); put('nail-band' + x, 'nail', bolt([x, y - 0.12, 0.27], [0, 0, 1], 0.045)) }
}
/** A chain of big links, every other one seen from the side. */
function chain(f: Face, put: Put): void {
  const { h2, rim, arm } = sizeOf(f), a: V3 = [0, -0.27, -0.09], b: V3 = [0, h2 + rim + 0.12 - arm, -0.09]
  const L = a[1] - b[1], n = Math.max(2, Math.round(L / 0.2)), h = L / n, r = 0.075, tall = h / 2 + 0.035
  for (let i = 0; i < n; i++) {
    const y = a[1] - (i + 0.5) * h, z = a[2] + ((b[2] - a[2]) * (i + 0.5)) / n
    put('link' + i, 'chain', rod(Array.from({ length: 11 }, (_, k): V3 => { const q = (k / 10) * Math.PI * 2, u = Math.cos(q) * r, v = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.7 * tall; return i % 2 ? [a[0] + u * 0.25, y + v, z + u] : [a[0] + u, y + v, z + u * 0.2] }), 0.026, 5))
  }
}

/** The board: one plank for every line of code, and a rough frame. */
function board(f: Face, put: Put): void {
  const { w2, h2, rim: t } = sizeOf(f), rows = f.rows, row = f.row / DOTS, r = rng(rows * 7 + 3)
  put('back', 'back', plate(-w2 - 0.05, -h2 - 0.05, w2 + 0.05, h2 + 0.05, -0.17, -0.12, 0.01))
  // one plank for each line of code and one over and under them, a dark joint between them, their ends behind the frame
  const over = f.top / DOTS, planks = [over, ...Array.from({ length: rows }, () => row), 2 * h2 - over - rows * row].filter(high => high > 0.06); let top = h2
  planks.forEach((high, i) => {
    const y = (top -= high) + high / 2
    put('line' + i, 'line', wood([[-w2 - t * 0.92, y, -0.06], [0, y + r.range(-0.006, 0.006), -0.06], [w2 + t * 0.92, y, -0.06]], high - 0.028, 0.1, [0, 0, 1], { seed: 'line' + i, n: 2, edge: 0.022, crooked: 0.004, chip: 0, open: true }))
  })
  // the frame: two posts, and two beams that stick out over them
  for (const [name, x] of [['frame-left', -w2 - t / 2], ['frame-right', w2 + t / 2]] as const) put(name, 'frame', wood([[x, -h2 - t * 0.6, -0.02], [x + r.range(-0.015, 0.015), 0, -0.02], [x, h2 + t * 0.6, -0.02]], t, 0.24, [0, 0, 1], { seed: name, n: 2, edge: 0.045, crooked: 0.014, chip: 0.03 }))
  for (const [name, y, out] of [['frame-top', h2 + t / 2, 0.16], ['frame-foot', -h2 - t / 2, 0.1]] as const) put(name, 'frame', wood([[-w2 - t - out, y, 0], [0, y + r.range(-0.02, 0.02), 0], [w2 + t + out, y, 0]], t, 0.3, [0, 0, 1], { seed: name, n: 2, edge: 0.05, crooked: 0.018, chip: 0.07 }))
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // iron on the four corners, with nails
    const cx = sx * (w2 + t / 2), cy = sy * (h2 + t / 2), a = t * 0.36, l = t * 1.25, q = (u: number, v: number): V2 => [cx - sx * u, cy - sy * v]
    put('strap' + sx + sy, 'strap', loaf(FACE, [q(-a, -a), q(l, -a), q(l, a), q(a, a), q(a, l), q(-a, l)], 0.14, 0.185, 0.015))
    for (const [u, v] of [[0, 0], [l * 0.76, 0], [0, l * 0.76]] as const) put('nail' + sx + sy + u + v, 'nail', bolt([...q(u, v), 0.18] as V3, [0, 0, 1], t * 0.11))
  }
  for (const x of hooksOf(f)) { // the rings the chains hold on to
    put('ring' + x, 'chain', rod(Array.from({ length: 11 }, (_, k): V3 => { const a = (k / 10) * Math.PI * 2; return [x + Math.cos(a) * 0.09, h2 + t + 0.09 + Math.sin(a) * 0.1, -0.09] }), 0.032, 5))
    put('foot' + x, 'strap', loaf(FACE, [[x - 0.13, h2 + t - 0.06], [x + 0.13, h2 + t - 0.06], [x + 0.1, h2 + t + 0.05], [x - 0.1, h2 + t + 0.05]], -0.16, 0.17, 0.02))
  }
}
/** An enamel shade with its bulb, held at p. */
function shade(put: Put, p: V3, name: string): void {
  const f = shift(p)
  put('shade' + name, 'shade', moved(lathe([[0.34, -0.3], [0.35, -0.26], [0.27, -0.12], [0.14, -0.04], [0.1, 0.04], [0, 0.06]], 14), f)); put('bulb' + name, 'bulb', moved(lathe([[0, -0.42], [0.09, -0.4], [0.14, -0.32], [0.12, -0.24], [0.06, -0.16]], 10), f))
}

export type Timber = 'crane' | 'board' | 'chain'
export type Part = Timber | Cut
export const PARTS: readonly Timber[] = ['crane', 'board', 'chain']
const DRAWS: Record<Part, [seed: number, draw: (f: Face, put: Put) => void]> = { crane: [31, crane], board: [57, board], chain: [77, chain], ...CUTS }
/** One of the three as plain numbers. The sign has two chains, and both are this one. */
export function wooden(part: Part, f: Face): Built {
  const [seed, draw] = DRAWS[part], list: Piece[] = [], p = new Pen(new Sink()).free(0, 0, 0); p.zone = LIT; p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true
  draw(f, (name, of, S) => { list.push({ name, of, S }) }); new Make(p, seed).pieces(list, part in CUTS ? HARBOR : RULES)
  return { sink: p.sink, paint: p.paint, marks: p.marks, notes: new Notes() }
}
