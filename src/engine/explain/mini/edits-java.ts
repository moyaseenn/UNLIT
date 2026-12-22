/**
 * Small changes that only make sense in Java: `==` on texts, whole numbers that
 * lose their rest or run over, places inside `.substring()` and `.get()`, a
 * `switch` without its `break`, one value shared by every object.
 */
import { fresh } from './dialect'
import { as, both, called, isNum, kind, leaves, method, num, pass, plus, put, setTo, splice, value, type Add } from './graft'
import { walk, type Expr, type Stmt } from './tree'

type Call = Expr & { k: 'call' }
const tool = (at: Expr, shelf: string, name: string, ...args: Expr[]): Expr => as(at, { k: 'call', fn: as(at, { k: 'attr', x: as(at, { k: 'name', id: shelf }), name }), args, kw: [] })
const cast = (type: string, x: Expr): Expr => as(x, { k: 'cast', type, x: { ...x } })
const swapArg = (e: Call, i: number, next: Expr | undefined) => () => { const old = [...e.args]; if (next) e.args[i] = next; else e.args.splice(i, 1); return () => { e.args.splice(0, e.args.length, ...old) } }
/** the same number one higher or lower, or a sum with one more or one less */
const moved = (x: Expr, by: number): Expr => as(x, value(x) === undefined ? plus(x, by) : kind(num(x, value(x)! + by)))

export function onJavaExpr(e: Expr, add: Add): void {
  switch (e.k) {
    case 'cmp': {
      // Two objects with the same letters in them are still two objects.
      const [l, r, op] = [e.l, e.rs[0]!, e.ops[0]!], alike = method(l, 'equals', r)
      if ((op === '==' || op === '!=') && ![l, r].some(x => x.k === 'lit' || x.k === 'num' || x.k === 'char')) add('object', 1.5, e, () => put(e, op === '==' ? kind(alike) : { k: 'un', op: 'not', x: alike }), { was: op })
      break
    }
    case 'bin': {
      const { op, l, r } = e
      if (op === '/') {
        add('cut', 2, e, () => put(e, { k: 'bin', op, l: cast('double', l), r }), { was: '/', now: '/' })
        add('cut', 4.4, e, () => put(e, { k: 'bin', op, l: as(e, { k: 'bin', op: '-', l: as(e, { k: 'bin', op: '+', l, r }), r: num(e, 1) }), r }), { was: '//', now: 'up' })
        if (isNum(r) && r.v % 2 === 0) add('cut', 4.6, e, () => put(e, { k: 'bin', op, l: as(e, { k: 'bin', op: '+', l, r: num(e, r.v / 2) }), r }), { was: '//', now: 'near' })
      }
      if (op === '/' || op === '%') add('cut', 3, e, () => put(e, kind(tool(e, 'Math', op === '/' ? 'floorDiv' : 'floorMod', l, r))), { was: op, now: 'below' })
      if (/^[-+*]$/.test(op)) add('wrapped', 2.8, e, () => put(e, { k: 'bin', op, l: cast('long', l), r }), { was: op })
      break
    }
    case 'cast': {
      const { type, x } = e, was = `(${type})`
      if (x.k === 'bin') {
        add('cut', 1.8, e, () => put(e, { k: 'bin', op: x.op, l: cast(type, x.l), r: x.r }), { was: 'late', now: was })
      }
      add('cut', 4, e, () => put(e, kind(x)), { was, now: '' })
      if (type === 'int') add('cut', 3, e, () => put(e, { k: 'cast', type, x: tool(x, 'Math', 'round', x) }), { was, now: 'near' })
      break
    }
    case 'call': onTool(e, add); break
    // A set keeps each thing once, and perhaps not in the order they came.
    case 'new': if (/Set$/.test(e.type) && e.args.length === 1) add('needless', 5, e, () => put(e, kind(e.args[0]!)), { was: e.type }); break
    // A value counted before it is used, or after: x++ and ++x.
    case 'assign': if (e.op) add('order', 4, e, () => { const { old } = e; e.old = !old; return () => { e.old = old } }, { was: '++' }); break
    default:
  }
}

/** `%5.2f` with one thing in it changed: how wide, how many places, spaces in front or behind. */
function onPattern(at: Expr & { k: 'str' }, add: Add): void {
  for (const m of at.v.matchAll(/%([-0,+]*)(\d+)?(?:\.(\d+))?([dfs])/g)) {
    const [was, flags = '', width, places, mark] = m, all = new Set<string>(), to = (f: string, w: string | number, p?: string | number) => all.add(`%${f}${w}${p === undefined ? '' : `.${p}`}${mark}`)
    if (mark === 'f') for (const p of [0, 1, 2, 3]) to(flags, width ?? '', p)
    if (width) { for (const by of [-2, -1, 1, 2]) if (Number(width) + by > 0) to(flags, Number(width) + by, places); to(flags.includes('-') ? flags.replace('-', '') : `-${flags}`, width, places) }
    if (width && mark === 'd') to(flags.includes('0') ? flags.replace('0', '') : `0${flags}`, width, places)
    all.delete(was)
    for (const now of all) add('format', 4, at, () => put(at, { k: 'str', v: at.v.slice(0, m.index) + now + at.v.slice(m.index + was.length) }), { was, now })
  }
}

const EMPTY = /^\.(get|charAt|substring|remove|set|setCharAt|deleteCharAt|insert)$/

function onTool(e: Call, add: Add): void {
  const name = called(e), { fn, args } = e
  if (fn.k !== 'attr') return
  const { x } = fn, rename = (to: string) => () => { const { name } = fn; fn.name = to; return () => { fn.name = name } }
  const size = (row: Expr, how: string): Expr => as(row, plus(method(row, how), -1))
  const pattern = name === '.formatted' ? x : /^\.(printf|format)$/.test(name) ? args[0] : undefined
  if (pattern?.k === 'str') onPattern(pattern, add)
  if (EMPTY.test(name) && args.length) {
    const cut = name === '.substring', slip = cut ? 'slice' : 'place'
    args.slice(0, cut ? 2 : 1).forEach((a, i) => { for (const by of [1, -1]) if (value(a) !== 0 || by > 0) add(slip, 3 + (cut ? 0 : 0.1), e, swapArg(e, i, moved(a, by)), { now: (cut ? 'ab'[i]! : '') + (by < 0 ? '-' : '+') }) })
    if (cut && args[1]) add('slice', 4, e, swapArg(e, 1, undefined), { now: 'b' })
    if (cut && args[1]) add('slice', 4.1, e, swapArg(e, 0, num(e, 0)), { now: 'a' })
    if (cut && !args[1]) add('slice', 4.2, e, () => { e.args = [num(e, 0), args[0]!]; return () => { e.args = args } }, { now: 'end' })
  }
  if (/^\.(get|charAt)$/.test(name) && args.length === 1 && isNum(args[0])) add('end', args[0].v ? 3.9 : 3, e, swapArg(e, 0, size(x, name === '.get' ? 'size' : 'length')), { was: args[0].v ? String(args[0].v) : 'first' })
  if (/^\.(get|charAt)$/.test(name) && args[0]?.k === 'bin' && isNum(args[0].r, 1) && /^\.(size|length)$/.test(called(args[0].l))) add('end', 3, e, swapArg(e, 0, num(e, 0)), { was: 'last' })
  if (/^\.(indexOf|lastIndexOf)$/.test(name) && args[1]) for (const by of [1, -1]) add('place', 3.3, e, swapArg(e, 1, moved(args[1], by)), { now: by < 0 ? '-' : '+' })

  if (name === '.equals') {
    add('case', 4, e, rename('equalsIgnoreCase'), { was: '', now: 'lower' })
    add('case', 4.1, e, () => both(put(x, kind(method({ ...x }, 'trim')))), { was: '', now: 'strip' })
    add('needless', 5.2, e, () => put(e, { k: 'cmp', l: x, ops: ['=='], rs: [args[0]!] }), { was: name })
  }
  if (name === '.equalsIgnoreCase') add('needless', 2.5, e, rename('equals'), { was: name })
  // What stands in front and what stands in the brackets have changed places.
  if (/^\.(compareTo|compareToIgnoreCase|compare)$/.test(name)) add('upside', 2.3, e, () => {
    if (args.length === 2) return (() => { e.args = [args[1]!, args[0]!]; return () => { e.args = args } })()
    fn.x = args[0]!
    e.args = [x]
    return () => { fn.x = x; e.args = args }
  }, { was: name })
  if (/^\.(sort|sorted|max|min)$/.test(name) || /^\.comparing/.test(name) || name === '.thenComparing') {
    // `Collections.sort(row)` and `row.sort(null)` go from small to big.
    const by = args.at(-1)
    if (/^\.comparing/.test(name)) add('upside', 2.4, e, () => put(e, kind(method({ ...e }, 'reversed'))), { was: name })
    else if (by && by.k !== 'lit' && args.length < 2) add('upside', 2.4, e, swapArg(e, args.length - 1, method(by, 'reversed')), { was: name })
  }
  if (name === '.put' && args.length === 2) {
    const [key, v] = args as [Expr, Expr], old = method(x, 'getOrDefault', key, num(v, 0))
    add('wiped', 2.3, e, swapArg(e, 1, as(v, { k: 'bin', op: '+', l: old, r: v })), { now: '+' })
    for (const how of ['max', 'min']) add('wiped', 4.4, e, swapArg(e, 1, tool(v, 'Math', how, method(x, 'getOrDefault', key, v), v)), { now: how })
  }
  // A number that a list takes for a place.
  if (name === '.remove' && args.length === 1 && args[0]!.k !== 'cast') add('item', 2.9, e, swapArg(e, 0, cast('Object', args[0]!)), { was: 'removed' })
}

export function onJavaStmt(s: Stmt, block: Stmt[], i: number, around: Stmt[], add: Add): void {
  switch (s.k) {
    case 'loop': {
      const first = s.init[0], { test } = s
      if (first?.k === 'set') for (const by of [-1, 1]) if (value(first.x) !== 0 || by > 0) add('range', 2.1, first.x, () => { const { x } = first; first.x = moved(x, by); return () => { first.x = x } }, { was: 'from', now: by < 0 ? '-' : '+' })
      if (test?.k === 'cmp' && /^[<>]=?$/.test(test.ops[0]!)) for (const by of [-1, 1]) add('range', 2.15, test, () => { const r = test.rs[0]!; test.rs[0] = moved(r, by); return () => { test.rs[0] = r } }, { was: 'to', now: by < 0 ? '-' : '+' })
      // The counter that is moved inside the loop as well skips every second one.
      if (test) add('flip', 2.6, test, () => put(test, { k: 'un', op: 'not', x: { ...test } }), { was: 'while' })
      break
    }
    case 'while': add('once', 3.4, s, () => put(s, { k: 'again', body: s.body, test: s.test }), { was: 'late' }); break
    case 'again':
      add('once', 3, s, () => put(s, { k: 'while', test: s.test, body: s.body, other: [] }), { was: 'do' })
      add('flip', 2.6, s.test, () => put(s.test, { k: 'un', op: 'not', x: { ...s.test } }), { was: 'while' })
      break
    case 'choice': s.arms.forEach((a, n) => {
      const last = a.body.at(-1)
      if (!a.arrow && last && !leaves(last) && n < s.arms.length - 1) add('through', 1.6, last, () => splice(a.body, a.body.length, 0, { ...pass(last), k: 'break' }))
    }); break
    case 'set': {
      const [t] = s.targets, { x } = s
      // name = name saves the value into itself, because the nearer name hides the other one.
      if (t?.k === 'name' && x.k === 'name' && t.id === x.id) add('self', 1, s, () => put(t, { k: 'attr', x: as(t, { k: 'name', id: 'this' }), name: t.id }), { was: t.id })
      // A double made of a division that had already dropped its rest.
      if (s.type === 'double' && x.k === 'bin' && x.op === '/') add('cut', 1.9, x, () => put(x, { k: 'bin', op: '/', l: cast('double', x.l), r: x.r }), { was: '/', now: '/' })
      break
    }
    case 'return': case 'expr': {
      // The method of the same name one class higher was never asked.
      const home = around.findLast(a => a.k === 'def'), above = around.findLast(a => a.k === 'class')
      if (home?.k === 'def' && above?.k === 'class' && above.bases.length && block === home.body && i === 0 && home.name !== '<init>') {
        const up = as(s, { k: 'call', fn: as(s, { k: 'attr', x: as(s, { k: 'name', id: 'super' }), name: home.name }), args: home.params.map(p => as(s, { k: 'name', id: p.name })), kw: [] })
        add('above', 4.5, s, () => splice(block, 0, 0, { ...pass(s), k: 'expr', x: up }), { was: home.name })
      }
      break
    }
    default:
  }
}

/** What belongs to every object at once, and what makes two objects alike. */
export function onJavaClass(s: Stmt & { k: 'class' }, add: Add): void {
  for (const f of s.body) if ((f.k === 'set' || f.k === 'local') && f.fixed) add('shared', 2, f, () => { f.fixed = false; return () => { f.fixed = true } }, { was: 'static' })
  const named = (name: string) => s.body.find((m): m is Stmt & { k: 'def' } => m.k === 'def' && m.name === name), same = named('equals'), hash = named('hashCode')
  const flat = (at: Stmt): Stmt => ({ ...pass(at), k: 'def', name: 'hashCode', params: [], type: 'int', body: [{ ...pass(at), k: 'return', x: as(at, { k: 'num', v: 1, type: 'int' }) }] })
  if (same && !hash) add('hash', 1.5, same, () => splice(s.body, s.body.length, 0, flat(same)), { was: 'none' })
  if (same && hash) add('hash', 3, hash, () => splice(s.body, s.body.indexOf(hash), 1, flat(hash)), { was: 'other' })
  const p = same?.params[0]
  if (same && p && p.type !== 'Object') for (const more of [[], hash ? [] : [flat(same)]]) add('hash', 1.4, same, () => { const { type } = p; p.type = 'Object'; const undo = splice(s.body, s.body.length, 0, ...more); return () => { undo(); p.type = type! } }, { was: 'type', now: p.type! })
  // Every method that keeps a list it was given keeps the giver's own list.
  const make = named('<init>')
  if (make) walk(make.body, { stmt: (x, block, i) => {
    if (x.k === 'set' && x.x.k === 'name' && make.params.some(p => p.name === (x.x as { id: string }).id)) for (const type of ['ArrayList', 'HashMap']) add('shared', 2.1, x, () => splice(block, i, 1, setTo(x, x.targets[0]!, fresh(x.x, type, x.x))), { was: 'kept' })
  } })
}
