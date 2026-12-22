/**
 * Runs the failed night once more with ears open, and writes down what every
 * line was worth, every question and its answer, every value that was saved,
 * and every thing that was put into a row.
 */
import { firstRow, type Look } from './look'
import { isPrint } from './mini/graft'
import { Fn, Obj, Seq, Thrown, TooLong, type Machine, type Value } from './mini/machine'
import { STEPS } from './mini/slips'
import { Beyond, walk, type Expr, type Stmt } from './mini/tree'
import { short } from './say'

export type Loop = Stmt & { k: 'for' | 'while' | 'loop' | 'again' }
/** What each part of a line was worth at one moment. */
export type Values = Map<Expr, Value>
export interface Event {
  stmt: Stmt
  values: Values
  /** for a part that is a call: the `return` it came back from */
  backs: Map<Expr, Back>
  /** when it happened, in which of all the calls, and for which object */
  at: number
  call: number
  self?: Obj | undefined
  /** the loop around it, and the round that one is in */
  loop?: Loop | undefined
  round: number
  /** what the loop around it was at */
  who?: [name: string, v: Value] | undefined
}
/** a question, and the answer it got */
export interface Asked extends Event { test: Expr; yes: boolean }
/** a value saved under a name, or in a field of an object */
export interface Save extends Event { id: string; of?: Obj | undefined; x: Expr; v: Value }
/** a thing put into a row, or into the list a comprehension makes */
export interface Put extends Event { row: string | Expr; x: Expr; v: Value }
export interface Back extends Event { x: Expr; v: Value }

/** Where in the program things are that matter for the story. */
export interface Plan {
  /** the player's program; what the night brings along runs too, and is never spoken of */
  tree: Stmt[]
  mine: Set<Stmt>
  around: Map<Stmt, { loops: Loop[]; home: Stmt | undefined; block: Stmt[]; ifs: Stmt[]; catching: boolean }>
  /** names under which some line of the player saves something */
  saved: Set<string>
  /** the player's own functions and classes */
  own: Set<string>
}

/** The run, as it was heard up to the moment when the wrong thing came out. */
export interface Heard {
  java: boolean
  plan: Plan
  m: Machine
  /** the check's own call, or the print that wrote the wrong row */
  end: Back
  asks: Asked[]
  saves: Save[]
  puts: Put[]
  /** what each `for` walks through, the last time it began */
  rows: Map<Expr, Value>
}

/** a value as code writes it, or nothing when it is an object without a plain look */
export function code(m: Machine, v: Value | undefined, most = 26): string | undefined {
  if (v === undefined || v instanceof Fn) return undefined
  try { return short(m.repr(v).replace(/<class '(?:__main__\.)?([\w.]+)'>/g, '$1'), most) } catch (e) { if (e instanceof Beyond || e instanceof Thrown || e instanceof TooLong) return undefined; throw e }
}

const MOST = 600
/** The object that is meant when a name stands alone: only Java leaves out the `this`. */
function holder(m: Machine, id?: string): Obj | undefined {
  for (let at = m.now?.scope ?? null; at; at = at.up) {
    if (id !== undefined && at.vars.has(id)) return undefined
    if (at.self instanceof Obj && (id === undefined || at.self.fields.has(id))) return at.self
  }
  return undefined
}

export function listen(k: Look): Heard | undefined {
  const tree = k.r?.room.trees.get(''), n = k.c.bad.index
  if (!k.r || !tree) return undefined
  const plan: Plan = { tree, mine: new Set(), around: new Map(), saved: new Set(), own: new Set() }
  const prints = new Set<Expr>(), iters = new Set<Expr>(), returns = new Map<Expr, Stmt>(), tests = new Map<Expr, Stmt>(), puts = new Map<Expr, { row: string | Expr; x: Expr; stmt: Stmt }>()
  let here: Stmt | undefined
  const survey = (block: Stmt[], mine: boolean) => walk(block, { expr: e => { if (e.k === 'cond') tests.set(e.test, here!) }, stmt: (s, block, _i, around) => {
    here = s
    const home = around.findLast(a => a.k === 'def'), near = around.slice(home ? around.indexOf(home) : 0)
    plan.around.set(s, { home, block, loops: near.filter((a): a is Loop => a.k === 'for' || a.k === 'while' || a.k === 'loop' || a.k === 'again'), ifs: near.filter(a => a.k === 'if'), catching: near.some(a => a.k === 'try' && a.catches.some(c => c.body === block)) })
    if (mine) plan.mine.add(s)
    if (mine && (s.k === 'def' || s.k === 'class')) plan.own.add(s.name)
    if (s.k === 'return' && s.x) returns.set(s.x, s)
    if (s.k === 'for') iters.add(s.iter)
    if (s.k === 'expr' && isPrint(s)) prints.add(s.x)
    if ((s.k === 'if' || s.k === 'while' || s.k === 'loop' || s.k === 'again') && s.test) tests.set(s.test, s)
    if (mine && s.k === 'local') plan.saved.add(s.name)
    if (mine && s.k === 'set') for (const t of s.targets) for (const x of t.k === 'items' ? t.xs : [t]) if (x.k === 'name') plan.saved.add(x.id)
    if (mine && s.k === 'aug' && s.target.k === 'name') plan.saved.add(s.target.id)
    if (s.k === 'expr' && s.x.k === 'call' && s.x.fn.k === 'attr' && s.x.fn.x.k === 'name' && /^(append|add)$/.test(s.x.fn.name) && s.x.args[0]) puts.set(s.x, { row: s.x.fn.x.id, x: s.x.args[0], stmt: s })
    const x = s.k === 'set' || s.k === 'return' ? s.x : undefined
    if (x?.k === 'comp' && x.gens.length === 1) {
      puts.set(x.x, { row: x, x: x.x, stmt: s })
      if (x.gens[0]!.tests.length === 1) tests.set(x.gens[0]!.tests[0]!, s)
    }
  } })
  survey(k.r.room.around(n), false)
  survey(tree, true)
  const homeless: Stmt = { line: 0, col: 0, endLine: 0, end: 0, k: 'pass' }, asked = k.c.value ? k.r.room.call(n) : undefined
  // In a sign the first wrong letter counts, and the print that wrote it.
  const row = k.c.value ? 0 : firstRow(k), same = [...(k.g[row] ?? '')].findIndex((ch, i) => ch !== k.w[row]?.[i])
  if (k.c.value ? !asked : row < 0 || k.w[row] === undefined) return undefined
  const spot = k.c.value ? 0 : k.r.bad.out.split('\n').slice(0, row).reduce((n, r) => n + r.length + 1, 0) + (same < 0 ? k.g[row]!.length : same)

  // The same line has other values in every call, so each depth keeps its own.
  const last: Values[] = [], linked: Map<Expr, Back>[] = [], back: Back[] = [], quiet: number[] = []
  const heard: Omit<Heard, 'm' | 'end'> = { java: k.c.lang === 'java', plan, asks: [], saves: [], puts: [], rows: new Map() }
  let end: Back | undefined, clock = 0
  const event = (stmt: Stmt, x: Expr, m: Machine): Event => {
    const values: Values = new Map(), backs = new Map<Expr, Back>()
    walk([{ ...homeless, k: 'expr', x }], { expr: e => {
      const v = last[m.depth]?.get(e), b = linked[m.depth]?.get(e)
      if (v !== undefined) values.set(e, v)
      if (b) backs.set(e, b)
    } })
    const loop = plan.around.get(stmt)?.loops.at(-1), first = loop?.k === 'loop' ? loop.init[0] : undefined, hand = loop?.k === 'for' ? loop.target : first?.k === 'set' ? first.targets[0] : undefined
    const id = hand?.k === 'name' ? hand.id : undefined, v = id ? m.now?.scope.vars.get(id) : undefined
    return { stmt, values, backs, at: clock, call: m.frame, self: holder(m), loop, round: loop ? m.rounds.get(loop) ?? 0 : 0, who: id && v !== undefined ? [id, v] : undefined }
  }
  const o = k.r.room.run(n, STEPS, { hear: (at, v, m) => {
    if (end) return
    clock++
    if (at.k === 'set' || at.k === 'aug') {
      const save = (t: Expr, x: Expr, v: Value) => {
        const of = t.k === 'name' ? holder(m, t.id) : t.k === 'attr' ? last[m.depth]?.get(t.x) : undefined
        if (heard.saves.length < MOST && (t.k === 'name' || of instanceof Obj)) heard.saves.push({ ...event(at, x, m), id: (t as { id?: string; name?: string }).id ?? (t as { name: string }).name, of: of as Obj | undefined, x, v })
      }
      if (at.k === 'aug') save(at.target, at.x, v)
      else for (const t of at.targets) if (t.k === 'items' && v instanceof Seq) t.xs.forEach((t, i) => save(t, at.x.k === 'items' ? at.x.xs[i] ?? at.x : at.x, v.xs[i] ?? null)); else save(t, at.x, v)
      return
    }
    const x = at as Expr, d = m.depth, from = back[d + 1]
    ;(last[d] ??= new Map()).set(x, v)
    if (from && from.at > (quiet[d] ?? 0)) (linked[d] ??= new Map()).set(x, from); else linked[d]?.delete(x)
    quiet[d] = clock
    const test = tests.get(x), put = puts.get(x), out = returns.get(x)
    if (test && heard.asks.length < MOST) heard.asks.push({ ...event(test, x, m), test: x, yes: m.truth(v) })
    if (put && heard.puts.length < MOST) heard.puts.push({ ...event(put.stmt, put.x, m), row: put.row, x: put.x, v: last[d]!.get(put.x) ?? null })
    if (iters.has(x)) heard.rows.set(x, v)
    if (out) back[d] = { ...event(out, x, m), x, v }
    if (k.c.value ? x === asked : prints.has(x) && m.out.length > spot) end = { ...event((!k.c.value && m.now?.stmt) || homeless, x, m), x, v }
  } })
  // The run is over. A little more room, so that values can still be written out.
  o.machine.steps = 40_000
  return end && { ...heard, m: o.machine, end }
}
