/**
 * Runs the small tree. This is the half that Python and Java share: lines in
 * order, branches, loops, calls and errors. What `+` or `len` means is left to
 * python.ts and java.ts.
 *
 * It is a rehearsal room, never the judge. The explainer only trusts it for a
 * program after it has given exactly the answers the real engine gave.
 */
import { Beyond, type Expr, type Param, type Stmt } from './tree'

/** Every value that is not a plain JavaScript null, boolean, whole number or text. */
export abstract class Thing {
  /** only for the type checker, so no stray object passes for a value */
  protected declare readonly brand: 'thing'
}
export type Value = null | boolean | number | string | Thing

/** A Python float or a Java double. Plain numbers are whole. */
export class Real extends Thing { constructor(readonly v: number) { super() } }

/** A Java text that was made while the program ran: the letters may be the same as another's, the object never is. */
export class Str extends Thing { constructor(readonly s: string) { super() } }
/** the letters of a text, whichever kind it is, and nothing for anything else */
export const lettersOf = (v: Value | undefined): string | undefined => (typeof v === 'string' ? v : v instanceof Str ? v.s : undefined)

/** A list, a tuple, a deque, an array. */
export class Seq extends Thing { constructor(public kind: string, public xs: Value[]) { super() } }

export type Key = string | number
/** A dictionary or a map. Keys keep the order they came in. */
export class Dict extends Thing {
  readonly m = new Map<Key, [Value, Value]>()
  constructor(public kind = 'dict') { super() }
}
export class Bag extends Thing {
  readonly m = new Map<Key, Value>()
  constructor(public kind = 'set') { super() }
}

export class Fn extends Thing {
  constructor(readonly name: string, readonly params: Param[], readonly body: Expr | Stmt[], readonly scope: Scope, readonly defaults: Map<string, Value>, readonly home?: Cls) { super() }
}
export type Args = Value[]
export type Kw = Map<string, Value>
export class Native extends Thing { constructor(readonly name: string, readonly run: (args: Args, kw: Kw) => Value) { super() } }
export class Bound extends Thing { constructor(readonly self: Value, readonly fn: Value) { super() } }

export class Cls extends Thing {
  readonly members = new Map<string, Value>()
  constructor(readonly name: string, readonly base: Cls | null) { super() }
  find(name: string): Value | undefined {
    for (let c: Cls | null = this; c; c = c.base) if (c.members.has(name)) return c.members.get(name)
    return undefined
  }
  under(other: Cls): boolean {
    for (let c: Cls | null = this; c; c = c.base) if (c === other) return true
    return false
  }
}
let made = 0
export class Obj extends Thing {
  readonly id = made++
  readonly fields = new Map<string, Value>()
  constructor(readonly cls: Cls) { super() }
}

export class Scope {
  readonly vars = new Map<string, Value>()
  /** Java: the types its names were made with */
  readonly types = new Map<string, string>()
  /** Python: names this scope hands on to an outer one */
  outer?: Map<string, 'global' | 'nonlocal'>
  /** Python: names that belong to this function even before they are set */
  own?: Set<string>
  /** the function running in it, if it is a function's */
  fn?: Fn
  /** the class whose body or method this is */
  home?: Cls
  /** Java's this */
  self?: Value
  constructor(readonly up: Scope | null) {}
  find(id: string): Scope | undefined {
    for (let s: Scope | null = this; s; s = s.up) if (s.vars.has(id)) return s
    return undefined
  }
}

/** An error the running program made, as the program itself could catch it. */
export class Thrown {
  constructor(readonly exc: Obj) {}
  get kind(): string { return this.exc.cls.name }
}
/** The program was still going when its steps were used up. */
export class TooLong { readonly kind = 'TimeLimit' }

export type Signal = '' | 'break' | 'continue' | 'return'

/** Far less than the real limit, because each level here costs several of JavaScript's own. */
const DEEPEST = 200

export abstract class Machine {
  out = ''
  /** how often each statement ran */
  readonly ran = new Map<Stmt, number>()
  /** which round each loop is in, counted from its latest start */
  readonly rounds = new Map<Stmt, number>()
  /** each time this node works out its value, the parts it was made from are kept in `seen` and the value in `gave` */
  watch?: Expr | Stmt
  readonly seen: Value[][] = []
  readonly gave: Value[] = []
  /** hears the value of every expression, and what every line saves, in the order in which it happens */
  hear?: (at: Expr | Stmt, v: Value, m: Machine) => void
  /** a question that gets the opposite answer whenever `now` says so */
  turn?: { at: Expr; now(): boolean }
  /** the statement being run, and the names it can see */
  now?: { stmt: Stmt; scope: Scope }
  /** how many calls are open, and which one of all the calls so far is running */
  depth = 0
  frame = 0
  private frames = 0
  /** what the latest `return` hands over */
  protected back: Value = null

  constructor(public steps: number) {}

  // What each language decides for itself.
  abstract truth(v: Value): boolean
  abstract binary(op: string, a: Value, b: Value): Value
  abstract unary(op: string, v: Value): Value
  abstract test(op: string, a: Value, b: Value): boolean
  /** the same, for a language in which it matters where the two values come from */
  protected compare(op: string, a: Value, b: Value, _l: Expr, _r: Expr, _s: Scope): boolean { return this.test(op, a, b) }
  abstract each(v: Value): Iterable<Value>
  abstract attr(v: Value, name: string): Value
  abstract setAttr(v: Value, name: string, x: Value): void
  abstract index(v: Value, i: Value): Value
  abstract setIndex(v: Value, i: Value, x: Value): void
  abstract read(id: string, s: Scope): Value
  abstract write(id: string, x: Value, s: Scope): void
  /** what the part before the round brackets stands for */
  protected abstract callee(e: Expr & { k: 'call' }, s: Scope): Value
  abstract call(fn: Value, args: Args, kw: Kw): Value
  /** Java: a line that makes a name with a type, and gives it its first value */
  protected abstract declare(x: Stmt & { k: 'set' }, v: Value, s: Scope): void
  /** the next thing of a loop goes into its name */
  protected hand(x: Stmt & { k: 'for' }, v: Value, s: Scope): void { this.assign(x.target, v, s) }
  abstract raise(kind: string, message: string): never
  /** a value the way this language writes it in code */
  abstract repr(v: Value): string
  /** a value the way this language prints it */
  abstract text(v: Value): string
  protected abstract caught(t: Thrown, type: Expr, s: Scope): boolean
  /** what only one of the two languages has */
  protected abstract ownExpr(e: Expr, s: Scope): Value
  protected abstract ownStmt(x: Stmt, s: Scope): Signal
  /** the scope for a block: a new one in Java, the same one in Python */
  protected abstract inside(s: Scope): Scope
  protected abstract readonly tooDeep: string

  protected tick(): void { if (--this.steps < 0) throw new TooLong() }

  /** Long lists and texts cost steps as well, or a list that doubles every round would use up all the memory. */
  protected weigh(v: Value): Value {
    const size = typeof v === 'string' ? v.length >> 6 : v instanceof Seq ? v.xs.length >> 3 : 0
    if (size && (this.steps -= size) < 0) throw new TooLong()
    return v
  }

  block(body: Stmt[], s: Scope): Signal {
    for (const x of body) {
      const signal = this.exec(x, s)
      if (signal) return signal
    }
    return ''
  }

  private exec(x: Stmt, s: Scope): Signal {
    this.tick()
    this.now = { stmt: x, scope: s }
    this.ran.set(x, (this.ran.get(x) ?? 0) + 1)
    switch (x.k) {
      case 'expr': this.eval(x.x, s); return ''
      case 'set': {
        const v = this.eval(x.x, s)
        if (x === this.watch) this.gave.push(v)
        if (x.type) this.declare(x, v, s); else for (const t of x.targets) this.assign(t, v, s)
        this.hear?.(x, v, this)
        return ''
      }
      case 'aug': {
        const v = this.change(x.target, x.op, x.x, s, x === this.watch ? parts => this.seen.push(parts) : undefined)
        this.hear?.(x, v, this)
        return ''
      }
      case 'if': return this.block(this.truth(this.eval(x.test, s)) ? x.body : x.other, this.inside(s))
      case 'while':
        for (let round = 1; this.truth(this.eval(x.test, s)); round++) {
          this.rounds.set(x, round)
          const signal = this.block(x.body, this.inside(s))
          if (signal === 'break') return ''
          if (signal === 'return') return signal
          this.tick()
        }
        return this.block(x.other, s)
      case 'for': {
        let round = 0
        for (const v of this.each(this.eval(x.iter, s))) {
          this.tick()
          this.rounds.set(x, ++round)
          const here = this.inside(s)
          this.hand(x, v, here)
          const signal = this.block(x.body, here)
          if (signal === 'break') return ''
          if (signal === 'return') return signal
        }
        return this.block(x.other, s)
      }
      case 'return': this.back = x.x ? this.eval(x.x, s) : null; return 'return'
      case 'break': case 'continue': return x.k
      case 'pass': return ''
      case 'try': {
        let signal: Signal, thrown: Thrown | undefined
        try {
          signal = this.guarded(x, s)
        } catch (t) {
          if (!(t instanceof Thrown)) throw t
          thrown = t
          signal = ''
        }
        // The last part always runs, and a return inside it wins.
        const back = this.back, over = this.block(x.last, this.inside(s))
        if (over) return over
        if (thrown) throw thrown
        this.back = back
        return signal
      }
      default: return this.ownStmt(x, s)
    }
  }

  /** Java: a try that opens things and closes them again */
  protected opened(x: Stmt & { k: 'try' }, _s: Scope): Signal { throw new Beyond(x.k) }

  private guarded(x: Stmt & { k: 'try' }, s: Scope): Signal {
    let signal: Signal
    try {
      signal = x.open ? this.opened(x, s) : this.block(x.body, this.inside(s))
    } catch (t) {
      const c = t instanceof Thrown && x.catches.find(c => !c.types.length || c.types.some(type => this.caught(t, type, s)))
      if (!c) throw t
      const here = this.inside(s)
      if (c.name) here.vars.set(c.name, (t as Thrown).exc)
      return this.block(c.body, here)
    }
    return signal || this.block(x.other, s)
  }

  eval(e: Expr, s: Scope): Value {
    let v = this.work(e, s)
    if (e === this.turn?.at && this.turn.now()) v = !this.truth(v)
    if (e === this.watch) this.gave.push(v)
    this.hear?.(e, v, this)
    return v
  }

  private work(e: Expr, s: Scope): Value {
    switch (e.k) {
      case 'num': return e.type === 'int' ? e.v : e.type === 'real' ? new Real(e.v) : this.ownExpr(e, s)
      case 'str': return e.v
      case 'lit': return e.v
      case 'name': {
        const v = this.read(e.id, s)
        if (e === this.watch) this.seen.push([v])
        return v
      }
      case 'bin': {
        const a = this.eval(e.l, s), b = this.eval(e.r, s)
        if (e === this.watch) this.seen.push([a, b])
        return this.weigh(this.binary(e.op, a, b))
      }
      case 'un': {
        const v = this.eval(e.x, s)
        if (e === this.watch) this.seen.push([v])
        return e.op === 'not' ? !this.truth(v) : this.unary(e.op, v)
      }
      case 'bool': {
        let v: Value = null
        const parts: Value[] = []
        for (const x of e.xs) {
          v = this.eval(x, s)
          parts.push(v)
          if (this.truth(v) === (e.op === 'or')) break
        }
        if (e === this.watch) this.seen.push(parts)
        return v
      }
      case 'cmp': {
        let a = this.eval(e.l, s)
        const parts = [a]
        if (e === this.watch) this.seen.push(parts)
        let yes = true
        for (let i = 0; yes && i < e.ops.length; i++) {
          const b = this.eval(e.rs[i]!, s)
          parts.push(b)
          yes = this.compare(e.ops[i]!, a, b, i ? e.rs[i - 1]! : e.l, e.rs[i]!, s)
          a = b
        }
        return yes
      }
      case 'cond': return this.eval(this.truth(this.eval(e.test, s)) ? e.a : e.b, s)
      case 'attr': return this.attr(this.eval(e.x, s), e.name)
      case 'sub': {
        const v = this.eval(e.x, s), i = this.eval(e.i, s)
        if (e === this.watch) this.seen.push([v, i])
        return this.weigh(this.index(v, i))
      }
      case 'call': {
        const fn = this.callee(e, s), args: Args = [], kw: Kw = new Map()
        for (const x of e.args) if (x.k === 'star') args.push(...this.each(this.eval(x.x, s))); else args.push(this.eval(x, s))
        for (const [name, x] of e.kw) kw.set(name, this.eval(x, s))
        if (e === this.watch) this.seen.push([fn, ...args])
        this.tick()
        const now = this.now, v = this.weigh(this.call(fn, args, kw))
        this.now = now
        return v
      }
      default: return this.ownExpr(e, s)
    }
  }

  assign(t: Expr, v: Value, s: Scope): void {
    switch (t.k) {
      case 'name': this.write(t.id, v, s); return
      case 'attr': this.setAttr(this.eval(t.x, s), t.name, v); return
      case 'sub': this.setIndex(this.eval(t.x, s), this.eval(t.i, s), v); return
      case 'items': {
        const xs = [...this.each(v)]
        if (xs.length !== t.xs.length) this.raise('ValueError', xs.length > t.xs.length ? `too many values to unpack (expected ${t.xs.length}, got ${xs.length})` : `not enough values to unpack (expected ${t.xs.length}, got ${xs.length})`)
        t.xs.forEach((x, i) => this.assign(x, xs[i]!, s))
        return
      }
      default: throw new Beyond('saving into ' + t.k)
    }
  }

  /** x += y, touching the place once. `see` hears what was there, what was added and, when it worked, the result. */
  change(t: Expr, op: string, x: Expr, s: Scope, see?: (parts: Value[]) => void): Value {
    let read: () => Value, write: (v: Value) => void
    if (t.k === 'name') {
      read = () => this.read(t.id, s)
      write = v => this.write(t.id, v, s)
    } else if (t.k === 'attr') {
      const o = this.eval(t.x, s)
      read = () => this.attr(o, t.name)
      write = v => this.setAttr(o, t.name, v)
    } else if (t.k === 'sub') {
      const o = this.eval(t.x, s), i = this.eval(t.i, s)
      read = () => this.index(o, i)
      write = v => this.setIndex(o, i, v)
    } else throw new Beyond('changing ' + t.k)
    const parts = [read(), this.eval(x, s)] as [Value, Value]
    see?.(parts)
    const v = this.weigh(this.inPlace(op, ...parts))
    ;(parts as Value[]).push(v)
    write(v)
    return v
  }
  /** += on a Python list grows the same list; everything else makes a new value */
  protected inPlace(op: string, a: Value, b: Value): Value { return this.binary(op, a, b) }

  /** Run a function body in its own scope. */
  protected body(fn: Fn, s: Scope): Value {
    if (!Array.isArray(fn.body)) return this.eval(fn.body, s)
    if (this.depth > DEEPEST) this.raise(this.tooDeep, 'maximum recursion depth exceeded')
    const { now, frame } = this
    this.depth++
    this.frame = ++this.frames
    try {
      return this.block(fn.body, s) === 'return' ? this.back : null
    } finally {
      this.depth--
      this.frame = frame
      if (now) this.now = now
    }
  }
}
