/**
 * Writes down every shape the pen draws while the town is being built: what it
 * is, where it stands, and which line of code asked for it. Nobody has to
 * register anything, and the pen doesn't know that it's being watched.
 */
import { Kit, type Words } from '../../../src/world/kit'
import { PAT } from '../../../src/world/palette'
import { Pen, type V3 } from '../../../src/world/pen'

/** One call of one of the kit's helpers: a lantern, a board, a rope with everything that hangs on it. */
export interface Thing { name: string; args: unknown[]; up: Thing | null; where: Error; pieces: Piece[] }

export type Kind = 'box' | 'slab' | 'lathe' | 'tube' | 'ball' | 'sheet' | 'stroke'
/** One solid or one sheet. Everything that is drawn is made of these. */
export interface Piece {
  id: number
  kind: Kind
  /** what the pen was asked for, in its own metres at that moment */
  args: unknown[]
  /** how to get back into those metres; null where the shape was bent along the street */
  pen: { l: number[]; o: V3; tx: number; tz: number } | null
  thing: Thing | null
  where: Error
  lot: number
  /** corners of its triangles in world metres, nine numbers each */
  tris: Float64Array
  /** lowest and highest corner: x y z x y z */
  box: Float64Array
  /** a pipe or a rope: its middle line in world metres, and how thick it is */
  line: { path: V3[]; r: number } | null
  /** cloth, paper and leaves move in the wind and hold nothing up */
  soft: '' | 'cloth' | 'leaf'
  /** paint and light: a flat mark on something else */
  paint: boolean
  /** part of the street itself */
  ground: boolean
  /** why it may touch nothing, in the words of whoever drew it */
  flies: string
}
export interface Writing { word: Words; where: Error; thing: Thing | null }

let pieces: Piece[] = [], writing: Writing[] = []
let thing: Thing | null = null, busy = 0, ids = 0, on = false

const SHAPES: Record<string, Kind> = { box: 'box', slab: 'slab', lathe: 'lathe', tube: 'tube', ring: 'tube', ball: 'ball', quad: 'sheet', tri: 'sheet', poly: 'sheet', stroke: 'stroke' }
type Any = (...a: unknown[]) => unknown
type Inside = { ox: number; oy: number; oz: number; tx: number; tz: number }

function note(p: Pen, kind: Kind, name: string, args: unknown[], from: number, where: Error): void {
  const k = p.sink, n = (k.i.length - from) / 3, tris = new Float64Array(n * 9), box = new Float64Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]), q = p as unknown as Inside
  if (!n) return
  let sway = 0
  for (let i = 0; i < n * 3; i++) {
    const v = k.i[from + i]!
    sway = Math.max(sway, k.b[v * 4 + 1]!)
    for (let c = 0; c < 3; c++) { const x = k.p[v * 3 + c]!; tris[i * 3 + c] = x; if (x < box[c]!) box[c] = x; if (x > box[c + 3]!) box[c + 3] = x }
  }
  const flat = kind === 'sheet' || kind === 'stroke', path = name === 'tube' ? (args[0] as V3[]) : null, rad = args[1] as number | ((t: number) => number)
  pieces.push({
    id: ids++, kind, args, thing, where, lot: p.zone, tris, box,
    pen: p.mode === 'bent' ? null : { l: p.l.slice(), o: [q.ox, q.oy, q.oz], tx: q.tx, tz: q.tz },
    line: path && { path: path.map(c => p.world(...c)), r: (typeof rad === 'number' ? rad : Math.max(rad(0), rad(0.5), rad(1))) * size(p.l) },
    soft: p.pat === PAT.tuft ? 'leaf' : flat && sway > 60 ? 'cloth' : '',
    paint: kind === 'stroke' || (flat && p.pat === PAT.ink), ground: p.shared === 1, flies: p.air,
  })
}
/** how much bigger the pen draws right now */
const size = (l: number[]): number => Math.cbrt(Math.abs(l[0]! * (l[5]! * l[10]! - l[6]! * l[9]!) - l[1]! * (l[4]! * l[10]! - l[6]! * l[8]!) + l[2]! * (l[4]! * l[9]! - l[5]! * l[8]!)))

function listen(): void {
  if (on) return
  on = true
  Error.stackTraceLimit = 14
  const pen = Pen.prototype as unknown as Record<string, Any>, kit = Kit.prototype as unknown as Record<string, Any>
  for (const [name, kind] of Object.entries(SHAPES)) {
    const draw = pen[name]!
    pen[name] = function (this: Pen, ...args: unknown[]) {
      if (busy) return draw.apply(this, args) // a ball is made with the lathe: that's still one ball
      const from = this.sink.i.length, where = new Error()
      busy++
      try { return draw.apply(this, args) } finally { busy--; note(this, kind, name, args, from, where) }
    }
  }
  for (const name of Object.getOwnPropertyNames(Kit.prototype)) {
    const draw = kit[name]
    if (name === 'constructor' || name === 'lamp' || name === 'haloAt' || typeof draw !== 'function') continue
    kit[name] = function (this: Kit, ...args: unknown[]) {
      const was = thing, from = this.p.sink.i.length, first = pieces.length, where = new Error()
      if (name === 'words') { const r = draw.apply(this, args); writing.push({ word: this.n.words[this.n.words.length - 1]!, where, thing }); return r }
      thing = { name, args, up: was, where, pieces: [] }
      try { return draw.apply(this, args) } finally {
        // a few helpers put their corners down one by one instead of asking for a shape
        if (pieces.length === first && this.p.sink.i.length > from) note(this.p, 'sheet', name, args, from, where)
        thing = was
      }
    }
  }
}

/** Everything the pen and the kit are asked for while `draw` runs. */
export function watch(draw: () => void): { pieces: Piece[]; writing: Writing[] } {
  listen()
  pieces = []; writing = []; thing = null
  draw()
  for (const q of pieces) for (let t = q.thing; t; t = t.up) t.pieces.push(q)
  return { pieces, writing }
}
