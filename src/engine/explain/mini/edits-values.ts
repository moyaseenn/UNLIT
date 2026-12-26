/**
 * Small changes inside one line: a sign, a name, a place, a pair of brackets.
 *
 * Each one undoes a slip that beginners really make. The rank says how likely
 * it is, and slips.ts keeps a change only if the whole program then comes out
 * right.
 */
import type { Dialect } from './dialect'
import { as, both, call, called, drop, isNum, kind, method, num, plus, put, value, type Add, type Setting } from './graft'
import { walk, type Expr, type Stmt } from './tree'

const EDGE: Record<string, string> = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }
const FLIP: Record<string, string[]> = {
  '<': ['>', '>='], '>': ['<', '<='], '<=': ['>=', '>'], '>=': ['<=', '<'],
  '==': ['!='], '!=': ['=='], 'in': ['not in'], 'not in': ['in'], 'is': ['is not'], 'is not': ['is'],
}
/** tools that are easily taken for each other */
const TOOLS: Record<string, string[]> = {
  '.upper': ['.lower', '.title', '.capitalize'], '.lower': ['.upper', '.title', '.capitalize'], '.title': ['.capitalize', '.upper'], '.capitalize': ['.title', '.upper'],
  '.startswith': ['.endswith'], '.endswith': ['.startswith'], '.find': ['.rfind'], '.rfind': ['.find'],
  '.strip': ['.lstrip', '.rstrip'], '.lstrip': ['.strip', '.rstrip'], '.rstrip': ['.strip', '.lstrip'],
  '.append': ['.extend'], '.extend': ['.append'], '.remove': ['.discard', '.pop'], '.keys': ['.values', '.items'], '.values': ['.keys', '.items'],
  'float': ['int'], 'sorted': ['list'],
  '.isdigit': ['.isalpha', '.isalnum'], '.isalpha': ['.isdigit', '.isalnum'], '.isalnum': ['.isalpha', '.isdigit'], '.ljust': ['.rjust', '.center'], '.rjust': ['.ljust', '.center'],
  '.toUpperCase': ['.toLowerCase'], '.toLowerCase': ['.toUpperCase'], '.startsWith': ['.endsWith'], '.endsWith': ['.startsWith'], '.indexOf': ['.lastIndexOf'], '.lastIndexOf': ['.indexOf'],
  '.contains': ['.startsWith', '.endsWith', '.equals'], '.isDigit': ['.isLetter'], '.isLetter': ['.isDigit'], '.isEmpty': ['.isBlank'], '.isBlank': ['.isEmpty'], '.trim': ['.stripLeading', '.stripTrailing'],
  '.print': ['.println'], '.println': ['.print'], '.next': ['.nextLine'], '.nextLine': ['.next'], '.put': ['.putIfAbsent'], '.putIfAbsent': ['.put'], '.equals': ['.startsWith', '.contains'],
  '.getFirst': ['.getLast'], '.getLast': ['.getFirst'], '.poll': ['.pollLast'], '.pollLast': ['.poll'], '.addFirst': ['.addLast'], '.addLast': ['.addFirst'],
  'any': ['all'], 'all': ['any'], 'len': ['sum'], 'sum': ['len', 'max'], 'int': ['round', 'float'], 'round': ['int'], 'floor': ['ceil'], 'ceil': ['floor'], '.floor': ['.ceil', '.round'], '.ceil': ['.floor', '.round'], '.round': ['.floor', '.ceil'], 'str': ['repr'], 'repr': ['str'],
}
/** calls whose removal can be the repair */
const WRAPS = ['str', 'int', 'float', 'len', 'sorted', 'set', 'list', 'tuple', 'abs', 'round', 'reversed', '.lower', '.upper', '.strip', '.rstrip', '.lstrip', '.title', '.capitalize', '.copy', '.split', '.toLowerCase', '.toUpperCase', '.trim', '.reversed']
/** the same for tools that stand on a shelf of their own, Math.abs(x) */
const SHELVED = ['.abs', '.round', '.floor', '.ceil', '.sqrt']
/** calls that are easily closed one step too late or too early */
const CLOSERS = /^(int|float|str|round|len|abs|sum|\.(floor|ceil|sqrt|abs|round))$/
const KINDS = /^(int|float|str|bool|list|tuple|dict|set)$/
const FIXED = new Map<string, null | boolean>([['None', null], ['True', true], ['False', false], ['null', null], ['true', true], ['false', false]])
/** numbers that turn up in sums again and again: halves, tens, hours, minutes */
const HANDY = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20, 24, 60, 100, 1000]

/** What stands in front of the brackets of a call, `row.append`, is a tool and no value of its own. */
const handles = new WeakSet<Expr>()
export function markHandles(e: Expr): boolean {
  if (e.k === 'call') handles.add(e.fn)
  return handles.has(e)
}
/** The smaller sums inside a sum that was looked at already. */
const inner = new WeakSet<Expr>()

export function onExpr(e: Expr, set: Setting, add: Add): void {
  switch (e.k) {
    case 'cmp': e.ops.forEach((_, i) => onQuestion(e, i, set.d, add)); break
    case 'bool': onJoined(e, add); break
    case 'un':
      if (e.op === 'not') add('flip', 2.4, e, () => put(e, kind(e.x)), { was: 'not' })
      if (e.op === '-') add('sign', 5, e, () => put(e, kind(e.x)), { was: '-' })
      if (e.op === '+') add('sign', 3.4, e, () => { e.op = '-'; return () => { e.op = '+' } }, { was: '+', now: '-' })
      break
    case 'bin': onSum(e, set.d, add); break
    case 'num': {
      const v = e.v
      if (e.type !== 'int') { for (const n of [v + 1, v - 1, v * 10, v / 10, v * 100, v / 100]) if (n) add('number', 8, e, () => put(e, { k: 'num', v: Number(n.toPrecision(12)), type: 'real' })); break }
      add('off', 4, e, () => put(e, kind(num(e, v + 1))), { now: '+' })
      add('off', 4, e, () => put(e, kind(num(e, v - 1))), { now: '-' })
      for (const n of [0, 1, ...HANDY, 15, 25, 30, 50, v * 10, v / 10, v * 100, v / 100, -v]) if (n !== v && Math.abs(n - v) !== 1 && Number.isInteger(n)) add('number', 8, e, () => put(e, kind(num(e, n))))
      break
    }
    case 'lit':
      if (typeof e.v === 'boolean') add('flip', 3.2, e, () => put(e, { k: 'lit', v: !e.v }), { was: String(e.v) })
      break
    case 'call': onCall(e, set, add); break
    case 'attr':
      if (!handles.has(e)) for (const other of set.parts) if (other !== e.name) {
        const { name } = e
        add('name', 5.1, e, () => { e.name = other; return () => { e.name = name } }, { was: name, now: other })
        for (const op of ['+', '-', '*']) add('piece', 9.1, e, () => put(e, { k: 'bin', op, l: { ...e }, r: as(e, { k: 'attr', x: e.x, name: other }) }), { was: 'part', now: other })
      }
      break
    case 'sub': onPlace(e, set.d, add); break
    case 'items':
      onRow(e.xs, e, 'items', add)
      if (e.shape !== 'set' && e.shape !== 'array') add('box', 4, e, () => { const was = e.shape; e.shape = was === 'list' ? 'tuple' : 'list'; return () => { e.shape = was } }, { now: e.shape === 'list' ? 'tuple' : 'list' })
      break
    case 'format':
      for (const p of e.parts) if (typeof p !== 'string') {
        const spec = p.spec.length === 1 && typeof p.spec[0] === 'string' ? p.spec[0] : '', { spec: old } = p
        if (!p.spec.length || spec) for (const next of SPECS(spec)) add('format', 4, p.x, () => { p.spec = [next]; return () => { p.spec = old } }, { was: spec, now: next })
        onUnfinished(p.x, set, 10, add)
      }
      break
    case 'comp': for (const g of e.gens) for (const t of g.tests) onTruth(t, set.d, add); break
    case 'cond':
      add('flip', 3, e, () => { const { a, b } = e; e.a = b; e.b = a; return () => { e.a = a; e.b = b } })
      onTruth(e.test, set.d, add)
      break
    default:
  }
  // One more or one less of a whole sum.
  if (e.k === 'bin' && '+-*//'.includes(e.op)) for (const by of [1, -1]) add('off', 5, e, () => put(e, plus(e, by)), { now: by < 0 ? '-' : '+' })
}

/** other ways to write a value inside { }: with zeros in front, with places after the point */
const SPECS = (spec: string): string[] => (/^\d+d?$/.test(spec) ? ['0' + spec] : /^0\d+d$/.test(spec) ? [''] : ['.1f', '.2f', '.0f', '02d', '03d'].filter(s => s !== spec))

// Questions -----------------------------------------------------------------------

function onQuestion(e: Expr & { k: 'cmp' }, i: number, d: Dialect, add: Add): void {
  const op = e.ops[i]!, l = i ? e.rs[i - 1]! : e.l, r = e.rs[i]!, to = (next: string) => () => { e.ops[i] = next; return () => { e.ops[i] = op } }
  if (EDGE[op]) add('edge', 1, e, to(EDGE[op]), { was: op, now: EDGE[op] })
  FLIP[op]?.forEach(next => add('flip', 2.2, e, to(next), { was: op, now: next }))
  for (const next of ['==', '!=', '<', '<=', '>', '>=']) if (next !== op && next !== EDGE[op] && !FLIP[op]?.includes(next) && !/in|is/.test(op)) add('test', 5, e, to(next), { was: op, now: next })
  if (d.java) return
  // `is None` is the right question. Between two values it asks for one and the same thing.
  if (/^is/.test(op) && l.k !== 'lit' && r.k !== 'lit') add('object', 1.5, e, to(op === 'is' ? '==' : '!='), { was: op })
  if (op === 'in') add('test', 2.3, e, to('=='), { was: op, now: '==' })
  if (op === '==') add('test', 4.5, e, to('in'), { was: op, now: 'in' })
  if (/^(==|!=|in|not in)$/.test(op)) for (const how of ['lower', 'strip']) add('case', 4, e, () => both(put(l, kind(method({ ...l }, how))), /in/.test(op) ? () => {} : put(r, kind(method({ ...r }, how)))), { now: how })
  if (EDGE[op] || op === '==') add('paper', 5, e, () => both(put(l, kind(call(l, 'int', { ...l }))), put(r, kind(call(r, 'int', { ...r })))), { was: 'text' })
  if (op === '==' || op === '!=') for (const side of [l, r]) {
    if (side.k === 'str' && /^-?\d+$/.test(side.v)) add('paper', 2.5, e, () => put(side, kind(num(side, Number(side.v)))), { was: 'literal' })
    else if (side.k === 'num') add('paper', 2.5, e, () => put(side, { k: 'str', v: String(side.v) }), { was: 'literal' })
    else for (const how of ['int', 'float', 'str']) add('paper', 5, e, () => put(side, kind(call(side, how, { ...side }))), { was: 'side', now: how })
  }
}

/** Questions joined with and, or: the wrong word, half a question, one question too many, missing brackets. */
function onJoined(e: Expr & { k: 'bool' }, add: Add): void {
  const { op, xs } = e, other = op === 'and' ? 'or' : 'and', pair = (op: 'and' | 'or', a: Expr, b: Expr): Expr => as(e, { k: 'bool', op, xs: [a, b] })
  add('logic', 2, e, () => { e.op = other; return () => { e.op = op } }, { was: op })
  const [a, b, c] = xs as [Expr, Expr, Expr]
  if (xs.length === 3) {
    // Only one of the two words should have been the other. `and` binds tighter, wherever it stands.
    add('logic', 2.4, e, () => put(e, { k: 'bool', op: 'or', xs: [a, pair('and', b, c)] }), { was: op })
    add('logic', 2.4, e, () => put(e, { k: 'bool', op: 'or', xs: [pair('and', a, b), c] }), { was: op })
    add('group', 3.8, e, () => put(e, { k: 'bool', op: 'and', xs: [a, pair('or', b, c)] }), { was: op })
    add('group', 3.8, e, () => put(e, { k: 'bool', op: 'and', xs: [pair('or', a, b), c] }), { was: op })
  }
  xs.forEach((x, i) => add('clause', 6, x, () => (xs.length > 2 ? drop(xs, i) : put(e, kind(xs[1 - i]!))), { was: op }))
  const full = xs.find(x => x.k === 'cmp')
  if (full?.k === 'cmp') xs.forEach(x => {
    if (x.k === 'cmp' || x.k === 'bool' || x.k === 'un' || x.k === 'lit') return
    const lone = x.k === 'str' || x.k === 'num'
    add('half', lone ? 1.4 : 3.2, x, () => put(x, lone ? { k: 'cmp', l: full.l, ops: [full.ops[0]!], rs: [{ ...x }] } : { k: 'cmp', l: { ...x }, ops: full.ops, rs: full.rs }), { was: op })
  })
  if (xs.length !== 2) return
  if (a.k === 'bool' && a.op === other && a.xs.length === 2) add('group', 3.4, e, () => put(e, { k: 'bool', op: other, xs: [a.xs[0]!, pair(op, a.xs[1]!, b)] }), { was: 'and' })
  if (b.k === 'bool' && b.op === other && b.xs.length === 2) add('group', 3.4, e, () => put(e, { k: 'bool', op: other, xs: [pair(op, a, b.xs[0]!), b.xs[1]!] }), { was: 'and' })
  if (a.k === 'un' && a.op === 'not') add('group', 3.4, e, () => put(e, { k: 'un', op: 'not', x: pair(op, a.x, b) }), { was: 'not' })
}

/** `if x:` says no to 0 and to empty things as well as to None. */
export function onTruth(test: Expr, d: Dialect, add: Add): void {
  if (test.k === 'bool') { test.xs.forEach(x => onTruth(x, d, add)); return }
  if (test.k === 'un' && test.op === 'not') { onTruth(test.x, d, add); return }
  if (d.java || !['name', 'attr', 'sub', 'call'].includes(test.k)) return
  add('zero', 3, test, () => put(test, { k: 'cmp', l: { ...test }, ops: ['is not'], rs: [as(test, { k: 'lit', v: null })] }))
}

// Sums ----------------------------------------------------------------------------

/** A sum laid flat: its values and the signs between them, whatever the brackets say. */
function flat(e: Expr): { xs: Expr[]; ops: string[] } {
  if (e.k !== 'bin') return { xs: [e], ops: [] }
  const l = flat(e.l), r = flat(e.r)
  return { xs: [...l.xs, ...r.xs], ops: [...l.ops, e.op, ...r.ops] }
}
/** Every way to put brackets into it. */
function grouped(xs: Expr[], ops: string[]): Expr[] {
  if (xs.length === 1) return xs
  return ops.flatMap((op, i) => grouped(xs.slice(0, i + 1), ops.slice(0, i)).flatMap(l => grouped(xs.slice(i + 1), ops.slice(i + 1)).map(r => as(xs[0]!, { k: 'bin', op, l, r }))))
}

/** The sum as it is read without brackets: `*` and `/` first, and then from left to right. */
function climbed(xs: Expr[], ops: string[]): Expr {
  const i = Math.max(ops.findLastIndex(op => /^[+-]$/.test(op)), -1), at = i >= 0 ? i : ops.findLastIndex(op => op !== '**')
  if (at < 0) return ops.length ? as(xs[0]!, { k: 'bin', op: ops[0]!, l: xs[0]!, r: climbed(xs.slice(1), ops.slice(1)) }) : xs[0]!
  return as(xs[0]!, { k: 'bin', op: ops[at]!, l: climbed(xs.slice(0, at + 1), ops.slice(0, at)), r: climbed(xs.slice(at + 1), ops.slice(at + 1)) })
}
const same = (a: Expr, b: Expr): boolean => a === b || (a.k === 'bin' && b.k === 'bin' && a.op === b.op && same(a.l, b.l) && same(a.r, b.r))

/** Values side by side that may stand in each other's place. */
export function onRow(xs: Expr[], whole: Expr, was: string, add: Add): void {
  for (let i = 0; i < Math.min(xs.length, 6); i++) for (let j = i + 1; j < Math.min(xs.length, 6); j++) {
    add('swap', 3.6, whole, () => { const a = xs[i]!, b = xs[j]!; xs[i] = b; xs[j] = a; return () => { xs[i] = a; xs[j] = b } }, { was })
  }
}

function onSum(e: Expr & { k: 'bin' }, d: Dialect, add: Add): void {
  const { op: was, l, r } = e, to = (op: string) => () => { e.op = op; return () => { e.op = was } }, one = (v: number) => num(e, v)
  if (was === '/' && !d.java) add('cut', 2, e, to('//'), { was, now: '//' })
  if (was === '//') {
    add('cut', 2, e, to('/'), { was, now: '/' })
    add('cut', 4.4, e, () => put(e, { k: 'bin', op: '//', l: as(e, { k: 'bin', op: '-', l: as(e, { k: 'bin', op: '+', l, r }), r: one(1) }), r }), { was, now: 'up' })
  }
  if (was === '+' && isNum(r, 1) && l.k === 'bin' && l.op === '//') add('cut', 3.1, e, () => put(e, { k: 'bin', op: '//', l: as(e, { k: 'bin', op: '-', l: as(e, { k: 'bin', op: '+', l: l.l, r: l.r }), r: one(1) }), r: l.r }), { was: '+1', now: 'up' })
  // `n - 1` for `n * 1` would only take the 1 away, and that is another slip. `**` is reached for `*`, and for nothing else.
  for (const op of d.signs) if (op !== was && !(/^\/\/?$/.test(op) && /^\/\/?$/.test(was)) && !(isNum(r, 1) && !'+-'.includes(op)) && (op !== '**' || was === '*')) add('sign', 3, e, to(op), { was, now: op })
  // `i - 1` is hardly ever meant as `1 - i`.
  if (!'+*'.includes(was) && !(r.k === 'num' && r.v < 5)) add('swap', 4, e, () => { e.l = r; e.r = l; return () => { e.l = l; e.r = r } }, { was })
  if (was === '-') add('sign', 5, e, () => put(e, kind(d.abs({ ...e }))), { was, now: 'abs' })
  if (!inner.has(e)) {
    walk([{ ...e, k: 'expr', x: e }], { expr: x => { if (x !== e && x.k === 'bin') inner.add(x) } })
    const { xs, ops } = flat(e)
    // `a - m + b` for `a - m * b`: with the other sign the sum falls apart in other pieces.
    if (xs.length > 2 && xs.length < 6 && same(e, climbed(xs, ops))) ops.forEach((op, i) => { for (const next of d.signs) if (/[+-]/.test(op) !== /[+-]/.test(next) && next !== '**' && op !== '**') add('sign', 3.05, e, () => put(e, kind(climbed(xs, ops.with(i, next)))), { was: op, now: next }) })
    if (xs.length > 2 && xs.length < 6) for (const whole of grouped(xs, ops)) add('group', xs.length > 3 ? 4.3 : 4, e, () => put(e, kind(whole)))
    if (xs.length === 2 && was === '+' && l.k !== 'num' && r.k !== 'num') add('swap', 3.5, e, () => { e.l = r; e.r = l; return () => { e.l = l; e.r = r } }, { was: 'items' })
    if (xs.length > 2 && ops.every(op => op === '+')) for (let i = 0; i < Math.min(xs.length, 6); i++) for (let j = i + 1; j < Math.min(xs.length, 6); j++) {
      const a = xs[i]!, b = xs[j]!
      if (a.k !== b.k && !(xs.length === 3 && j === 2 && !i)) continue
      add('swap', 2.9, e, () => { const x = kind(a), y = kind(b); return both(put(a, y), put(b, x)) }, { was: 'items' })
    }
  }
  for (const [keep, gone] of [[l, r], [r, l]] as const) add(isNum(gone, 1) ? 'off' : 'term', isNum(gone, 1) ? 3 : 6, e, () => put(e, kind(keep)), { now: was === '-' ? '+' : '-' })
}

/** The last step of a sum is missing: the remainder after the division, the 100 of a percentage. */
export function onUnfinished(x: Expr, set: Setting, rank: number, add: Add): void {
  if (x.k === 'str' || x.k === 'lit' || x.k === 'items' || x.k === 'num') return
  const own = new Set(set.numbers)
  for (const n of new Set([...set.numbers, ...HANDY])) for (const op of ['%', '//', '*', '+', '-', '/']) {
    if (set.d.signs.includes(op) && n && !(n === 1 && op !== '-' && op !== '+')) add('step', own.has(n) ? rank : rank + 0.5, x, () => put(x, { k: 'bin', op, l: { ...x }, r: num(x, n) }), { was: op })
  }
}

// Calls ---------------------------------------------------------------------------

function onCall(e: Expr & { k: 'call' }, set: Setting, add: Add): void {
  const name = called(e), { fn, args } = e
  const rename = (to: string) => () => {
    if (fn.k === 'name') { const old = fn.id; fn.id = to; return () => { fn.id = old } }
    if (fn.k === 'attr') { const old = fn.name; fn.name = to.slice(1); return () => { fn.name = old } }
    return () => {}
  }
  const resize = (...next: Expr[]) => () => { const old = [...args]; args.splice(0, args.length, ...next); return () => { args.splice(0, args.length, ...old) } }
  if (name === 'range' && args.length) {
    const from = args.length > 1 ? args[0]! : num(e, 0), to = args.length > 1 ? args[1]! : args[0]!, rest = args.slice(2)
    const shift = (a: number, b: number): Expr[] => [a ? as(from, value(from) === undefined ? plus(from, a) : kind(num(from, value(from)! + a))) : from, b ? as(to, plus(to, b)) : to, ...rest]
    for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, -1]] as const) if (a >= 0 || value(from) !== 0) add('range', a && b ? 2.6 : 2.1, e, resize(...shift(a, b)), { now: `${a},${b}` })
    if (!isNum(from, 0)) add('range', 3, e, resize(num(e, 0), to, ...rest), { now: '0,' })
    add('upside', 4, e, () => put(e, kind(call(e, 'reversed', { ...e }))), { was: name })
    if (rest.length) add('range', 4, e, resize(from, to))
    return
  }
  if (name === 'print' || name === '.println' || name === '.print') onRow(args, e, 'print', add)
  // A word to look for, written with other capitals.
  else for (const a of args) if (a.k === 'str' && /\p{L}/u.test(a.v)) for (const v of new Set([a.v.toUpperCase(), a.v.toLowerCase(), a.v.charAt(0).toUpperCase() + a.v.slice(1).toLowerCase()])) {
    if (v !== a.v) add('case', 4.2, a, () => put(a, { k: 'str', v }), { now: 'letters' })
  }
  if (name === (set.d.java ? '.add' : '.append') && args.length === 1 && args[0]!.k === 'name') for (const copy of set.d.copies(args[0]!)) add('shared', 2.2, e, resize(copy), { was: 'append' })
  for (const to of TOOLS[name] ?? []) add('tool', 3.5, e, rename(to), { was: name, now: to })
  if (name === '.remove' && !set.d.java) add('tool', 3.7, e, () => both(rename('.pop')(), resize()()), { was: name, now: '.pop' })
  if (/^(\.?max|\.?min)$/.test(name)) add('upside', 2.3, e, rename(name.replace(/max|min/, w => (w === 'max' ? 'min' : 'max'))), { was: name })
  if (name === 'sorted' || name === '.sort') {
    const up = e.kw.findIndex(([k]) => k === 'reverse')
    add('upside', 2.3, e, () => {
      const old = [...e.kw]
      if (up >= 0) e.kw.splice(up, 1); else e.kw.push(['reverse', as(e, { k: 'lit', v: true })])
      return () => { e.kw.splice(0, e.kw.length, ...old) }
    }, { was: name })
  }
  if (!set.d.java) onEnds(e, name, rename, resize, add)
  if (/^\.get(OrDefault)?$/.test(name) && args.length === 2 && value(args[1]) !== undefined) for (const v of [0, 1, -1]) if (value(args[1]) !== v) add('start', 4, e, resize(args[0]!, num(e, v)), { was: String(value(args[1])) })
  if (name === 'len' || set.d.size.includes(name)) for (const by of [1, -1]) add('off', 4, e, () => put(e, plus(e, by)), { now: by < 0 ? '-' : '+' })
  // The names in the first line of a function are more likely right than the order in one of its calls.
  if (args.length === 2 && args.every(a => a.k !== 'star')) add('swap', set.own.includes(name) ? 4.2 : 5, e, resize(args[1]!, args[0]!), { was: '( )' })
  if (SHELVED.includes(name) ? args.length === 1 : WRAPS.includes(name) && (fn.k === 'attr' ? !args.length : args.length === 1)) add('needless', 5, e, () => put(e, kind(fn.k === 'attr' && !args.length ? fn.x : args[0]!)), { was: name })
  // A bracket that closes one step too late: f(a * b) for f(a) * b.
  const x = args[0]
  if (args.length === 1 && x?.k === 'bin' && (CLOSERS.test(name) || set.own.includes(name))) {
    add('group', 4.1, e, () => put(e, { k: 'bin', op: x.op, l: as(e, { k: 'call', fn, args: [x.l], kw: [] }), r: x.r }), { was: 'late' })
    add('group', 4.1, e, () => put(e, { k: 'bin', op: x.op, l: x.l, r: as(e, { k: 'call', fn, args: [x.r], kw: [] }) }), { was: 'late' })
  }
}

/** The two ends of a row: which one things come in at, and which one they leave from. */
function onEnds(e: Expr & { k: 'call' }, name: string, rename: (to: string) => () => () => void, resize: (...next: Expr[]) => () => () => void, add: Add): void {
  const { args } = e
  if (name === '.pop') {
    if (!args.length) add('end', 2.3, e, resize(num(e, 0)), { was: 'last' })
    if (!args.length) add('end', 2.4, e, rename('.popleft'), { was: 'last' })
    if (args.length === 1 && value(args[0]) === 0) add('end', 2.3, e, resize(), { was: 'first' })
    if (args.length === 1) add('default', 5, e, resize(args[0]!, as(e, { k: 'lit', v: null })))
  }
  if (name === '.popleft') add('end', 2.3, e, rename('.pop'), { was: 'first' })
  if (name === '.append') {
    add('end', 3, e, rename('.appendleft'), { was: 'last' })
    add('end', 3, e, () => both(rename('.insert')(), resize(num(e, 0), args[0]!)()), { was: 'last' })
  }
  if (name === '.appendleft') add('end', 3, e, rename('.append'), { was: 'first' })
  if (name === '.insert' && value(args[0]) === 0) add('end', 3, e, () => both(rename('.append')(), resize(args[1]!)()), { was: 'first' })
}

// Places --------------------------------------------------------------------------

function onPlace(e: Expr & { k: 'sub' }, d: Dialect, add: Add): void {
  const { i } = e, v = value(i)
  if (i.k === 'slice') { onCut(e, i, add); return }
  const set = (next: Expr) => () => { e.i = next; return () => { e.i = i } }
  if (v === 0) add('end', 3, e, set(d.java ? as(i, plus(as(i, { k: 'attr', x: e.x, name: 'length' }), -1)) : num(i, -1)), { was: 'first' })
  if (v === -1) add('end', 3, e, set(num(i, 0)), { was: 'last' })
  if (v !== undefined && v > 0) add('end', 3.9, e, set(d.java ? as(i, plus(as(i, { k: 'attr', x: e.x, name: 'length' }), -1)) : num(i, -1)), { was: String(v) })
  if (v === -1) add('peek', 4, e, () => put(e, kind(method(e.x, 'pop'))))
  if (v === 0 && !d.java) add('peek', 4, e, () => put(e, kind(method(e.x, 'pop', num(e, 0)))))
  for (const by of [1, -1]) if (v !== 0 || by > 0) add('place', 3.1, e, set(as(i, v === undefined ? plus(i, by) : kind(num(i, v + by)))), { now: by < 0 ? '-' : '+' })
  if (!d.java) add('default', 4, e, () => put(e, kind(method({ ...e.x }, 'get', i, num(e, 0)))))
  add('item', 4.5, e, () => put(e, kind(i)), { was: 'item' })
  add('item', 4.8, e, () => put(e, kind(e.x)), { was: 'part' })
  if (e.x.k === 'sub') { const inside = e.x; add('swap', 4, e, () => { const j = inside.i; e.i = j; inside.i = i; return () => { e.i = i; inside.i = j } }, { was: '[ ]' }) }
}

/** row[a:b] */
function onCut(e: Expr & { k: 'sub' }, i: Expr & { k: 'slice' }, add: Add): void {
  const { a, b } = i
  for (const side of ['a', 'b'] as const) {
    const x = i[side], set = (next: Expr | undefined) => () => { i[side] = next; return () => { i[side] = x } }
    if (x) {
      for (const by of [1, -1]) add('slice', 3, e, set(as(x, value(x) === undefined ? plus(x, by) : kind(num(x, value(x)! + by)))), { now: side + (by < 0 ? '-' : '+') })
      add('slice', 4, e, set(undefined), { now: side })
    } else if (side === 'a') add('slice', 3.5, e, set(num(e, 1)), { now: 'a+' })
    else add('slice', 3.5, e, set(num(e, -1)), { now: 'b-' })
  }
  // The first few for the last few, and the other way.
  const other = (x: Expr | undefined, y: Expr | undefined) => () => { i.a = x; i.b = y; return () => { i.a = a; i.b = b } }
  if (!a && b) { add('slice', 4.2, e, other(b, undefined), { now: 'end' }); add('slice', 4.2, e, other(as(b, { k: 'un', op: '-', x: b }), undefined), { now: 'end' }) }
  if (a && !b) { add('slice', 4.2, e, other(undefined, a), { now: 'end' }); if (a.k === 'un') add('slice', 4.2, e, other(undefined, a.x), { now: 'end' }) }
  const { c } = i, step = c ? value(c) : 1
  if (step) add('upside', 5, e, () => { i.c = step === -1 ? undefined : num(e, -step); return () => { i.c = c } }, { was: step < 0 ? 'back' : 'front' })
}

// Names ---------------------------------------------------------------------------

export function onNames(s: Stmt, names: string[], set: Setting, add: Add): void {
  const heads: (Expr | undefined)[] = []
  switch (s.k) {
    case 'expr': case 'return': heads.push(s.x); break
    case 'set': heads.push(s.x, ...s.targets); break
    case 'aug': heads.push(s.x, s.target); break
    case 'if': case 'while': heads.push(s.test); break
    case 'for': heads.push(s.iter); break
    default:
  }
  onTraded(heads.filter(h => h !== undefined), s, names, add)
  if (s.k === 'for' && s.target.k === 'items') onRow(s.target.xs, s.target, 'targets', add)
  if (s.k === 'set' && s.targets[0]?.k === 'items') onRow(s.targets[0].xs, s.targets[0], 'targets', add)
  for (const h of heads) if (h) {
    onMissing(h, s, names, set.d, add)
    const quoted: (() => () => void)[] = []
    // Wrapped in a statement so that one walker serves both.
    walk([{ ...s, k: 'expr', x: h } as Stmt], { expr: e => {
      if (e.k === 'name' && names.includes(e.id) && !handles.has(e)) onName(e, names, set, add)
      const fixed = e.k === 'str' ? FIXED.get(e.v) : undefined
      if (e.k === 'str' && (names.includes(e.v) || KINDS.test(e.v) || fixed !== undefined)) {
        quoted.push(() => put(e, fixed !== undefined ? { k: 'lit', v: fixed } : { k: 'name', id: e.v }))
        add('quoted', 2.9, e, quoted.at(-1)!, { was: 'word', now: e.v })
      }
      if (e.k === 'num' || e.k === 'str') onTyped(e, names, set, add)
      if (e.k === 'sub' && value(e.i) !== undefined) for (const n of names) for (const by of [1, -1]) {
        const { i } = e
        add('frozen', 5.1, e.i, () => { e.i = as(i, plus(as(i, { k: 'name', id: n }), by)); return () => { e.i = i } }, { now: '[ ]' })
      }
      if (e.k === 'sub' && value(e.i) !== undefined) for (const id of names) { const { i } = e; add('frozen', 3.7, i, () => put(i, { k: 'name', id }), { now: '[ ]' }) }
      const place = e.k === 'sub' ? e.i : /^\.(get|charAt)$/.test(called(e)) && e.k === 'call' ? e.args[0] : undefined
      if (place?.k === 'bin') for (const id of names) add('frozen', 5.2, place, () => put(place, { k: 'name', id }), { now: '[ ]' })
    } })
    if (quoted.length > 1) add('quoted', 3, s, () => both(...quoted.map(q => q())), { was: 'word' })
  }
}

function onName(e: Expr & { k: 'name' }, names: string[], set: Setting, add: Add): void {
  const { id } = e, self = (): Expr => as(e, { k: 'name', id })
  if (id === 'self') return
  for (const n of names) if (n !== id && n !== 'self') {
    add('name', 5, e, () => { e.id = n; return () => { e.id = id } }, { was: id, now: n })
    add('item', 5.5, e, () => put(e, { k: 'sub', x: as(e, { k: 'name', id: n }), i: self() }), { was: 'place', now: n })
  }
  for (const how of ['lower', 'upper', 'strip'] as const) add('case', 6, e, () => put(e, kind(method(self(), set.d[how]))), { now: how })
  if (!set.d.java) for (const at of [0, 1, -1]) add('item', 6.4, e, () => put(e, { k: 'sub', x: self(), i: num(e, at) }), { was: 'whole', now: String(at) })
  if (!set.d.java) for (const how of ['int', 'str', 'float']) add('paper', 5.4, e, () => put(e, kind(call(e, how, self()))), { was: '[ ]', now: how })
  for (const by of [1, -1]) add('off', 6, e, () => put(e, plus(self(), by)), { now: by < 0 ? '-' : '+' })
  if (!set.d.java) add('unsorted', 6, e, () => put(e, kind(call(e, 'sorted', self()))))
  add('sign', 6.6, e, () => put(e, { k: 'un', op: '-', x: self() }), { was: 'name', now: '-' })
  for (const n of set.numbers) if (n > 1) for (const op of ['%', set.d.java ? '/' : '//', '*']) add('step', 9.6, e, () => put(e, { k: 'bin', op, l: self(), r: num(e, n) }), { was: op })
}

/** A value typed in where something given belongs. */
function onTyped(e: Expr & { k: 'num' | 'str' }, names: string[], set: Setting, add: Add): void {
  const was = String(e.v), rank = e.k === 'num' ? 4.5 : 3.3
  for (const n of names) add('frozen', rank, e, () => put(e, { k: 'name', id: n }), { was, now: n })
  if (e.k === 'num' && names.length < 8) names.forEach((a, i) => names.forEach((b, j) => {
    if (a !== b) for (const op of j > i ? ['+', '*', '-'] : ['-']) add('frozen', 9.7, e, () => put(e, { k: 'bin', op, l: as(e, { k: 'name', id: a }), r: as(e, { k: 'name', id: b }) }), { was, now: `${a} ${op} ${b}` })
  }))
  // The first night's value inside a longer text.
  if (e.k === 'str') for (const [n, first] of set.given) {
    const at = e.v.indexOf(first)
    if (!first || at < 0 || e.v === first) continue
    const part = (v: string): Expr[] => (v ? [as(e, { k: 'str', v })] : [])
    const xs = [...part(e.v.slice(0, at)), set.d.java ? as(e, { k: 'name', id: n }) : call(e, 'str', as(e, { k: 'name', id: n })), ...part(e.v.slice(at + first.length))]
    add('frozen', 3.4, e, () => put(e, kind(xs.reduce((l, r) => as(e, { k: 'bin', op: '+', l, r })))), { was, now: n })
  }
}

/** Two names that stand in each other's place all over one line, or all over the program. */
export function onTraded(heads: Expr[], s: Stmt, names: string[], add: Add, rank = 4.4): void {
  const at: (Expr & { k: 'name' })[] = []
  walk(heads.map(x => ({ ...s, k: 'expr', x }) as Stmt), { expr: e => { if (e.k === 'name' && names.includes(e.id)) at.push(e) } })
  const ids = [...new Set(at.map(e => e.id))].slice(0, 6)
  ids.forEach((a, i) => ids.slice(i + 1).forEach(b => {
    const trade = () => { for (const e of at) if (e.id === a) e.id = b; else if (e.id === b) e.id = a }
    add('swap', rank, s, () => { trade(); return trade }, { was: a, now: b })
  }))
}

/** A given value that never went into a sum. Tried late, because it is a wide guess. */
function onMissing(h: Expr, s: Stmt, names: string[], d: Dialect, add: Add): void {
  const parts: Expr[] = []
  walk([{ ...s, k: 'expr', x: h } as Stmt], { expr: e => { if (!handles.has(e) && (e.k === 'name' || e.k === 'attr' || e.k === 'sub' || e.k === 'bin' || (e.k === 'call' && !/^(print|range|\.print|\.println)$/.test(called(e))))) parts.push(e) } })
  const used = new Set(parts.map(p => (p.k === 'name' ? p.id : '')))
  for (const p of parts.slice(0, 8)) for (const id of names.slice(0, 9)) if (id !== 'self') for (const op of ['+', '-', '*', '//', '%', '/']) if (d.signs.includes(op)) {
    const other = as(p, { k: 'name', id }), was = used.has(id) ? `used ${op}` : 'unused', rank = used.has(id) ? 9.2 : 9
    add('piece', rank, s, () => put(p, { k: 'bin', op, l: { ...p }, r: other }), { was, now: id })
    if (op === '-') add('piece', rank, s, () => put(p, { k: 'bin', op, l: other, r: { ...p } }), { was, now: id })
  }
}
