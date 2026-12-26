/**
 * The tools for changing one thing in a small tree and putting it back.
 *
 * Every edit works in place and hands back the way back. So hundreds of small
 * changes can be tried on one program without ever copying it.
 */
import type { Dialect } from './dialect'
import type { At, Expr, ExprKind, Stmt, StmtKind } from './tree'

export type SlipName =
  | 'edge' | 'flip' | 'test' | 'logic' | 'clause' | 'half' | 'zero' | 'case'
  | 'sign' | 'cut' | 'swap' | 'group' | 'term' | 'step' | 'piece'
  | 'off' | 'range' | 'place' | 'slice' | 'number' | 'word' | 'start' | 'frozen' | 'quoted' | 'name' | 'item' | 'firsts'
  | 'echo' | 'early' | 'late' | 'reset' | 'kept' | 'inside' | 'outside' | 'order' | 'extra' | 'again' | 'partner'
  | 'elif' | 'chain' | 'first' | 'once'
  | 'wiped' | 'grow' | 'count' | 'shared' | 'floor' | 'unkept'
  | 'end' | 'peek' | 'upside' | 'tool' | 'needless' | 'default' | 'paper' | 'box' | 'whole' | 'unsorted'
  | 'shouted' | 'nothing' | 'special' | 'format' | 'kind' | 'object'
  | JavaSlip
/** what only Java has room for: a full int, a case without its break, a field behind another name */
export type JavaSlip = 'wrapped' | 'through' | 'self' | 'above' | 'hash'

export interface Edit {
  slip: SlipName
  /** lower is the likelier slip; the first that proves right is the one told */
  rank: number
  at: At
  /** the node whose values tell the story */
  watch: Expr | Stmt
  /** what is written there now, and what would be right: only for our own words, never shown as the answer */
  was?: string
  now?: string
  apply(): () => void
}

export type Add = (slip: SlipName, rank: number, watch: Expr | Stmt, apply: () => () => void, more?: Partial<Edit>) => void

/** What is known about the whole program before any edit is made. */
export interface Setting {
  d: Dialect
  /** names the task hands over before the program runs, and their values on the first night, as text */
  given: Map<string, string>
  /** is a value given back, and not a sign printed? */
  gives: boolean
  /** whole numbers written in the program, the likeliest pieces of an unfinished sum */
  numbers: number[]
  /** what the program's objects keep: left, next, coins */
  parts: string[]
  /** the words of all the nights and of the program itself, for the ones in quotes that miss a letter */
  words: string[]
  /** the program's own functions */
  own: string[]
  /** the ones that print by themselves */
  loud: string[]
}

/** Turn one node into another where it stands, and hand back the way back. */
export function put(node: Expr, next: ExprKind): () => void
export function put(node: Stmt, next: StmtKind): () => void
export function put(node: object, next: object): () => void {
  const old = { ...node }, { line, col, endLine, end } = node as At
  const become = (x: object) => { for (const k of Object.keys(node)) delete (node as Record<string, unknown>)[k]; Object.assign(node, x) }
  become({ line, col, endLine, end, ...next })
  return () => become(old)
}

/** Take statements out of a block, put others in, and hand back the way back. */
export function splice(block: Stmt[], at: number, gone: number, ...fresh: Stmt[]): () => void {
  const old = [...block]
  block.splice(at, gone, ...fresh)
  return () => { block.splice(0, block.length, ...old) }
}
export const both = (...undo: (() => void)[]) => () => { for (const u of undo.reverse()) u() }

export const as = (at: At, kind: ExprKind): Expr => ({ line: at.line, col: at.col, endLine: at.endLine, end: at.end, ...kind })
export const num = (at: At, v: number): Expr => (v < 0 ? as(at, { k: 'un', op: '-', x: as(at, { k: 'num', v: -v, type: 'int' }) }) : as(at, { k: 'num', v, type: 'int' }))
export const call = (at: At, name: string, ...args: Expr[]): Expr => as(at, { k: 'call', fn: as(at, { k: 'name', id: name }), args, kw: [] })
export const method = (x: Expr, name: string, ...args: Expr[]): Expr => as(x, { k: 'call', fn: as(x, { k: 'attr', x, name }), args, kw: [] })
export const plus = (x: Expr, by: number): ExprKind => ({ k: 'bin', op: by < 0 ? '-' : '+', l: { ...x }, r: num(x, Math.abs(by)) })
export const isNum = (e: Expr | undefined, v?: number): e is Expr & { k: 'num' } => e?.k === 'num' && (v === undefined || e.v === v)
/** a plain number, with its sign */
export const value = (e: Expr | undefined): number | undefined => (e?.k === 'num' ? e.v : e?.k === 'un' && e.op === '-' && e.x.k === 'num' ? -e.x.v : undefined)
/** name( or .name( of a call */
export const called = (e: Expr): string => (e.k !== 'call' ? '' : e.fn.k === 'name' ? e.fn.id : e.fn.k === 'attr' ? '.' + e.fn.name : '')
/** the node without its place, for putting it somewhere else */
export function kind(e: Expr): ExprKind { const { line: _l, col: _c, endLine: _e, end: _n, ...rest } = e; return rest as ExprKind }
export function drop<T>(xs: T[], i: number): () => void { const [x] = xs.splice(i, 1); return () => { xs.splice(i, 0, x!) } }

export const leaves = (s: Stmt): boolean => s.k === 'return' || s.k === 'break' || s.k === 'continue' || s.k === 'raise'
export const isPrint = (s: Stmt | undefined): boolean => s?.k === 'expr' && /^(print|\.println|\.print)$/.test(called(s.x))
/** an empty line in the place of this one */
export const pass = (s: Stmt): Stmt => ({ line: s.line, col: s.col, endLine: s.endLine, end: s.end, k: 'pass' })
export const setTo = (at: Stmt, target: Expr, x: Expr): Stmt => ({ ...pass(at), k: 'set', targets: [target], x })
