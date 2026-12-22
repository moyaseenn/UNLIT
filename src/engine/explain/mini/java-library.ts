/**
 * The parts of Java's library that beginners use, for the rehearsal machine.
 * One table per kind of value, one line per method.
 */
import type { Java } from './java'
import { amount, byBucket, Char, format, isBornWith, JMap, JSet, Long, realText, Shelf, textHash, Tool } from './java-values'
import { Bag, Dict, Fn, lettersOf, Native, Obj, Real, Seq, Str, type Args, type Value } from './machine'
import { Beyond } from './tree'

type Way = (self: Value, a: Args, m: Java) => Value
type Table = Record<string, Way>
/** toString and valueOf are also names every JavaScript object has, so the type checker needs to be told what they are here. */
const way = (w: Way): Way => w

const NO: Value = null
const int = (v: Value | undefined, m: Java): number => (typeof v === 'number' ? v : v instanceof Char ? v.code : v === null || v === undefined ? m.raise('NullPointerException') : (() => { throw new Beyond('an int') })())
const list = (xs: Iterable<Value>, kind = 'ArrayList') => new Seq(kind, [...xs])
const seq = (v: Value) => v as Seq
const tool = (v: Value) => v as Tool
/** a text that a method made: the very same object when nothing changed */
const same = (self: Value, text: string): Value => (lettersOf(self) === text ? self : new Str(text))
const native = (name: string, run: (args: Args) => Value) => new Native(name, args => run(args))
const yes = (v: Value, m: Java) => m.truth(v)

// Text ----------------------------------------------------------------------------

/** Java's patterns are close enough to JavaScript's for what beginners split by. */
const pattern = (v: Value | undefined, m: Java): RegExp => { try { return new RegExp(m.letters(v), 'g') } catch { throw new Beyond('a pattern') } }
function split(s: string, by: RegExp, limit: number): string[] {
  if (!s) return ['']
  const out: string[] = []
  let from = 0
  for (const hit of s.matchAll(by)) {
    if (limit > 0 && out.length === limit - 1) break
    const at = hit.index, end = at + hit[0].length
    if (!end || (!hit[0] && at >= s.length)) continue
    out.push(s.slice(from, at))
    from = end
  }
  out.push(s.slice(from))
  // Empty pieces at the end are thrown away, unless a limit asks for them.
  if (!limit) while (out.length > 1 && !out.at(-1)) out.pop()
  return out
}
const cut = (s: string, from: number, to: number, m: Java): string => (from < 0 || to > s.length || from > to ? m.raise('StringIndexOutOfBoundsException', `begin ${from}, end ${to}, length ${s.length}`) : s.slice(from, to))
const part = (v: Value | undefined, m: Java): string => (typeof v === 'number' ? String.fromCharCode(v) : v instanceof Char ? v.c : m.letters(v))

const STRING: Table = {
  length: s => lettersOf(s)!.length,
  charAt: (s, [i], m) => { const t = lettersOf(s)!, n = int(i, m); return n < 0 || n >= t.length ? m.raise('StringIndexOutOfBoundsException', `Index ${n} out of bounds for length ${t.length}`) : new Char(t[n]!) },
  substring: (s, [a, b], m) => { const t = lettersOf(s)!; return same(s, cut(t, int(a, m), b === undefined ? t.length : int(b, m), m)) },
  indexOf: (s, [x, from], m) => lettersOf(s)!.indexOf(part(x, m), from === undefined ? 0 : int(from, m)),
  lastIndexOf: (s, [x], m) => lettersOf(s)!.lastIndexOf(part(x, m)),
  equals: (s, [x]) => lettersOf(s) === lettersOf(x),
  equalsIgnoreCase: (s, [x]) => lettersOf(s)!.toLowerCase() === lettersOf(x)?.toLowerCase(),
  compareTo: (s, [x], m) => m.order(s, x === undefined || x === null ? m.raise('NullPointerException') : x),
  compareToIgnoreCase: (s, [x], m) => m.order(lettersOf(s)!.toLowerCase(), m.letters(x).toLowerCase()),
  toUpperCase: s => same(s, lettersOf(s)!.toUpperCase()),
  toLowerCase: s => same(s, lettersOf(s)!.toLowerCase()),
  trim: s => same(s, lettersOf(s)!.replace(/^[\0- ]+|[\0- ]+$/g, '')),
  strip: s => same(s, lettersOf(s)!.trim()),
  stripLeading: s => same(s, lettersOf(s)!.trimStart()),
  stripTrailing: s => same(s, lettersOf(s)!.trimEnd()),
  isEmpty: s => !lettersOf(s),
  isBlank: s => !lettersOf(s)!.trim(),
  contains: (s, [x], m) => lettersOf(s)!.includes(m.text(x!)),
  startsWith: (s, [x, at], m) => lettersOf(s)!.startsWith(m.letters(x), at === undefined ? 0 : int(at, m)),
  endsWith: (s, [x], m) => lettersOf(s)!.endsWith(m.letters(x)),
  replace: (s, [a, b], m) => same(s, lettersOf(s)!.replaceAll(part(a, m), () => part(b, m))),
  replaceAll: (s, [a, b], m) => same(s, lettersOf(s)!.replace(pattern(a, m), m.letters(b))),
  replaceFirst: (s, [a, b], m) => same(s, lettersOf(s)!.replace(new RegExp(pattern(a, m).source), m.letters(b))),
  matches: (s, [a], m) => new RegExp(`^(?:${pattern(a, m).source})$`).test(lettersOf(s)!),
  split: (s, [by, most], m) => new Seq('String[]', split(lettersOf(s)!, pattern(by, m), most === undefined ? 0 : int(most, m)).map(x => new Str(x))),
  toCharArray: s => new Seq('char[]', lettersOf(s)!.split('').map(c => new Char(c))),
  repeat: (s, [n], m) => { const k = int(n, m); return k < 0 ? m.raise('IllegalArgumentException', `count is negative: ${k}`) : k * lettersOf(s)!.length > 20_000 ? (() => { throw new Beyond('a long text') })() : new Str(lettersOf(s)!.repeat(k)) },
  concat: (s, [x], m) => new Str(lettersOf(s)! + m.letters(x)),
  formatted: (s, a, m) => new Str(filled(lettersOf(s)!, a, m)),
  toString: way(s => s),
  intern: s => lettersOf(s)!,
  hashCode: s => textHash(lettersOf(s)!),
}
const filled = (text: string, a: Args, m: Java): string => format(text, a.length === 1 && a[0] instanceof Seq && a[0].kind.endsWith('[]') ? a[0].xs : a, v => m.text(v), message => m.raise('IllegalArgumentException', message))

// Lists ---------------------------------------------------------------------------

/** the place of a thing in a list, or its end when `room` is 1 */
const place = (s: Value, i: Value | undefined, m: Java, room = 0): number => { const n = int(i, m), size = seq(s).xs.length; return n < 0 || n >= size + room ? m.raise('IndexOutOfBoundsException', `Index ${n} out of bounds for length ${size}`) : n }
/** Lists from List.of and Arrays.asList keep their size, and the first kind keeps its things as well. */
const grows = (s: Value, m: Java) => { if (/^(fixed|array)$/.test(seq(s).kind)) m.raise('UnsupportedOperationException') }
const changes = (s: Value, m: Java) => { if (seq(s).kind === 'fixed') m.raise('UnsupportedOperationException') }
const find = (xs: Value[], x: Value, m: Java) => xs.findIndex(y => m.same(x, y))
const all = (v: Value | undefined, m: Java): Value[] => (v instanceof Seq ? v.xs : v instanceof Bag ? thingsOf(v, m) : v === null || v === undefined ? m.raise('NullPointerException') : (() => { throw new Beyond('a row') })())
function sort(xs: Value[], by: Value, m: Java): void { xs.splice(0, xs.length, ...[...xs].sort((a, b) => m.order(a, b, by))) }
function drop(xs: Value[], gone: (x: Value) => boolean): boolean { const left = xs.filter(x => !gone(x)), less = left.length < xs.length; xs.splice(0, xs.length, ...left); return less }
const none = (s: Value, m: Java) => { if (!seq(s).xs.length) m.raise('NoSuchElementException') }

const LIST: Table = {
  add: (s, a, m) => { grows(s, m); if (a.length > 1) { seq(s).xs.splice(place(s, a[0], m, 1), 0, a[1]!); return NO } seq(s).xs.push(a[0]!); return true },
  get: (s, [i], m) => seq(s).xs[place(s, i, m)]!,
  set: (s, [i, x], m) => { changes(s, m); const n = place(s, i, m), old = seq(s).xs[n]!; seq(s).xs[n] = x!; return old },
  remove: (s, a, m) => { grows(s, m); if (!a.length) { none(s, m); return seq(s).xs.shift()! } if (typeof a[0] !== 'number' || seq(s).kind === 'ArrayDeque') return LIST['remove thing']!(s, a, m); return seq(s).xs.splice(place(s, a[0], m), 1)[0]! },
  'remove thing': (s, [x], m) => { grows(s, m); const i = find(seq(s).xs, x!, m); if (i >= 0) seq(s).xs.splice(i, 1); return i >= 0 },
  size: s => seq(s).xs.length,
  isEmpty: s => !seq(s).xs.length,
  contains: (s, [x], m) => find(seq(s).xs, x!, m) >= 0,
  indexOf: (s, [x], m) => find(seq(s).xs, x!, m),
  lastIndexOf: (s, [x], m) => seq(s).xs.findLastIndex(y => m.same(x!, y)),
  clear: (s, _a, m) => { grows(s, m); seq(s).xs.splice(0); return NO },
  addAll: (s, a, m) => { grows(s, m); const more = [...all(a.at(-1), m)]; if (a.length > 1) seq(s).xs.splice(place(s, a[0], m, 1), 0, ...more); else seq(s).xs.push(...more); return more.length > 0 },
  removeAll: (s, [x], m) => { grows(s, m); const out = all(x, m); return drop(seq(s).xs, y => find(out, y, m) >= 0) },
  retainAll: (s, [x], m) => { grows(s, m); const kept = all(x, m); return drop(seq(s).xs, y => find(kept, y, m) < 0) },
  removeIf: (s, [f], m) => { grows(s, m); return drop(seq(s).xs, x => yes(m.send(f!, 'test', [x]), m)) },
  replaceAll: (s, [f], m) => { changes(s, m); seq(s).xs.forEach((x, i, xs) => { xs[i] = m.send(f!, 'apply', [x]) }); return NO },
  forEach: (s, [f], m) => { for (const x of m.each(s)) m.send(f!, 'accept', [x]); return NO },
  sort: (s, [by], m) => { changes(s, m); sort(seq(s).xs, by ?? null, m); return NO },
  subList: (s, [a, b], m) => { const xs = seq(s).xs, from = int(a, m), to = int(b, m); return from < 0 || to > xs.length || from > to ? m.raise('IndexOutOfBoundsException', `fromIndex: ${from}, toIndex: ${to}`) : list(xs.slice(from, to)) },
  reversed: s => list([...seq(s).xs].reverse()),
  toArray: s => new Seq('Object[]', [...seq(s).xs]),
  iterator: s => { const it = new Tool('iterator'); it.xs = seq(s).xs; return it },
  getFirst: (s, _a, m) => { none(s, m); return seq(s).xs[0]! },
  getLast: (s, _a, m) => { none(s, m); return seq(s).xs.at(-1)! },
  removeFirst: (s, _a, m) => { none(s, m); return seq(s).xs.shift()! },
  removeLast: (s, _a, m) => { none(s, m); return seq(s).xs.pop()! },
  addFirst: (s, [x]) => { seq(s).xs.unshift(x!); return NO },
  addLast: (s, [x]) => { seq(s).xs.push(x!); return NO },
  // Queues and stacks
  offer: (s, [x]) => { seq(s).xs.push(x!); return true },
  poll: s => seq(s).xs.shift() ?? null,
  peek: s => (seq(s).kind === 'Stack' ? seq(s).xs.at(-1) : seq(s).xs[0]) ?? null,
  pollFirst: s => seq(s).xs.shift() ?? null,
  pollLast: s => seq(s).xs.pop() ?? null,
  peekFirst: s => seq(s).xs[0] ?? null,
  peekLast: s => seq(s).xs.at(-1) ?? null,
  push: (s, [x]) => { if (seq(s).kind === 'Stack') seq(s).xs.push(x!); else seq(s).xs.unshift(x!); return x! },
  pop: (s, _a, m) => { if (!seq(s).xs.length) m.raise(seq(s).kind === 'Stack' ? 'EmptyStackException' : 'NoSuchElementException'); return seq(s).kind === 'Stack' ? seq(s).xs.pop()! : seq(s).xs.shift()! },
}
const ARRAY: Table = { clone: s => new Seq(seq(s).kind, [...seq(s).xs]) }

// Maps and sets -------------------------------------------------------------------

/** The rows of a map in the order Java walks them: by bucket, by size, or as they came. */
export function rowsOf(d: Dict, m: Java): [Value, Value][] {
  const rows = [...d.m.values()]
  if (!(d instanceof JMap) || d.kind === 'LinkedHashMap') return rows
  if (d.kind === 'TreeMap') return rows.sort(([a], [b]) => m.order(a, b, d.by))
  return byBucket(rows, ([k]) => hashed(k, m), d.most)
}
export function thingsOf(b: Bag, m: Java): Value[] {
  const xs = [...b.m.values()]
  if (!(b instanceof JSet) || b.kind === 'LinkedHashSet') return xs
  if (b.kind === 'TreeSet') return xs.sort((x, y) => m.order(x, y, b.by))
  return byBucket(xs, x => hashed(x, m), b.most)
}
/** Where an object without a hashCode of its own ends up changes from run to run. */
function hashed(v: Value, m: Java): number {
  const h = m.hash(v)
  if (isBornWith(v, h)) throw new Beyond('the order of objects')
  return h
}
const fixedKind = (d: Dict | Bag, m: Java) => { if (d.kind === 'fixed') m.raise('UnsupportedOperationException') }
const got = (s: Value, k: Value | undefined, m: Java): Value => { const d = s as Dict; return d.m.get(m.key(d, k ?? null))?.[1] ?? null }
function put(s: Value, k: Value, v: Value, m: Java): Value {
  const d = s as JMap
  fixedKind(d, m)
  const key = m.key(d, k), old = d.m.get(key)
  d.m.set(key, [old ? old[0] : k, v])
  d.most = Math.max(d.most, d.m.size)
  return old?.[1] ?? null
}
function add(s: Value, x: Value, m: Java): boolean {
  const b = s as JSet
  fixedKind(b, m)
  const key = m.key(b, x)
  if (b.m.has(key)) return false
  b.m.set(key, x)
  b.most = Math.max(b.most, b.m.size)
  return true
}
const entry = (k: Value, v: Value, d?: Dict): Tool => { const e = new Tool('entry'); e.xs = d ? [k, v, d] : [k, v]; return e }
const edge = (s: Value, last: boolean, m: Java): Value => { const rows = rowsOf(s as Dict, m); return rows.length ? rows.at(last ? -1 : 0)![0] : m.raise('NoSuchElementException') }

const MAP: Table = {
  put: (s, [k, v], m) => put(s, k!, v!, m),
  get: (s, [k], m) => got(s, k, m),
  getOrDefault: (s, [k, or], m) => ((s as Dict).m.has(m.key(s as Dict, k!)) ? got(s, k, m) : or!),
  containsKey: (s, [k], m) => (s as Dict).m.has(m.key(s as Dict, k!)),
  containsValue: (s, [v], m) => [...(s as Dict).m.values()].some(([, x]) => m.same(x, v!)),
  remove: (s, [k], m) => { const d = s as Dict, old = got(s, k, m); fixedKind(d, m); d.m.delete(m.key(d, k!)); return old },
  size: s => (s as Dict).m.size,
  isEmpty: s => !(s as Dict).m.size,
  clear: (s, _a, m) => { fixedKind(s as Dict, m); (s as Dict).m.clear(); return NO },
  putIfAbsent: (s, [k, v], m) => { const old = got(s, k, m); if (old === null) put(s, k!, v!, m); return old },
  merge: (s, [k, v, f], m) => { const old = got(s, k, m), now = old === null ? v! : m.send(f!, 'apply', [old, v!]); if (now === null) (s as Dict).m.delete(m.key(s as Dict, k!)); else put(s, k!, now, m); return now },
  computeIfAbsent: (s, [k, f], m) => { const old = got(s, k, m); if (old !== null) return old; const v = m.send(f!, 'apply', [k!]); if (v !== null) put(s, k!, v, m); return v },
  computeIfPresent: (s, [k, f], m) => { const old = got(s, k, m); if (old === null) return null; const v = m.send(f!, 'apply', [k!, old]); if (v === null) (s as Dict).m.delete(m.key(s as Dict, k!)); else put(s, k!, v, m); return v },
  compute: (s, [k, f], m) => { const v = m.send(f!, 'apply', [k!, got(s, k, m)]); if (v !== null) put(s, k!, v, m); return v },
  putAll: (s, [x], m) => { for (const [k, v] of rowsOf(x as Dict, m)) put(s, k, v, m); return NO },
  keySet: (s, _a, m) => { const b = new JSet('LinkedHashSet'); for (const [k] of rowsOf(s as Dict, m)) add(b, k, m); return b },
  values: (s, _a, m) => list(rowsOf(s as Dict, m).map(([, v]) => v), 'values'),
  entrySet: (s, _a, m) => list(rowsOf(s as Dict, m).map(([k, v]) => entry(k, v, s as Dict)), 'values'),
  forEach: (s, [f], m) => { for (const [k, v] of rowsOf(s as Dict, m)) m.send(f!, 'accept', [k, v]); return NO },
  firstKey: (s, _a, m) => edge(s, false, m),
  lastKey: (s, _a, m) => edge(s, true, m),
}
const pull = (s: Value, x: Value, m: Java): boolean => { fixedKind(s as Bag, m); return (s as Bag).m.delete(m.key(s as Bag, x)) }
const SET: Table = {
  add: (s, [x], m) => add(s, x!, m),
  contains: (s, [x], m) => (s as Bag).m.has(m.key(s as Bag, x!)),
  remove: (s, [x], m) => pull(s, x!, m),
  size: s => (s as Bag).m.size,
  isEmpty: s => !(s as Bag).m.size,
  clear: (s, _a, m) => { fixedKind(s as Bag, m); (s as Bag).m.clear(); return NO },
  addAll: (s, [x], m) => { let more = false; for (const y of all(x, m)) more = add(s, y, m) || more; return more },
  removeAll: (s, [x], m) => { let less = false; for (const y of all(x, m)) less = pull(s, y, m) || less; return less },
  retainAll: (s, [x], m) => { const kept = all(x, m); let less = false; for (const y of [...(s as Bag).m.values()]) if (find(kept, y, m) < 0) less = pull(s, y, m) || less; return less },
  containsAll: (s, [x], m) => all(x, m).every(y => (s as Bag).m.has(m.key(s as Bag, y))),
  removeIf: (s, [f], m) => { let less = false; for (const x of thingsOf(s as Bag, m)) if (yes(m.send(f!, 'test', [x]), m)) less = pull(s, x, m) || less; return less },
  forEach: (s, [f], m) => { for (const x of thingsOf(s as Bag, m)) m.send(f!, 'accept', [x]); return NO },
  iterator: (s, _a, m) => { const it = new Tool('iterator'); it.xs = thingsOf(s as Bag, m); return it },
  first: (s, _a, m) => thingsOf(s as Bag, m)[0] ?? m.raise('NoSuchElementException'),
  last: (s, _a, m) => thingsOf(s as Bag, m).at(-1) ?? m.raise('NoSuchElementException'),
}

// Numbers, letters and functions --------------------------------------------------

const NUMBER: Table = {
  intValue: v => Math.trunc(amount(v)!) | 0,
  doubleValue: v => new Real(amount(v)!),
  longValue: v => new Long(Math.trunc(amount(v)!)),
  charValue: v => v,
  booleanValue: v => v,
  compareTo: (v, [x], m) => m.order(v, x!),
}
/** a function that puts two things in order */
const ordering = (by: (a: Value, b: Value) => number) => native('compare', ([a, b]) => by(a!, b!))
const byKey = (f: Value, then: Value, m: Java) => ordering((a, b) => m.order(m.send(f, 'apply', [a]), m.send(f, 'apply', [b]), then))
const FUNCTION: Table = {
  reversed: (f, _a, m) => ordering((a, b) => m.order(b, a, f)),
  thenComparing: (f, [g, then], m) => { const next = g instanceof Fn && g.params.length === 1 || g instanceof Native && !g.name.startsWith('compare') ? byKey(g, then ?? null, m) : g!; return ordering((a, b) => m.order(a, b, f) || m.order(a, b, next)) },
  thenComparingInt: (f, [g], m) => ordering((a, b) => m.order(a, b, f) || m.order(m.send(g!, 'apply', [a]), m.send(g!, 'apply', [b]))),
  andThen: (f, [g], m) => native('andThen', a => { const v = m.call(f, a); return v === null ? m.send(g!, 'accept', a) : m.send(g!, 'apply', [v]) }),
  negate: (f, _a, m) => native('negate', a => !yes(m.call(f, a), m)),
  and: (f, [g], m) => native('and', a => yes(m.call(f, a), m) && yes(m.send(g!, 'test', a), m)),
  or: (f, [g], m) => native('or', a => yes(m.call(f, a), m) || yes(m.send(g!, 'test', a), m)),
}
FUNCTION['thenComparingDouble'] = FUNCTION['thenComparingInt']!

// Things with a state of their own ------------------------------------------------

const whole = (t: string) => /^[-+]?\d+$/.test(t) && Math.abs(Number(t)) <= 2 ** 31 - (t.startsWith('-') ? 0 : 1)
const real = (t: string) => /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)
/** the next word that waits in a Scanner, left where it is */
const ahead = (s: Value): RegExpExecArray | null => /^(\s*)(\S+)/.exec(tool(s).text.slice(tool(s).at))
function word(s: Value, fits: (t: string) => boolean, m: Java): string {
  const next = ahead(s)
  if (!next) return m.raise('NoSuchElementException')
  if (!fits(next[2]!)) return m.raise('InputMismatchException', `For input string: "${next[2]}"`)
  tool(s).at += next[0].length
  return next[2]!
}
function row(s: Value): string | null {
  const t = tool(s)
  if (t.at >= t.text.length) return null
  const end = t.text.indexOf('\n', t.at), text = t.text.slice(t.at, end < 0 ? undefined : end)
  t.at = end < 0 ? t.text.length : end + 1
  return text.replace(/\r$/, '')
}
const SCANNER: Table = {
  hasNext: s => ahead(s) !== null,
  hasNextInt: s => whole(ahead(s)?.[2] ?? ''),
  hasNextDouble: s => real(ahead(s)?.[2] ?? ''),
  hasNextLine: s => tool(s).at < tool(s).text.length,
  next: (s, _a, m) => new Str(word(s, () => true, m)),
  nextInt: (s, _a, m) => Number(word(s, whole, m)),
  nextDouble: (s, _a, m) => new Real(Number(word(s, real, m))),
  nextBoolean: (s, _a, m) => /^true$/i.test(word(s, t => /^(true|false)$/i.test(t), m)),
  nextLine: (s, _a, m) => { const t = row(s); return t === null ? m.raise('NoSuchElementException', 'No line found') : new Str(t) },
  close: () => NO,
}
const READER: Table = {
  readLine: s => { const t = row(s); return t === null ? null : new Str(t) },
  read: s => { const t = tool(s); return t.at < t.text.length ? t.text.charCodeAt(t.at++) : -1 },
  ready: s => tool(s).at < tool(s).text.length,
  close: () => NO,
}
/** puts a value at the end of what was written so far */
const write = (s: Value, text: string): Value => { tool(s).text += text; if (tool(s).text.length > 20_000) throw new Beyond('a long text'); return s }
const show = (m: Java, text: string): Value => { m.out += text; if (m.out.length > 20_000) throw new Beyond('a long print'); return NO }
const shown = (a: Args, m: Java): string => (a.length ? (a[0] instanceof Seq && a[0].kind === 'char[]' ? a[0].xs.map(c => m.text(c)).join('') : m.text(a[0]!)) : '')
const SCREEN: Table = {
  println: (_s, a, m) => show(m, shown(a, m) + '\n'),
  print: (_s, a, m) => show(m, shown(a, m)),
  printf: (_s, [f, ...a], m) => show(m, filled(m.letters(f), a, m)),
  flush: () => NO,
}
SCREEN['format'] = SCREEN['printf']!
const spot = (s: Value, i: Value | undefined, m: Java, room = 0) => { const n = int(i, m), size = tool(s).text.length; return n < 0 || n >= size + room ? m.raise('StringIndexOutOfBoundsException', `index ${n},length ${size}`) : n }
const BUILDER: Table = {
  append: (s, a, m) => write(s, shown(a, m)),
  toString: way(s => new Str(tool(s).text)),
  length: s => tool(s).text.length,
  isEmpty: s => !tool(s).text,
  charAt: (s, [i], m) => new Char(tool(s).text[spot(s, i, m)]!),
  reverse: s => { tool(s).text = [...tool(s).text].reverse().join(''); return s },
  insert: (s, [i, x], m) => { const n = spot(s, i, m, 1), t = tool(s); t.text = t.text.slice(0, n) + m.text(x!) + t.text.slice(n); return s },
  deleteCharAt: (s, [i], m) => { const n = spot(s, i, m), t = tool(s); t.text = t.text.slice(0, n) + t.text.slice(n + 1); return s },
  setCharAt: (s, [i, c], m) => { const n = spot(s, i, m), t = tool(s); t.text = t.text.slice(0, n) + m.text(c!) + t.text.slice(n + 1); return NO },
  setLength: (s, [n], m) => { tool(s).text = tool(s).text.slice(0, int(n, m)); return NO },
  indexOf: (s, [x], m) => tool(s).text.indexOf(m.letters(x)),
  delete: (s, [a, b], m) => { const t = tool(s); t.text = t.text.slice(0, int(a, m)) + t.text.slice(int(b, m)); return s },
}
const JOINER: Table = {
  add: (s, [x], m) => { tool(s).xs.push(m.text(x!)); return s },
  toString: way(s => { const [by, before, after] = tool(s).text.split('\0'); return new Str(before + tool(s).xs.join(by) + after) }),
  length: (s, a, m) => lettersOf(JOINER['toString']!(s, a, m))!.length,
}
const WRITER: Table = {
  write: (s, [x, from, n], m) => { const t = part(x, m); write(s, from === undefined ? t : t.substr(int(from, m), int(n, m))); return NO },
  append: (s, a, m) => write(s, shown(a, m)),
  print: (s, a, m) => { write(s, shown(a, m)); return NO },
  println: (s, a, m) => { write(s, shown(a, m) + '\n'); return NO },
  toString: way(s => new Str(tool(s).text)),
  newLine: s => { write(s, '\n'); return NO },
  flush: () => NO,
  close: () => NO,
}
const ITERATOR: Table = {
  hasNext: s => tool(s).at < tool(s).xs.length,
  next: (s, _a, m) => (tool(s).at < tool(s).xs.length ? tool(s).xs[tool(s).at++]! : m.raise('NoSuchElementException')),
  remove: s => { tool(s).xs.splice(--tool(s).at, 1); return NO },
}
const ENTRY: Table = {
  getKey: s => tool(s).xs[0]!,
  getValue: (s, _a, m) => { const [k, v, d] = tool(s).xs; return d instanceof Dict ? got(d, k, m) : v! },
  setValue: (s, [v], m) => put(tool(s).xs[2]!, tool(s).xs[0]!, v!, m),
  toString: way((s, a, m) => new Str(`${m.text(tool(s).xs[0]!)}=${m.text(ENTRY['getValue']!(s, a, m))}`)),
}
const TOOLS: Record<string, Table> = { scanner: SCANNER, reader: READER, screen: SCREEN, StringBuilder: BUILDER, StringJoiner: JOINER, writer: WRITER, iterator: ITERATOR, entry: ENTRY, class: { getSimpleName: s => tool(s).text, getName: s => tool(s).text } }

export function toolText(t: Tool, m: Java): string {
  const f = TOOLS[t.kind]?.['toString']
  if (!f) throw new Beyond('the address of a value')
  return lettersOf(f(t, [], m))!
}

/** new ArrayList<>(row) */
export function make(type: string, a: Args, m: Java): Value {
  const t = (kind: string, text = '') => { const o = new Tool(kind); o.text = text; return o }, [x] = a
  const by = x instanceof Fn || x instanceof Native || x instanceof Obj ? x : null
  switch (type) {
    case 'ArrayList': case 'LinkedList': case 'ArrayDeque': case 'Stack': return list(x === undefined || typeof x === 'number' ? [] : all(x, m), type)
    case 'HashMap': case 'TreeMap': case 'LinkedHashMap': { const d = new JMap(type, by); if (x instanceof Dict) for (const [k, v] of rowsOf(x, m)) put(d, k, v, m); return d }
    case 'HashSet': case 'TreeSet': case 'LinkedHashSet': { const b = new JSet(type, by); if (x !== undefined && !by && typeof x !== 'number') { for (const y of all(x, m)) add(b, y, m); b.most = Math.max(b.most, all(x, m).length) } return b }
    case 'String': return new Str(x === undefined ? '' : x instanceof Seq ? x.xs.map(c => m.text(c)).join('') : m.letters(x))
    case 'StringBuilder': case 'StringBuffer': return t('StringBuilder', x === undefined || typeof x === 'number' ? '' : m.text(x))
    case 'StringJoiner': return t('StringJoiner', [a[0] ?? '', a[1] ?? '', a[2] ?? ''].map(p => m.text(p)).join('\0'))
    case 'Scanner': return x instanceof Tool ? Object.assign(x, { kind: 'scanner' }) : t('scanner', m.letters(x))
    case 'StringReader': return t('reader', m.letters(x))
    case 'InputStreamReader': case 'BufferedReader': return x!
    case 'StringWriter': return t('writer')
    case 'PrintWriter': case 'BufferedWriter': return x instanceof Tool && x.kind === 'writer' ? x : (() => { throw new Beyond('a writer') })()
    case 'Object': return t('object')
    default: throw new Beyond('new ' + type)
  }
}

// Static methods and constants ----------------------------------------------------

const num = (v: Value | undefined, m: Java): number => amount(v) ?? m.raise('NullPointerException')
/** the bigger kind of the two: int, long, double */
const like = (n: number, ...from: (Value | undefined)[]): Value => (from.some(v => v instanceof Real) ? new Real(n) : from.some(v => v instanceof Long) ? new Long(n) : n)
const parse = (v: Value | undefined, m: Java): number => { const t = v === null ? null : m.letters(v); return t !== null && whole(t) ? Number(t) : m.raise('NumberFormatException', t === null ? 'Cannot parse null string: null' : `For input string: "${t}"`) }
const exact = (n: number, m: Java): number => (n === (n | 0) ? n : m.raise('ArithmeticException', 'integer overflow'))
const letter = (test: (c: string) => boolean): Way => (_s, [c], m) => test(String.fromCharCode(int(c, m)))
const turned = (f: (c: string) => string): Way => (_s, [c], m) => (c instanceof Char ? new Char(f(c.c)) : f(String.fromCharCode(int(c, m))).charCodeAt(0))
const fixedList = (xs: Args, m: Java) => { if (xs.includes(null)) m.raise('NullPointerException'); return list(xs, 'fixed') }
const spread = (a: Args): Args => (a.length === 1 && a[0] instanceof Seq && a[0].kind.endsWith('[]') ? a[0].xs : a)
const copied = (s: Value, from: number, to: number, m: Java): Seq => { const { kind, xs } = seq(s), zero = /^(int|short|byte)\[\]$/.test(kind) ? 0 : kind === 'double[]' ? new Real(0) : kind === 'boolean[]' ? false : null; return to < from ? m.raise('IllegalArgumentException', `${from} > ${to}`) : new Seq(kind, Array.from({ length: to - from }, (_, i) => xs[from + i] ?? zero)) }
const deep = (v: Value, m: Java): string => (v instanceof Seq && v.kind.endsWith('[]') ? `[${v.xs.map(x => deep(x, m)).join(', ')}]` : m.text(v))
const best = (sign: number): Way => (_s, [x, by], m) => { const xs = all(x, m); return xs.length ? xs.reduce((a, b) => (m.order(b, a, by ?? null) * sign > 0 ? b : a)) : m.raise('NoSuchElementException') }
const setOf = (xs: Args, m: Java) => { const b = new JSet('HashSet'); for (const x of xs) if (!add(b, x, m)) m.raise('IllegalArgumentException', 'duplicate element: ' + m.text(x)); b.kind = 'fixed'; return b }
const still = (v: Value): Value => (v instanceof Seq ? new Seq('fixed', v.xs) : (() => { throw new Beyond('a view') })())

const FIXED: Record<string, Table> = {
  Math: {
    abs: (_s, [x], m) => like(Math.abs(num(x, m)), x), max: (_s, [a, b], m) => like(Math.max(num(a, m), num(b, m)), a, b), min: (_s, [a, b], m) => like(Math.min(num(a, m), num(b, m)), a, b),
    pow: (_s, [a, b], m) => new Real(num(a, m) ** num(b, m)), sqrt: (_s, [x], m) => new Real(Math.sqrt(num(x, m))), cbrt: (_s, [x], m) => new Real(Math.cbrt(num(x, m))), hypot: (_s, [a, b], m) => new Real(Math.hypot(num(a, m), num(b, m))),
    floor: (_s, [x], m) => new Real(Math.floor(num(x, m))), ceil: (_s, [x], m) => new Real(Math.ceil(num(x, m))), round: (_s, [x], m) => new Long(Math.floor(num(x, m) + 0.5)),
    signum: (_s, [x], m) => new Real(Math.sign(num(x, m))), floorDiv: (_s, [a, b], m) => (num(b, m) === 0 ? m.raise('ArithmeticException', '/ by zero') : like(Math.floor(num(a, m) / num(b, m)), a, b)),
    floorMod: (_s, [a, b], m) => { const x = num(a, m), y = num(b, m); return y === 0 ? m.raise('ArithmeticException', '/ by zero') : like(x - Math.floor(x / y) * y, a, b) },
    addExact: (_s, [a, b], m) => exact(num(a, m) + num(b, m), m), subtractExact: (_s, [a, b], m) => exact(num(a, m) - num(b, m), m), multiplyExact: (_s, [a, b], m) => exact(num(a, m) * num(b, m), m), toIntExact: (_s, [x], m) => exact(num(x, m), m),
  },
  Integer: {
    parseInt: (_s, [t], m) => parse(t, m), valueOf: way((_s, [t], m) => (typeof t === 'number' ? t : parse(t, m))), toString: way((_s, [n], m) => new Str(String(int(n, m)))), compare: (_s, [a, b], m) => Math.sign(int(a, m) - int(b, m)), hashCode: (_s, [n], m) => int(n, m),
    max: (_s, [a, b], m) => Math.max(int(a, m), int(b, m)), min: (_s, [a, b], m) => Math.min(int(a, m), int(b, m)), sum: (_s, [a, b], m) => (int(a, m) + int(b, m)) | 0, signum: (_s, [n], m) => Math.sign(int(n, m)),
    toBinaryString: (_s, [n], m) => new Str((int(n, m) >>> 0).toString(2)), toHexString: (_s, [n], m) => new Str((int(n, m) >>> 0).toString(16)),
  },
  Long: { parseLong: (_s, [t], m) => { const text = m.letters(t); return /^[-+]?\d+$/.test(text) ? new Long(Number(text)) : m.raise('NumberFormatException', `For input string: "${text}"`) }, compare: (_s, [a, b], m) => Math.sign(num(a, m) - num(b, m)), valueOf: way((_s, [n], m) => new Long(num(n, m))) },
  Double: {
    parseDouble: (_s, [t], m) => { const text = m.letters(t).trim(); return real(text) ? new Real(Number(text)) : m.raise('NumberFormatException', text ? `For input string: "${text}"` : 'empty String') },
    compare: (_s, [a, b], m) => Math.sign(num(a, m) - num(b, m)), valueOf: way((_s, [n], m) => (lettersOf(n) === undefined ? new Real(num(n, m)) : FIXED['Double']!['parseDouble']!(null, [n!], m))), toString: way((_s, [n], m) => new Str(realText(num(n, m)))), isNaN: (_s, [n], m) => Number.isNaN(num(n, m)),
  },
  Boolean: { parseBoolean: (_s, [t]) => /^true$/i.test(lettersOf(t) ?? ''), toString: way((_s, [b]) => new Str(String(b))), compare: (_s, [a, b]) => Number(a) - Number(b) },
  Character: {
    isDigit: letter(c => /\d/.test(c)), isLetter: letter(c => /\p{L}/u.test(c)), isLetterOrDigit: letter(c => /[\p{L}\d]/u.test(c)), isUpperCase: letter(c => c !== c.toLowerCase()), isLowerCase: letter(c => c !== c.toUpperCase()), isWhitespace: letter(c => /\s/.test(c)), isAlphabetic: letter(c => /\p{L}/u.test(c)),
    toUpperCase: turned(c => c.toUpperCase()), toLowerCase: turned(c => c.toLowerCase()), getNumericValue: (_s, [c], m) => { const n = parseInt(String.fromCharCode(int(c, m)), 36); return Number.isNaN(n) ? -1 : n }, toString: way((_s, [c], m) => new Str(m.text(c!))), valueOf: way((_s, [c]) => c!), compare: (_s, [a, b], m) => int(a, m) - int(b, m),
  },
  String: { valueOf: way((_s, a, m) => new Str(shown(a, m))), join: (_s, [by, ...a], m) => new Str((a.length === 1 && lettersOf(a[0]) === undefined ? all(a[0], m) : a).map(x => m.text(x)).join(m.text(by!))), format: (_s, [f, ...a], m) => new Str(filled(m.letters(f), a, m)) },
  Arrays: {
    toString: way((_s, [x], m) => new Str(x === null ? 'null' : `[${all(x, m).map(y => m.text(y)).join(', ')}]`)), deepToString: (_s, [x], m) => new Str(deep(x!, m)), equals: (_s, [a, b], m) => a === b || (a instanceof Seq && b instanceof Seq && a.xs.length === b.xs.length && a.xs.every((x, i) => m.same(x, b.xs[i]!))),
    sort: (_s, a, m) => { const xs = all(a[0], m), ranged = typeof a[1] === 'number', part = ranged ? xs.slice(int(a[1], m), int(a[2], m)) : xs; sort(part, ranged ? null : a[1] ?? null, m); if (ranged) xs.splice(int(a[1], m), part.length, ...part); return NO },
    fill: (_s, [x, v], m) => { const s = seq(x!); s.xs.fill(m.fitting(s.kind.slice(0, -2), v!)); return NO }, asList: (_s, a) => new Seq('array', a[0] instanceof Seq && /^[a-z]+\[\]$/.test(a[0].kind) ? a : spread(a)), hashCode: (_s, [x], m) => (x === null ? 0 : m.hash(list(all(x, m)))),
    copyOf: (_s, [x, n], m) => copied(x!, 0, int(n, m), m), copyOfRange: (_s, [x, a, b], m) => copied(x!, int(a, m), int(b, m), m),
  },
  Collections: {
    sort: (_s, [x, by], m) => LIST['sort']!(x!, [by ?? null], m), reverse: (_s, [x], m) => { changes(x!, m); seq(x!).xs.reverse(); return NO }, swap: (_s, [x, a, b], m) => { const xs = seq(x!).xs, i = place(x!, a, m), j = place(x!, b, m), old = xs[i]!; xs[i] = xs[j]!; xs[j] = old; return NO },
    max: best(1), min: best(-1), frequency: (_s, [x, y], m) => all(x, m).filter(z => m.same(z, y!)).length, reverseOrder: (_s, [by], m) => ordering((a, b) => m.order(b, a, by ?? null)), emptyList: (_s, _a, m) => fixedList([], m), unmodifiableList: (_s, [x]) => still(x!), addAll: (_s, [x, ...a], m) => { for (const y of a) m.send(x!, 'add', [y]); return a.length > 0 },
  },
  List: { of: (_s, a, m) => fixedList([...spread(a)], m), copyOf: (_s, [x], m) => fixedList([...all(x, m)], m) },
  Set: { of: (_s, a, m) => setOf(spread(a), m), copyOf: (_s, [x], m) => { const b = new JSet('HashSet'); for (const y of all(x, m)) add(b, y, m); b.kind = 'fixed'; return b } },
  Map: { of: (_s, a, m) => { const d = new JMap('LinkedHashMap'); for (let i = 0; i + 1 < a.length; i += 2) put(d, a[i]!, a[i + 1]!, m); d.kind = 'fixed'; return d }, entry: (_s, [k, v]) => entry(k!, v!), copyOf: (_s, [x], m) => { const d = make('HashMap', [x!], m) as JMap; d.kind = 'fixed'; return d } },
  Objects: {
    equals: (_s, [a, b], m) => m.same(a!, b!), hash: (_s, a, m) => m.hash(list(a)), hashCode: (_s, [x], m) => m.hash(x!), toString: way((_s, [x], m) => new Str(m.text(x!))), isNull: (_s, [x]) => x === null, nonNull: (_s, [x]) => x !== null,
    requireNonNull: (_s, [x, text], m) => (x === null ? m.raise('NullPointerException', lettersOf(text) ?? null) : x!), requireNonNullElse: (_s, [x, or]) => x ?? or!,
  },
  Comparator: { comparing: (_s, [f, by], m) => byKey(f!, by ?? null, m), comparingInt: (_s, [f], m) => byKey(f!, null, m), comparingDouble: (_s, [f], m) => byKey(f!, null, m), naturalOrder: (_s, _a, m) => ordering((a, b) => m.order(a, b)), reverseOrder: (_s, _a, m) => ordering((a, b) => m.order(b, a)) },
  System: { lineSeparator: () => '\n', identityHashCode: () => { throw new Beyond('an address') } },
}
const CONSTANTS: Record<string, Value> = { 'Integer.MAX_VALUE': 2 ** 31 - 1, 'Integer.MIN_VALUE': -(2 ** 31), 'Double.MAX_VALUE': new Real(Number.MAX_VALUE), 'Double.MIN_VALUE': new Real(5e-324), 'Double.POSITIVE_INFINITY': new Real(Infinity), 'Double.NEGATIVE_INFINITY': new Real(-Infinity), 'Double.NaN': new Real(NaN), 'Math.PI': new Real(Math.PI), 'Math.E': new Real(Math.E), 'String.CASE_INSENSITIVE_ORDER': null }

export const isShelf = (id: string): boolean => id in FIXED
export function constant(shelf: string, name: string, m: Java): Value {
  if (shelf === 'System' && name === 'out') return new Tool('screen')
  if (shelf === 'System' && name === 'err') { const quiet = new Tool('writer'); return quiet }
  if (shelf === 'System' && name === 'in') return m.typed
  const v = CONSTANTS[`${shelf}.${name}`]
  if (v === undefined || v === null) throw new Beyond(`${shelf}.${name}`)
  return v
}

/** The method of this name that a value of the library has. */
export function method(self: Value, name: string): Way | undefined {
  const table = lettersOf(self) !== undefined ? STRING : self instanceof Seq ? (self.kind.endsWith('[]') ? ARRAY : LIST) : self instanceof Dict ? MAP : self instanceof Bag ? SET
    : self instanceof Fn || self instanceof Native ? FUNCTION : self instanceof Tool ? TOOLS[self.kind] : self instanceof Shelf ? FIXED[self.name] : NUMBER
  return table && Object.hasOwn(table, name) ? table[name] : undefined
}
