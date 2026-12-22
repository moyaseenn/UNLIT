/**
 * The small tree that Python and Java programs are both read into.
 *
 * It exists for one reason: to check a guess about a mistake before anybody
 * hears it. The explainer changes one thing in this tree, runs it again on the
 * same tries, and only speaks if every lamp would light. So the nodes are plain
 * objects that can be edited in place and put back.
 */

/** Lines and columns count from 1. `end` is one past the last character. */
export interface At {
  line: number
  col: number
  endLine: number
  end: number
}

export interface Param {
  name: string
  /** the value it has when none is given */
  value?: Expr
  /** collects the rest, *args in Python and int... in Java */
  rest?: boolean
  type?: string
}

export interface Gen {
  target: Expr
  iter: Expr
  tests: Expr[]
}

export interface FormatPart {
  x: Expr
  /** r, s, a or nothing, as after the ! in {x!r} */
  how: string
  spec: (string | FormatPart)[]
}

export type ExprKind =
  | { k: 'num'; v: number; type: 'int' | 'real' | 'long' }
  | { k: 'str'; v: string }
  | { k: 'char'; v: string }
  | { k: 'lit'; v: boolean | null }
  | { k: 'name'; id: string }
  | { k: 'items'; shape: 'list' | 'tuple' | 'set' | 'array'; xs: Expr[]; type?: string }
  | { k: 'dict'; keys: Expr[]; vals: Expr[] }
  | { k: 'bin'; op: string; l: Expr; r: Expr }
  | { k: 'un'; op: string; x: Expr }
  | { k: 'bool'; op: 'and' | 'or'; xs: Expr[] }
  | { k: 'cmp'; l: Expr; ops: string[]; rs: Expr[] }
  | { k: 'call'; fn: Expr; args: Expr[]; kw: [string, Expr][] }
  | { k: 'attr'; x: Expr; name: string }
  | { k: 'sub'; x: Expr; i: Expr }
  | { k: 'slice'; a?: Expr; b?: Expr; c?: Expr }
  | { k: 'cond'; test: Expr; a: Expr; b: Expr }
  | { k: 'lambda'; params: Param[]; body: Expr | Stmt[] }
  | { k: 'comp'; shape: 'list' | 'set' | 'dict' | 'gen'; x: Expr; val?: Expr; gens: Gen[] }
  | { k: 'format'; parts: (string | FormatPart)[] }
  | { k: 'star'; x: Expr }
  // Java only, from here on
  | { k: 'assign'; target: Expr; op: string; x: Expr; old: boolean }
  /** with a body it is a class without a name */
  | { k: 'new'; type: string; args: Expr[]; body?: Stmt[] }
  /** new int[3][4] */
  | { k: 'block'; type: string; sizes: Expr[] }
  | { k: 'cast'; type: string; x: Expr }
  | { k: 'is'; x: Expr; type: string; name?: string }
  | { k: 'choose'; on: Expr; arms: Arm[] }
  /** String::length */
  | { k: 'ref'; x: Expr; name: string }

export type Expr = At & ExprKind

export interface Arm {
  /** empty for default */
  labels: Expr[]
  /** `case x ->` runs one arm, `case x:` falls through */
  arrow: boolean
  body: Stmt[]
  value?: Expr
}

export interface Catch {
  types: Expr[]
  name?: string
  body: Stmt[]
  at: At
}

export type StmtKind =
  | { k: 'expr'; x: Expr }
  /** Java: `type` when this line also makes the name, `fixed` for a static field */
  | { k: 'set'; targets: Expr[]; x: Expr; type?: string; fixed?: boolean }
  | { k: 'aug'; target: Expr; op: string; x: Expr }
  /** `elif` means it was written as elif or else if, so it sits in the other branch of the one above */
  | { k: 'if'; test: Expr; body: Stmt[]; other: Stmt[]; elif: boolean }
  | { k: 'while'; test: Expr; body: Stmt[]; other: Stmt[] }
  | { k: 'for'; target: Expr; iter: Expr; body: Stmt[]; other: Stmt[]; type?: string }
  /** Java: the type it gives back, `fixed` for static, `empty` for one without a body, '<init>' for a constructor */
  | { k: 'def'; name: string; params: Param[]; body: Stmt[]; type?: string; fixed?: boolean; empty?: boolean }
  /** Java: what kind it is, the parts of a record, the names of an enum */
  | { k: 'class'; name: string; bases: Expr[]; body: Stmt[]; shape?: 'class' | 'interface' | 'record' | 'enum'; params?: Param[]; names?: { name: string; args: Expr[] }[] }
  | { k: 'return'; x?: Expr }
  | { k: 'raise'; x?: Expr }
  /** `open`: the things Java opens in round brackets and closes by itself */
  | { k: 'try'; body: Stmt[]; catches: Catch[]; other: Stmt[]; last: Stmt[]; open?: Stmt[] }
  | { k: 'with'; x: Expr; as?: Expr; body: Stmt[] }
  | { k: 'import'; from?: string; names: [string, string][] }
  | { k: 'break' }
  | { k: 'continue' }
  | { k: 'pass' }
  | { k: 'outer'; how: 'global' | 'nonlocal'; names: string[] }
  | { k: 'del'; xs: Expr[] }
  | { k: 'assert'; test: Expr; x?: Expr }
  /** yield */
  | { k: 'give'; x?: Expr }
  // Java only, from here on
  /** a name that is made and gets no value yet */
  | { k: 'local'; type: string; name: string; fixed?: boolean }
  | { k: 'loop'; init: Stmt[]; test?: Expr; step: Stmt[]; body: Stmt[] }
  | { k: 'again'; body: Stmt[]; test: Expr }
  | { k: 'group'; body: Stmt[] }
  | { k: 'choice'; on: Expr; arms: Arm[] }

export type Stmt = At & StmtKind

/** Something this small reader does not know. The explainer then stays quiet about causes. */
export class Beyond extends Error {}

export interface Visit {
  expr?(e: Expr): void
  /** `block` is the list the statement sits in, `loops` how many loops are around it inside its function */
  stmt?(s: Stmt, block: Stmt[], index: number, around: Stmt[]): void
}

/** Walk every statement and expression, outside in and top to bottom. */
export function walk(block: Stmt[], visit: Visit, around: Stmt[] = []): void {
  block.forEach((s, i) => {
    visit.stmt?.(s, block, i, around)
    const inside = [...around, s]
    const blocks: Stmt[][] = []
    const on = (e: Expr | undefined) => e && walkExpr(e, visit, inside)
    switch (s.k) {
      case 'expr': on(s.x); break
      case 'set': on(s.x); s.targets.forEach(on); break
      case 'aug': on(s.target); on(s.x); break
      case 'if': on(s.test); blocks.push(s.body, s.other); break
      case 'while': on(s.test); blocks.push(s.body, s.other); break
      case 'for': on(s.iter); on(s.target); blocks.push(s.body, s.other); break
      case 'def': s.params.forEach(p => on(p.value)); blocks.push(s.body); break
      case 'class': s.bases.forEach(on); s.names?.forEach(n => n.args.forEach(on)); blocks.push(s.body); break
      case 'return': case 'raise': case 'give': on(s.x); break
      case 'try': blocks.push(s.open ?? [], s.body, ...s.catches.map(c => c.body), s.other, s.last); break
      case 'with': on(s.x); on(s.as); blocks.push(s.body); break
      case 'del': s.xs.forEach(on); break
      case 'assert': on(s.test); on(s.x); break
      case 'loop': blocks.push(s.init); on(s.test); blocks.push(s.body, s.step); break
      case 'again': blocks.push(s.body); on(s.test); break
      case 'group': blocks.push(s.body); break
      case 'choice': on(s.on); s.arms.forEach(a => { a.labels.forEach(on); on(a.value); blocks.push(a.body) }); break
      default:
    }
    for (const b of blocks) walk(b, visit, inside)
  })
}

function walkExpr(e: Expr, visit: Visit, around: Stmt[]): void {
  visit.expr?.(e)
  const on = (x: Expr | undefined) => x && walkExpr(x, visit, around)
  const parts = (ps: (string | FormatPart)[]) => ps.forEach(p => { if (typeof p !== 'string') { on(p.x); parts(p.spec) } })
  switch (e.k) {
    case 'items': e.xs.forEach(on); break
    case 'dict': e.keys.forEach(on); e.vals.forEach(on); break
    case 'bin': on(e.l); on(e.r); break
    case 'un': case 'star': case 'cast': case 'is': case 'attr': case 'ref': on(e.x); break
    case 'bool': e.xs.forEach(on); break
    case 'cmp': on(e.l); e.rs.forEach(on); break
    case 'call': on(e.fn); e.args.forEach(on); e.kw.forEach(([, x]) => on(x)); break
    case 'sub': on(e.x); on(e.i); break
    case 'slice': on(e.a); on(e.b); on(e.c); break
    case 'cond': on(e.test); on(e.a); on(e.b); break
    case 'lambda': if (Array.isArray(e.body)) walk(e.body, visit, around); else on(e.body); break
    case 'comp': e.gens.forEach(g => { on(g.iter); on(g.target); g.tests.forEach(on) }); on(e.x); on(e.val); break
    case 'format': parts(e.parts); break
    case 'assign': on(e.target); on(e.x); break
    case 'new': e.args.forEach(on); if (e.body) walk(e.body, visit, around); break
    case 'block': e.sizes.forEach(on); break
    case 'choose': on(e.on); e.arms.forEach(a => { a.labels.forEach(on); on(a.value); walk(a.body, visit, around) }); break
    default:
  }
}
