/**
 * What Python means, for the rehearsal machine: numbers, text, lists,
 * dictionaries, objects and errors. The library is in python-library.ts.
 */
import { Bag, Bound, Cls, Dict, Fn, Machine, Native, Obj, Real, Scope, Seq, Thrown, type Args, type Key, type Kw, type Signal, type Value } from './machine'
import { builtin, methodsOf, modules } from './python-library'
import { errors, fixed, isNumber, Iter, Kind, Module, NONE, Parent, Range, real, realText, ROOT, Slice, View, whole } from './python-values'
import { Beyond, type Expr, type FormatPart, type Gen, type Stmt } from './tree'

const DUNDER: Record<string, string> = { '+': '__add__', '-': '__sub__', '*': '__mul__', '/': '__truediv__', '//': '__floordiv__', '%': '__mod__', '<': '__lt__', '>': '__gt__', '<=': '__le__', '>=': '__ge__' }

function quote(s: string): string {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'"
  return q + s.replace(/[\\\n\r\t]/g, c => ({ '\\': '\\\\', '\n': '\\n', '\r': '\\r', '\t': '\\t' })[c]!).replaceAll(q, '\\' + q) + q
}

/** nobody walks over more things than this at once */
const MANY = 100_000

export class Python extends Machine {
  protected readonly tooDeep = 'RecursionError'
  readonly globals = new Scope(null)
  private readonly homes = new Map<Expr | Stmt[], Set<string>>()
  private readonly loaded = new Map<string, Module>()
  /** replies waiting for input() */
  replies: string[] = []
  readonly files = new Map<string, string>()

  constructor(steps: number, private readonly sources: Map<string, Stmt[]>) {
    super(steps)
    this.globals.vars.set('__name__', '__main__')
  }

  raise(kind: string, message: string): never {
    const exc = new Obj(errors.get(kind)!)
    exc.fields.set('args', new Seq('tuple', message ? [message] : []))
    throw new Thrown(exc)
  }

  protected caught(t: Thrown, type: Expr, s: Scope): boolean {
    const c = this.eval(type, s)
    return (c instanceof Seq ? c.xs : [c]).some(x => x instanceof Cls && t.exc.cls.under(x))
  }

  protected callee(e: Expr & { k: 'call' }, s: Scope): Value { return this.eval(e.fn, s) }
  protected declare(): never { throw new Beyond('a type') }
  protected inside(s: Scope): Scope { return s }

  // Names ------------------------------------------------------------------

  read(id: string, s: Scope): Value {
    const how = s.outer?.get(id)
    const at = (how === 'global' ? this.globals : how ? s.up! : s).find(id)
    // A name that is set anywhere in a function belongs to it, even before that line.
    if (at !== s && !how && s.own?.has(id)) {
      this.raise('UnboundLocalError', `cannot access local variable '${id}' where it is not associated with a value`)
    }
    if (at) return at.vars.get(id)!
    const v = builtin(id, this) ?? errors.get(id)
    if (v === undefined) this.raise('NameError', `name '${id}' is not defined`)
    return v
  }

  write(id: string, x: Value, s: Scope): void {
    const how = s.outer?.get(id)
    if (how === 'global') this.globals.vars.set(id, x)
    else if (how) (s.up!.find(id) ?? s).vars.set(id, x)
    else s.vars.set(id, x)
  }

  // Numbers and text ---------------------------------------------------------

  truth(v: Value): boolean {
    if (v === null || typeof v !== 'object') return Boolean(v)
    if (v instanceof Real) return v.v !== 0
    if (v instanceof Obj) {
      for (const name of ['__bool__', '__len__']) {
        const own = this.method(v, name)
        if (own) { const r = this.call(own, [], NONE); return typeof r === 'number' ? r !== 0 : r === true }
      }
      return true
    }
    if (v instanceof Seq || v instanceof Dict || v instanceof Bag || v instanceof Range || v instanceof View) return this.length(v) > 0
    return true
  }

  binary(op: string, a: Value, b: Value): Value {
    if (isNumber(a) && isNumber(b)) return this.arithmetic(op, a, b)
    if (op === '+') {
      if (typeof a === 'string' && typeof b === 'string') return a + b
      if (a instanceof Seq && b instanceof Seq && a.kind === b.kind) return new Seq(a.kind, [...a.xs, ...b.xs])
    }
    if (op === '*') {
      if (typeof b === 'string' || b instanceof Seq) [a, b] = [b, a]
      if (typeof b === 'number' || typeof b === 'boolean') {
        const times = Math.max(0, Number(b))
        if (typeof a === 'string' && a.length * times < 100_000) return a.repeat(times)
        if (a instanceof Seq && a.xs.length * times < 100_000) { const xs = a.xs; return new Seq(a.kind, Array.from({ length: xs.length * times }, (_, i) => xs[i % xs.length]!)) }
      }
    }
    if (op === '%' && typeof a === 'string') throw new Beyond('% on text')
    if (a instanceof Bag && b instanceof Bag) {
      const out = new Bag(a.kind)
      for (const [k, v] of a.m) if (op === '|' || op === '^' ? op === '|' || !b.m.has(k) : b.m.has(k) === (op === '&')) out.m.set(k, v)
      if (op === '|' || op === '^') for (const [k, v] of b.m) if (!a.m.has(k)) out.m.set(k, v)
      if ('|&-^'.includes(op)) return out
    }
    if (a instanceof Dict && b instanceof Dict && op === '|') { const out = new Dict(a.kind); for (const d of [a, b]) for (const [k, v] of d.m) out.m.set(k, v); return out }
    const own = a instanceof Obj && DUNDER[op] && this.method(a, DUNDER[op])
    if (own) return this.call(own, [b], NONE)
    if (b instanceof Obj && DUNDER[op] && this.method(b, DUNDER[op].replace('__', '__r'))) throw new Beyond('a reflected operator')
    return this.raise('TypeError', `unsupported operand type(s) for ${op}: '${this.kindOf(a).name}' and '${this.kindOf(b).name}'`)
  }

  private arithmetic(op: string, a: number | Real | boolean, b: number | Real | boolean): Value {
    const x = real(a), y = real(b), int = !(a instanceof Real) && !(b instanceof Real)
    const give = (v: number) => (int ? whole(v) : new Real(v))
    switch (op) {
      case '+': return give(x + y)
      case '-': return give(x - y)
      case '*': return give(x * y)
      case '/': return y ? new Real(x / y) : this.raise('ZeroDivisionError', 'division by zero')
      case '//': return y ? give(Math.floor(x / y)) : this.raise('ZeroDivisionError', 'integer division or modulo by zero')
      case '%': {
        if (!y) return this.raise('ZeroDivisionError', 'integer modulo by zero')
        const r = x % y
        return give(r && r < 0 !== y < 0 ? r + y : r)
      }
      case '**':
        if (x === 0 && y < 0) return this.raise('ZeroDivisionError', 'zero to a negative power')
        if (x < 0 && !Number.isInteger(y)) throw new Beyond('a complex number')
        return int && y >= 0 ? whole(x ** y) : new Real(x ** y)
      default:
    }
    if (!int || Math.abs(x) > 2 ** 31 || Math.abs(y) > 2 ** 31) throw new Beyond(op)
    const bits: Record<string, number> = { '&': x & y, '|': x | y, '^': x ^ y, '>>': x >> y, '<<': x * 2 ** y }
    const v = bits[op]
    if (v === undefined) throw new Beyond(op)
    return typeof a === 'boolean' && typeof b === 'boolean' && '&|^'.includes(op) ? Boolean(v) : whole(v)
  }

  unary(op: string, v: Value): Value {
    if (!isNumber(v)) return this.raise('TypeError', `bad operand type for unary ${op}`)
    if (op === '~') return whole(~real(v))
    const n = op === '-' ? -real(v) : real(v)
    return v instanceof Real ? new Real(n) : whole(n)
  }

  test(op: string, a: Value, b: Value): boolean {
    switch (op) {
      case '==': return this.same(a, b)
      case '!=': return !this.same(a, b)
      case '<': return this.less(a, b)
      case '>': return this.less(b, a)
      case '<=': return this.atMost(a, b, op)
      case '>=': return this.atMost(b, a, op)
      case 'in': return this.has(b, a)
      case 'not in': return !this.has(b, a)
      case 'is': return this.one(a, b)
      case 'is not': return !this.one(a, b)
      default: throw new Beyond(op)
    }
  }

  private one(a: Value, b: Value): boolean {
    if (typeof a === 'number' && a === b && Math.abs(a) > 256) throw new Beyond('is, on big numbers')
    if (a instanceof Seq && b instanceof Seq && a !== b && a.kind === 'tuple' && this.same(a, b)) throw new Beyond('is, on tuples')
    return a === b
  }

  same(a: Value, b: Value): boolean {
    if (a === b) return true
    if (isNumber(a) && isNumber(b)) return real(a) === real(b)
    if (a instanceof Seq && b instanceof Seq) return a.kind === b.kind && a.xs.length === b.xs.length && a.xs.every((x, i) => this.same(x, b.xs[i]!))
    if (a instanceof Dict && b instanceof Dict) return a.m.size === b.m.size && [...a.m].every(([k, [, v]]) => b.m.has(k) && this.same(v, b.m.get(k)![1]))
    if (a instanceof Bag && b instanceof Bag) return a.m.size === b.m.size && [...a.m.keys()].every(k => b.m.has(k))
    if (a instanceof Range && b instanceof Range) return a.length === b.length && (!a.length || a.from === b.from && (a.length === 1 || a.by === b.by))
    for (const [x, y] of [[a, b], [b, a]] as const) {
      const own = x instanceof Obj && this.method(x, '__eq__')
      if (own) return this.truth(this.call(own, [y], NONE))
    }
    return false
  }

  less(a: Value, b: Value): boolean {
    if (isNumber(a) && isNumber(b)) return real(a) < real(b)
    if (typeof a === 'string' && typeof b === 'string') return a < b
    if (a instanceof Seq && b instanceof Seq && a.kind === b.kind) {
      const i = a.xs.findIndex((x, i) => i >= b.xs.length || !this.same(x, b.xs[i]!))
      return i < 0 ? a.xs.length < b.xs.length : i < b.xs.length && this.less(a.xs[i]!, b.xs[i]!)
    }
    if (a instanceof Bag && b instanceof Bag) return a.m.size < b.m.size && [...a.m.keys()].every(k => b.m.has(k))
    for (const [x, y, name] of [[a, b, '__lt__'], [b, a, '__gt__']] as const) {
      const own = x instanceof Obj && this.method(x, name)
      if (own) return this.truth(this.call(own, [y], NONE))
    }
    return this.raise('TypeError', `'<' not supported between instances of '${this.kindOf(a).name}' and '${this.kindOf(b).name}'`)
  }

  private atMost(a: Value, b: Value, op: string): boolean {
    const [x, y] = op === '<=' ? [a, b] : [b, a]
    const own = x instanceof Obj && this.method(x, DUNDER[op]!)
    if (own) return this.truth(this.call(own, [y], NONE))
    if (isNumber(a) && isNumber(b)) return real(a) <= real(b)
    return this.less(a, b) || this.same(a, b)
  }

  has(box: Value, v: Value): boolean {
    if (typeof box === 'string') return typeof v === 'string' ? box.includes(v) : this.raise('TypeError', "'in <string>' requires string as left operand")
    if (box instanceof Dict || box instanceof Bag) return box.m.has(this.key(v))
    if (box instanceof View && box.kind === 'keys') return box.of.m.has(this.key(v))
    const own = box instanceof Obj && this.method(box, '__contains__')
    if (own) return this.truth(this.call(own, [v], NONE))
    for (const x of this.each(box)) if (this.same(x, v)) return true
    return false
  }

  /** what a value is filed under in a dictionary or set */
  key(v: Value): Key {
    if (typeof v === 'string') return 's' + v
    if (typeof v === 'number') return v
    if (typeof v === 'boolean') return Number(v)
    if (v === null) return 'none'
    if (v instanceof Real) return Number.isInteger(v.v) ? v.v : 'r' + v.v
    if (v instanceof Seq && v.kind === 'tuple') return 't' + v.xs.map(x => { const k = this.key(x); return typeof k + String(k).length + ':' + k }).join()
    if (v instanceof Obj) {
      if (this.method(v, '__hash__')) throw new Beyond('__hash__')
      return this.method(v, '__eq__') ? this.unhashable(v) : 'o' + v.id
    }
    if (v instanceof Cls) return 'c' + v.name
    if (v instanceof Seq || v instanceof Dict || v instanceof Bag) return this.unhashable(v)
    throw new Beyond('this key')
  }
  private unhashable(v: Value): never { return this.raise('TypeError', `unhashable type: '${this.kindOf(v).name}'`) }

  length(v: Value): number {
    if (typeof v === 'string') return [...v].length
    if (v instanceof Seq) return v.xs.length
    if (v instanceof Dict || v instanceof Bag) return v.m.size
    if (v instanceof Range) return v.length
    if (v instanceof View) return v.of.m.size
    const own = v instanceof Obj && this.method(v, '__len__')
    if (own) {
      const n = this.call(own, [], NONE)
      if (typeof n !== 'number' && typeof n !== 'boolean') return this.raise('TypeError', `'${this.kindOf(n).name}' object cannot be interpreted as an integer`)
      return Number(n) < 0 ? this.raise('ValueError', '__len__() should return >= 0') : Number(n)
    }
    return this.raise('TypeError', `object of type '${this.kindOf(v).name}' has no len()`)
  }

  /** A night may bring a billion drawers. A loop over them runs out of steps, and `list()` of them would have taken all the memory of the page. */
  * each(v: Value): Iterable<Value> {
    if (typeof v === 'string') { yield * v; return }
    if (v instanceof Seq) { for (let i = 0; i < v.xs.length; i++) { if (i === MANY) throw new Beyond('so long a list'); yield v.xs[i]! } return }
    if (v instanceof Range) { for (let i = 0; i < v.length; i++) { if (i === MANY) throw new Beyond('so long a range'); yield v.from + i * v.by } return }
    if (v instanceof Dict || v instanceof Bag || v instanceof View) {
      const m = v instanceof View ? v.of.m : v.m, size = m.size
      for (const [, x] of m as Map<Key, Value | [Value, Value]>) {
        if (m.size !== size) this.raise('RuntimeError', (v instanceof Bag ? 'Set' : 'dictionary') + ' changed size during iteration')
        if (!Array.isArray(x)) yield x
        else yield v instanceof View && v.kind !== 'keys' ? v.kind === 'values' ? x[1] : new Seq('tuple', [...x]) : x[0]
      }
      if (m.size !== size) this.raise('RuntimeError', 'dictionary changed size during iteration')
      return
    }
    if (v instanceof Iter) { for (;;) { this.tick(); const next = v.it.next(); if (next.done) return; yield next.value } }
    const own = v instanceof Obj && this.method(v, '__iter__')
    if (own) { yield * this.each(this.call(own, [], NONE)); return }
    if (v instanceof Obj && this.method(v, '__next__')) throw new Beyond('__next__')
    this.raise('TypeError', `'${this.kindOf(v).name}' object is not iterable`)
  }

  // Places inside values -----------------------------------------------------

  private spot(i: Value, size: number, name: string): number {
    if (typeof i !== 'number' && typeof i !== 'boolean') return this.raise('TypeError', `${name} indices must be integers${name === 'string' ? '' : ' or slices'}, not '${this.kindOf(i).name}'`)
    const n = Number(i), at = n < 0 ? n + size : n
    if (at < 0 || at >= size) return this.raise('IndexError', `${name} index out of range`)
    return at
  }

  private range(i: Slice, size: number): number[] {
    const n = (v: Value | undefined, or: number, low: number, high: number) => {
      if (v === undefined || v === null) return or
      if (typeof v !== 'number') return this.raise('TypeError', 'slice indices must be integers or None or have an __index__ method')
      return Math.min(high, Math.max(low, v < 0 ? v + size : v))
    }
    const by = i.c === undefined || i.c === null ? 1 : Number(i.c)
    if (!by) this.raise('ValueError', 'slice step cannot be zero')
    const from = by > 0 ? n(i.a, 0, 0, size) : n(i.a, size - 1, -1, size - 1), to = by > 0 ? n(i.b, size, 0, size) : n(i.b, -1, -1, size - 1)
    const out: number[] = []
    for (let k = from; by > 0 ? k < to : k > to; k += by) out.push(k)
    return out
  }

  index(v: Value, i: Value): Value {
    if (typeof v === 'string') {
      const cs = [...v]
      return i instanceof Slice ? this.range(i, cs.length).map(k => cs[k]).join('') : cs[this.spot(i, cs.length, 'string')]!
    }
    if (v instanceof Seq) {
      if (!(i instanceof Slice)) return v.xs[this.spot(i, v.xs.length, v.kind)]!
      if (v.kind === 'deque') return this.raise('TypeError', 'sequence index must be integer')
      return new Seq(v.kind, this.range(i, v.xs.length).map(k => v.xs[k]!))
    }
    if (v instanceof Dict) {
      const pair = v.m.get(this.key(i))
      if (pair) return pair[1]
      const exc = new Obj(errors.get('KeyError')!)
      exc.fields.set('args', new Seq('tuple', [i]))
      throw new Thrown(exc)
    }
    if (v instanceof Range) {
      if (i instanceof Slice) throw new Beyond('part of a range')
      return v.from + this.spot(i, v.length, 'range') * v.by
    }
    const own = v instanceof Obj && this.method(v, '__getitem__')
    if (own) return this.call(own, [i], NONE)
    return this.raise('TypeError', `'${this.kindOf(v).name}' object is not subscriptable`)
  }

  setIndex(v: Value, i: Value, x: Value): void {
    if (v instanceof Dict) { const k = this.key(i), old = v.m.get(k); v.m.set(k, [old ? old[0] : i, x]); return }
    if (v instanceof Seq && v.kind !== 'tuple') {
      if (!(i instanceof Slice)) { v.xs[this.spot(i, v.xs.length, `${v.kind} assignment`)] = x; return }
      if (i.c !== undefined && i.c !== null) throw new Beyond('saving into a stepped slice')
      const ks = this.range(i, v.xs.length), from = ks[0] ?? this.range(new Slice(i.a, null, undefined), v.xs.length)[0] ?? v.xs.length
      v.xs.splice(from, ks.length, ...this.each(x))
      return
    }
    const own = v instanceof Obj && this.method(v, '__setitem__')
    if (own) { this.call(own, [i, x], NONE); return }
    this.raise('TypeError', `'${this.kindOf(v).name}' object does not support item assignment`)
  }

  drop(v: Value, i: Value): void {
    if (v instanceof Dict) { if (!v.m.delete(this.key(i))) this.raise('KeyError', this.repr(i)); return }
    if (!(v instanceof Seq) || v.kind === 'tuple') throw new Beyond('del')
    if (i instanceof Slice) { const gone = new Set(this.range(i, v.xs.length)); v.xs = v.xs.filter((_, k) => !gone.has(k)); return }
    v.xs.splice(this.spot(i, v.xs.length, `${v.kind} assignment`), 1)
  }

  // Objects ------------------------------------------------------------------

  method(o: Obj, name: string): Value | undefined {
    const v = o.cls.find(name)
    return v instanceof Fn ? new Bound(o, v) : v instanceof Native ? v : undefined
  }

  attr(v: Value, name: string): Value {
    if (v instanceof Obj) {
      const own = v.fields.get(name)
      if (own !== undefined) return own
      const shared = v.cls.find(name)
      if (shared !== undefined) return shared instanceof Fn ? new Bound(v, shared) : shared
      if (name === '__class__') return v.cls
      if (v.cls.under(ROOT)) throw new Beyond('part of an error')
    } else if (v instanceof Cls) {
      const own = v.find(name)
      if (own !== undefined) return own
      if (name === '__name__') return v.name
      if (v instanceof Kind) {
        const table = methodsOf(v.name)
        if (table?.[name]) return new Native(name, (args, kw) => table[name]!(args[0]!, args.slice(1), this, kw))
      }
      if (name === '__init__') return new Native(name, args => { (args[0] as Obj).fields.set('args', new Seq('tuple', args.slice(1))); return null })
    } else if (v instanceof Parent) {
      const own = v.cls?.find(name)
      if (own !== undefined) return new Bound(v.self, own)
      if (name === '__init__') return new Native(name, args => { if (v.cls) v.self.fields.set('args', new Seq('tuple', args)); return null })
    } else if (v instanceof Module) {
      const own = v.members.get(name)
      if (own !== undefined) return own
      return this.raise('AttributeError', `module '${v.name}' has no attribute '${name}'`)
    } else {
      const own = methodsOf(this.kindOf(v).name)?.[name]
      if (own) return new Native(name, (args, kw) => own(v, args, this, kw))
    }
    return this.raise('AttributeError', `'${this.kindOf(v).name}' object has no attribute '${name}'`)
  }

  setAttr(v: Value, name: string, x: Value): void {
    if (v instanceof Obj) v.fields.set(name, x)
    else if (v instanceof Cls && !(v instanceof Kind)) v.members.set(name, x)
    else this.raise('AttributeError', `'${this.kindOf(v).name}' object has no attribute '${name}'`)
  }

  call(fn: Value, args: Args, kw: Kw): Value {
    if (fn instanceof Native) return fn.run(args, kw)
    if (fn instanceof Bound) return this.call(fn.fn, [fn.self, ...args], kw)
    if (fn instanceof Fn) return this.enter(fn, args, kw)
    if (fn instanceof Kind) return fn.make(args, kw, this)
    if (fn instanceof Cls) {
      const o = new Obj(fn), init = fn.find('__init__')
      if (fn.under(ROOT)) o.fields.set('args', new Seq('tuple', args))
      if (init) this.call(init, [o, ...args], kw)
      else if (args.length && !fn.under(ROOT)) this.raise('TypeError', `${fn.name}() takes no arguments`)
      return o
    }
    const own = fn instanceof Obj && this.method(fn, '__call__')
    if (own) return this.call(own, args, kw)
    return this.raise('TypeError', `'${this.kindOf(fn).name}' object is not callable`)
  }

  private enter(fn: Fn, args: Args, kw: Kw): Value {
    const s = new Scope(fn.scope)
    s.fn = fn
    const plain = fn.params.filter(p => !p.rest), rest = fn.params.find(p => p.rest)
    if (args.length > plain.length && !rest) this.raise('TypeError', `${fn.name}() takes ${plain.length} positional arguments but ${args.length} were given`)
    plain.forEach((p, i) => {
      if (i < args.length && kw.has(p.name)) this.raise('TypeError', `${fn.name}() got multiple values for argument '${p.name}'`)
      const v = i < args.length ? args[i]! : kw.get(p.name) ?? fn.defaults.get(p.name)
      if (v === undefined && !kw.has(p.name)) this.raise('TypeError', `${fn.name}() missing a required argument: '${p.name}'`)
      s.vars.set(p.name, v ?? null)
    })
    for (const name of kw.keys()) if (!plain.some(p => p.name === name)) this.raise('TypeError', `${fn.name}() got an unexpected keyword argument '${name}'`)
    if (rest) s.vars.set(rest.name, new Seq('tuple', args.slice(plain.length)))
    if (!Array.isArray(fn.body)) return this.body(fn, s)
    let own = this.homes.get(fn.body)
    if (!own) this.homes.set(fn.body, own = namesSet(fn.body))
    s.own = own
    if (!own.has(GIVES)) return this.body(fn, s)
    // A function with yield hands out values one by one. Collecting them all first is close enough here.
    const all: Value[] = []
    s.vars.set(GIVES, new Seq('list', all))
    this.body(fn, s)
    return new Iter(all.values())
  }

  // The rest of the language -------------------------------------------------

  protected ownExpr(e: Expr, s: Scope): Value {
    switch (e.k) {
      case 'items': {
        const xs = e.xs.flatMap(x => (x.k === 'star' ? [...this.each(this.eval(x.x, s))] : [this.eval(x, s)]))
        return e.shape === 'set' ? this.bag(xs) : new Seq(e.shape, xs)
      }
      case 'dict': {
        const d = new Dict()
        e.keys.forEach((k, i) => this.setIndex(d, this.eval(k, s), this.eval(e.vals[i]!, s)))
        return d
      }
      case 'slice': return new Slice(e.a && this.eval(e.a, s), e.b && this.eval(e.b, s), e.c && this.eval(e.c, s))
      case 'lambda': return this.define('<lambda>', e, s)
      case 'format': return this.format(e.parts, s)
      case 'comp': {
        const inner = new Scope(s)
        const found = this.gather(e.gens, 0, inner, () => (e.val ? new Seq('tuple', [this.eval(e.x, inner), this.eval(e.val, inner)]) : this.eval(e.x, inner)))
        if (e.shape === 'gen') return new Iter(found[Symbol.iterator]())
        const xs = [...found]
        if (e.shape === 'list') return new Seq('list', xs)
        if (e.shape === 'set') return this.bag(xs)
        const d = new Dict()
        for (const x of xs) this.setIndex(d, (x as Seq).xs[0]!, (x as Seq).xs[1]!)
        return d
      }
      default: throw new Beyond(e.k)
    }
  }

  private * gather(gens: Gen[], n: number, s: Scope, give: () => Value): Generator<Value> {
    const g = gens[n]
    if (!g) { yield give(); return }
    for (const v of this.each(this.eval(g.iter, n ? s : s.up!))) {
      this.tick()
      this.assign(g.target, v, s)
      if (g.tests.every(t => this.truth(this.eval(t, s)))) yield * this.gather(gens, n + 1, s, give)
    }
  }

  bag(xs: Iterable<Value>, kind = 'set'): Bag {
    const out = new Bag(kind)
    for (const x of xs) { const k = this.key(x); if (!out.m.has(k)) out.m.set(k, x) }
    return out
  }

  private define(name: string, f: { params: Fn['params']; body: Fn['body'] }, s: Scope): Fn {
    const defaults = new Map(f.params.flatMap(p => (p.value ? [[p.name, this.eval(p.value, s)] as const] : [])))
    // A class body is not a place its methods can see.
    return new Fn(name, f.params, f.body, s.home ? s.up! : s, defaults, s.home)
  }

  protected ownStmt(x: Stmt, s: Scope): Signal {
    switch (x.k) {
      case 'def': this.write(x.name, this.define(x.name, x, s), s); return ''
      case 'class': {
        const base = x.bases[0] ? this.eval(x.bases[0], s) : null
        if (x.bases.length > 1 || (base && (!(base instanceof Cls) || (base instanceof Kind && base.name !== 'object')))) throw new Beyond('this kind of class')
        const c = new Cls(x.name, base as Cls | null), inner = new Scope(s)
        inner.home = c
        this.block(x.body, inner)
        for (const [name, v] of inner.vars) c.members.set(name, v)
        this.write(x.name, c, s)
        return ''
      }
      case 'outer': s.outer ??= new Map(); for (const n of x.names) s.outer.set(n, x.how); return ''
      case 'raise': {
        if (!x.x) throw new Beyond('raise on its own')
        const v = this.eval(x.x, s), exc = v instanceof Cls ? this.call(v, [], NONE) : v
        if (!(exc instanceof Obj) || !exc.cls.under(ROOT)) return this.raise('TypeError', 'exceptions must derive from BaseException')
        throw new Thrown(exc)
      }
      case 'assert': if (!this.truth(this.eval(x.test, s))) this.raise('AssertionError', x.x ? this.text(this.eval(x.x, s)) : ''); return ''
      case 'del':
        for (const t of x.xs) {
          if (t.k === 'name') { if (!s.vars.delete(t.id)) this.read(t.id, s) }
          else if (t.k === 'sub') this.drop(this.eval(t.x, s), this.eval(t.i, s))
          else throw new Beyond('del')
        }
        return ''
      case 'with': {
        const v = this.eval(x.x, s), own = v instanceof Obj && this.method(v, '__enter__')
        const got = own ? this.call(own, [], NONE) : v
        if (x.as) this.assign(x.as, got, s)
        try { return this.block(x.body, s) } finally { this.leave(v) }
      }
      case 'import':
        for (const [name, as] of x.names) {
          const m = this.module(x.from ?? name)
          if (x.from && !m.members.has(name)) this.raise('ImportError', `cannot import name '${name}' from '${x.from}'`)
          this.write(as, x.from ? m.members.get(name)! : m, s)
        }
        return ''
      case 'give': (s.vars.get(GIVES) as Seq).xs.push(x.x ? this.eval(x.x, s) : null); return ''
      default: throw new Beyond(x.k)
    }
  }

  private leave(v: Value): void {
    if (v instanceof Obj && this.method(v, '__exit__')) this.call(this.method(v, '__exit__')!, [null, null, null], NONE)
    else this.call(this.attr(v, 'close'), [], NONE)
  }

  private module(name: string): Module {
    const known = this.loaded.get(name)
    if (known) return known
    const source = this.sources.get(name)
    let members = modules(name, this)
    if (source) {
      const s = new Scope(null)
      s.vars.set('__name__', name)
      this.block(source, s)
      members = s.vars
    }
    if (!members) return this.raise('ModuleNotFoundError', `No module named '${name}'`)
    const m = new Module(name, members)
    this.loaded.set(name, m)
    return m
  }

  // Showing values -----------------------------------------------------------

  private format(parts: (string | FormatPart)[], s: Scope): string {
    return parts.map(p => {
      if (typeof p === 'string') return p
      const v = this.eval(p.x, s), spec = this.format(p.spec, s)
      return this.shape(p.how === 'r' ? this.repr(v) : p.how === 's' ? this.text(v) : v, spec)
    }).join('')
  }

  /** a value written the way a format like >8,.2f asks */
  shape(v: Value, spec: string): string {
    if (!spec) return this.text(v)
    const m = /^(?:(.)?([<>^=]))?([+ -])?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdefgnosxX%])?$/u.exec(spec)
    if (!m) return this.raise('ValueError', 'Invalid format specifier')
    const [, fill, side, sign, zero, width, comma, digits, type] = m
    let body: string, minus = ''
    if (isNumber(v) && type !== 's') {
      const n = real(v), size = Math.abs(n), places = digits === undefined ? 6 : Number(digits)
      if (n < 0 || Object.is(n, -0)) minus = '-'
      else if (sign === '+' || sign === ' ') minus = sign
      if (type === 'f' || type === '%') body = fixed(type === '%' ? size * 100 : size, places) + (type === '%' ? '%' : '')
      else if (type === 'e' || type === 'g' || type === 'n' || type === 'c' || (v instanceof Real && digits !== undefined)) throw new Beyond('this format')
      else if (v instanceof Real) { if (type) return this.raise('ValueError', `Unknown format code '${type}' for object of type 'float'`); body = realText(size) }
      else if (digits !== undefined) return this.raise('ValueError', 'Precision not allowed in integer format specifier')
      else body = type === 'b' ? size.toString(2) : type === 'o' ? size.toString(8) : type === 'x' ? size.toString(16) : type === 'X' ? size.toString(16).toUpperCase() : typeof v === 'boolean' && !type ? this.text(v) : String(size)
      if (comma) body = body.replace(/^\d+/, d => d.replace(/\B(?=(\d{3})+$)/g, comma))
      if (zero && !side) body = body.padStart(Number(width ?? 0) - minus.length, '0')
    } else {
      if (type && type !== 's') return this.raise('ValueError', `Unknown format code '${type}' for object of type '${this.kindOf(v).name}'`)
      if (typeof v !== 'string' && spec) return this.raise('TypeError', 'unsupported format string')
      body = v as string
      if (digits !== undefined) body = [...body].slice(0, Number(digits)).join('')
    }
    const room = Math.max(0, Number(width ?? 0) - [...body].length - minus.length), pad = fill ?? (zero ? '0' : ' ')
    const where = side ?? (isNumber(v) ? '>' : '<')
    if (where === '=') return minus + pad.repeat(room) + body
    if (where === '^') return pad.repeat(Math.floor(room / 2)) + minus + body + pad.repeat(Math.ceil(room / 2))
    return where === '<' ? minus + body + pad.repeat(room) : pad.repeat(room) + minus + body
  }

  text(v: Value): string {
    if (typeof v === 'string') return v
    if (v instanceof Obj) {
      const own = this.method(v, '__str__')
      if (own) return this.call(own, [], NONE) as string
      if (v.cls.under(ROOT) && !this.method(v, '__repr__')) {
        const args = (v.fields.get('args') as Seq).xs
        return args.length === 1 ? (v.cls.name === 'KeyError' ? this.repr(args[0]!) : this.text(args[0]!)) : args.length ? this.repr(new Seq('tuple', args)) : ''
      }
    }
    return this.repr(v)
  }

  repr(v: Value): string {
    this.tick()
    if (v === null) return 'None'
    if (typeof v === 'boolean') return v ? 'True' : 'False'
    if (typeof v === 'number') return String(v)
    if (typeof v === 'string') return quote(v)
    if (v instanceof Real) return realText(v.v)
    if (v instanceof Seq) {
      const xs = v.xs.map(x => (x === v ? '[...]' : this.repr(x))).join(', ')
      return v.kind === 'tuple' ? `(${xs}${v.xs.length === 1 ? ',' : ''})` : v.kind === 'deque' ? `deque([${xs}])` : `[${xs}]`
    }
    if (v instanceof Dict) return `{${[...v.m.values()].map(([k, x]) => this.repr(k) + ': ' + this.repr(x)).join(', ')}}`
    if (v instanceof Bag) return v.m.size ? `{${[...v.m.values()].map(x => this.repr(x)).join(', ')}}` : 'set()'
    if (v instanceof Range) return v.by === 1 ? `range(${v.from}, ${v.to})` : `range(${v.from}, ${v.to}, ${v.by})`
    if (v instanceof View) return `dict_${v.kind}(${this.repr(new Seq('list', [...this.each(v)]))})`
    if (v instanceof Kind || (v instanceof Cls && v.under(ROOT))) return `<class '${v.name}'>`
    if (v instanceof Cls) return `<class '__main__.${v.name}'>`
    const own = v instanceof Obj && this.method(v, '__repr__')
    if (own) return this.call(own, [], NONE) as string
    throw new Beyond('an address')
  }

  kindOf(v: Value): Cls {
    const name = v === null ? 'NoneType' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'int' : typeof v === 'string' ? 'str'
      : v instanceof Real ? 'float' : v instanceof Seq || v instanceof Dict || v instanceof Bag ? v.kind : v instanceof Range ? 'range'
      : v instanceof Obj ? '' : v instanceof Cls ? 'type' : v instanceof Module ? 'module' : v instanceof View ? 'dict_' + v.kind
      : v instanceof Iter ? 'generator' : v instanceof Native ? 'builtin_function_or_method' : v instanceof Bound ? 'method' : 'function'
    if (v instanceof Obj) return v.cls
    const known = builtin(name, this)
    return known instanceof Cls ? known : new Cls(name, null)
  }
}

/** where a function with yield keeps what it hands out; no program can spell this name */
const GIVES = '\0gives'

/** Names a function sets for itself, looked for once per function. */
function namesSet(body: Stmt[]): Set<string> {
  const own = new Set<string>(), away = new Set<string>()
  const target = (e: Expr): void => { if (e.k === 'name') own.add(e.id); else if (e.k === 'items') e.xs.forEach(target) }
  const look = (block: Stmt[]): void => block.forEach(s => {
    if (s.k === 'set') s.targets.forEach(target)
    else if (s.k === 'aug') target(s.target)
    else if (s.k === 'for') { target(s.target); look(s.body); look(s.other) }
    else if (s.k === 'if' || s.k === 'while') { look(s.body); look(s.other) }
    else if (s.k === 'with') { if (s.as) target(s.as); look(s.body) }
    else if (s.k === 'try') { look(s.body); s.catches.forEach(c => { if (c.name) own.add(c.name); look(c.body) }); look(s.other); look(s.last) }
    else if (s.k === 'def' || s.k === 'class') own.add(s.name)
    else if (s.k === 'import') s.names.forEach(([, as]) => own.add(as))
    else if (s.k === 'outer') s.names.forEach(n => away.add(n))
    else if (s.k === 'give') own.add(GIVES)
  })
  look(body)
  away.forEach(n => own.delete(n))
  return own
}
