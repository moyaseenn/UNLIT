/**
 * Where a line belongs that isn't there, and where a name was made that nobody uses.
 *
 * An error, and a value that is wrong, show up on the line that needs something. The line that has to change is often another one: the
 * one that spelled the name differently, or the end of a loop in which nothing goes into the list. This finds that place from the program alone, and
 * finds nothing when more than one place would do.
 */
import type { Lang } from '../types'
import { readPython } from './mini/read-python'
import { Beyond, walk, type Expr, type Stmt } from './mini/tree'

type Loop = Stmt & { k: 'for' | 'while' | 'loop' | 'again' }
type Def = Stmt & { k: 'def' }
export const isLoop = (s: Stmt | undefined): s is Loop => s?.k === 'for' || s?.k === 'while' || s?.k === 'loop' || s?.k === 'again'

let last: { code: string; tree: Stmt[] | undefined } | undefined
/** The program as a tree, when it can be read. */
export function treeOf(lang: Lang, code: string): Stmt[] | undefined {
  if (lang !== 'python') return undefined
  if (last?.code !== code) last = { code, tree: attempt(() => readPython(code)) }
  return last.tree
}
function attempt<T>(read: () => T): T | undefined { try { return read() } catch (e) { if (e instanceof Beyond) return undefined; throw e } }

/** the blocks a line has under it */
const under = (s: Stmt): Stmt[][] => (s.k === 'if' || s.k === 'while' || s.k === 'for' ? [s.body, s.other] : s.k === 'try' ? [s.body, ...s.catches.map(c => c.body), s.other, s.last] : 'body' in s ? [s.body] : [])
/** the last line of a block, with everything that hangs under it */
export function endOf(block: Stmt[]): number {
  const s = block.at(-1); if (!s) return 0
  const below = under(s).findLast(b => b.length)
  return below ? endOf(below) : s.endLine
}
/** Can the program come to the end of these lines without a `return`? */
export function runsOut(block: Stmt[]): boolean {
  const s = block.at(-1)
  if (!s) return true
  if (s.k === 'return' || s.k === 'raise') return false
  if (s.k === 'if') return !s.other.length || runsOut(s.body) || runsOut(s.other)
  if (s.k === 'try') return runsOut(s.last.length ? s.last : s.other.length ? s.other : s.body) || s.catches.some(c => runsOut(c.body))
  if (s.k === 'with') return runsOut(s.body)
  return !(s.k === 'while' && s.test.k === 'lit' && s.test.v === true)
}
/** the function a line stands in, or nothing for the program itself */
export function homeAt(tree: Stmt[], line: number): Def | undefined {
  let home: Def | undefined
  walk(tree, { stmt: s => { if (s.k === 'def' && s.line <= line && endOf(s.body) >= line) home = s } })
  return home
}
/** the loops around a line, from the outside in, without leaving its function */
function loopsAt(block: Stmt[], line: number): Loop[] {
  const out: Loop[] = []
  walk(block, { stmt: (s, _b, _i, around) => { if (isLoop(s) && (s.line < line || (s.k === 'while' && s.line === line)) && endOf(s.body) >= line && !around.some(a => a.k === 'def' || a.k === 'class')) out.push(s) } })
  return out
}

// What is read and what is lost ----------------------------------------------------

/** the names a piece of code reads. What a list builds for itself inside its brackets has names of its own */
export function readIn(e: Expr | undefined, out = new Set<string>()): Set<string> {
  if (!e) return out
  if (e.k === 'comp' || e.k === 'lambda') {
    const own = new Set<string>(), inside = new Set<string>()
    if (e.k === 'lambda') { e.params.forEach(p => own.add(p.name)); if (!Array.isArray(e.body)) readIn(e.body, inside) } else {
      e.gens.forEach((g, i) => { readIn(g.iter, i ? inside : out); readIn(g.target, own); g.tests.forEach(t => readIn(t, inside)) })
      readIn(e.x, inside); readIn(e.val, inside)
    }
    for (const n of inside) if (!own.has(n)) out.add(n)
    return out
  }
  if (e.k === 'name') out.add(e.id)
  const on = (v: unknown): void => { if (Array.isArray(v)) v.forEach(on); else if (v && typeof v === 'object') { if ('k' in v) readIn(v as Expr, out); else Object.values(v).forEach(on) } }
  Object.values(e).forEach(on)
  return out
}

/** A value that was saved and that nobody can ever look at. `by`: the line that writes over it first, when there is one. */
export interface Lost { id: string; line: number; how: 'set' | 'aug' | 'for' | 'as' | 'param'; from?: Expr; by?: number }

type Live = Set<string>
interface Way { after: Live; again: Live; ends: Live }
const join = (...all: (Live | undefined)[]): Live => new Set(all.flatMap(s => [...(s ?? [])]))

/**
 * Everything in one function, or in the program outside of all functions, that is saved for nobody. Read from the end to the start: a name is wanted
 * as long as some line further on reads it. A name that only counts itself up is wanted by nobody.
 */
export function lostIn(tree: Stmt[], home: Def | undefined): Lost[] {
  const block = home ? home.body : tree, lost = new Map<object, Lost>(), pinned = new Set<string>()
  // What a function or a class inside it reads may be read at any time.
  walk(block, { stmt: s => {
    if (s.k === 'def') walk([s], { expr: e => { if (e.k === 'name') pinned.add(e.id) } })
    if (s.k === 'class') walk([s], { expr: e => { if (e.k === 'name') pinned.add(e.id) } })
    if (s.k === 'outer') s.names.forEach(n => pinned.add(n))
  } })
  const reads = (live: Live, ...es: (Expr | undefined)[]): Live => { const out = new Set(live); for (const e of es) readIn(e, out); return out }
  const write = (t: Expr | undefined, live: Live, how: Lost['how'], line: number, from?: Expr): Live => {
    if (!t) return live
    if (t.k === 'items') return t.xs.reduce((l, x) => write(x, l, how, line, from), live)
    if (t.k === 'star') return write(t.x, live, how, line, from)
    if (t.k !== 'name') return reads(live, t)
    if (live.has(t.id) || pinned.has(t.id)) lost.delete(t); else lost.set(t, { id: t.id, line, how, ...(from && { from }) })
    const out = new Set(live); out.delete(t.id); return out
  }
  const run = (b: Stmt[], after: Live, w: Way): Live => b.reduceRight((live, s) => one(s, live, w), after)
  const rounds = (after: Live, body: (live: Live) => Live): Live => {
    let live = new Set(after)
    for (let n = 0; n < 9; n++) { const next = join(live, body(live)); if (next.size === live.size) break; live = next }
    return live
  }
  const one = (s: Stmt, live: Live, w: Way): Live => {
    switch (s.k) {
      case 'expr': return reads(live, s.x)
      case 'set': return reads(s.targets.reduceRight((l, t) => write(t, l, 'set', s.line, s.x), live), s.x)
      case 'aug': {
        if (s.target.k !== 'name') return reads(live, s.target, s.x)
        const wanted = live.has(s.target.id) || pinned.has(s.target.id)
        if (wanted) lost.delete(s.target); else lost.set(s.target, { id: s.target.id, line: s.line, how: 'aug' })
        return reads(live, s.x)
      }
      case 'if': return reads(join(run(s.body, live, w), run(s.other, live, w)), s.test)
      case 'while': { const out = run(s.other, live, w); return rounds(reads(out, s.test), l => reads(run(s.body, l, { ...w, after: live, again: l }), s.test)) }
      case 'for': { const out = run(s.other, live, w); return reads(rounds(out, l => write(s.target, run(s.body, l, { ...w, after: live, again: l }), 'for', s.line)), s.iter) }
      case 'try': {
        const end = run(s.last, live, w), caught = join(...s.catches.map(c => run(c.body, end, w)))
        // Any line in there may break, and then the others go on with what there is.
        const kept = [...caught, ...run(s.last, live, w)].filter(n => !pinned.has(n)); kept.forEach(n => pinned.add(n))
        const out = join(run(s.body, run(s.other, end, w), w), caught); kept.forEach(n => pinned.delete(n))
        return out
      }
      case 'with': return reads(write(s.as, run(s.body, live, w), 'as', s.line), s.x)
      case 'return': return reads(w.ends, s.x)
      case 'raise': return reads(join(w.ends, pinned), s.x)
      case 'give': return reads(live, s.x)
      case 'break': return new Set(w.after)
      case 'continue': return new Set(w.again)
      case 'del': return reads(live, ...s.xs)
      case 'assert': return reads(live, s.test, s.x)
      case 'def': return s.params.reduce((l, p) => reads(l, p.value), live)
      case 'class': return reads(live, ...s.bases)
      default: return live
    }
  }
  const none = new Set<string>(), first = run(block, none, { after: none, again: none, ends: none })
  if (home) for (const p of home.params) if (!first.has(p.name) && !pinned.has(p.name)) lost.set(p, { id: p.name, line: home.line, how: 'param' })
  // The next line that saves under the same name wrote over it.
  return [...lost.values()].sort((a, b) => a.line - b.line).map(l => {
    let by: number | undefined
    walk(block, { stmt: s => { if (by === undefined && s.line > l.line && namesSet(s).has(l.id)) by = s.line } })
    return { ...l, ...(by !== undefined && { by }) }
  })
}

/** the names a line gives a value to */
export function namesSet(s: Stmt): Set<string> {
  const out = new Set<string>(), on = (t: Expr | undefined): void => { if (t?.k === 'name') out.add(t.id); else if (t?.k === 'items') t.xs.forEach(on); else if (t?.k === 'star') on(t.x) }
  if (s.k === 'set') s.targets.forEach(on); else if (s.k === 'aug' || s.k === 'for') on(s.target); else if (s.k === 'with') on(s.as); else if (s.k === 'local') out.add(s.name)
  return out
}

/** Does this line put something new into the thing with that name: a new value, a new thing in it, or a new thing in one of its places? */
export function moves(s: Stmt, id: string): boolean {
  if (namesSet(s).has(id)) return true
  const root = (e: Expr | undefined): string | undefined => (e?.k === 'name' ? e.id : e?.k === 'sub' || e?.k === 'attr' ? root(e.x) : undefined)
  if (s.k === 'set' && s.targets.some(t => root(t) === id)) return true
  if (s.k === 'aug' && root(s.target) === id) return true
  if (s.k === 'del' && s.xs.some(x => root(x) === id)) return true
  const { x } = s as { x?: Expr }
  return s.k !== 'def' && s.k !== 'class' && !!x && calls(x).some(c => c.fn.k === 'attr' && root(c.fn.x) === id && !LOOKS.test(c.fn.name))
}
/** tools behind a dot that leave the thing in front of it as it is */
const LOOKS = /^(get|keys|values|items|count|index|copy|find|join|split|strip|lower|upper|startswith|endswith|isdigit|isalpha|replace|union|intersection|difference|format|size|isEmpty|contains|containsKey|containsValue|getOrDefault|equals|length|charAt|substring|indexOf|toString|keySet|entrySet|getKey|getValue|peek|getFirst|getLast)$/
export function calls(e: Expr): (Expr & { k: 'call' })[] {
  const out: (Expr & { k: 'call' })[] = []
  const on = (v: unknown): void => { if (Array.isArray(v)) v.forEach(on); else if (v && typeof v === 'object') { if ((v as Expr).k === 'call') out.push(v as Expr & { k: 'call' }); Object.values(v).forEach(on) } }
  on(e)
  return out
}

// The place for a line that isn't there --------------------------------------------

const mentions = (block: Stmt[], id: string): boolean => { let found = false; walk(block, { expr: e => { if (e.k === 'name' && e.id === id) found = true } }); return found }

/**
 * `total += n` in a loop, and no `total` before it: the first value belongs above the loop that does the adding, and not above the line that adds. That
 * is the biggest loop in which nobody else reads the name. The loop's line, or nothing when the name never changes in there.
 */
export function firstValue(tree: Stmt[], line: number, id: string): Loop | undefined {
  const home = homeAt(tree, line), loops = loopsAt(home ? home.body : tree, line)
  let at: Loop | undefined = loops.pop(), changes = false
  while (at && loops.length && !outside(loops.at(-1)!, at, id)) at = loops.pop()
  if (at) walk(at.body, { stmt: (s, block, i) => {
    changes ||= moves(s, id)
    // A line right below that gives it a value from something else only stands too far down.
    if (s.line <= line && endOf([s]) >= line && !isLoop(s) && block.slice(i + 1).some(n => n.k === 'set' && namesSet(n).has(id) && !readIn(n.x).has(id))) at = undefined
  } })
  return changes ? at : undefined
}
/** Is this name read in the big loop, on a line that isn't in the small one? */
function outside(big: Loop, small: Loop, id: string): boolean {
  let found = false
  const lo = small.line, hi = endOf(small.body)
  walk(big.body, { expr: e => { if (e.k === 'name' && e.id === id && (e.line < lo || e.line > hi)) found = true } })
  return found
}

/** a line that leaves this round, or the loop */
const goes = (s: Stmt | undefined): boolean => s?.k === 'break' || s?.k === 'continue' || s?.k === 'return'
/** The line beside which a missing line of a loop belongs. That is its last one. When that one only leaves, whatever comes after it never runs: then it is the question in front of the way out. */
export interface Seat { line: number; out: boolean }
export function seatIn(loop: Loop): Seat {
  const s = loop.body.at(-1)
  if (s?.k === 'if' && !s.other.length && goes(s.body.at(-1))) return { line: s.line, out: true }
  if (s?.k === 'try' && !s.last.length && !s.other.length && s.catches.every(c => goes(c.body.at(-1)))) return { line: endOf(s.body), out: false }
  return { line: endOf(loop.body), out: false }
}

/**
 * A name got its value on line `from`, and no line changes it after that. The loop in which that was meant to happen: the one that reads it, or else the only one
 * between that line and the line that hands it out. Nothing when there are several.
 */
export function roundsFor(tree: Stmt[], from: number, id: string): Loop | undefined {
  const home = homeAt(tree, from), all: Loop[] = []
  walk(home ? home.body : tree, { stmt: (s, _b, _i, around) => { if (isLoop(s) && s.line > from && !around.some(a => isLoop(a) || a.k === 'def' || a.k === 'class')) all.push(s) } })
  // The line may stand in a loop itself, and then the rounds further in are meant.
  if (!all.length) walk(home ? home.body : tree, { stmt: (s, _b, _i, around) => { if (isLoop(s) && s.line > from && around.filter(isLoop).every(a => a.line < from)) all.push(s) } })
  const reading = all.filter(l => mentions(l.body, id) || (l.k === 'while' && readIn(l.test).has(id)))
  return reading.length === 1 ? reading[0] : all.length === 1 ? all[0] : undefined
}

// Loops that never end ---------------------------------------------------------------

/** tools that give the same answer every time, and change nothing */
const PURE = /^(len|int|float|str|bool|abs|min|max|sum|sorted|range|round|list|tuple|set|dict|enumerate|zip|any|all|isinstance|ord|chr|reversed|divmod|pow|type|repr)$/
const tame = (e: Expr | undefined): boolean => !e || calls(e).every(c => (c.fn.k === 'name' ? PURE.test(c.fn.id) : c.fn.k === 'attr' && LOOKS.test(c.fn.name)))

/**
 * Does everything a loop asks about stay the same from round to round? Then no round can end it, and a line is missing in it. A name changes when it is made
 * from itself, from another one that changes, or by a tool nobody here can look into. The names the loop asks about, or nothing.
 */
export function stillIn(loop: Loop): string[] | undefined {
  if (loop.k !== 'while') return undefined
  const asks: Expr[] = loop.test.k === 'lit' ? [] : [loop.test], from = new Map<string, Set<string>>(), wild = new Set<string>(), inside = new Set<string>()
  walk(loop.body, { stmt: (s, _b, _i, around) => {
    if (s.k === 'if' && [...s.body, ...s.other].some(b => b.k === 'break' || b.k === 'return') && !around.some(a => a.k === 'def')) asks.push(s.test)
    const made = namesSet(s), x = s.k === 'set' || s.k === 'aug' ? s.x : s.k === 'for' ? s.iter : undefined
    for (const n of made) {
      const of = from.get(n) ?? from.set(n, new Set()).get(n)!
      readIn(x).forEach(r => of.add(r))
      // A line that only runs in some rounds may bring another value in this one.
      if (s.k === 'aug' || !tame(x) || s.k === 'with' || (s.k === 'set' && around.length > 0)) wild.add(n)
    }
    for (const e of [x, ...('x' in s && s.k !== 'set' && s.k !== 'aug' ? [s.x as Expr | undefined] : []), ...(s.k === 'if' || s.k === 'while' ? [s.test] : [])]) if (e) for (const c of calls(e)) if (!(c.fn.k === 'name' && (PURE.test(c.fn.id) || c.fn.id === 'print'))) {
      if (c.fn.k === 'attr' && LOOKS.test(c.fn.name)) continue
      // What a function of somebody's own gets handed may come back changed.
      const at = c.fn.k === 'attr' ? readIn(c.fn.x) : new Set<string>()
      if (c.fn.k === 'attr') at.forEach(n => wild.add(n))
      if (!(c.fn.k === 'attr' && /^(append|add|insert|extend|appendleft|remove|discard)$/.test(c.fn.name))) c.args.forEach(a => readIn(a).forEach(n => wild.add(n)))
    }
    if (s.k === 'set' || s.k === 'aug') for (const t of s.k === 'set' ? s.targets : [s.target]) if (t.k === 'sub' || t.k === 'attr') readIn(t).forEach(n => inside.add(n))
    if (s.k === 'del') s.xs.forEach(e => readIn(e).forEach(n => wild.add(n)))
  } })
  if (asks.some(a => !tame(a))) return undefined
  const changes = (n: string): boolean => {
    const seen = new Set<string>(), queue = [n]
    while (queue.length) { const at = queue.pop()!; if (wild.has(at)) return true; for (const m of from.get(at) ?? []) { if (m === n) return true; if (!seen.has(m)) { seen.add(m); queue.push(m) } } }
    // It is made from others, and one of those may go round in a circle of its own.
    return [...seen].some(m => circle(m))
  }
  const circle = (n: string): boolean => { const seen = new Set<string>(), queue = [...(from.get(n) ?? [])]; while (queue.length) { const at = queue.pop()!; if (at === n) return true; if (!seen.has(at)) { seen.add(at); queue.push(...(from.get(at) ?? [])) } } return false }
  const names = [...new Set(asks.flatMap(a => [...readIn(a)]))].filter(n => !PURE.test(n)), only = new Set<string>(), whole = new Set<string>()
  // `light is not None` asks for the thing itself, whatever is changed in it.
  const parts = (e: Expr): void => { if (e.k === 'bool') e.xs.forEach(parts); else if (e.k === 'cmp' && e.l.k === 'name' && e.ops.length === 1 && /^is/.test(e.ops[0]!) && e.rs[0]?.k === 'lit') only.add(e.l.id); else readIn(e).forEach(n => whole.add(n)) }
  asks.forEach(parts)
  if (names.some(n => inside.has(n) && whole.has(n)) || [...from.values()].some(of => [...of].some(n => inside.has(n)))) return undefined
  return names.length && !names.some(changes) ? names : undefined
}

// Calls that only give something back --------------------------------------------

/**
 * Does calling this name only work something out? Then a line that does nothing but call it has lost the answer. The function gives a value back, prints nothing,
 * and leaves everything it was handed the way it was. Making an object of a class counts too, as long as it only fills the object.
 */
export function onlyWorksOut(trees: Stmt[][], name: string, asked: string[] = []): boolean {
  let of: Stmt | undefined
  for (const tree of trees) for (const s of tree) if ((s.k === 'def' || s.k === 'class') && s.name === name) of = s
  const made = of?.k === 'class' ? of.body.find((s): s is Def => s.k === 'def' && s.name === '__init__') : undefined, fn = of?.k === 'def' ? of : made
  if (of?.k === 'class' && (of.bases.length || !fn)) return !of.bases.length
  if (!fn || asked.includes(name)) return !!fn
  let gives = !!made, quiet = true
  const own = new Set<string>(), all: Stmt[] = []
  walk(fn.body, { stmt: s => { all.push(s); if (s.k !== 'set' || !moved(s.x)) namesSet(s).forEach(n => own.add(n)) } })
  // Whatever is not made in here belongs to somebody else: what was handed over, what stands outside, and other names for those.
  const self = made && fn.params[0]?.name, other = (n: string): boolean => n !== self && (!own.has(n) || fn.params.some(p => p.name === n))
  for (const s of all) {
    if (s.k === 'return' && s.x && !(s.x.k === 'lit' && s.x.v === null)) gives = true
    if (s.k === 'outer' || s.k === 'del' || s.k === 'raise' || s.k === 'with') quiet = false
    const named = new Set([...(s.k === 'set' ? s.targets : s.k === 'aug' ? [s.target] : []), ...('x' in s && s.x ? [s.x] : [])].flatMap(e => [...readIn(e)]))
    for (const n of named) if (other(n) && !namesSet(s).has(n) && moves(s, n)) quiet = false
  }
  walk(fn.body, { expr: e => { if (e.k === 'call' && e.fn.k === 'name' && !PURE.test(e.fn.id) && !onlyWorksOut(trees, e.fn.id, [...asked, name])) quiet = false } })
  return gives && quiet
}
/** is this the thing itself and no new one? Then what happens to it happens to the one that was handed over */
const moved = (e: Expr): boolean => e.k === 'name' || e.k === 'attr' || e.k === 'sub'
