/**
 * The parts of Python's library that beginners use, for the rehearsal machine.
 * One table per kind of value, one line per method.
 */
import { Bag, Bound, Cls, Dict, Fn, Native, Obj, Real, Seq, type Args, type Kw, type Scope, type Value } from './machine'
import type { Python } from './python'
import { errors, fixed, Iter, Kind, NONE, Parent, Range, real, View, whole } from './python-values'
import { Beyond } from './tree'

type Method = (self: Value, a: Args, m: Python, kw: Kw) => Value
type Table = Record<string, Method>

const text = (v: Value | undefined, m: Python): string => (typeof v === 'string' ? v : m.raise('TypeError', 'expected str'))
const int = (v: Value | undefined, m: Python): number => (typeof v === 'number' || typeof v === 'boolean' ? Number(v) : m.raise('TypeError', 'expected int'))
const list = (xs: Iterable<Value>) => new Seq('list', [...xs])
const tuple = (...xs: Value[]) => new Seq('tuple', xs)
const seq = (v: Value) => v as Seq
const has = (re: RegExp) => (s: Value) => (s as string) !== '' && re.test(s as string)

/** Sort the way Python does: only ever asks `<`, keeps equal things in order. */
function ordered(xs: Iterable<Value>, m: Python, kw: Kw): Value[] {
  const key = kw.get('key') ?? null, down = m.truth(kw.get('reverse') ?? false)
  const rows = [...xs].map(x => [key === null ? x : m.call(key, [x], NONE), x] as const)
  rows.sort(([a], [b]) => (m.less(a, b) ? -1 : m.less(b, a) ? 1 : 0) * (down ? -1 : 1))
  return rows.map(([, x]) => x)
}

function find(s: string, a: Args, m: Python, last = false): number {
  const from = a[1] === undefined ? 0 : int(a[1], m), end = a[2] === undefined ? s.length : int(a[2], m)
  const part = s.slice(0, end < 0 ? end + s.length : end), want = text(a[0], m)
  return last ? part.lastIndexOf(want) : part.indexOf(want, from < 0 ? from + s.length : from)
}

function split(s: string, a: Args, m: Python, kw: Kw): Value {
  const by = a[0] ?? kw.get('sep') ?? null, most = int(a[1] ?? kw.get('maxsplit') ?? -1, m)
  if (by === '') return m.raise('ValueError', 'empty separator')
  let parts = by === null ? s.trim().split(/\s+/).filter(Boolean) : s.split(text(by, m))
  if (most >= 0 && parts.length > most + 1) {
    if (by === null) throw new Beyond('split with a limit')
    parts = [...parts.slice(0, most), parts.slice(most).join(by as string)]
  }
  return list(parts)
}

const strip = (left: boolean, right: boolean): Method => (s, a, m) => {
  const drop = a[0] === undefined || a[0] === null ? null : new Set(text(a[0], m))
  const cs = [...(s as string)], out = (c: string) => (drop ? drop.has(c) : /\s/.test(c))
  let i = 0, j = cs.length
  while (left && i < j && out(cs[i]!)) i++
  while (right && j > i && out(cs[j - 1]!)) j--
  return cs.slice(i, j).join('')
}
const pad = (side: string): Method => (s, a, m) => {
  const width = int(a[0], m), fill = a[1] === undefined ? ' ' : text(a[1], m), room = Math.max(0, width - (s as string).length)
  const left = side === 'right' ? room : side === 'left' ? 0 : Math.floor(room / 2) + (room & width & 1)
  return fill.repeat(left) + s + fill.repeat(room - left)
}
const title = (s: string) => s.replace(/\p{L}+/gu, w => w[0]!.toUpperCase() + w.slice(1).toLowerCase())

const STR: Table = {
  upper: s => (s as string).toUpperCase(),
  lower: s => (s as string).toLowerCase(),
  casefold: s => (s as string).toLowerCase(),
  title: s => title(s as string),
  capitalize: s => (s as string).slice(0, 1).toUpperCase() + (s as string).slice(1).toLowerCase(),
  swapcase: s => [...(s as string)].map(c => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join(''),
  strip: strip(true, true),
  lstrip: strip(true, false),
  rstrip: strip(false, true),
  split: (s, a, m, kw) => split(s as string, a, m, kw),
  splitlines: s => { const xs = (s as string).split(/\r\n|\r|\n/); if (xs.at(-1) === '') xs.pop(); return list(xs) },
  join: (s, a, m) => [...m.each(a[0] ?? null)].map((x, i) => (typeof x === 'string' ? x : m.raise('TypeError', `sequence item ${i}: expected str instance, ${m.kindOf(x).name} found`))).join(s as string),
  replace: (s, a, m) => {
    const from = text(a[0], m), to = text(a[1], m)
    if (a[2] === undefined) return (s as string).replaceAll(from, () => to)
    const parts = (s as string).split(from), n = int(a[2], m)
    return n < 0 ? parts.join(to) : parts.slice(0, n + 1).join(to) + (parts.length > n + 1 ? from + parts.slice(n + 1).join(from) : '')
  },
  find: (s, a, m) => find(s as string, a, m),
  rfind: (s, a, m) => find(s as string, a, m, true),
  index: (s, a, m) => { const i = find(s as string, a, m); return i < 0 ? m.raise('ValueError', 'substring not found') : i },
  count: (s, a, m) => { const t = text(a[0], m); return t ? (s as string).split(t).length - 1 : (s as string).length + 1 },
  startswith: (s, a, m) => (a[0] instanceof Seq ? a[0].xs : [a[0]!]).some(x => (s as string).startsWith(text(x, m))),
  endswith: (s, a, m) => (a[0] instanceof Seq ? a[0].xs : [a[0]!]).some(x => (s as string).endsWith(text(x, m))),
  removeprefix: (s, a, m) => { const t = text(a[0], m); return (s as string).startsWith(t) ? (s as string).slice(t.length) : s },
  removesuffix: (s, a, m) => { const t = text(a[0], m); return t && (s as string).endsWith(t) ? (s as string).slice(0, -t.length) : s },
  isdigit: has(/^\p{Nd}+$/u), isdecimal: has(/^\p{Nd}+$/u), isnumeric: has(/^\p{N}+$/u),
  isalpha: has(/^\p{L}+$/u), isalnum: has(/^[\p{L}\p{N}]+$/u), isspace: has(/^\s+$/),
  isupper: s => /\p{L}/u.test(s as string) && s === (s as string).toUpperCase(),
  islower: s => /\p{L}/u.test(s as string) && s === (s as string).toLowerCase(),
  istitle: s => /\p{L}/u.test(s as string) && s === title(s as string),
  zfill: (s, a, m) => { const [, sign, rest] = /^([+-]?)(.*)$/s.exec(s as string)!; return sign + rest!.padStart(int(a[0], m) - sign!.length, '0') },
  center: pad('both'), ljust: pad('left'), rjust: pad('right'),
  partition: (s, a, m) => { const t = text(a[0], m), i = (s as string).indexOf(t); return i < 0 ? tuple(s, '', '') : tuple((s as string).slice(0, i), t, (s as string).slice(i + t.length)) },
  format: (s, a, m, kw) => {
    let next = 0
    return (s as string).replace(/\{\{|\}\}|\{(\w*)(?::([^{}]*))?\}/g, (all, name: string | undefined, spec: string | undefined) => {
      if (all === '{{' || all === '}}') return all[0]!
      const v = name === '' ? a[next++] : /^\d+$/.test(name!) ? a[Number(name)] : kw.get(name!)
      if (v === undefined) return m.raise(name && !/^\d+$/.test(name) ? 'KeyError' : 'IndexError', 'Replacement index out of range')
      return m.shape(v, spec ?? '')
    })
  },
}

const place = (xs: Value[], v: Value, m: Python) => xs.findIndex(x => m.same(x, v))
const LIST: Table = {
  append: (s, a, m) => { if (a.length !== 1) m.raise('TypeError', 'append() takes exactly one argument'); seq(s).xs.push(a[0]!); return null },
  extend: (s, a, m) => { seq(s).xs.push(...m.each(a[0] ?? null)); return null },
  insert: (s, a, m) => { const n = int(a[0], m); seq(s).xs.splice(n < 0 ? Math.max(0, n + seq(s).xs.length) : n, 0, a[1]!); return null },
  pop: (s, a, m) => {
    const xs = seq(s).xs, n = a[0] === undefined ? -1 : int(a[0], m), i = n < 0 ? n + xs.length : n
    if (!xs.length) return m.raise('IndexError', `pop from ${seq(s).kind === 'deque' ? 'an empty deque' : 'empty list'}`)
    return i < 0 || i >= xs.length ? m.raise('IndexError', 'pop index out of range') : xs.splice(i, 1)[0]!
  },
  remove: (s, a, m) => { const i = place(seq(s).xs, a[0]!, m); if (i < 0) return m.raise('ValueError', 'list.remove(x): x not in list'); seq(s).xs.splice(i, 1); return null },
  index: (s, a, m) => { const i = place(seq(s).xs, a[0]!, m); return i < 0 ? m.raise('ValueError', `${m.repr(a[0]!)} is not in list`) : i },
  count: (s, a, m) => seq(s).xs.filter(x => m.same(x, a[0]!)).length,
  reverse: s => { seq(s).xs.reverse(); return null },
  sort: (s, _a, m, kw) => { seq(s).xs = ordered(seq(s).xs, m, kw); return null },
  clear: s => { seq(s).xs.length = 0; return null },
  copy: s => new Seq(seq(s).kind, [...seq(s).xs]),
}
const DEQUE: Table = {
  ...LIST,
  appendleft: (s, a) => { seq(s).xs.unshift(a[0]!); return null },
  popleft: (s, _a, m) => (seq(s).xs.length ? seq(s).xs.shift()! : m.raise('IndexError', 'pop from an empty deque')),
  rotate: (s, a, m) => { const xs = seq(s).xs, n = a[0] === undefined ? 1 : int(a[0], m); if (xs.length) { const k = ((n % xs.length) + xs.length) % xs.length; xs.unshift(...xs.splice(xs.length - k, k)) } return null },
}
const DICT: Table = {
  get: (s, a, m) => { const pair = (s as Dict).m.get(m.key(a[0]!)); return pair ? pair[1] : a[1] ?? null },
  keys: s => new View('keys', s as Dict),
  values: s => new View('values', s as Dict),
  items: s => new View('items', s as Dict),
  pop: (s, a, m) => {
    const d = (s as Dict).m, k = m.key(a[0]!), old = d.get(k)
    d.delete(k)
    return old ? old[1] : a[1] !== undefined ? a[1] : m.raise('KeyError', m.repr(a[0]!))
  },
  popitem: (s, _a, m) => { const last = [...(s as Dict).m].at(-1); if (!last) return m.raise('KeyError', 'popitem(): dictionary is empty'); (s as Dict).m.delete(last[0]); return tuple(...last[1]) },
  setdefault: (s, a, m) => { const k = m.key(a[0]!), d = (s as Dict).m; if (!d.has(k)) d.set(k, [a[0]!, a[1] ?? null]); return d.get(k)![1] },
  update: (s, a, m, kw) => {
    if (a[0] instanceof Dict) for (const [k, [name, v]] of a[0].m) (s as Dict).m.set(k, [(s as Dict).m.get(k)?.[0] ?? name, v])
    else if (a[0] !== undefined) for (const pair of m.each(a[0])) m.setIndex(s, seq(pair).xs[0]!, seq(pair).xs[1]!)
    for (const [k, v] of kw) m.setIndex(s, k, v)
    return null
  },
  clear: s => { (s as Dict).m.clear(); return null },
  copy: s => { const out = new Dict((s as Dict).kind); for (const [k, v] of (s as Dict).m) out.m.set(k, [...v]); return out },
}
const others = (a: Args, m: Python) => a.map(x => (x instanceof Bag ? x : m.bag(m.each(x))))
const join = (op: string): Method => (s, a, m) => others(a, m).reduce<Value>((x, y) => m.binary(op, x, y), s)
const SET: Table = {
  add: (s, a, m) => { const k = m.key(a[0]!); if (!(s as Bag).m.has(k)) (s as Bag).m.set(k, a[0]!); return null },
  remove: (s, a, m) => ((s as Bag).m.delete(m.key(a[0]!)) ? null : m.raise('KeyError', m.repr(a[0]!))),
  discard: (s, a, m) => { (s as Bag).m.delete(m.key(a[0]!)); return null },
  pop: () => { throw new Beyond('pop from a set') },
  clear: s => { (s as Bag).m.clear(); return null },
  copy: (s, _a, m) => m.bag((s as Bag).m.values()),
  update: (s, a, m) => { for (const b of others(a, m)) for (const [k, v] of b.m) if (!(s as Bag).m.has(k)) (s as Bag).m.set(k, v); return null },
  union: join('|'), intersection: join('&'), difference: join('-'), symmetric_difference: join('^'),
  issubset: (s, a, m) => [...(s as Bag).m.keys()].every(k => others(a, m)[0]!.m.has(k)),
  issuperset: (s, a, m) => [...others(a, m)[0]!.m.keys()].every(k => (s as Bag).m.has(k)),
  isdisjoint: (s, a, m) => ![...others(a, m)[0]!.m.keys()].some(k => (s as Bag).m.has(k)),
}
const FLOAT: Table = { is_integer: s => Number.isInteger((s as Real).v) }
const TABLES: Record<string, Table> = { str: STR, list: LIST, tuple: { count: LIST.count!, index: LIST.index! }, deque: DEQUE, dict: DICT, set: SET, frozenset: SET, float: FLOAT }

/** The methods a kind of value has, wrapped for the machine. */
export function methodsOf(kind: string): Table | undefined { return Object.hasOwn(TABLES, kind) ? TABLES[kind] : undefined }

// Builtins --------------------------------------------------------------------

function toInt(a: Args, m: Python): Value {
  const v = a[0]
  if (v === undefined) return 0
  if (typeof v === 'number' || typeof v === 'boolean') return Number(v)
  if (v instanceof Real) return whole(Math.trunc(v.v))
  if (typeof v !== 'string') return m.raise('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${m.kindOf(v).name}'`)
  const base = a[1] === undefined ? 10 : int(a[1], m), s = v.trim().replace(/(?<=\w)_(?=\w)/g, '')
  if (base === 10 ? !/^[+-]?\d+$/.test(s) : !/^[+-]?[\da-z]+$/i.test(s) || Number.isNaN(parseInt(s, base))) return m.raise('ValueError', `invalid literal for int() with base ${base}: ${m.repr(v)}`)
  return whole(parseInt(s, base))
}

function toFloat(a: Args, m: Python): Value {
  const v = a[0] ?? 0
  if (v instanceof Real || typeof v === 'number' || typeof v === 'boolean') return new Real(real(v))
  if (typeof v !== 'string') return m.raise('TypeError', 'float() argument must be a string or a real number')
  const s = v.trim().toLowerCase(), word = /^([+-]?)(inf|infinity|nan)$/.exec(s)
  if (word) return new Real(word[2] === 'nan' ? NaN : word[1] === '-' ? -Infinity : Infinity)
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s) ? new Real(Number(s)) : m.raise('ValueError', `could not convert string to float: ${m.repr(v)}`)
}

const best = (wins: (m: Python, x: Value, top: Value) => boolean, name: string) => (a: Args, m: Python, kw: Kw): Value => {
  const xs = a.length === 1 ? [...m.each(a[0]!)] : a, key = kw.get('key') ?? null
  const rank = (x: Value) => (key === null ? x : m.call(key, [x], NONE))
  if (!xs.length) return kw.has('default') ? kw.get('default')! : m.raise('ValueError', `${name}() iterable argument is empty`)
  let top = xs[0] as Value, height = rank(top)
  for (const x of xs.slice(1)) { const h = rank(x); if (wins(m, h, height)) { top = x; height = h } }
  return top
}

const isInstance = (v: Value, c: Value, m: Python): boolean =>
  c instanceof Seq ? c.xs.some(x => isInstance(v, x, m)) : c instanceof Cls ? c.name === 'object' || m.kindOf(v).under(c) : m.raise('TypeError', 'isinstance() arg 2 must be a type')

type Builtin = (a: Args, m: Python, kw: Kw) => Value
const FUNCTIONS: Record<string, Builtin> = {
  print: (a, m, kw) => {
    if (kw.has('file')) throw new Beyond('print to a file')
    const word = (name: string, or: string) => (kw.get(name) ?? null) === null ? or : text(kw.get(name), m)
    m.out += a.map(x => m.text(x)).join(word('sep', ' ')) + word('end', '\n')
    if (m.out.length > 20_000) throw new Beyond('a long print')
    return null
  },
  input: (a, m) => {
    if (a.length) m.out += m.text(a[0]!)
    return m.replies.shift() ?? m.raise('EOFError', 'EOF when reading a line')
  },
  len: (a, m) => m.length(a[0]!),
  abs: (a, m) => (a[0] instanceof Real ? new Real(Math.abs(a[0].v)) : Math.abs(int(a[0], m))),
  round: (a, m) => {
    const v = a[0]!, places = a[1] ?? null
    if (!(v instanceof Real)) return places === null || int(places, m) >= 0 ? int(v, m) : whole(Math.round(int(v, m) / 10 ** -(places as number)) * 10 ** -(places as number))
    return places === null ? whole(Number(fixed(v.v, 0))) : new Real(Number(fixed(v.v, int(places, m))))
  },
  sum: (a, m) => [...m.each(a[0]!)].reduce((x, y) => m.binary('+', x, y), a[1] ?? 0),
  max: best((m, x, top) => m.less(top, x), 'max'),
  min: best((m, x, top) => m.less(x, top), 'min'),
  sorted: (a, m, kw) => new Seq('list', ordered(m.each(a[0]!), m, kw)),
  reversed: (a, m) => new Iter([...m.each(a[0]!)].reverse().values()),
  enumerate: (a, m, kw) => { let i = int(a[1] ?? kw.get('start') ?? 0, m); return new Iter((function * () { for (const x of m.each(a[0]!)) yield tuple(i++, x) })()) },
  zip: (a, m) => new Iter((function * (): Generator<Value> {
    const its = a.map(x => m.each(x)[Symbol.iterator]())
    for (;;) { const row = its.map(it => it.next()); if (!row.length || row.some(r => r.done)) return; yield tuple(...row.map(r => r.value as Value)) }
  })()),
  map: (a, m) => new Iter((function * () { for (const x of m.each(a[1]!)) yield m.call(a[0]!, [x], NONE) })()),
  filter: (a, m) => new Iter((function * () { for (const x of m.each(a[1]!)) if (m.truth(a[0] === null ? x : m.call(a[0]!, [x], NONE))) yield x })()),
  any: (a, m) => { for (const x of m.each(a[0]!)) if (m.truth(x)) return true; return false },
  all: (a, m) => { for (const x of m.each(a[0]!)) if (!m.truth(x)) return false; return true },
  isinstance: (a, m) => isInstance(a[0]!, a[1]!, m),
  callable: a => a[0] instanceof Fn || a[0] instanceof Native || a[0] instanceof Bound || a[0] instanceof Cls,
  repr: (a, m) => m.repr(a[0]!),
  format: (a, m) => m.shape(a[0]!, a[1] === undefined ? '' : text(a[1], m)),
  ord: (a, m) => text(a[0], m).codePointAt(0) ?? m.raise('TypeError', 'ord() expected a character'),
  chr: (a, m) => String.fromCodePoint(int(a[0], m)),
  bin: (a, m) => { const n = int(a[0], m); return (n < 0 ? '-' : '') + '0b' + Math.abs(n).toString(2) },
  hex: (a, m) => { const n = int(a[0], m); return (n < 0 ? '-' : '') + '0x' + Math.abs(n).toString(16) },
  divmod: (a, m) => tuple(m.binary('//', a[0]!, a[1]!), m.binary('%', a[0]!, a[1]!)),
  pow: (a, m) => (a[2] === undefined ? m.binary('**', a[0]!, a[1]!) : m.binary('%', m.binary('**', a[0]!, a[1]!), a[2])),
  iter: (a, m) => new Iter(m.each(a[0]!)[Symbol.iterator]()),
  next: (a, m) => {
    if (!(a[0] instanceof Iter)) return m.raise('TypeError', 'object is not an iterator')
    const next = a[0].it.next()
    return !next.done ? next.value : a[1] ?? m.raise('StopIteration', '')
  },
  hasattr: (a, m) => { const o = a[0]!; return o instanceof Obj ? o.fields.has(a[1] as string) || o.cls.find(a[1] as string) !== undefined : Boolean(methodsOf(m.kindOf(o).name)?.[a[1] as string]) },
  super: (_a, m) => {
    let s: Scope | null | undefined = m.now?.scope
    while (s && !s.fn) s = s.up
    const self = s?.vars.get(s.fn!.params[0]?.name ?? '')
    if (!s || !(self instanceof Obj)) throw new Beyond('super')
    return new Parent(self, s.fn!.home?.base ?? null)
  },
  open: (a, m, kw) => {
    const name = text(a[0], m), mode = text(a[1] ?? kw.get('mode') ?? 'r', m)
    if (!/^[rwa]t?$/.test(mode)) throw new Beyond('this way of opening')
    if (mode[0] === 'r' && !m.files.has(name)) m.raise('FileNotFoundError', `[Errno 2] No such file or directory: '${name}'`)
    if (mode[0] === 'w' || !m.files.has(name)) m.files.set(name, '')
    return file(name, mode[0] === 'r', m)
  },
}

function file(name: string, reads: boolean, m: Python): Value {
  let at = 0, open = true
  const guard = (want: boolean) => {
    if (!open) m.raise('ValueError', 'I/O operation on closed file.')
    if (reads !== want) throw new Beyond('the wrong way through a file')
  }
  const line = () => { guard(true); const all = m.files.get(name)!, end = all.indexOf('\n', at), out = all.slice(at, end < 0 ? undefined : end + 1); at += out.length; return out }
  const lines = function * () { for (let s = line(); s; s = line()) yield s }
  const own: Record<string, (a: Args) => Value> = {
    read: () => { guard(true); const all = m.files.get(name)!.slice(at); at = m.files.get(name)!.length; return all },
    readline: line,
    readlines: () => list(lines()),
    write: a => { guard(false); m.files.set(name, m.files.get(name)! + text(a[0], m)); return text(a[0], m).length },
    writelines: a => { guard(false); for (const s of m.each(a[0]!)) m.files.set(name, m.files.get(name)! + text(s, m)); return null },
    close: () => { open = false; return null },
    __iter__: () => new Iter(lines()),
  }
  return object('TextIOWrapper', own)
}

/** An object whose methods live here rather than in the program. */
function object(name: string, own: Record<string, (a: Args) => Value>): Obj {
  const c = new Cls(name, null)
  for (const [k, run] of Object.entries(own)) c.members.set(k, new Native(k, run))
  return new Obj(c)
}

const KINDS = new Map<string, Kind>()
const kind = (name: string, make: (a: Args, m: Python, kw: Kw) => Value, base: Cls | null = null) => {
  const k = new Kind(name, base, (a, kw, m) => make(a, m, kw))
  KINDS.set(name, k)
  return k
}
kind('object', () => new Obj(new Cls('object', null)))
const INT = kind('int', toInt)
kind('bool', (a, m) => (a[0] === undefined ? false : m.truth(a[0])), INT)
kind('float', toFloat)
kind('str', (a, m) => (a[0] === undefined ? '' : m.text(a[0])))
kind('list', (a, m) => list(a[0] === undefined ? [] : m.each(a[0])))
kind('tuple', (a, m) => tuple(...(a[0] === undefined ? [] : m.each(a[0]))))
kind('set', (a, m) => m.bag(a[0] === undefined ? [] : m.each(a[0])))
kind('frozenset', (a, m) => m.bag(a[0] === undefined ? [] : m.each(a[0]), 'frozenset'))
kind('dict', (a, m, kw) => { const d = new Dict(); DICT.update!(d, a, m, kw); return d })
kind('type', (a, m) => m.kindOf(a[0]!))
kind('range', (a, m) => {
  const [x, y, z] = a.map(v => (typeof v === 'number' || typeof v === 'boolean' ? Number(v) : m.raise('TypeError', `'${m.kindOf(v).name}' object cannot be interpreted as an integer`)))
  if (z === 0) m.raise('ValueError', 'range() arg 3 must not be zero')
  if (x === undefined) return m.raise('TypeError', 'range expected at least 1 argument, got 0')
  return y === undefined ? new Range(0, x, 1) : new Range(x, y, z ?? 1)
})

/** A name every program knows from the start. */
export function builtin(name: string, m: Python): Value | undefined {
  const run = Object.hasOwn(FUNCTIONS, name) ? FUNCTIONS[name]! : undefined
  return run ? new Native(name, (args, kw) => run(args, m, kw)) : KINDS.get(name)
}

// Modules -----------------------------------------------------------------------

const ONE = (f: (x: number) => number): Builtin => a => new Real(f(real(a[0]!)))
const MATH: Record<string, Builtin | Value> = {
  pi: new Real(Math.PI), e: new Real(Math.E), inf: new Real(Infinity),
  floor: a => whole(Math.floor(real(a[0]!))), ceil: a => whole(Math.ceil(real(a[0]!))), trunc: a => whole(Math.trunc(real(a[0]!))),
  sqrt: (a, m) => (real(a[0]!) < 0 ? m.raise('ValueError', 'expected a nonnegative input') : new Real(Math.sqrt(real(a[0]!)))),
  isqrt: (a, m) => { const n = int(a[0], m); return n < 0 ? m.raise('ValueError', 'isqrt() argument must be nonnegative') : Math.floor(Math.sqrt(n)) },
  log: (a, m) => (real(a[0]!) <= 0 ? m.raise('ValueError', 'expected a positive input') : new Real(a[1] === undefined ? Math.log(real(a[0]!)) : Math.log(real(a[0]!)) / Math.log(real(a[1]!)))),
  exp: ONE(Math.exp), sin: ONE(Math.sin), cos: ONE(Math.cos), tan: ONE(Math.tan), log2: ONE(Math.log2), log10: ONE(Math.log10), fabs: ONE(Math.abs),
  pow: a => new Real(real(a[0]!) ** real(a[1]!)), hypot: a => new Real(Math.hypot(...a.map(real))),
  gcd: (a, m) => a.map(x => Math.abs(int(x, m))).reduce((x, y) => { while (y) [x, y] = [y, x % y]; return x }, 0),
  factorial: (a, m) => { let out = 1; for (let i = 2; i <= int(a[0], m); i++) out = whole(out * i); return out },
}

// Kept step for step like Python's own heap, so a printed heap has the same order.
function sift(xs: Value[], from: number, at: number, m: Python): void {
  const v = xs[at]!
  while (at > from) { const up = (at - 1) >> 1; if (!m.less(v, xs[up]!)) break; xs[at] = xs[up]!; at = up }
  xs[at] = v
}
function sink(xs: Value[], at: number, m: Python): void {
  const from = at, v = xs[at]!
  for (let kid = 2 * at + 1; kid < xs.length; kid = 2 * at + 1) {
    if (kid + 1 < xs.length && !m.less(xs[kid]!, xs[kid + 1]!)) kid++
    xs[at] = xs[kid]!
    at = kid
  }
  xs[at] = v
  sift(xs, from, at, m)
}
const take = (xs: Value[], m: Python): Value => {
  const last = xs.pop() ?? m.raise('IndexError', 'index out of range')
  if (!xs.length) return last
  const top = xs[0]!
  xs[0] = last
  sink(xs, 0, m)
  return top
}
const HEAPQ: Record<string, Builtin> = {
  heappush: (a, m) => { const xs = seq(a[0]!).xs; xs.push(a[1]!); sift(xs, 0, xs.length - 1, m); return null },
  heappop: (a, m) => take(seq(a[0]!).xs, m),
  heapify: (a, m) => { const xs = seq(a[0]!).xs; for (let i = (xs.length >> 1) - 1; i >= 0; i--) sink(xs, i, m); return null },
  heappushpop: (a, m) => { const xs = seq(a[0]!).xs; if (!xs.length || !m.less(xs[0]!, a[1]!)) return a[1]!; const top = xs[0]!; xs[0] = a[1]!; sink(xs, 0, m); return top },
  heapreplace: (a, m) => { const xs = seq(a[0]!).xs, top = xs[0] ?? m.raise('IndexError', 'index out of range'); xs[0] = a[1]!; sink(xs, 0, m); return top },
  nsmallest: (a, m, kw) => list(ordered(m.each(a[1]!), m, kw).slice(0, int(a[0], m))),
  nlargest: (a, m, kw) => list(ordered(m.each(a[1]!), m, new Map([...kw, ['reverse', true]])).slice(0, int(a[0], m))),
}

function fromJson(source: string, m: Python): Value {
  const toks = source.match(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|[a-zA-Z]+|[^\s]/g) ?? []
  let i = 0
  const bad = (): never => m.raise('JSONDecodeError', 'Expecting value')
  const read = (): Value => {
    const t = toks[i++]
    if (t === undefined) return bad()
    if (t[0] === '"' && t.length > 1) return JSON.parse(t) as string
    if (/^-?\d/.test(t)) return /[.eE]/.test(t) ? new Real(Number(t)) : whole(Number(t))
    if (t === 'true' || t === 'false') return t === 'true'
    if (t === 'null') return null
    const close = t === '[' ? ']' : t === '{' ? '}' : bad(), xs: Value[] = [], d = new Dict()
    while (toks[i] !== close) {
      const v = read()
      if (close === '}') { if (typeof v !== 'string' || toks[i++] !== ':') bad(); m.setIndex(d, v, read()) } else xs.push(v)
      if (toks[i] === ',') { if (toks[++i] === close) bad() } else if (toks[i] !== close) bad()
    }
    i++
    return close === ']' ? new Seq('list', xs) : d
  }
  const v = read()
  return i < toks.length ? bad() : v
}
function toJson(v: Value, m: Python): string {
  if (v === null || typeof v === 'boolean') return String(v)
  if (typeof v === 'string') return JSON.stringify(v).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
  if (typeof v === 'number' || v instanceof Real) return m.repr(v)
  if (v instanceof Seq) return `[${v.xs.map(x => toJson(x, m)).join(', ')}]`
  if (v instanceof Dict) return `{${[...v.m.values()].map(([k, x]) => (typeof k === 'string' ? toJson(k, m) : `"${toJson(k, m)}"`) + ': ' + toJson(x, m)).join(', ')}}`
  return m.raise('TypeError', `Object of type ${m.kindOf(v).name} is not JSON serializable`)
}

function csvRows(source: string): string[][] {
  const rows: string[][] = []
  let row: string[] = [], cell = '', open = false, any = false, i = 0
  // A line with nothing on it is a row with no cells; "" is one empty cell.
  const end = () => { rows.push(any ? [...row, cell] : []); row = []; cell = ''; any = false }
  for (; i < source.length; i++) {
    const c = source[i]!
    if (open) { if (c !== '"') cell += c; else if (source[i + 1] === '"') { cell += c; i++ } else open = false }
    else if (c === '\n') { end(); continue }
    else if (c === '"' && !cell) open = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c !== '\r') cell += c
    any = true
  }
  if (any) end()
  return rows
}
const CSV: Record<string, Builtin> = {
  reader: (a, m, kw) => { if (kw.size) throw new Beyond('csv settings'); return new Iter(csvRows([...m.each(a[0]!)].map(s => text(s, m)).join('')).map(r => list(r)).values()) },
  writer: (a, m, kw) => {
    const end = text(kw.get('lineterminator') ?? '\r\n', m)
    const cell = (v: Value) => { const s = v === null ? '' : m.text(v); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s }
    const row = (r: Value) => m.call(m.attr(a[0]!, 'write'), [[...m.each(r)].map(cell).join(',') + end], NONE)
    return object('writer', { writerow: r => row(r[0]!), writerows: rs => { for (const r of m.each(rs[0]!)) row(r); return null } })
  },
}

const mean = (xs: Value[], m: Python): Value => { const v = m.binary('/', xs.reduce((x, y) => m.binary('+', x, y), 0), xs.length) as Real; return Number.isInteger(v.v) && !xs.some(x => x instanceof Real) ? v.v : v }
const STATISTICS: Record<string, Builtin> = {
  mean: (a, m) => { const xs = [...m.each(a[0]!)]; return xs.length ? mean(xs, m) : m.raise('StatisticsError', 'mean requires at least one data point') },
  median: (a, m) => {
    const xs = ordered(m.each(a[0]!), m, NONE), i = xs.length >> 1
    if (!xs.length) return m.raise('StatisticsError', 'no median for empty data')
    return xs.length % 2 ? xs[i]! : m.binary('/', m.binary('+', xs[i - 1]!, xs[i]!), 2)
  },
}

/** The same numbers Python's random gives for the same seed: a Mersenne Twister. */
function dice(seed: number, m: Python): Obj {
  const mt = new Uint32Array(624), key = [seed >>> 0, ...(seed > 0xffffffff ? [Math.floor(seed / 2 ** 32)] : [])]
  const stir = (i: number, by: number) => Math.imul(mt[i - 1]! ^ (mt[i - 1]! >>> 30), by)
  mt[0] = 19650218
  for (let i = 1; i < 624; i++) mt[i] = stir(i, 1812433253) + i
  let i = 1, j = 0
  const wrap = () => { if (++i >= 624) { mt[0] = mt[623]!; i = 1 } }
  for (let k = 624; k; k--) { mt[i] = (mt[i]! ^ stir(i, 1664525)) + key[j]! + j; wrap(); j = (j + 1) % key.length }
  for (let k = 623; k; k--) { mt[i] = (mt[i]! ^ stir(i, 1566083941)) - i; wrap() }
  mt[0] = 0x80000000
  let at = 624
  const bits = (n: number): number => {
    if (at === 624) {
      for (let k = 0; k < 624; k++) { const y = (mt[k]! & 0x80000000) | (mt[(k + 1) % 624]! & 0x7fffffff); mt[k] = mt[(k + 397) % 624]! ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0) }
      at = 0
    }
    let y = mt[at++]!
    y ^= y >>> 11
    y ^= (y << 7) & 0x9d2c5680
    y ^= (y << 15) & 0xefc60000
    return ((y ^ (y >>> 18)) >>> 0) >>> (32 - n)
  }
  const below = (n: number): number => { const size = n.toString(2).length; let r = bits(size); while (r >= n) r = bits(size); return r }
  const range = (low: number, high: number): number => (high > low ? low + below(high - low) : m.raise('ValueError', 'empty range for randrange()'))
  return object('Random', {
    random: () => new Real((bits(27) * 67108864 + bits(26)) / 9007199254740992),
    randint: a => range(int(a[0], m), int(a[1], m) + 1),
    randrange: a => { if (a.length > 2) throw new Beyond('randrange with a step'); return a[1] === undefined ? range(0, int(a[0], m)) : range(int(a[0], m), int(a[1], m)) },
    choice: a => { const n = m.length(a[0]!); return n ? m.index(a[0]!, below(n)) : m.raise('IndexError', 'Cannot choose from an empty sequence') },
    shuffle: a => { const xs = seq(a[0]!).xs; for (let k = xs.length - 1; k > 0; k--) { const r = below(k + 1), x = xs[k]!; xs[k] = xs[r]!; xs[r] = x } return null },
  })
}

const COLLECTIONS: Record<string, Builtin> = {
  deque: (a, m, kw) => { if (kw.size || a.length > 1) throw new Beyond('a deque with a limit'); return new Seq('deque', a[0] === undefined ? [] : [...m.each(a[0])]) },
}

const MODULES: Record<string, Record<string, Builtin | Value>> = {
  math: MATH, heapq: HEAPQ, csv: CSV, statistics: STATISTICS, collections: COLLECTIONS,
  random: { Random: (a, m) => { const n = int(a[0], m); if (a[0] === undefined || n < 0) throw new Beyond('a random start'); return dice(n, m) } },
  json: { loads: (a, m) => fromJson(text(a[0], m), m), dumps: (a, m, kw) => { if (kw.size) throw new Beyond('json settings'); return toJson(a[0]!, m) }, JSONDecodeError: errors.get('JSONDecodeError')! },
}

export function modules(name: string, m: Python): Map<string, Value> | undefined {
  const own = Object.hasOwn(MODULES, name) ? MODULES[name] : undefined
  if (!own) { if (/^(re|os|sys|time|datetime|string|itertools|functools|copy|typing|dataclasses|enum|decimal|fractions|operator|bisect|pathlib|abc|io)$/.test(name)) throw new Beyond(name); return undefined }
  return new Map(Object.entries(own).map(([k, v]) => [k, typeof v === 'function' ? new Native(k, (args, kw) => v(args, m, kw)) : v]))
}
