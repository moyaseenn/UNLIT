/**
 * The rule of the game in code: a program's answer is a shape made of light,
 * and that shape is what you climb.
 *
 * shapeOf() turns any answer (printed text or a returned value) into rows of
 * cells. layout() stands those cells up between two ledges of a building so
 * that the climb is always possible with an ordinary jump. compare() says, cell
 * by cell, where an answer differs from the goal.
 */
import type { Json } from '../engine/types'
import { farthest, highest } from '../move/reach'
import { boardOf } from './lot'

export type ShapeKind = 'text' | 'number' | 'bool' | 'posts' | 'steps' | 'grid' | 'pairs' | 'empty'

export interface Cell {
  /** what is written on it */
  text: string
  /** for posts: 0..1, how tall this one is among its neighbours */
  lift?: number
  /** a plank that has to stay dark (the False next to a True) */
  off?: boolean
  /** a label under or beside the value, for pairs */
  tag?: string
  /** when two players wrote different words for one floor, both hang there (game/both.ts): whose this is */
  coat?: 'red' | 'blue'
}

export interface Shape {
  kind: ShapeKind
  /** top row first, the way it is read */
  rows: Cell[][]
}

const MAX_ROWS = 9
const MAX_COLS = 34

/** How a value is written on a block: short, in the language's own spelling. */
export function write(v: Json): string {
  if (v === null) return 'None'
  if (v === true) return 'True'
  if (v === false) return 'False'
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(+v.toFixed(4))
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return `[${v.map(x => (typeof x === 'string' ? `"${x}"` : write(x))).join(', ')}]`
  return `{${Object.entries(v).map(([k, x]) => `${k}: ${write(x)}`).join(', ')}}`
}

const wrap = (text: string, width = MAX_COLS): string[] => {
  const out: string[] = []
  let rest = text
  while (rest.length > width) {
    const cut = rest.lastIndexOf(' ', width)
    const at = cut > width * 0.5 ? cut : width
    out.push(rest.slice(0, at))
    rest = rest.slice(at).replace(/^ /, '')
  }
  out.push(rest)
  return out
}

const letters = (line: string): Cell[] => [...line].map(text => ({ text }))

function textShape(text: string): Shape {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').flatMap(l => wrap(l)).slice(0, MAX_ROWS)
  if (lines.every(l => l === '')) return { kind: 'empty', rows: [] }
  return { kind: 'text', rows: lines.map(letters) }
}

const isFlat = (v: Json): v is null | boolean | number | string => v === null || typeof v !== 'object'

export function shapeOf(answer: Json, printed: boolean): Shape {
  if (printed) return textShape(typeof answer === 'string' ? answer : write(answer))
  if (typeof answer === 'boolean') {
    return { kind: 'bool', rows: [[{ text: 'True', off: !answer }, { text: 'False', off: answer }]] }
  }
  if (typeof answer === 'number') return { kind: 'number', rows: [[{ text: write(answer) }]] }
  if (answer === null) return { kind: 'empty', rows: [] }
  if (typeof answer === 'string') return textShape(answer)

  if (Array.isArray(answer)) {
    if (!answer.length) return { kind: 'empty', rows: [] }
    const nums = answer.filter((x): x is number => typeof x === 'number')
    if (nums.length === answer.length && answer.length <= 14) {
      const lo = Math.min(0, ...nums)
      const span = Math.max(...nums) - lo || 1
      return { kind: 'posts', rows: [nums.map(n => ({ text: write(n), lift: (n - lo) / span }))] }
    }
    const grid = answer.every(r => Array.isArray(r) && r.length > 0 && r.every(isFlat))
    if (grid && answer.length <= MAX_ROWS) {
      return { kind: 'grid', rows: (answer as Json[][]).map(r => r.slice(0, 12).map(x => ({ text: write(x) }))) }
    }
    if (answer.every(isFlat)) {
      const cells = answer.slice(0, 18).map(x => ({ text: write(x) }))
      const perRow = cells.length <= 6 ? 6 : Math.ceil(cells.length / Math.ceil(cells.length / 6))
      const rows: Cell[][] = []
      for (let i = 0; i < cells.length; i += perRow) rows.push(cells.slice(i, i + perRow))
      return { kind: 'steps', rows }
    }
    return { kind: 'steps', rows: answer.slice(0, MAX_ROWS).map(x => [{ text: write(x) }]) }
  }

  const pairs = Object.entries(answer)
  if (!pairs.length) return { kind: 'empty', rows: [] }
  const rows: Cell[][] = []
  for (let i = 0; i < Math.min(pairs.length, 18); i += 5) {
    rows.push(pairs.slice(i, i + 5).map(([tag, v]) => ({ tag, text: write(v) })))
  }
  return { kind: 'pairs', rows }
}

export type Match = 'same' | 'other' | 'missing' | 'extra'

/** Cell-by-cell difference, in the positions of the bigger of the two shapes. */
export function compare(got: Shape, want: Shape): Match[][] {
  const rows = Math.max(got.rows.length, want.rows.length)
  return Array.from({ length: rows }, (_, r) => {
    const g = got.rows[r] ?? []
    const w = want.rows[r] ?? []
    return Array.from({ length: Math.max(g.length, w.length) }, (_, c): Match => {
      const a = g[c]
      const b = w[c]
      if (!a) return 'missing'
      if (!b) return 'extra'
      return a.text === b.text && a.tag === b.tag && !a.off === !b.off ? 'same' : 'other'
    })
  })
}

/** The least ground an answer covers between two ledges, so a two-letter word is still a way up. */
const SPAN = 3.8

/** How big a lamplighter is, in metres. How high and far they jump is measured (move/reach.ts). */
export const BODY = { width: 0.7, height: 1.6 } as const

export interface Board {
  /** where the climb starts and ends, in metres along the front of the building */
  from: { x0: number; x1: number; y: number }
  to: { x0: number; x1: number; y: number }
  /** the free wall between them */
  x0: number
  x1: number
  /** how far under the upper ledge the first row of a text hangs at least. On a roof something may go by in front of that piece, like the headphones of the Radio Tower */
  top?: number
}

export interface Block {
  row: number
  col: number
  cell: Cell
  x: number
  /** the top, which is what you stand on */
  y: number
  w: number
  /** how far the block hangs down from its top */
  h: number
  /** a moving block that carries you to the upper ledge */
  ride?: { y: number }
}

/** The most a jump may ask for, as a part of what she can do at all. Half of it is easy, and nobody new gets further than about three quarters of it. */
const EASY = 0.55

/**
 * Stand a shape up between two ledges, so that there is always an easy way up. Most
 * answers simply hang in the middle of the wall. One that leaves a wide hole
 * moves over towards the ledge it is too far from, no further than it has to, and if nobody
 * gets across there either, the owner lends a plank that carries you.
 */
export function layout(shape: Shape, board: Board): Block[] {
  const key = `${board.x0} ${board.from.y} ${board.from.x0}`, known = found.get(shape)?.get(key) ?? { at: 0.5, over: false, plank: true }
  if (!found.get(shape)?.has(key)) {
    // the middle first, then a little to either side. True and False may also change places, so the one that is lit is the one you get to
    let least = Infinity
    for (const [at, over] of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9, 0, 1].flatMap((at): [number, boolean][] => (shape.kind === 'bool' ? [[at, false], [at, true]] : [[at, false]]))) {
      const hard = hardest(stand(shape, board, at, over), board)
      if (hard < least - 0.02) { least = hard; Object.assign(known, { at, over, plank: hard > 1 }) }
      if (least <= EASY) break
    }
    if (known.plank) Object.assign(known, { at: 0.5, over: false })
    if (!found.has(shape)) found.set(shape, new Map())
    found.get(shape)!.set(key, known)
  }
  const blocks = stand(shape, board, known.at, known.over)
  if (known.plank) blocks.push({ row: -1, col: 0, cell: { text: '' }, x: middle(board.to) >= middle(board.from) ? Math.min(board.x1 - 1.7, board.to.x0 - 1.7) : Math.max(board.x0, board.to.x1), y: board.from.y + 0.12, w: 1.7, h: 0.24, ride: { y: board.to.y } })
  return blocks
}
/** where each of them hangs along its wall, 0 to 1. Looked for once, asked for many times a second */
const found = new WeakMap<Shape, Map<string, { at: number; over: boolean; plank: boolean }>>()
const middle = (s: { x0: number; x1: number }): number => (s.x0 + s.x1) / 2
/** so much air is under a plate that hangs on chains before it goes up */
const CLEAR = 0.12

/**
 * One way to hang it, `at` 0 for the left end of the wall and 1 for the right, `over` with True and False the other way round.
 * Rows are one-way ledges you can jump up through, so only two things matter:
 * no step up is higher than a jump, and every gap can be crossed.
 */
function stand(shape: Shape, board: Board, at: number, over = false): Block[] {
  const rise = board.to.y - board.from.y
  const width = board.x1 - board.x0
  const blocks: Block[] = []

  if (shape.kind === 'empty') {
    // Nothing to stand on is a real answer. The owner's own plank carries you up.
    return [{ row: 0, col: 0, cell: { text: '' }, x: board.x0 + width / 2 - 1.2, y: board.from.y + 0.12, w: 2.4, h: 0.24, ride: { y: board.to.y } }]
  }

  if (shape.kind === 'bool') {
    // Two planks, one of them real. The lit one carries you up.
    const w = 2.5
    const x = board.x0 + (width - (w * 2 + 0.7)) * at
    return shape.rows[0]!.map((cell, col) => ({ row: 0, col, cell, x: x + (over ? 1 - col : col) * (w + 0.7), y: board.from.y + CLEAR + 0.9, w, h: 0.9, ride: { y: board.to.y } }))
  }

  if (shape.kind === 'number' || (shape.rows.length === 1 && shape.rows[0]!.length === 1)) {
    const cell = shape.rows[0]![0]!
    const w = Math.min(width, Math.max(2.4, cell.text.length * 0.62 + 0.9))
    return [{ row: 0, col: 0, cell, x: board.x0 + (width - w) * at, y: board.from.y + CLEAR + 1.05, w, h: 1.05, ride: { y: board.to.y } }]
  }

  if (shape.kind === 'text') {
    // The letters of a word stand side by side. A long line is broken where a space is, if that makes the letters bigger.
    const top = board.top ?? 0, apart = (n: number): number => Math.min(rise / (n + 1), (rise - top) / n), { lines, w, h } = broken(shape.rows, width, n => apart(n) * 0.8), step = apart(lines.length)
    for (const [k, line] of lines.entries())
      for (let col = line.from; col < line.to; col++)
        blocks.push({ row: line.row, col, cell: shape.rows[line.row]![col]!, x: board.x0 + (width - (line.to - line.from) * w) * at + (col - line.from) * w, y: board.to.y - Math.max(top, step) - step * k, w, h })
    return blocks
  }

  const rows = shape.rows.length
  const gap = rise / (rows + 1)
  // More rows than a jump apart can't happen (rise / 2 <= jump), fewer just get closer.
  shape.rows.forEach((row, r) => {
    const base = board.to.y - gap * (r + 1)
    // How many letters wide each block is, with room around the writing.
    const size = row.map(c => Math.max(2, c.text.length + (c.tag ? c.tag.length + 1 : 0)) + 1)
    const total = size.reduce((a, b) => a + b, 0)
    const biggest = row.some(c => c.lift !== undefined) ? 0.56 : 0.42
    const least = row.length < 2 ? 0 : 0.35
    const unit = Math.min(biggest, (width - least * (row.length - 1)) / total)
    // A short answer spreads out, so it still bridges the two ledges.
    const loose = row.length > 1 ? Math.min(2.2, Math.max(least, (SPAN - total * unit) / (row.length - 1))) : 0
    const wide = total * unit + loose * (row.length - 1)
    let x = board.x0 + (width - wide) * at
    const h = Math.min(gap * 0.8, 0.95)
    row.forEach((cell, c) => {
      const w = size[c]! * unit
      let y = base
      let tall = h
      if (cell.lift !== undefined) {
        // Posts stand on a rail that climbs towards the upper ledge, so tall
        // and short ones still read against each other and the way up stays open.
        const along = row.length > 1 ? c / (row.length - 1) : 0.5
        const t = middle(board.to) >= middle(board.from) ? along : 1 - along
        const rail = board.from.y + 0.45 + (rise - 3.1) * t
        tall = 0.85
        y = rail + 0.75 + cell.lift * 0.65
      }
      blocks.push({ row: r, col: c, cell, x, y, w, h: tall })
      x += w + loose
    })
  })
  return blocks
}

/** A line stays in one piece as long as its letters are this wide, in metres. */
const WHOLE = 0.2
/** One line of letters: from which row of the answer, and from which letter of it to which. */
interface Line { row: number; from: number; to: number }
/**
 * How to write some rows of text as big as it goes: which lines it makes, and how wide and high one letter is then.
 * @param most how high a letter may be when there are n lines
 */
export function broken(rows: readonly (readonly Cell[])[], wide: number, most: (n: number) => number): { lines: Line[]; w: number; h: number } {
  const longest = Math.max(1, ...rows.map(r => r.length))
  let best: { lines: Line[]; w: number; h: number } | null = null
  for (let limit = longest; limit > 5; limit--) {
    const lines = rows.flatMap((r, row) => cutAt(r, limit).map(([from, to]) => ({ row, from, to })))
    const cols = Math.max(1, ...lines.map(l => l.to - l.from)), h = Math.min(most(lines.length), Math.min(1.5, wide / cols) * 1.35), w = Math.min(wide / cols, h * 0.92)
    // one more line has to be worth it
    if (!best || w > best.w * (lines.length > best.lines.length ? 1.25 : 1)) best = { lines, w, h }
    if (lines.length === rows.length && best.w >= WHOLE) return best // two lines on the sign are two lines on the wall, or somebody who has just learned what a line is counts three
  }
  if (best) return best
  const h = Math.min(most(rows.length), 1.5), w = Math.min(wide / longest, h * 0.92)
  return { lines: rows.map((r, row) => ({ row, from: 0, to: r.length })), w, h: Math.min(h, w * 1.35) }
}
/** Break a row at its spaces so that no piece is longer than `limit`, unless one word is. */
function cutAt(row: readonly Cell[], limit: number): [number, number][] {
  const out: [number, number][] = []
  let from = 0
  while (row.length - from > limit) {
    let cut = -1
    for (let i = from + 1; i < row.length; i++) if (row[i]!.text === ' ') { if (i - from <= limit) cut = i; else { if (cut < 0) cut = i; break } }
    if (cut < 0) break
    out.push([from, cut])
    from = cut + 1
  }
  return [...out, [from, row.length]]
}

/** The hardest jump on the easiest way up, as a part of what she can do: .5 is half as far as she gets, over 1 nobody makes. What she can do comes from the body itself (move/reach.ts). */
export function hardest(blocks: readonly Block[], board: Board): number {
  type Ledge = { x0: number; x1: number; y: number; goal?: boolean; carries?: Ledge }
  const ledges: Ledge[] = []
  for (const b of blocks) {
    if (b.cell.off || b.cell.text === ' ') continue
    const here: Ledge = { x0: b.x, x1: b.x + b.w, y: b.y }, last = ledges[ledges.length - 1]
    if (b.ride) { here.carries = { x0: b.x, x1: b.x + b.w, y: b.ride.y }; ledges.push(here, here.carries) } // up and down on its rope
    else if (last && last.y === here.y && Math.abs(here.x0 - last.x1) < 0.1) last.x1 = here.x1 // letters side by side are one plank
    else ledges.push(here)
  }
  ledges.push({ ...board.to, goal: true })
  const start: Ledge = { ...board.from }, best = new Map<Ledge, number>([[start, 0]]), todo = [start], high = highest()
  while (todo.length) {
    let k = 0; todo.forEach((l, i) => { if (best.get(l)! < best.get(todo[k]!)!) k = i })
    const at = todo.splice(k, 1)[0]!, sofar = best.get(at)!
    if (at.goal) return sofar
    for (const next of ledges) {
      const up = next.y - at.y, away = Math.max(0, next.x0 - at.x1, at.x0 - next.x1)
      if (next === at || (at.carries !== next && up > high)) continue
      const hard = Math.max(sofar, at.carries === next ? 0 : away / Math.max(0.01, farthest(up)))
      if (hard < (best.get(next) ?? Infinity)) { best.set(next, hard); if (!todo.includes(next)) todo.push(next) }
    }
  }
  return Infinity
}
/** Can the climb be made on these blocks at all? */
export const climbable = (blocks: readonly Block[], board: Board): boolean => hardest(blocks, board) <= 1

/** Any word will do, and nobody has said one yet: as many empty places as it has letters so far. */
export const places = (word: string): Shape => ({ kind: 'text', rows: [[...(word || ' ')].map(c => ({ text: word && c === ' ' ? ' ' : '' }))] })

/** How big a letter of the code font is written on a block, and how wide one is then. */
export const sizeOn = (b: Block): number => Math.min((b.h * 0.94) / 0.95, ((b.w - 2 * Math.min(0.035, b.w * 0.04)) * 0.94) / (Math.max(1, [...b.cell.text].length) * 0.62))
/** The same blocks hung up close together, the way words stand on a page. All in the metres of their house: x from the left edge, y down from the top, and how wide one letter is. */
export interface Hung { at: Map<Block, { x: number; y: number }>; wide: number; high: number; letter: number }
export function hung(blocks: readonly Block[]): Hung {
  const at: Hung['at'] = new Map(), rows = [...new Set(blocks.map(b => b.row))].sort((a, b) => a - b), one = (b: Block): boolean => [...b.cell.text].length < 2 && b.cell.lift === undefined
  const text = blocks.length > 1 && blocks.every(one), line = rows.map(r => blocks.filter(b => b.row === r).sort((a, b) => a.col - b.col))
  let wide = 0, y = 0
  const width = (row: readonly Block[]): number => row.reduce((w, b) => w + b.w, 0) + (text ? 0 : 0.16 * (row.length - 1))
  for (const row of line) wide = Math.max(wide, width(row))
  for (const row of line) {
    const posts = row.some(b => b.cell.lift !== undefined), high = Math.max(...row.map(b => b.h)) + (posts ? 0.65 : 0)
    let x = text ? 0 : (wide - width(row)) / 2
    for (const b of row) { at.set(b, { x, y: y + (posts ? (1 - (b.cell.lift ?? 0)) * 0.65 : 0) }); x += b.w + (text ? 0 : 0.16) }
    y += high + Math.min(0.22, high * 0.16)
  }
  return { at, wide, high: Math.max(0, y), letter: text ? Math.max(...blocks.map(b => b.w)) : Math.min(...blocks.map(b => sizeOn(b) * 0.62)) }
}
/** under the sign with the code: how high a board is that is one letter wide, and how far it is from one row to the next */
export const TALL = 1.3, ROW = 1.52
/** How wide and how high a shape is then, counted in its own letters. An empty line counts too. */
export function inLetters(s: Shape): { wide: number; high: number } {
  if (s.kind === 'empty') return { wide: 4, high: ROW }
  if (s.kind === 'text') return { wide: Math.max(...s.rows.map(r => r.length)), high: s.rows.length * ROW }
  const h = hung(layout(s, boardOf(0, 1)).filter(b => b.row >= 0))
  return { wide: h.wide / h.letter, high: h.high / h.letter }
}
