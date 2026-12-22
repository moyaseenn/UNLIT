/**
 * What Java means, for the rehearsal machine: whole numbers that wrap, texts
 * that are objects, classes, records, lambdas and exceptions. The library is in
 * java-library.ts.
 */
import { amount, bornWith, Char, isEnum, JavaClass, JMap, JSet, Long, Method, Overloads, plainHash, realText, Shelf, thrown, Tool } from './java-values'
import { constant, isShelf, make, method, rowsOf, thingsOf, toolText } from './java-library'
import { Bag, Bound, Cls, Dict, Fn, lettersOf, Machine, Native, Obj, Real, Scope, Seq, Str, Thrown, type Args, type Key, type Signal, type Value } from './machine'
import { Beyond, type Arm, type Expr, type Param, type Stmt } from './tree'

type ClassStmt = Stmt & { k: 'class' }
/** what a name of this type starts as */
const nothing = (type: string): Value => (/^(int|short|byte)$/.test(type) ? 0 : type === 'long' ? new Long(0) : type === 'double' ? new Real(0) : type === 'boolean' ? false : type === 'char' ? new Char('\0') : null)
const COMPACT = '<compact>', INIT = '<init>'

export class Java extends Machine {
  protected readonly tooDeep = 'StackOverflowError'
  readonly top = new Scope(null)
  /** the class around a program that is only the inside of one */
  readonly home = new JavaClass('Solution', null, [], undefined, this.top)
  /** what stands ready to be read, for System.in */
  readonly typed = new Tool('reader')

  constructor(steps: number, input = '') {
    super(steps)
    this.top.home = this.home
    this.typed.text = input
  }

  raise(kind: string, message: string | null = null): never {
    const exc = new Obj(thrown.get(kind)!)
    exc.fields.set('message', message)
    throw new Thrown(exc)
  }
  protected caught(t: Thrown, type: Expr, s: Scope): boolean { const c = this.classOf((type as { id: string }).id, s); return c !== undefined && t.exc.cls.under(c) }
  protected inside(s: Scope): Scope { return new Scope(s) }

  // ---- classes

  /** Makes every class of a block, whatever the order they stand in, and then the values that belong to the classes. */
  classes(block: Stmt[], s: Scope): void {
    const waiting = new Map(block.flatMap(x => (x.k === 'class' ? [[x.name, x] as const] : []))), made: JavaClass[] = []
    const need = (name: string): JavaClass | undefined => {
      const def = waiting.get(name)
      if (!def) return this.classOf(name, s)
      waiting.delete(name)
      const over = def.bases.map(b => need((b as { id: string }).id)).filter((c): c is JavaClass => Boolean(c)), base = over.find(c => c.def?.shape !== 'interface' && c.name !== 'Object') ?? null
      const c = this.shape(def.name, def.body, base, over.filter(o => o !== base), s, def)
      made.push(c)
      s.vars.set(name, c)
      return c
    }
    for (const name of [...waiting.keys()]) need(name)
    for (const c of made.sort((a, b) => a.def!.line - b.def!.line)) this.settle(c)
  }

  private shape(name: string, body: Stmt[], base: JavaClass | null, faces: JavaClass[], s: Scope, def?: ClassStmt): JavaClass {
    const scope = new Scope(s), c = new JavaClass(name, base, faces, def, scope)
    scope.home = c
    this.methods(c, body, scope)
    this.classes(body, scope)
    return c
  }
  private methods(c: JavaClass, body: Stmt[], scope: Scope): void {
    for (const m of body) if (m.k === 'def') {
      const all = (c.members.get(m.name) as Overloads | undefined) ?? new Overloads(m.name)
      c.members.set(m.name, all)
      if (!m.empty) all.all.push(new Method(m, scope, c))
    }
  }
  /** static fields and the names of an enum, from top to bottom */
  private settle(c: JavaClass): void {
    c.def?.names?.forEach((n, i) => {
      const o = new Obj(c)
      o.fields.set(' name', n.name).set(' place', i)
      this.build(c, o, n.args.map(x => this.eval(x, c.scope)))
      c.fixed.vars.set(n.name, o)
    })
    this.fields(c.def!.body, c, undefined)
  }
  private fields(body: Stmt[], c: JavaClass, self: Obj | undefined): void {
    const s = new Scope(c.scope), into = self ? self.fields : c.fixed.vars
    if (self) s.self = self
    for (const f of body) if ((f.k === 'set' || f.k === 'local') && Boolean(f.type) && Boolean(f.fixed || c.def?.shape === 'interface') === !self) {
      const name = f.k === 'local' ? f.name : (f.targets[0] as { id: string }).id
      ;(self ? c : c.fixed).types.set(name, f.type!)
      into.set(name, nothing(f.type!))
      if (f.k === 'set') { this.now = { stmt: f, scope: s }; into.set(name, this.fitting(f.type!, this.eval(f.x, s), s)) }
    }
  }

  /** The inside of a class, for programs that are only that. */
  members(body: Stmt[]): void {
    this.methods(this.home, body, this.top)
    this.classes(body, this.top)
    this.fields(body, this.home, undefined)
  }
  /** Main.main, for programs that are a whole file. */
  main(body: Stmt[]): void {
    this.classes(body, this.top)
    this.invoke(this.ways(this.classOf('Main', this.top)!, 'main'), [new Seq('String[]', [])], undefined)
  }

  classOf(name: string, s: Scope | null): JavaClass | undefined {
    for (let at = s; at; at = at.up) { const c = at.vars.get(name); if (c instanceof JavaClass) return c }
    return thrown.get(name)
  }

  make(type: string, args: Args, s: Scope, body?: Stmt[]): Value {
    const known = this.classOf(type, s)
    if (body) {
      // A class without a name may read everything around it.
      const face = known?.def?.shape === 'interface', c = this.shape('', body, known && !face ? known : null, known && face ? [known] : [], s, { line: 0, col: 0, endLine: 0, end: 0, k: 'class', name: '', bases: [], body, shape: 'class' }), o = new Obj(c)
      this.build(c, o, args)
      return o
    }
    if (!known) return make(type, args, this)
    if (known.def?.shape === 'interface') throw new Beyond('new ' + type)
    const o = new Obj(known)
    this.build(known, o, args)
    return o
  }

  /** Runs a constructor, with the ones above it first. */
  private build(c: JavaClass, o: Obj, args: Args): void {
    const def = c.def, own = c.members.get(INIT) as Overloads | undefined, base = c.base as JavaClass | null
    if (!def) { o.fields.set('message', args.length ? (typeof args[0] === 'object' && args[0] instanceof Obj ? this.text(args[0]) : args[0]!) : null); return }
    const above = (given: Args) => { if (base) this.build(base, o, given); this.fields(def.body, c, o) }
    if (def.shape === 'record' && !own) {
      const s = new Scope(c.scope), parts = def.params!, compact = c.members.get(COMPACT) as Overloads | undefined
      s.self = o
      if (args.length !== parts.length) throw new Beyond('a record with other parts')
      parts.forEach((p, i) => { s.vars.set(p.name, this.fitting(p.type!, args[i]!, s)); s.types.set(p.name, p.type!); c.types.set(p.name, p.type!) })
      if (compact) this.body(new Fn('', [], compact.all[0]!.body, s, new Map()), new Scope(s))
      for (const p of parts) o.fields.set(p.name, s.vars.get(p.name)!)
      return
    }
    if (def.shape === 'record') for (const p of def.params!) { o.fields.set(p.name, nothing(p.type!)); c.types.set(p.name, p.type!) }
    if (!own) { above(args); return }
    const way = this.fit(own.all, args) ?? this.lost(), first = way.def.body[0], hand = first?.k === 'expr' && first.x.k === 'call' && first.x.fn.k === 'name' ? first.x.fn.id : '', s = this.enter(way, args, o)
    if (hand === 'this' || hand === 'super') {
      const given = (first as Stmt & { k: 'expr' }).x as Expr & { k: 'call' }, values = given.args.map(a => this.eval(a, s))
      if (hand === 'this') this.build(c, o, values); else above(values)
    } else above([])
    this.body(new Fn(INIT, [], hand === 'this' || hand === 'super' ? way.def.body.slice(1) : way.def.body, s, new Map(), c), s)
  }

  // ---- calls

  /** Java picks among methods of one name by what goes in. Here the values themselves decide. */
  private fit(all: Method[], args: Args): Method | undefined {
    const cost = (p: Param | undefined, v: Value): number => {
      const type = p?.type ?? ''
      if (v === null) return /^(int|long|double|char|boolean)$/.test(type) ? Infinity : 1
      if (typeof v === 'number') return { int: 0, long: 1, double: 2, Integer: 3, Number: 4, Object: 5, String: Infinity, char: Infinity, boolean: Infinity, Double: Infinity }[type] ?? 6
      if (v instanceof Real) return { double: 0, Double: 3, Number: 4, Object: 5, int: Infinity, long: Infinity, String: Infinity }[type] ?? 6
      if (v instanceof Char) return { char: 0, int: 1, long: 2, double: 3, Character: 4, Object: 5, String: Infinity }[type] ?? 6
      if (typeof v === 'boolean') return { boolean: 0, Boolean: 3, Object: 5 }[type] ?? (/^[A-Z]$/.test(type) ? 6 : Infinity)
      if (lettersOf(v) !== undefined) return { String: 0, CharSequence: 1, Object: 5 }[type] ?? (/^([A-Z]|Comparable)$/.test(type) ? 6 : Infinity)
      if (v instanceof Obj) { let steps = 0; for (let c: Cls | null = v.cls; c; c = c.base, steps++) if (c.name === type) return steps; return type === 'Object' ? 50 : this.isA(v, type) ? 20 : /^[A-Z]$/.test(type) ? 60 : Infinity }
      return type === 'Object' ? 50 : /^(int|long|double|char|boolean|String)$/.test(type) ? Infinity : 6
    }
    let best: Method | undefined, least = Infinity
    for (const m of all) {
      const rest = m.params.at(-1)?.rest === true
      if (rest ? args.length < m.params.length - 1 : args.length !== m.params.length) continue
      const sum = rest ? 1000 : args.reduce((n: number, v, i) => n + cost(m.params[i], v), 0)
      if (sum < least) [best, least] = [m, sum]
    }
    return best
  }
  private lost(): never { throw new Beyond('a call that fits no method') }
  private isA(v: Obj, type: string): boolean {
    const c = v.cls as JavaClass, all: JavaClass[] = [c]
    for (const x of all) { if (x.name === type) return true; all.push(...x.faces, ...(x.base ? [x.base as JavaClass] : [])) }
    return false
  }
  private enter(f: Method, args: Args, self: Value | undefined): Scope {
    const s = new Scope(f.scope), last = f.params.length - 1
    s.fn = f
    if (self !== undefined) s.self = self
    s.home = f.owner
    if (f.params[last]?.rest && !(args.length === f.params.length && args[last] instanceof Seq)) args = [...args.slice(0, last), new Seq(f.params[last]!.type!, args.slice(last))]
    f.params.forEach((p, i) => { s.vars.set(p.name, this.fitting(p.type!, args[i]!, s)); s.types.set(p.name, p.type!) })
    return s
  }
  invoke(all: Method[], args: Args, self: Value | undefined): Value {
    const f = this.fit(all, args)
    // equals(Seat s) is no use to a text: then Object's own equals answers.
    if (!f) return self === undefined ? this.lost() : this.basics(self, all[0]!.name, args)
    const s = this.enter(f, args, self)
    return this.fitting(f.def.type ?? '', this.body(f, s), s)
  }

  /** Every method of this name that an object of the class has: its own first, then the ones above it. */
  private ways(c: JavaClass, name: string): Method[] {
    const out: Method[] = [], queue = [c], same = (a: Method, b: Method) => a.params.length === b.params.length && a.params.every((p, i) => p.type === b.params[i]!.type)
    for (const at of queue) {
      for (const m of (at.members.get(name) as Overloads | undefined)?.all ?? []) if (!out.some(o => same(o, m))) out.push(m)
      if (at.base) queue.push(at.base as JavaClass)
      queue.push(...at.faces)
    }
    return out
  }

  protected callee(e: Expr & { k: 'call' }, s: Scope): Value {
    const { fn } = e, [a] = e.args
    if (fn.k === 'name') {
      for (let at: Scope | null = s; at; at = at.up) if (at.home?.find(fn.id)) {
        const self = this.selfOf(at), { home } = at, name = fn.id
        return new Native(name, args => {
          const all = self instanceof Obj && self.cls.under(home) ? this.ways(self.cls as JavaClass, name) : this.ways(home as JavaClass, name)
          return all.length ? this.invoke(all, args, self ?? undefined) : self instanceof Fn ? this.call(self, args) : this.send(self, name, args)
        })
      }
      throw new Beyond('the method ' + fn.id)
    }
    if (fn.k !== 'attr') throw new Beyond('calling ' + fn.k)
    if (fn.x.k === 'name' && fn.x.id === 'super') {
      const c = this.homeOf(s), above = [c.base as JavaClass | null, ...c.faces].flatMap(o => (o ? this.ways(o, fn.name) : [])), self = this.selfOf(s)
      return new Native(fn.name, args => {
        if (above.length) return this.invoke(above, args, self)
        // What Object itself says about an object: it is equal to nobody but itself.
        return fn.name === 'equals' ? self === args[0] : fn.name === 'hashCode' && self instanceof Obj ? bornWith(self) : this.basics(self, fn.name, args)
      })
    }
    const self = this.eval(fn.x, s)
    // remove(3) takes a place, and remove(Integer.valueOf(3)) takes a thing.
    const thing = fn.name === 'remove' && a && (a.k === 'cast' || (a.k === 'call' && a.fn.k === 'attr' && a.fn.name === 'valueOf') || (a.k === 'name' && /^(Integer|Object|[A-Z])$/.test(this.typeOf(a.id, s) ?? '')))
    return new Bound(self, thing ? 'remove thing' : fn.name)
  }
  private homeOf(s: Scope): JavaClass { for (let at: Scope | null = s; at; at = at.up) if (at.home) return at.home as JavaClass; return this.home }
  private selfOf(s: Scope): Value { for (let at: Scope | null = s; at; at = at.up) if (at.self !== undefined) return at.self; return null }

  call(fn: Value, args: Args): Value {
    if (fn instanceof Bound) return this.send(fn.self, fn.fn as string, args)
    if (fn instanceof Native) return fn.run(args, new Map())
    if (!(fn instanceof Fn)) throw new Beyond('calling a value')
    const s = new Scope(fn.scope)
    fn.params.forEach((p, i) => { s.vars.set(p.name, this.fitting(p.type ?? '', args[i] ?? null, s)); if (p.type) s.types.set(p.name, p.type) })
    return this.body(fn, s)
  }

  /** value.name(args) */
  send(self: Value, name: string, args: Args): Value {
    if (self === null) return this.raise('NullPointerException', `Cannot invoke "${name}()" because the value is null`)
    if (self instanceof JavaClass) {
      const found = this.ways(self, name)
      if (found.length) return this.invoke(found, args, undefined)
      if (self.def?.shape === 'enum' && name === 'values') return new Seq(self.name + '[]', self.def.names!.map(n => self.fixed.vars.get(n.name)!))
      if (self.def?.shape === 'enum' && name === 'valueOf') return self.fixed.vars.get(this.letters(args[0])) ?? this.raise('IllegalArgumentException', `No enum constant ${self.name}.${this.letters(args[0])}`)
      throw new Beyond(`${self.name}.${name}`)
    }
    if (self instanceof Obj) {
      const found = this.ways(self.cls as JavaClass, name)
      return found.length ? this.invoke(found, args, self) : this.basics(self, name, args)
    }
    if (self instanceof Fn && self.home) {
      const found = this.ways(self.home as JavaClass, name)
      if (found.length) return this.invoke(found, args, self)
    }
    const m = method(self, name)
    if (m) return m(self, args, this)
    if (self instanceof Fn || self instanceof Native) return this.call(self, args)
    return this.basics(self, name, args)
  }
  /** what every object can do without being told how */
  private basics(self: Value, name: string, args: Args): Value {
    switch (name) {
      case 'equals': return this.same(self, args[0] ?? null)
      case 'hashCode': return this.hash(self)
      case 'toString': return this.made(this.text(self))
    }
    if (self instanceof Obj) {
      const c = self.cls as JavaClass, { fields } = self
      if (c.def?.shape === 'record' && !args.length && fields.has(name)) return fields.get(name)!
      if (isEnum(self)) { if (name === 'name') return fields.get(' name')!; if (name === 'ordinal') return fields.get(' place')!; if (name === 'compareTo') return amount(fields.get(' place'))! - amount((args[0] as Obj).fields.get(' place'))! }
      if (name === 'getMessage' && c.under(thrown.get('Throwable')!)) return fields.get('message') ?? null
      if (name === 'getClass') { const t = new Tool('class'); t.text = c.name; return t }
    }
    throw new Beyond(`.${name}() of this value`)
  }

  // ---- values

  truth(v: Value): boolean { return v === null ? this.raise('NullPointerException') : v === true }
  made(text: string): Value { return new Str(text) }
  letters(v: Value | undefined): string { return lettersOf(v) ?? (v === null || v === undefined ? this.raise('NullPointerException') : (() => { throw new Beyond('a text') })()) }

  /** A value on its way into a place with a type: an int becomes a double there, and a null cannot become a number. */
  fitting(type: string, v: Value, s: Scope | null = null): Value {
    if (v === null) return /^(int|long|double|char|boolean|short|byte)$/.test(type) ? this.raise('NullPointerException') : null
    if (type === 'int') return v instanceof Char ? v.code : v
    if (type === 'double' || type === 'long') { const n = amount(v); return n === undefined ? v : type === 'long' ? (v instanceof Long ? v : new Long(n)) : v instanceof Real ? v : new Real(n) }
    if (type === 'char') return typeof v === 'number' ? new Char(String.fromCharCode(v)) : v
    if (type === 'float' || type === 'short' || type === 'byte') throw new Beyond(type)
    // A lambda learns here which interface it stands for, and with it the methods that come for free.
    if (v instanceof Fn && !v.home && s) { const face = this.classOf(type, s); if (face?.def?.shape === 'interface') return new Fn(v.name, v.params, v.body, v.scope, v.defaults, face) }
    return v
  }

  binary(op: string, a: Value, b: Value): Value {
    if (op === '+' && (lettersOf(a) !== undefined || lettersOf(b) !== undefined)) return this.made(this.text(a) + this.text(b))
    if (typeof a === 'boolean' && typeof b === 'boolean') return op === '&' ? a && b : op === '|' ? a || b : a !== b
    const x = amount(a), y = amount(b)
    if (x === undefined || y === undefined) return a === null || b === null ? this.raise('NullPointerException') : (() => { throw new Beyond('a sum without numbers') })()
    if (a instanceof Real || b instanceof Real) return new Real(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y)
    if ((op === '/' || op === '%') && y === 0) return this.raise('ArithmeticException', '/ by zero')
    const big = a instanceof Long || b instanceof Long, n = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? (big ? x * y : Math.imul(x, y)) : op === '/' ? Math.trunc(x / y) : op === '%' ? x % y
      : big ? (() => { throw new Beyond('bits of a long') })() : op === '&' ? x & y : op === '|' ? x | y : op === '^' ? x ^ y : op === '<<' ? x << y : op === '>>' ? x >> y : x >>> y
    return big ? new Long(n + 0) : n | 0
  }
  unary(op: string, v: Value): Value {
    const n = amount(v)
    if (n === undefined) return v === null ? this.raise('NullPointerException') : (() => { throw new Beyond('a sign') })()
    if (op === '~') return ~n
    const signed = op === '-' ? -n : n
    return v instanceof Real ? new Real(signed) : v instanceof Long ? new Long(signed + 0) : signed | 0
  }
  test(op: string, a: Value, b: Value): boolean {
    const x = amount(a), y = amount(b)
    if (x !== undefined && y !== undefined) return op === '==' ? x === y : op === '!=' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y
    // Two texts written in the program are one object if their letters are the same. Every other thing is only itself.
    if (op === '==') return a === b
    if (op === '!=') return a !== b
    return this.raise('NullPointerException')
  }
  /** Two numbers in boxes of their own are two objects. Only the boxes of small whole numbers are kept and shared. */
  protected override compare(op: string, a: Value, b: Value, l: Expr, r: Expr, s: Scope): boolean {
    const x = amount(a), y = amount(b)
    if (x === undefined || y === undefined || !/^[=!]=$/.test(op) || !this.boxed(l, s) || !this.boxed(r, s)) return this.test(op, a, b)
    return (a instanceof Real || b instanceof Real ? a === b : x === y && x >= -128 && x <= 127) === (op === '==')
  }
  /** Does this hand over an Integer or a Double, and not an int or a double? */
  private boxed(e: Expr, s: Scope): boolean {
    return e.k === 'name' ? /^[A-Z]/.test(this.typeOf(e.id, s) ?? '') : e.k === 'call' && e.fn.k === 'attr' && /^(get|getOrDefault|getFirst|getLast|poll|peek|pop|next|getKey|getValue)$/.test(e.fn.name)
  }
  /** x += y also turns the result back into the kind that x is. */
  protected override inPlace(op: string, a: Value, b: Value): Value {
    const v = this.binary(op, a, b), n = amount(v)
    if (a instanceof Char) return new Char(String.fromCharCode(n!))
    if (typeof a === 'number' && n !== undefined && typeof v !== 'number') return v instanceof Real ? Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Math.trunc(n))) : n | 0
    return v
  }

  /** a.equals(b) */
  same(a: Value, b: Value): boolean {
    const s = lettersOf(a)
    if (s !== undefined) return s === lettersOf(b)
    if (a === null || b === null) return a === b
    if (a instanceof Obj) {
      const own = this.ways(a.cls as JavaClass, 'equals').filter(m => m.params[0]?.type === 'Object')
      if (own.length) return this.truth(this.invoke(own, [b], a))
      return a === b || ((a.cls as JavaClass).def?.shape === 'record' && b instanceof Obj && a.cls === b.cls && [...a.fields].every(([k, v]) => this.same(v, b.fields.get(k)!)))
    }
    if (a instanceof Real || a instanceof Long || a instanceof Char) return amount(a) === amount(b) && a.constructor === (b as object).constructor
    if (a instanceof Seq && b instanceof Seq) return a === b || (!a.kind.endsWith('[]') && !b.kind.endsWith('[]') && a.xs.length === b.xs.length && a.xs.every((x, i) => this.same(x, b.xs[i]!)))
    if (a instanceof Dict && b instanceof Dict) return a.m.size === b.m.size && [...a.m.values()].every(([k, v]) => { const r = b.m.get(this.key(b, k)); return r !== undefined && this.same(v, r[1]) })
    if (a instanceof Bag && b instanceof Bag) return a.m.size === b.m.size && [...a.m.values()].every(v => b.m.has(this.key(b, v)))
    return a === b
  }
  hash(v: Value): number {
    const plain = plainHash(v)
    if (plain !== undefined) return plain
    const row = (xs: Iterable<Value>) => { let h = 1; for (const x of xs) h = (Math.imul(31, h) + this.hash(x)) | 0; return h }
    if (v instanceof Obj) {
      const own = this.ways(v.cls as JavaClass, 'hashCode')
      if (own.length) return amount(this.invoke(own, [], v))!
      if ((v.cls as JavaClass).def?.shape === 'record') { let h = 0; for (const x of v.fields.values()) h = (Math.imul(31, h) + this.hash(x)) | 0; return h }
      return bornWith(v)
    }
    if (v instanceof Seq && !v.kind.endsWith('[]')) return row(v.xs)
    if (v instanceof Bag) return [...v.m.values()].reduce((n: number, x) => (n + this.hash(x)) | 0, 0)
    if (v instanceof Dict) return [...v.m.values()].reduce((n: number, [k, x]) => (n + (this.hash(k) ^ this.hash(x))) | 0, 0)
    throw new Beyond('the hash of this value')
  }
  /** Where a value is found again in a map or a set. */
  key(d: Dict | Bag, v: Value): Key {
    if (v instanceof Obj || v instanceof Seq || v instanceof Bag || v instanceof Dict) {
      if ((d instanceof JMap || d instanceof JSet) && d.kind.startsWith('Tree')) { for (const [key, row] of d.m) if (this.order(d instanceof JMap ? (row as [Value, Value])[0] : (row as Value), v, d.by) === 0) return key; return `#${d.m.size}.${this.hash(v)}` }
      const h = this.hash(v)
      let n = 0
      for (; d.m.has(`#${h}.${n}`); n++) { const row = d.m.get(`#${h}.${n}`)!, k = d instanceof Dict ? (row as [Value, Value])[0] : (row as Value); if (k === v || this.same(v, k)) break }
      return `#${h}.${n}`
    }
    if (d.kind.startsWith('Tree')) {
      if (v === null) return this.raise('NullPointerException')
      const by = (d as JMap | JSet).by
      if (by !== null) for (const [key, row] of d.m) if (this.order(d instanceof Dict ? (row as [Value, Value])[0] : (row as Value), v, by) === 0) return key
    }
    const s = lettersOf(v)
    return s !== undefined ? 's' + s : v instanceof Real ? 'r' + v.v : v instanceof Char ? 'c' + v.c : v instanceof Long ? 'l' + v.v : typeof v === 'number' ? v : String(v)
  }
  /** less than nothing, nothing or more, the way compareTo says it */
  order(a: Value, b: Value, by: Value = null): number {
    this.tick()
    if (by !== null) return amount(this.send(by, 'compare', [a, b])) ?? 0
    const s = lettersOf(a), t = lettersOf(b), x = amount(a), y = amount(b)
    if (s !== undefined && t !== undefined) {
      for (let i = 0; i < Math.min(s.length, t.length); i++) if (s[i] !== t[i]) return s.charCodeAt(i) - t.charCodeAt(i)
      return s.length - t.length
    }
    if (x !== undefined && y !== undefined) return Math.sign(x - y)
    if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
    if (a === null || b === null) return this.raise('NullPointerException')
    if (a instanceof Obj && (this.ways(a.cls as JavaClass, 'compareTo').length || isEnum(a))) return amount(this.send(a, 'compareTo', [b])) ?? 0
    return this.raise('ClassCastException', 'class cannot be cast to class java.lang.Comparable')
  }

  text(v: Value): string {
    const s = lettersOf(v)
    if (s !== undefined) return s
    if (v instanceof Real) return realText(v.v)
    if (v instanceof Char) return v.c
    if (v instanceof Long) return String(v.v)
    if (v instanceof Obj) {
      const own = this.ways(v.cls as JavaClass, 'toString')
      if (own.length) { const t = this.invoke(own, [], v); return t === null ? 'null' : this.letters(t) }
      const c = v.cls as JavaClass, message = v.fields.get('message') ?? null
      if (c.def?.shape === 'record') return `${c.name}[${[...v.fields].map(([k, x]) => `${k}=${this.text(x)}`).join(', ')}]`
      if (isEnum(v)) return this.text(v.fields.get(' name')!)
      if (c.under(thrown.get('Throwable')!)) return (c.def ? c.name : 'java.lang.' + c.name) + (message === null ? '' : ': ' + this.text(message))
      throw new Beyond('the address of an object')
    }
    if (v instanceof Seq && !v.kind.endsWith('[]')) return `[${v.xs.map(x => this.text(x)).join(', ')}]`
    if (v instanceof Dict) return `{${rowsOf(v, this).map(([k, x]) => `${this.text(k)}=${this.text(x)}`).join(', ')}}`
    if (v instanceof Bag) return `[${thingsOf(v, this).map(x => this.text(x)).join(', ')}]`
    if (v instanceof Tool) return toolText(v, this)
    if (v === null || typeof v !== 'object') return String(v)
    throw new Beyond('the address of a value')
  }
  repr(v: Value): string {
    const s = lettersOf(v)
    if (s !== undefined) return `"${s.replace(/["\\]/g, '\\$&').replace(/\n/g, '\\n').replace(/\t/g, '\\t')}"`
    if (v instanceof Char) return `'${v.c === '\n' ? '\\n' : v.c === '\0' ? '\\0' : v.c}'`
    if (v instanceof Seq) return (v.kind.endsWith('[]') ? '{' : '[') + v.xs.map(x => this.repr(x)).join(', ') + (v.kind.endsWith('[]') ? '}' : ']')
    if (v instanceof Dict) return `{${rowsOf(v, this).map(([k, x]) => `${this.repr(k)}=${this.repr(x)}`).join(', ')}}`
    if (v instanceof Fn || v instanceof Native || v instanceof JavaClass || v instanceof Shelf) throw new Beyond('a value without a look')
    return this.text(v)
  }

  // ---- places

  private typeOf(id: string, s: Scope): string | undefined { for (let at: Scope | null = s; at; at = at.up) if (at.vars.has(id) || at.types.has(id)) return at.types.get(id); return undefined }

  /** the fields of an object, and the static ones of its class and the classes above */
  private holder(at: Scope, id: string): { get(): Value; set(v: Value): void; type: string } | undefined {
    if (at.self instanceof Obj && at.self.fields.has(id)) {
      const { fields, cls } = at.self
      return { get: () => fields.get(id)!, set: v => void fields.set(id, v), type: this.fieldType(cls as JavaClass, id) }
    }
    for (let c = at.home as JavaClass | null; c; c = c.base as JavaClass | null) for (const f of [c, ...c.faces]) if (f.fixed.vars.has(id)) return { get: () => f.fixed.vars.get(id)!, set: v => void f.fixed.vars.set(id, v), type: f.fixed.types.get(id) ?? '' }
    return undefined
  }
  private fieldType(c: JavaClass, id: string): string { for (let at: JavaClass | null = c; at; at = at.base as JavaClass | null) if (at.types.has(id)) return at.types.get(id)!; return '' }

  read(id: string, s: Scope): Value {
    if (id === 'this') return this.selfOf(s)
    for (let at: Scope | null = s; at; at = at.up) {
      if (at.vars.has(id)) return at.vars.get(id)!
      const kept = this.holder(at, id)
      if (kept) return kept.get()
    }
    if (isShelf(id)) return new Shelf(id)
    if (thrown.has(id)) return thrown.get(id)!
    throw new Beyond('the name ' + id)
  }
  write(id: string, x: Value, s: Scope): void {
    for (let at: Scope | null = s; at; at = at.up) {
      if (at.vars.has(id) || at.types.has(id)) { at.vars.set(id, this.fitting(at.types.get(id) ?? '', x, s)); return }
      const kept = this.holder(at, id)
      if (kept) { kept.set(this.fitting(kept.type, x, s)); return }
    }
    throw new Beyond('the name ' + id)
  }
  protected declare(x: Stmt & { k: 'set' }, v: Value, s: Scope): void { this.name((x.targets[0] as { id: string }).id, x.type!, v, s) }
  protected override hand(x: Stmt & { k: 'for' }, v: Value, s: Scope): void { this.name((x.target as { id: string }).id, x.type!, v, s) }
  private name(id: string, type: string, v: Value, s: Scope): void { s.types.set(id, type); s.vars.set(id, this.fitting(type, v, s)) }

  attr(v: Value, name: string): Value {
    if (v === null) return this.raise('NullPointerException')
    if (v instanceof Obj && v.fields.has(name)) return v.fields.get(name)!
    if (v instanceof Seq && name === 'length') return v.xs.length
    const c = v instanceof JavaClass ? v : v instanceof Obj ? (v.cls as JavaClass) : undefined
    for (let at = c ?? null; at; at = at.base as JavaClass | null) if (at.fixed.vars.has(name)) return at.fixed.vars.get(name)!
    if (c?.scope.vars.has(name)) return c.scope.vars.get(name)!
    if (v instanceof Shelf) return constant(v.name, name, this)
    throw new Beyond('.' + name)
  }
  setAttr(v: Value, name: string, x: Value): void {
    if (v === null) this.raise('NullPointerException')
    if (v instanceof Obj && v.fields.has(name)) { v.fields.set(name, this.fitting(this.fieldType(v.cls as JavaClass, name), x)); return }
    // A static field is one for all objects, and can still be reached through any of them.
    for (let c = (v instanceof Obj ? v.cls : v) as JavaClass | null; c instanceof JavaClass; c = c.base as JavaClass | null) if (c.fixed.vars.has(name)) { c.fixed.vars.set(name, this.fitting(c.fixed.types.get(name) ?? '', x)); return }
    throw new Beyond('.' + name)
  }
  private place(v: Value, i: Value): [Seq, number] {
    if (v === null) return this.raise('NullPointerException')
    if (!(v instanceof Seq)) throw new Beyond('a place in no array')
    const n = amount(i)!
    if (n < 0 || n >= v.xs.length) return this.raise('ArrayIndexOutOfBoundsException', `Index ${n} out of bounds for length ${v.xs.length}`)
    return [v, n]
  }
  index(v: Value, i: Value): Value { const [row, n] = this.place(v, i); return row.xs[n]! }
  setIndex(v: Value, i: Value, x: Value): void { const [row, n] = this.place(v, i); row.xs[n] = this.fitting(row.kind.slice(0, -2), x) }

  *each(v: Value): Iterable<Value> {
    if (v === null) this.raise('NullPointerException')
    if (v instanceof Bag) v = new Seq('row', thingsOf(v, this))
    if (v instanceof Obj) {
      const it = this.send(v, 'iterator', [])
      while (this.truth(this.send(it, 'hasNext', []))) yield this.send(it, 'next', [])
      return
    }
    if (!(v instanceof Seq)) throw new Beyond('walking through this value')
    const { xs } = v, size = xs.length
    for (let i = 0; i !== xs.length; i++) {
      // A list that changed its length under the loop is noticed at the next step.
      if (xs.length !== size) this.raise('ConcurrentModificationException')
      yield xs[i]!
    }
  }

  // ---- what only Java has

  protected ownExpr(e: Expr, s: Scope): Value {
    switch (e.k) {
      case 'num': return new Long(e.v)
      case 'char': return new Char(e.v)
      case 'assign': {
        if (e.op) {
          const seen: Value[][] = [], v = this.change(e.target, e.op, e.x, s, parts => seen.push(parts))
          if (e === this.watch) this.seen.push(seen[0]!)
          return e.old ? seen[0]![0]! : v
        }
        const v = this.eval(e.x, s)
        this.assign(e.target, v, s)
        return e.target.k === 'name' ? this.read(e.target.id, s) : v
      }
      case 'items': return new Seq(e.type!, e.xs.map(x => this.fitting(e.type!.slice(0, -2), this.eval(x, s), s)))
      case 'new': return this.make(e.type, e.args.map(a => this.eval(a, s)), s, e.body)
      case 'block': {
        const sizes = e.sizes.map(x => amount(this.eval(x, s))!)
        const fill = (type: string, at: number): Value => {
          if (at >= sizes.length) return nothing(type)
          const n = sizes[at]!, inner = type.slice(0, -2)
          if (n < 0) return this.raise('NegativeArraySizeException', String(n))
          if ((this.steps -= n >> 3) < 0) throw new Beyond('a very big array')
          return new Seq(type, Array.from({ length: n }, () => fill(inner, at + 1)))
        }
        return fill(e.type, 0)
      }
      case 'cast': return this.cast(e.type, this.eval(e.x, s), s)
      case 'is': {
        const v = this.eval(e.x, s), yes = v !== null && this.instance(v, e.type, s)
        if (yes && e.name) for (let at: Scope | null = s; at; at = at.up) if (at.fn || !at.up || at === s) { at.vars.set(e.name, v); break }
        return yes
      }
      case 'choose': {
        const arm = this.chosen(e.on, e.arms, s)
        if (!arm) throw new Beyond('a switch without an answer')
        for (const a of arm) {
          if (a.value) return this.eval(a.value, s)
          const signal = this.block(a.body, this.inside(s))
          if (signal === 'return') return this.answer
        }
        throw new Beyond('a switch without an answer')
      }
      case 'lambda': return new Fn('lambda', e.params, e.body, s, new Map())
      case 'ref': return this.handle(e, s)
      default: throw new Beyond(e.k)
    }
  }
  /** what a yield hands over */
  private answer: Value = null

  private cast(type: string, v: Value, s: Scope): Value {
    const n = amount(v)
    if (type === 'int') return n === undefined ? this.fitting(type, v) : v instanceof Real ? (Number.isNaN(n) ? 0 : Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, Math.trunc(n)))) : n | 0
    if (type === 'long' && n !== undefined) return new Long(Math.trunc(n))
    if (type === 'char' && n !== undefined) return new Char(String.fromCharCode(n & 0xffff))
    if (type === 'double') return this.fitting(type, v)
    // A generic T is no class anybody knows, so a cast to it checks nothing, just as in Java.
    if (v !== null && (this.classOf(type, s) || /^(String|Integer|Double|Boolean|Character)$/.test(type)) && !this.instance(v, type, s)) return this.raise('ClassCastException', `class ${v instanceof Obj ? v.cls.name : 'java.lang'} cannot be cast to class ${type}`)
    return v
  }
  private instance(v: Value, type: string, s: Scope): boolean {
    if (type === 'Object') return true
    const c = this.classOf(type, s)
    if (c || v instanceof Obj) return v instanceof Obj && (c ? v.cls.under(c) : this.isA(v, type))
    if (type === 'String') return lettersOf(v) !== undefined
    if (type === 'Integer') return typeof v === 'number'
    if (type === 'Double') return v instanceof Real
    if (type === 'Boolean') return typeof v === 'boolean'
    if (type === 'Character') return v instanceof Char
    if (type === 'Number') return typeof v === 'number' || v instanceof Real || v instanceof Long
    if (type === 'List') return v instanceof Seq && !v.kind.endsWith('[]')
    if (type === 'Map') return v instanceof Dict
    if (type === 'Set') return v instanceof Bag
    if (type.endsWith('[]')) return v instanceof Seq && v.kind === type
    throw new Beyond('instanceof ' + type)
  }

  /** String::length, System.out::println, this::check */
  private handle({ x, name }: Expr & { k: 'ref' }, s: Scope): Value {
    const c = x.k === 'name' ? this.classOf(x.id, s) : undefined, id = x.k === 'name' && (c || !s.find(x.id)) ? x.id : ''
    if (name === 'new') return new Native(name, args => this.make(id, args, s))
    if (c) return new Native(name, args => { const all = this.ways(c, name).filter(m => m.def.fixed); return all.length ? this.invoke(all, args, undefined) : this.send(args[0]!, name, args.slice(1)) })
    if (id && /^[A-Z]/.test(id)) {
      // Integer::compare is a tool of the class, String::length one of the text that comes in.
      const fixed = method(new Shelf(id), name)
      return new Native(name, args => (fixed && !(lettersOf(args[0]) !== undefined && id === 'String' && name !== 'valueOf') ? fixed(new Shelf(id), args, this) : this.send(args[0]!, name, args.slice(1))))
    }
    const self = this.eval(x, s)
    return new Native(name, args => this.send(self, name, args))
  }

  /** The arms a switch runs through, from the one that fits. */
  private chosen(on: Expr, arms: Arm[], s: Scope): Arm[] | undefined {
    const v = this.eval(on, s)
    if (v === null) return this.raise('NullPointerException')
    const fits = (l: Expr) => (isEnum(v) && l.k === 'name' ? v.fields.get(' name') === l.id : this.same(v, this.fitting(v instanceof Char ? 'char' : '', this.eval(l, s))))
    let at = arms.findIndex(a => a.labels.some(fits))
    if (at < 0) at = arms.findIndex(a => !a.labels.length)
    return at < 0 ? undefined : arms[at]!.arrow ? [arms[at]!] : arms.slice(at)
  }

  protected ownStmt(x: Stmt, s: Scope): Signal {
    switch (x.k) {
      case 'local': s.types.set(x.name, x.type); return ''
      case 'group': return this.block(x.body, this.inside(s))
      case 'class': this.classes([x], s); return ''
      case 'raise': { const v = this.eval(x.x!, s); if (!(v instanceof Obj)) return this.raise('NullPointerException'); throw new Thrown(v) }
      case 'loop': {
        const around = this.inside(s)
        this.block(x.init, around)
        for (let round = 1; !x.test || this.truth(this.eval(x.test, around)); round++) {
          this.rounds.set(x, round)
          // Every round has the loop's names as its own, so that a lambda keeps the ones it saw.
          const signal = this.block(x.body, this.inside(around))
          if (signal === 'break') return ''
          if (signal === 'return') return signal
          this.block(x.step, around)
          this.now = { stmt: x, scope: around }
          this.tick()
        }
        return ''
      }
      case 'again': {
        let round = 1
        do {
          this.rounds.set(x, round++)
          const signal = this.block(x.body, this.inside(s))
          if (signal === 'break') return ''
          if (signal === 'return') return signal
          this.tick()
        } while (this.truth(this.eval(x.test, s)))
        return ''
      }
      case 'choice': {
        const here = this.inside(s)
        for (const a of this.chosen(x.on, x.arms, s) ?? []) {
          const signal = this.block(a.body, here)
          if (signal === 'break') return ''
          if (signal) return signal
        }
        return ''
      }
      case 'give': this.answer = this.eval(x.x!, s); return 'return'
      default: throw new Beyond(x.k)
    }
  }

  /** try (Reader in = ...) closes what it opened, the last one first, before any catch hears of it. */
  protected override opened(x: Stmt & { k: 'try' }, s: Scope): Signal {
    const here = this.inside(s), open: Value[] = []
    let signal: Signal = '', bad: Thrown | undefined
    const guard = (work: () => void) => { try { work() } catch (t) { if (!(t instanceof Thrown)) throw t; bad ??= t } }
    guard(() => {
      for (const o of x.open!) {
        if (o.k !== 'set') throw new Beyond('a reader from outside')
        this.block([o], here)
        open.push(here.vars.get((o.targets[0] as { id: string }).id)!)
      }
      signal = this.block(x.body, here)
    })
    const { back } = this
    for (const v of open.reverse()) if (v !== null) guard(() => void this.send(v, 'close', []))
    this.back = back
    if (bad) throw bad
    return signal
  }
}
