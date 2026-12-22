/**
 * How each language writes the few tools that a small change has to put in: a
 * copy of a row, the bigger of two, a text without its spaces. Everything else
 * about the changes is the same for both.
 */
import { as, call, method, num } from './graft'
import type { At, Expr } from './tree'

export interface Dialect {
  java: boolean
  /** signs that are easily taken for one another */
  signs: string[]
  lower: string
  upper: string
  strip: string
  size: string[]
  abs(x: Expr): Expr
  best(how: 'max' | 'min', a: Expr, b: Expr): Expr
  /** the same row once more, as a thing of its own */
  copies(x: Expr): Expr[]
  first(row: Expr): Expr[]
  /** a row and a dictionary with nothing in them */
  empties(at: At): Expr[]
  /** below and above everything */
  ends(at: At): Expr[]
  /** the errors that a beginner's program raises on purpose */
  errors: string[]
}

const math = (name: string, ...args: Expr[]): Expr => as(args[0]!, { k: 'call', fn: as(args[0]!, { k: 'attr', x: as(args[0]!, { k: 'name', id: 'Math' }), name }), args, kw: [] })
/** new ArrayList<>(row) */
export const fresh = (at: At, type: string, ...args: Expr[]): Expr => as(at, { k: 'new', type, args })
/** row[0] */
export const spot = (row: Expr, i: Expr): Expr => as(row, { k: 'sub', x: row, i })

export const PYTHON: Dialect = {
  java: false,
  signs: ['+', '-', '*', '/', '//', '%', '**'],
  lower: 'lower', upper: 'upper', strip: 'strip',
  size: ['len'],
  abs: x => call(x, 'abs', x),
  best: (how, a, b) => call(b, how, a, b),
  copies: x => [call(x, 'list', x), method(x, 'copy')],
  first: row => [spot(row, num(row, 0))],
  empties: at => [as(at, { k: 'items', shape: 'list', xs: [] }), as(at, { k: 'dict', keys: [], vals: [] })],
  ends: at => [-Infinity, Infinity].map(v => as(at, { k: 'num', v, type: 'real' })),
  errors: ['ValueError', 'TypeError', 'KeyError', 'IndexError'],
}

export const JAVA: Dialect = {
  java: true,
  signs: ['+', '-', '*', '/', '%'],
  lower: 'toLowerCase', upper: 'toUpperCase', strip: 'trim',
  size: ['.length', '.size'],
  abs: x => math('abs', x),
  best: (how, a, b) => math(how, a, b),
  copies: x => [fresh(x, 'ArrayList', x), method(x, 'clone'), fresh(x, 'HashMap', x), fresh(x, 'LinkedHashMap', x)],
  first: row => [spot(row, num(row, 0)), method(row, 'get', num(row, 0))],
  empties: at => [fresh(at, 'ArrayList'), fresh(at, 'HashMap')],
  ends: at => [-(2 ** 31), 2 ** 31 - 1].map(v => num(at, v)),
  errors: ['IllegalArgumentException', 'IllegalStateException'],
}
