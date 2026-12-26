/**
 * Small changes to whole lines: one step in or out, earlier or later, once
 * instead of every round, given back instead of printed.
 */
import type { Dialect } from './dialect'
import { onTruth, onUnfinished } from './edits-values'
import { as, both, call, called, isNum, isPrint, kind, leaves, method, num, pass, plus, put, setTo, splice, value, type Add, type Setting, type SlipName } from './graft'
import { walk, type Expr, type Stmt } from './tree'

type Loop = Stmt & { k: 'for' | 'while' | 'loop' | 'again' }
const isLoop = (s: Stmt): s is Loop => s.k === 'for' || s.k === 'while' || s.k === 'loop' || s.k === 'again'
const empty = (x: Expr): boolean => x.k === 'items' && !x.xs.length
/** a value that somebody typed in, and that is the same every night */
const typed = (x: Expr): boolean => x.k === 'str' || value(x) !== undefined
const nameOf = (s: Stmt): string | undefined => (s.k === 'set' && s.targets[0]?.k === 'name' ? s.targets[0].id : s.k === 'aug' && s.target.k === 'name' ? s.target.id : undefined)
/** the names that an expression or a line reads */
function reads(s: Stmt): Set<string> {
  const out = new Set<string>()
  walk(s.k === 'set' ? [{ ...pass(s), k: 'expr', x: s.x }] : [s], { expr: e => { if (e.k === 'name') out.add(e.id) } })
  return out
}
/** does anything in these lines give this name a new value? */
function writes(block: Stmt[], id: string): boolean {
  let found = false
  walk(block, { stmt: s => { if (nameOf(s) === id || (s.k === 'for' && s.target.k === 'name' && s.target.id === id)) found = true } })
  return found
}

export function onStmt(s: Stmt, block: Stmt[], i: number, around: Stmt[], names: string[], set: Setting, add: Add): void {
  const looping = around.some(isLoop), alone = s.k !== 'def' && s.k !== 'class' && s.k !== 'import' && s.k !== 'pass'
  if (alone) add('extra', !isPrint(s) ? 6 : s.k === 'expr' && s.x.k === 'call' && !s.x.args.length ? 2.5 : 5, s, () => splice(block, i, 1, pass(s)))
  // The same line, earlier or later in its own block.
  if (s.k !== 'def' && s.k !== 'class') for (let j = Math.max(0, i - 8); j < Math.min(block.length, i + 9); j++) if (j !== i && j !== i + 1) {
    add('order', 3 + Math.abs(j - i) * 0.3, s, () => { const back = splice(block, i, 1); block.splice(j, 0, s); return () => { block.splice(j, 1); back() } }, { was: String(block[j]!.line), now: j < i ? 'up' : 'down' })
  }
  if (s.k === 'if') {
    onBlock(s, s.body, 'if', block, i, add)
    // An elif is no line inside an else. It has its own edits.
    if (!(s.other[0]?.k === 'if' && s.other[0].elif)) onBlock(s, s.other, 'else', block, i, add)
  }
  if (isLoop(s)) onBlock(s, s.body, 'loop', block, i, add)
  if (isLoop(s)) onLoop(s, block, i, add)
  switch (s.k) {
    case 'if': onIf(s, block, i, looping, set.d, add); break
    case 'while':
      add('flip', 2.6, s.test, () => put(s.test, { k: 'un', op: 'not', x: { ...s.test } }), { was: 'while' })
      onTruth(s.test, set.d, add)
      add('once', 4, s, () => put(s, { k: 'if', test: s.test, body: s.body, other: [], elif: false }), { was: 'while' })
      break
    case 'for': onFor(s, set.d, add); break
    case 'try': {
      // One try around the whole loop, where every round needs its own.
      const loop = s.body[0]
      if (s.body.length === 1 && loop && isLoop(loop)) add('early', 3, s, () => {
        const each: Stmt = { ...pass(loop), k: 'try', body: loop.body, catches: s.catches, other: [], last: [] }
        return splice(block, i, 1, { ...loop, body: [each] })
      }, { was: 'try' })
      break
    }
    case 'raise': {
      const { x } = s, was = x?.k === 'new' ? x.type : x ? called(x) : ''
      if (x && set.d.errors.includes(was)) for (const now of set.d.errors) if (now !== was) add('kind', 4, x, () => put(x, x.k === 'new' ? { ...x, type: now } : kind({ ...(x as Expr & { k: 'call' }), fn: as(x, { k: 'name', id: now }) })), { was, now })
      break
    }
    case 'continue': add('late', 3, s, () => splice(block, i, 1, { ...pass(s), k: 'break' }), { was: 'continue' }); break
    case 'break': add('early', 3, s, () => splice(block, i, 1, { ...pass(s), k: 'continue' }), { was: 'break' }); add('early', 3.1, s, () => splice(block, i, 1), { was: 'break' }); break
    case 'return': {
      const x = s.x
      if (looping) add('early', 3.3, s, () => splice(block, i, 1), { was: 'return' })
      if (!x || value(x) !== undefined || x.k === 'lit' || x.k === 'str' || empty(x)) {
        for (const c of constants(x ?? as(s, { k: 'lit', v: null }), set.d)) add('special', 4, x ?? s, () => { s.x = c; return () => { if (x) s.x = x; else delete s.x } })
      }
      if (x) onGiven(x, names, set, add)
      break
    }
    case 'set': {
      const [t] = s.targets, { x } = s
      onSet(s, block, i, looping, set, add)
      if (t && t.k !== 'name' && t.k !== 'items' && x.k !== 'name') for (const n of names) add(typed(x) ? 'frozen' : 'name', 5.3, x, () => put(x, { k: 'name', id: n }), { now: n })
      break
    }
    case 'aug': {
      const was = s.op, { x } = s, swap = (next: Expr) => () => { s.x = next; return () => { s.x = x } }
      for (const op of ['+', '-', '*', '//', '/']) if (op !== was && set.d.signs.includes(op)) add(/\//.test(op) && /\//.test(was) ? 'cut' : 'sign', 3, s, () => { s.op = op; return () => { s.op = was } }, { was, now: op })
      add('grow', 4, s, () => put(s, { k: 'set', targets: [s.target], x }))
      if (!isNum(x, 1)) add('count', 4, s, swap(num(x, 1)), { was: 'value' })
      else for (const n of names) for (const v of [as(x, { k: 'name', id: n }), ...(set.d.java ? [] : [call(x, 'int', as(x, { k: 'name', id: n }))])]) add('count', 4.4, s, swap(v), { was: 'one' })
      onUnfinished(x, set, 10.2, add)
      if (looping && s.target.k === 'name') onPartner(s, s.target.id, block, i, add)
      break
    }
    case 'expr': onOrder(s, block, i, around, names, set, add); break
    default:
  }
}

/** Lines on the wrong side of the edge of a block. */
function onBlock(s: Stmt, body: Stmt[], was: 'loop' | 'if' | 'else', block: Stmt[], i: number, add: Add): void {
  const loop = was === 'loop'
  for (let n = 1; n <= Math.min(3, body.length); n++) {
    // The last lines of a block, moved out after it.
    const tail = body.slice(-n), slip: SlipName = !loop ? 'inside' : tail.some(leaves) ? 'early' : tail.some(isPrint) ? 'echo' : 'inside'
    add(slip, (loop ? 1.2 : 2.6) + n * 0.2, tail.find(isPrint) ?? tail.find(leaves) ?? tail[0]!, () => both(splice(body, body.length - n, n), splice(block, i + 1, 0, ...tail)), { was })
  }
  // The lines after a block, moved in at its end.
  for (let n = 1; n <= 2 && i + n < block.length; n++) {
    const after = block.slice(i + 1, i + 1 + n)
    if (!(s.k === 'if' && was === 'if' && s.other.length)) add('outside', (body.length || !leaves(after[0]!) ? 2.7 : 3.1) + n * 0.3, after[0]!, () => both(splice(block, i + 1, n), splice(body, body.length, 0, ...after)), { was: body.length ? was : 'none', now: String(s.line) })
  }
}

function onLoop(s: Loop, block: Stmt[], i: number, add: Add): void {
  const { body } = s, last = body.at(-1)
  // The first lines of a loop, moved out before it, and the line before it, moved in.
  for (let n = 1; n <= Math.min(2, body.length - 1); n++) {
    const head = body.slice(0, n)
    if (head.every(s => !('body' in s))) add('reset', 1.3 + n * 0.2, head[0]!, () => both(splice(body, 0, n), splice(block, i, 0, ...head)))
  }
  if (i) add('kept', 3.2, block[i - 1]!, () => both(splice(body, 0, 0, block[i - 1]!), splice(block, i - 1, 1)))
  // Out of an if and out of the loop around it, in one step.
  if (last?.k === 'if') {
    const inside = last.other.length === 1 && leaves(last.other[0]!) ? last.other : last.body, x = inside.at(-1)
    if (x) add(leaves(x) ? 'early' : isPrint(x) ? 'echo' : 'inside', leaves(x) ? 1.1 : 2.8, x, () => both(splice(inside, inside.length - 1, 1), splice(block, i + 1, 0, x)), { was: 'loop' })
  }
}

function onIf(s: Stmt & { k: 'if' }, block: Stmt[], i: number, looping: boolean, d: Dialect, add: Add): void {
  const next = block[i + 1], other = s.other[0]
  add('flip', 2.5, s.test, () => put(s.test, { k: 'un', op: 'not', x: { ...s.test } }), { was: 'if' })
  onTruth(s.test, d, add)
  if (next?.k === 'if' && !s.other.length) add('elif', 2, next, () => both(splice(block, i + 1, 1), splice(s.other, 0, 0, next)))
  let run = i + 1
  while (block[run]?.k === 'if' && !(block[run - 1] as Stmt & { k: 'if' }).other.length) run++
  if (run > i + 2 && block[i - 1]?.k !== 'if') add('elif', 1.9, next!, () => {
    const chain = block.slice(i, run) as (Stmt & { k: 'if' })[], undo = [splice(block, i + 1, run - i - 1)]
    chain.slice(1).forEach((c, k) => undo.push(splice(chain[k]!.other, 0, 0, c)))
    return both(...undo)
  })
  if (other?.k === 'if' && other.elif) {
    add('chain', 3, other, () => both(splice(s.other, 0, 1), splice(block, i + 1, 0, other)))
    const third = other.other[0]
    for (const [rank, later] of [[2.9, other], [3, third]] as const) if (later?.k === 'if' && later.elif) add('first', rank, s, () => {
      const a = { test: s.test, body: s.body }, b = { test: later.test, body: later.body }
      Object.assign(s, b); Object.assign(later, a)
      return () => { Object.assign(s, a); Object.assign(later, b) }
    })
  }
  // A road that ends with a way out is walked once, whatever stands in front of it.
  if (!s.other.length && !s.body.some(leaves)) add('once', 3, s, () => put(s, { k: 'while', test: s.test, body: s.body, other: [] }), { was: 'if' })
  if (looping && !s.body.some(leaves)) add('late', 3.6, s, () => splice(s.body, s.body.length, 0, { ...pass(s), k: 'break' }), { was: 'break' })
}

function onFor(s: Stmt & { k: 'for' }, d: Dialect, add: Add): void {
  const { iter, target } = s
  if (d.java || (iter.k !== 'name' && iter.k !== 'attr')) return
  add('floor', 2, s, () => put(iter, kind(call(iter, 'list', { ...iter }))))
  add('upside', 5, s, () => put(iter, kind(call(iter, 'reversed', { ...iter }))), { was: 'for' })
  add('slice', 5, s, () => put(iter, { k: 'sub', x: { ...iter }, i: as(iter, { k: 'slice', a: num(iter, 1) }) }), { now: 'a+' })
  add('slice', 5, s, () => put(iter, { k: 'sub', x: { ...iter }, i: as(iter, { k: 'slice', b: num(iter, -1) }) }), { now: 'b-' })
  // row.index(x) in a loop over row finds the first one that is equal, not this one.
  if (iter.k === 'name' && target.k === 'name') walk(s.body, { expr: e => {
    if (called(e) !== '.index' || e.k !== 'call' || e.fn.k !== 'attr') return
    const row = e.fn.x, x = e.args[0], spot = as(e, { k: 'name', id: ' spot' })
    if (row.k === 'name' && row.id === iter.id && x?.k === 'name' && x.id === target.id) add('firsts', 2.5, e, () => both(
      put(e, kind(spot)), put(iter, kind(call(iter, 'enumerate', { ...iter }))), (() => { s.target = as(target, { k: 'items', shape: 'tuple', xs: [spot, target] }); return () => { s.target = target } })(),
    ), { was: iter.id })
  } })
}

function onSet(s: Stmt & { k: 'set' }, block: Stmt[], i: number, looping: boolean, set: Setting, add: Add): void {
  const { x, targets } = s, t = targets[0]!, to = (next: Expr) => () => { s.x = next; return () => { s.x = x } }, id = nameOf(s)
  // a = b = [] is one list with two names.
  if (targets.length > 1 && (x.k === 'items' || x.k === 'dict')) add('shared', 1.9, s, () => splice(block, i, 1, ...targets.map(t => setTo(s, t, { ...x }))), { was: 'pair' })
  // What comes out of split() or input() still has its spaces, and is still text.
  if (/^(\.split|input|\.readline)$/.test(called(x))) {
    const ids = (t.k === 'items' ? t.xs : [t]).flatMap(n => (n.k === 'name' ? [n.id] : [])), self = (n: string) => as(s, { k: 'name', id: n })
    if (ids.length) add('case', 4.7, s, () => splice(block, i + 1, 0, ...ids.map(n => setTo(s, self(n), method(self(n), 'strip')))), { was: ids.length === 1 ? ids[0]! : 'all', now: 'strip' })
    for (const n of ids) add('paper', 4.9, s, () => splice(block, i + 1, 0, setTo(s, self(n), call(s, 'int', self(n)))), { was: n, now: 'int' })
  }
  if (targets.length !== 1) return
  // a = b, then b = a: by then the old a is gone.
  const next = block[i + 1]
  if (next?.k === 'set' && next.targets.length === 1 && !next.type && alike(next.x, t) && alike(next.targets[0]!, x)) {
    const old = as(s, { k: 'name', id: ' old' })
    add('wiped', 2, s, () => { const { x: from } = next; const undo = splice(block, i, 0, { ...setTo(s, old, { ...t }), ...(set.d.java && { type: 'var' }) } as Stmt); next.x = old; return () => { next.x = from; undo() } }, { was: 'traded' })
  }
  if (value(x) !== undefined || x.k === 'lit' || empty(x) || x.k === 'sub') onStart(s, block, i, looping, set.d, add)
  if (t.k === 'sub' && !set.d.java) add('wiped', 2.3, s, to(as(x, { k: 'bin', op: '+', l: method(t.x, 'get', t.i, num(x, 0)), r: x })), { now: '+' })
  if ((looping || t.k === 'attr') && !s.type) for (const how of ['max', 'min'] as const) add('wiped', 4.4, s, to(set.d.best(how, { ...t }, x)), { now: how })
  if (looping && t.k === 'sub' && !set.d.java) for (const how of ['max', 'min']) add('wiped', 4.5, s, to(call(x, how, method(t.x, 'get', t.i, x), x)), { now: how })
  if (!s.type) for (const op of ['+', '-', '*']) add('wiped', op === '+' ? 2.2 : 3.4, s, () => put(s, { k: 'aug', target: t, op, x }), { now: op })
  if (x.k === 'name' || x.k === 'attr' || x.k === 'sub') {
    for (const copy of set.d.copies({ ...x })) add('shared', 2.1, s, to(copy))
  }
  if (called(x) === '.copy' || called(x) === 'list') add('shared', 4.5, s, to(rowsOf(x)), { was: 'rows' })
  onUnfinished(x, set, 10, add)
  if (!id) return
  const used = reads(s)
  // The same step for another name: a moves on, and b was forgotten.
  if (looping && used.has(id)) onPartner(s, id, block, i, add)
  // Worked out once, although something in it changes later on.
  for (let j = i + 2; j <= block.length; j++) if ([...used].some(n => n !== id && writes(block.slice(i + 1, j), n))) add('again', 4.2 + j * 0.01, s, () => splice(block, j, 0, s), { was: id })
  // A total that is set once, but should be set again in every round or every time a branch runs.
  if (x.k === 'num' || x.k === 'lit' || empty(x)) for (const rest of block.slice(i + 1)) walk([rest], { stmt: v => {
    if (isLoop(v)) add('kept', 3.4, s, () => splice(v.body, 0, 0, s))
    if (v.k === 'if' && v !== rest) for (const b of [v.body, v.other]) if (b.length) add('kept', 3.7, s, () => splice(b, b.length, 0, s))
  } })
}
/** A round moves `a` on. The same line for `b`, which this block reads and never moves, was forgotten. */
function onPartner(s: Stmt, id: string, block: Stmt[], i: number, add: Add): void {
  const still = [...new Set(block.flatMap(s => [...reads(s)]))].filter(n => n !== id && !writes(block, n))
  for (const b of still) add('partner', 5.3, s, () => {
    const copy = structuredClone(s)
    walk([copy], { expr: e => { if (e.k === 'name' && e.id === id) e.id = b } })
    return splice(block, i + 1, 0, copy)
  }, { was: id, now: b })
}
/** the same piece of code, wherever it stands */
const alike = (a: Expr, b: Expr): boolean => bareOf(a) === bareOf(b)
const bareOf = (e: Expr): string => JSON.stringify(e, (key, v: unknown) => (/^(line|col|endLine|end)$/.test(key) ? undefined : v))
/** a copy of the rows too: [list(row) for row in x] */
const rowsOf = (x: Expr): Expr => { const row = as(x, { k: 'name', id: ' row' }); return as(x, { k: 'comp', shape: 'list', x: call(x, 'list', row), gens: [{ target: row, iter: x, tests: [] }] }) }

/** A line that only does something: a print, or a call whose answer nobody takes. */
function onOrder(s: Stmt & { k: 'expr' }, block: Stmt[], i: number, around: Stmt[], names: string[], set: Setting, add: Add): void {
  const { x } = s
  if (isPrint(s) && x.k === 'call') {
    if (set.gives && x.args.length && around.some(a => a.k === 'def')) add('shouted', 1, s, () => splice(block, i, 1, { ...pass(s), k: 'return', x: x.args[0]! }))
    // In a program that prints, one road through a function hands its answer over, and the other one only shows it.
    if (!set.gives && x.args.length === 1 && around.some(a => a.k === 'def')) add('shouted', 1.7, x.args[0]!, () => splice(block, i, 1, { ...pass(s), k: 'return', x: x.args[0]! }), { was: 'road' })
    const [inner] = x.args
    // A function that prints by itself, inside a print that then has nothing to show.
    if (x.args.length === 1 && inner && set.loud.includes(called(inner).replace('.', ''))) add('shouted', 1.6, inner, () => { s.x = inner; return () => { s.x = x } }, { was: 'twice' })
    for (const a of x.args) {
      onGiven(a, names, set, add)
      if (a.k === 'name') add('quoted', 4.6, a, () => put(a, { k: 'str', v: a.id }), { was: 'value', now: a.id })
    }
    return
  }
  if (called(x) === '.append' && x.k === 'call' && x.args[0]) onGiven(x.args[0], names, set, add)
  const holder = x.k === 'call' && x.fn.k === 'attr' ? x.fn.x : x.k === 'call' && x.args[0] ? x.args[0] : x.k === 'bin' ? x.l : undefined
  if (holder && (holder.k === 'name' || holder.k === 'attr')) add('unkept', 2, x, () => splice(block, i, 1, setTo(s, { ...holder }, x)))
}

function constants(now: Expr, d: Dialect): Expr[] {
  const lits: Expr[] = [null, false, true].map(v => as(now, { k: 'lit', v }))
  return [...lits, num(now, 0), num(now, -1), num(now, 1), as(now, { k: 'str', v: '' }), ...d.empties(now)]
}

/** A value on its way out: the wrong one, in the wrong wrapping, or one step short. */
function onGiven(x: Expr, names: string[], set: Setting, add: Add): void {
  const { d } = set
  if (!d.java) {
    // A value that was turned into another kind here needs that undone, and not one more turn.
    if (!/^(int|str|float)$/.test(called(x))) for (const how of ['int', 'str', 'float']) add('paper', 4.5, x, () => put(x, kind(call(x, how, { ...x }))), { now: how })
    add('box', 4.5, x, () => put(x, kind(call(x, 'list', { ...x }))), { now: 'list' })
    add('whole', 4.6, x, () => put(x, kind(call(x, 'len', { ...x }))), { now: 'len' })
    add('unsorted', 2.9, x, () => put(x, kind(call(x, 'sorted', { ...x }))))
  }
  add('sign', 5.5, x, () => put(x, kind(d.abs({ ...x }))), { now: 'abs' })
  add('flip', 5.5, x, () => put(x, { k: 'un', op: 'not', x: { ...x } }), { was: 'return' })
  for (const by of [1, -1]) add('off', 5, x, () => put(x, plus(x, by)), { now: by < 0 ? '-' : '+' })
  if (x.k === 'sub' || x.k === 'call' || x.k === 'name') add('case', 5, x, () => put(x, kind(method({ ...x }, d.strip))), { now: 'strip' })
  add('special', 5.6, x, () => put(x, kind(d.best('max', { ...x }, num(x, 0)))), { was: 'negative' })
  for (const n of names) if (n !== 'self' && !(x.k === 'name' && x.id === n)) {
    const row = as(x, { k: 'name', id: n })
    if (x.k !== 'name') add(typed(x) ? 'frozen' : 'name', 5.2, x, () => put(x, { k: 'name', id: n }), { now: n })
    if (x.k !== 'name') add('item', 5.7, x, () => put(x, { k: 'sub', x: row, i: { ...x } }), { was: 'place', now: n })
    add('item', 5.8, x, () => put(x, kind(method(row, d.java ? 'indexOf' : 'index', { ...x }))), { was: 'thing', now: n })
  }
  onUnfinished(x, set, 10, add)
}

/** The value something starts from. */
function onStart(s: Stmt & { k: 'set' }, block: Stmt[], i: number, looping: boolean, d: Dialect, add: Add): void {
  const x = s.x, v = value(x), was = v === undefined ? '' : String(v), to = (next: Expr) => () => { s.x = next; return () => { s.x = x } }
  if (looping) return
  for (const n of [0, 1, -1]) if (v !== undefined && v !== n) add('start', 3, s, to(num(x, n)), { was })
  if (x.k === 'lit' && typeof x.v === 'boolean') return
  for (const end of d.ends(x)) add('start', 3.5, s, to(end), { was, now: 'first' })
  add('start', 3.6, s, to(as(x, { k: 'lit', v: null })), { now: 'None' })
  // Start from the first thing in whatever the next loop walks through.
  const loop = block.slice(i + 1).find(b => b.k === 'for')
  if (loop?.k === 'for') for (const one of d.first(loop.iter)) add('start', 3.4, s, to(one), { was, now: 'first' })
}

/** What a value may need before anything is done with it: spaces cut off, or turned into a number. */
export function onEntry(id: string, body: Stmt[], where: Stmt, d: Dialect, add: Add): void {
  const x = as(where, { k: 'name', id }), from = body[0]?.k === 'import' ? 1 : 0, first = (next: Expr) => () => splice(body, from, 0, setTo(where, x, next))
  for (const how of ['strip', 'lower', 'upper'] as const) add('case', 5.8, where, first(method(x, d[how])), { was: id, now: how })
  if (d.java) return
  for (const how of ['int', 'str', 'float']) add('paper', 5.9, where, first(call(where, how, x)), { was: id, now: how })
  add('unsorted', 6, where, first(call(where, 'sorted', x)), { was: id })
}

/** the last line under a line, however far in it stands */
function deepest(s: Stmt): Stmt {
  const below = (s.k === 'if' || s.k === 'for' || s.k === 'while' ? [s.body, s.other] : s.k === 'try' ? [s.body, ...s.catches.map(c => c.body), s.other, s.last] : s.k === 'with' ? [s.body] : []).findLast(b => b.length)?.at(-1)
  return below ? deepest(below) : s
}

export function onDef(s: Stmt & { k: 'def' }, assigned: string[], d: Dialect, add: Add): void {
  const { params, body } = s
  onOrderOf(params, s, add)
  for (const p of params) if (p.name !== 'self') {
    const self = as(s, { k: 'name', id: p.name }), old = p.value, none = as(s, { k: 'lit', v: null })
    if (old?.k === 'items' || old?.k === 'dict') add('shared', 2, s, () => {
      p.value = none
      const undo = splice(body, 0, 0, { ...pass(s), k: 'if', test: as(s, { k: 'cmp', l: self, ops: ['is'], rs: [none] }), body: [setTo(s, self, old)], other: [], elif: false })
      return () => { undo(); p.value = old }
    }, { was: 'default' })
    for (const copy of d.java ? d.copies(self) : [call(s, 'list', self), call(s, 'dict', self), rowsOf(self)]) add('shared', 3, s, () => splice(body, 0, 0, setTo(s, self, copy)), { was: 'given', now: p.name })
    onEntry(p.name, body, s, d, add)
  }
  const last = body.at(-1)
  if (d.java || !last || last.k === 'return' || s.name === '__init__') return
  // The new line belongs at the very end, below everything that hangs under the last one.
  const end = deepest(last)
  for (const id of new Set([...assigned, ...params.map(p => p.name)])) if (id !== 'self') add('nothing', 2.9, end, () => splice(body, body.length, 0, { ...pass(s), k: 'return', x: as(s, { k: 'name', id }) }), { now: id })
  for (const c of constants(as(s, { k: 'lit', v: null }), d)) if (!(c.k === 'lit' && c.v === null)) add('nothing', 3.8, end, () => splice(body, body.length, 0, { ...pass(s), k: 'return', x: c }), { now: '' })
}

/** Two names in the first line of a function that stand in each other's place. */
function onOrderOf(params: (Stmt & { k: 'def' })['params'], s: Stmt, add: Add): void {
  params.forEach((a, i) => params.slice(i + 1).forEach((b, k) => {
    if (a.name !== 'self') add('swap', 5, s, () => { const j = i + 1 + k; params[i] = b; params[j] = a; return () => { params[i] = a; params[j] = b } }, { was: 'params' })
  }))
}

/** A list written straight in the class belongs to every object at once. */
export function onClass(s: Stmt & { k: 'class' }, add: Add): void {
  const init = s.body.find((m): m is Stmt & { k: 'def' } => m.k === 'def' && m.name === '__init__')
  s.body.forEach((m, i) => {
    if (m.k !== 'set' || m.targets[0]?.k !== 'name') return
    const self = init?.params[0]?.name ?? 'self', own = setTo(m, as(m, { k: 'attr', x: as(m, { k: 'name', id: self }), name: m.targets[0].id }), m.x)
    add('shared', 2, m, () => (init ? both(splice(s.body, i, 1, pass(m)), splice(init.body, 0, 0, own)) : splice(s.body, i, 1, { ...pass(m), k: 'def', name: '__init__', params: [{ name: self }], body: [own] })), { was: 'class' })
  })
}
