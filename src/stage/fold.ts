/**
 * A line of code while it is being worked out. The line folds where it stands: `2 + 4 * 6`, then `2 + 24`, then `26`. Here is only what stands where.
 * written.ts puts it in the place of the real line, and the world paints it. It only ever shows what the program really did.
 */
import type { Val } from '../engine/types'
import { SIDE } from './editor'
import { short } from './shown'

/** A piece of the line: code as it is written, from column c0 to c1, or the value that has come out of it. was: how wide that place was before, in letters, since: when it became a value */
export interface Piece { c0: number; c1: number; text: string; value: boolean; was: number; since: number }

/** seconds until a strip is as long as its value */
const GROWS = 0.22

export class Fold {
  /** the line that is being worked out, 0 = none */
  row = 0
  pieces: Piece[] = []
  /** how wide a piece of the real line is, in letters */
  private span: (c0: number, c1: number) => number = (a, b) => b - a
  private most = 60

  /** Take a line. most: so many letters have room on the board */
  lift(row: number, text: string, most: number, span: (c0: number, c1: number) => number): void {
    this.row = row; this.most = most; this.span = span
    this.pieces = [{ c0: 0, c1: text.length, text, value: false, was: 0, since: 0 }]
  }

  /** Columns c0..c1 have become a value. Gives back where its middle is, in letters from the start of the line. */
  become(c0: number, c1: number, v: Val): number | null {
    const first = this.pieces.findIndex(p => p.c1 > c0)
    if (first < 0) return null
    let last = first
    while (last + 1 < this.pieces.length && this.pieces[last + 1]!.c0 < c1) last++
    const a = this.pieces[first]!, b = this.pieces[last]!, code = (from: number, to: number, p: Piece): Piece => ({ c0: from, c1: to, text: p.text.slice(from - p.c0, to - p.c0), value: false, was: 0, since: 0 })
    // Only plain code can be cut in the middle; a value is one thing.
    const before = !a.value && a.c0 < c0 ? [code(a.c0, c0, a)] : [], after = !b.value && b.c1 > c1 ? [code(c1, b.c1, b)] : []
    const old = this.pieces.slice(first, last + 1).reduce((w, p) => w + this.wide(p), 0) - [...before, ...after].reduce((w, p) => w + this.wide(p), 0)
    const others = [...this.pieces.slice(0, first), ...before, ...after, ...this.pieces.slice(last + 1)].reduce((w, p) => w + this.wide(p), 0)
    const made: Piece = { c0, c1, text: short(v.r, Math.max(5, Math.min(26, Math.floor(this.most - others - 2 * SIDE)))), value: true, was: old, since: performance.now() }
    this.pieces.splice(first, last - first + 1, ...before, made, ...after)
    return this.pieces.slice(0, this.pieces.indexOf(made)).reduce((w, p) => w + this.wide(p), 0) + made.text.length / 2 + SIDE
  }

  /** How wide a piece is right now. A new value's strip grows or shrinks from the place it came out of, so the rest of the line slides and never jumps. */
  wide(p: Piece): number {
    if (!p.value) return this.span(p.c0, p.c1)
    const t = Math.min(1, (performance.now() - p.since) / 1000 / GROWS)
    return p.was + (p.text.length + 2 * SIDE - p.was) * t * t * (3 - 2 * t)
  }

  /** Where the middle of columns c0..c1 is right now, in letters from the start of the line. What stands before it may be a short value by now. */
  middle(c0: number, c1: number): number {
    let x = 0, from = NaN, to = 0
    for (const p of this.pieces) {
      const w = this.wide(p)
      if (p.c1 > c0 && p.c0 < c1) {
        if (Number.isNaN(from)) from = x + (p.value ? 0 : this.span(p.c0, Math.max(p.c0, c0)))
        to = x + (p.value ? w : this.span(p.c0, Math.min(p.c1, c1)))
      }
      x += w
    }
    return (from + to) / 2
  }

  /** a strip is still growing */
  get moves(): boolean { return this.pieces.some(p => p.value && performance.now() - p.since < GROWS * 1000 + 40) }

  drop(): void { this.row = 0; this.pieces = [] }
}
