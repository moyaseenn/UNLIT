/**
 * Adds calls to the classes javac made, before TeaVM turns them into WebAssembly.
 *
 * Two things need it.
 *
 * 1. TeaVM's fast output has none of the checks a Java machine makes. A null, an
 *    index past the end or a wrong cast would stop the program where no `catch`
 *    can see it. So every such place gets a call that looks first and throws the
 *    real exception, worded as a JDK words it.
 * 2. The stage shows Glim walking the player's lines. So every line, call, value,
 *    condition and return reports itself.
 *
 * Working on class files and not on the source is what keeps this honest: the
 * player's source goes to javac untouched, nothing that is added can fail to
 * compile, and the only thing it can do is call out. The same classes serve a run
 * that is judged and a run that is watched; unlit.Rt.on tells them apart.
 *
 * lib/unlit/Rt.java holds the methods that are called. source.ts says which method
 * and which condition stand on which line.
 */
import {
  ACC, Asm, branches, ends, kindOf, Label, OP, readClass, readCode, Reader, readSwitch, setCode, signature, sizeAt, spoken, width, writeClass,
  type ClassFile, type Code, type Handler, type Member, type Pool, type Ref,
} from './classfile.ts'
import type { Body, Test } from './source.ts'

const RT = 'unlit/Rt'

/** A place in the program that can report itself. Its number is its index in Woven.sites. */
export interface Site {
  /** line in the player's code, 0 for the lines around it */
  line: number
  /** the method it is in */
  method: Method
  /** the names that exist when this place is reached */
  scope: string[]
}

export interface Method {
  /** 'main', 'Lamp' for a constructor, 'lambda' */
  name: string
  /** the class as Java names it, 'Solution$Lamp' */
  cls: string
  /** the line its name stands on in the player's code, 0 when it is not theirs */
  line: number
  kind: 'method' | 'new' | 'lambda' | 'static'
}

export interface Woven {
  /** path -> class file, for TeaVM */
  classes: Map<string, Uint8Array>
  /** sites[0] is nowhere */
  sites: Site[]
  /** names of variables; a number in an event is an index in here */
  names: string[]
}

export interface Place {
  /** the player's line for a line of the compiled file, 0 when it is not theirs */
  line: (compiled: number) => number
  /** true for a line of the compiled file that holds nothing but closing brackets */
  closes: (compiled: number) => boolean
  bodies: Body[]
  /** report what is read from System.in */
  asks: boolean
}

/** One value on the operand stack: enough to know when a check is needless and how to word it when it fails. */
interface Cell {
  d: string
  /** how the source names the value, '' when it cannot be said shortly */
  say: string
  /** `say` is a method: "the return value of" */
  call: boolean
  /** cannot be null */
  sure: boolean
  /** a variable javac made up for itself, as in a for-each over an array */
  temp: boolean
  /** an object whose constructor has not run yet; `this` at the start of one */
  raw: boolean
  /** the text itself, when it stands in the source */
  text: string | null
}

const cell = (d: string, more: Partial<Cell> = {}): Cell => ({ d, say: '', call: false, sure: false, temp: false, raw: false, text: null, ...more })
/** the second place of a long or double */
const PAD = cell('')

const short = (name: string): string => name.replace(/\//g, '.').replace(/^java\.lang\.(?=(Object|String)$)/, '')
const method = (r: Ref): string => `${short(r.owner)}.${r.name}(${signature(r.desc).args.map(a => spoken(a).replace(/^java\.lang\.(?=(Object|String)\b)/, '')).join(', ')})`
const inner = (owner: Cell | undefined, name: string): string => (owner?.say ? `${owner.say}.${name}` : name)

/** Library calls that never hand back null, so what comes next needs no check. */
function neverNull(r: Ref): boolean {
  const back = signature(r.desc).result
  if (r.owner === 'java/lang/String' || r.owner === 'java/lang/StringBuilder') return true
  if (r.name === 'valueOf' && r.owner.startsWith('java/lang/')) return true
  if (r.owner.startsWith('java/util/stream/')) return back.startsWith('Ljava/util/')
  if (r.owner.startsWith('java/util/')) return ['of', 'asList', 'iterator', 'entrySet', 'keySet', 'values', 'stream', 'requireNonNull', 'entry', 'copyOf'].includes(r.name) || r.owner === 'java/util/Comparator'
  return r.name === 'toString' && r.owner.startsWith('java/')
}

const ARRAY_OF = ['I', 'J', 'F', 'D', 'Ljava/lang/Object;', 'B', 'C', 'S']
const ARRAY_WORD = ['int', 'long', 'float', 'double', 'object', 'byte/boolean', 'char', 'short']

/** How much room one place of an array takes, in the order of newarray: boolean, char, float, double, byte, short, int, long. */
const BYTES = [1, 2, 4, 8, 1, 2, 4, 8]

/** 0 or null, in the order of kindOf: int, long, float, double, object. */
const ZERO = [OP.iconst_0, OP.lconst_0, OP.fconst_0, OP.dconst_0, OP.aconst_null]

/** Methods of a stream that hand the same stream back, or none. */
const HARMLESS = ['parallel', 'sequential', 'unordered', 'onClose', 'close', 'isParallel']

/** What a regular expression stands for when it is nothing but plain letters, null when it is more. */
function plainly(regex: string): string | null {
  let out = ''
  for (let i = 0; i < regex.length; i++) {
    let c = regex[i] ?? ''
    if ('.[](){}*+?^$|'.includes(c)) return null
    if (c === '\\') {
      c = regex[++i] ?? ''
      if (!c || /\w/.test(c)) return null
    }
    out += c
  }
  return out
}

/** a type as the overloads of Rt name it */
const generic = (d: string): string => (kindOf(d) === 4 ? 'Ljava/lang/Object;' : d === 'B' || d === 'S' ? 'I' : d)

class Weaver {
  readonly out: Woven = { classes: new Map(), sites: [], names: [] }
  private readonly nameIds = new Map<string, number>()
  private readonly mine: Set<string>
  private readonly place: Place

  constructor(place: Place, mine: Set<string>) {
    this.place = place
    this.mine = mine
    this.out.sites.push({ line: 0, method: NOBODY, scope: [] })
  }

  private nameId(name: string): number {
    let id = this.nameIds.get(name)
    if (id === undefined) {
      id = this.out.names.length
      this.out.names.push(name)
      this.nameIds.set(name, id)
    }
    return id
  }
  private site(line: number, m: Method, scope: string[]): number {
    this.out.sites.push({ line, method: m, scope })
    return this.out.sites.length - 1
  }

  class(c: ClassFile): Uint8Array {
    const enums = (c.access & ACC.enum) !== 0
    for (const m of c.methods) {
      const code = readCode(m, c.pool)
      // In a lambda javac names its own variables too: arr$, len$ and i$ for a for-each.
      if (code) this.method(c, m, { ...code, locals: code.locals.filter(l => !l.name.includes('$')) })
      if (c.parent === 'java/lang/Record' && m.name === 'hashCode' && code?.bytes.includes(OP.invokedynamic)) this.recordHash(c, m)
    }
    if (!(c.access & ACC.interface) && !enums) this.peek(c)
    return writeClass(c)
  }

  /** public void unlit$peek() { Look.field("level", this.level); … } */
  private peek(c: ClassFile): void {
    const asm = new Asm(c.pool)
    if (this.mine.has(c.parent)) {
      asm.op(OP.aload_0, OP.invokespecial)
      asm.out.u2(c.pool.addMethod(c.parent, 'unlit$peek', '()V'))
    }
    for (const f of c.fields) {
      if (f.access & (ACC.static | ACC.synthetic)) continue
      asm.text(f.name)
      asm.op(OP.aload_0, OP.getfield)
      asm.out.u2(c.pool.addField(c.name, f.name, f.desc))
      asm.static_('unlit/Look', 'field', `(Ljava/lang/String;${generic(f.desc)})V`)
    }
    asm.op(OP.return)
    const m: Member = { access: 1, name: 'unlit$peek', desc: '()V', attrs: [] }
    setCode(m, c.pool, { maxStack: 4, maxLocals: 1, bytes: asm.done(), handlers: [], lines: [] })
    c.methods.push(m)
    c.interfaces.push('unlit/Peek')
  }

  /** The hashCode javac writes for a record: a JDK starts from 0, TeaVM from 1. It decides the order of a HashSet. */
  private recordHash(c: ClassFile, m: Member): void {
    const asm = new Asm(c.pool)
    asm.int(0)
    for (const f of c.fields) {
      if (f.access & ACC.static) continue
      asm.int(31)
      asm.op(0x68, OP.aload_0, OP.getfield) // imul
      asm.out.u2(c.pool.addField(c.name, f.name, f.desc))
      asm.static_(RT, 'hash', `(${generic(f.desc)})I`)
      asm.op(OP.iadd)
    }
    asm.op(OP.ireturn)
    setCode(m, c.pool, { maxStack: 4, maxLocals: 1, bytes: asm.done(), handlers: [], lines: [] })
  }

  /** What the source calls this method, or null when it is javac's own work. */
  private who(c: ClassFile, m: Member, code: Code): Who | null {
    if (m.access & ACC.bridge || m.name.startsWith('access$')) return null
    const own = code.lines.map(l => l.line)
    const from = Math.min(...own)
    const to = Math.max(...own)
    const smallest = (list: Body[]) => list.sort((a, b) => a.to - a.from - (b.to - b.from))
    if (m.name.startsWith('lambda$')) {
      const around = smallest(this.place.bodies.filter(s => s.kind === 'lambda' && s.from <= from && s.to >= to))
      const [first, second] = around
      // Two lambdas on the same lines cannot be told apart, so neither gets its conditions.
      const alone = first && !(second && second.from === first.from && second.to === first.to)
      return { name: 'lambda', cls: c.name, line: this.place.line(from), kind: 'lambda', end: 0, tests: alone ? first.tests : [] }
    }
    if (m.access & ACC.synthetic) return null
    if (m.name === '<clinit>') {
      const tests = this.place.bodies.filter(s => s.kind === 'static' && s.from <= to && s.to >= from).flatMap(s => s.tests)
      return { name: 'static', cls: c.name, line: this.place.line(from), kind: 'static', end: 0, tests }
    }
    const kind = m.name === '<init>' ? 'new' : 'method'
    const name = kind === 'new' ? c.name.slice(c.name.lastIndexOf('$') + 1).replace(/^\d+/, '') : m.name
    const args = signature(m.desc).args.length - (kind === 'new' ? this.hidden(m, code) : 0)
    // A constructor starts with the field initializers, which stand outside of it, but it ends in itself.
    const last = code.lines.at(-1)?.line ?? 0
    const here = smallest(this.place.bodies.filter(s => s.kind === kind && s.name === name && s.args === args && s.from <= last && s.to >= last))[0]
    if (here) return { name, cls: c.name, line: this.place.line(here.line), kind, end: here.from === here.to ? 0 : here.to, tests: here.tests }
    // A class without a constructor still runs its field initializers, on their own lines.
    if (kind === 'new' && from !== to) return { name, cls: c.name, line: this.place.line(from), kind, end: 0, tests: [] }
    return null
  }

  /** Arguments javac adds to a constructor: the outer object, captured variables, an enum's name and number. */
  private hidden(m: Member, code: Code): number {
    const first = code.locals.filter(l => l.from === 0 && l.name !== 'this').length
    return Math.max(0, signature(m.desc).args.length - first)
  }

  private method(c: ClassFile, m: Member, code: Code): void {
    const pool = c.pool
    const b = code.bytes
    const who = this.who(c, m, code)
    const asm = new Asm(pool)
    const labels = new Map<number, Label>()
    const label = (pc: number): Label => {
      let l = labels.get(pc)
      if (!l) labels.set(pc, (l = new Label()))
      return l
    }
    const entries = new Map(code.lines.map(l => [l.pc, l.line]))
    const governing = (pc: number) => code.lines.findLast(l => l.pc <= pc)
    const scope = (pc: number) => code.locals.filter(l => l.from <= pc && pc < l.to).map(l => l.name)
    const here = (pc: number, line = governing(pc)?.line ?? 0) => this.site(this.place.line(line), who ?? { name: m.name, cls: c.name, line: 0, kind: 'method' }, scope(pc))
    /** scratch variables, above the ones javac uses */
    let spare = code.maxLocals
    const isStatic = (m.access & ACC.static) !== 0
    const { args, result } = signature(m.desc)

    const report = (what: 'arg' | 'set', d: string, slot: number, name: string) => {
      asm.local(false, kindOf(d), slot)
      asm.int(this.nameId(name))
      asm.static_(RT, what, `(${generic(d)}I)V`)
    }

    // ---- first look: jumps, and what they decide

    const jumps: Jump[] = []
    for (let pc = 0; pc < b.length; pc += sizeAt(b, pc)) {
      const op = b[pc] ?? 0
      if (branches(op) || op === OP.goto) jumps.push({ pc, op, to: pc + new Reader(b, pc + 1).s2() })
      if (op === OP.goto_w || op === OP.jsr || op === OP.jsr_w || op === OP.ret) throw new Error('instruction not known here')
    }
    const deciding = who ? this.tests(who.tests, code, jumps) : new Map<number, Verdict>()
    /** what goes to the end of the method, out of the way of the code and of every `try` in it */
    const afterwards: (() => void)[] = []
    /**
     * Stands at the start of every loop of a method that owes a value. When a loop has no way
     * out (`while (true)` without a return), TeaVM forgets to say that the end of the method
     * is never reached, and no browser accepts the program. So there is a way out: when fewer
     * calls than none are open, which cannot be.
     */
    const wayOut = () => {
      const out = new Label()
      asm.getstatic(RT, 'depth', 'I')
      asm.jump(OP.iflt, out)
      afterwards.push(() => {
        asm.bind(out)
        asm.op(ZERO[kindOf(result)] ?? OP.aconst_null, OP.ireturn + kindOf(result))
      })
    }

    // ---- the way in

    let saved = -1
    if (who) {
      const site = here(0, 0)
      this.out.sites[site]!.line = who.line
      asm.int(site)
      asm.static_(RT, 'enter', '(I)I')
      if (code.handlers.length) {
        saved = spare++
        asm.local(true, 0, saved)
      } else asm.op(OP.pop)
      const skip = new Label()
      asm.getstatic(RT, 'on', 'Z')
      asm.jump(OP.ifeq, skip)
      let slot = isStatic ? 0 : 1
      // `this` has no fields worth showing before the parent's constructor has run.
      if (!isStatic && who.kind !== 'new') report('arg', 'Ljava/lang/Object;', 0, 'this')
      for (const d of args) {
        const name = code.locals.find(l => l.slot === slot && l.from === 0)?.name
        if (name) report('arg', d, slot, name)
        slot += width(d)
      }
      asm.int(site)
      asm.static_(RT, 'called', '(I)V')
      asm.bind(skip)
    }

    // ---- every instruction, in order

    const into = new Map<number, Cell[]>()
    const bring = (to: number, stack: Cell[]) => {
      const old = into.get(to)
      if (!old) into.set(to, [...stack])
      else into.set(to, old.map((x, i) => merge(x, stack[i] ?? x)))
    }
    for (const h of code.handlers) into.set(h.at, [cell(h.type ? `L${pool.name(h.type)};` : 'Ljava/lang/Throwable;', { sure: true })])
    const temps = new Map<number, Cell>()
    let stack: Cell[] | null = []

    for (let pc = 0; pc < b.length; ) {
      const op = b[pc] ?? 0
      const size = sizeAt(b, pc)
      const next = pc + size
      const r = new Reader(b, pc + 1)
      const brought = into.get(pc)
      if (brought) {
        // What the jumps bring and what falls through must agree.
        stack = stack ? stack.map((x, i) => merge(x, brought[i] ?? x)) : brought
      }
      const s: Cell[] = stack ?? []
      asm.bind(label(pc))
      if (result !== 'V' && jumps.some(j => j.to === pc && j.pc >= pc)) wayOut()
      if (saved >= 0 && code.handlers.some(h => h.at === pc)) {
        asm.local(false, 0, saved)
        asm.static_(RT, 'back', '(I)V')
      }
      const line = entries.get(pc)
      if (line !== undefined && who) {
        const mine = this.place.line(line)
        // The closing brace of a loop or method, and the unwritten super() of a constructor, are not steps.
        const quietly = this.place.closes(line) || (op === OP.return && line === who.end) || (pc === 0 && who.kind === 'new' && who.end > 0 && mine === who.line)
        if (!quietly) {
          asm.int(here(pc, line))
          asm.static_(RT, mine ? 'line' : 'quiet', '(I)V')
        }
      }

      // ---- what the instruction needs to be true

      /** set when a call to our own code takes the place of the instruction */
      let replaced = false
      const top = (n: number): Cell => s[s.length - n] ?? PAD
      const notNull = (who: Cell, what: string) => {
        asm.text(what + because(who))
        asm.static_(RT, 'nn', '(Ljava/lang/Object;Ljava/lang/String;)V')
        who.sure = true
      }
      /**
       * Makes sure of the array on top of the stack. TeaVM looks inside an array as early as it
       * can, right where the value comes from, and takes no notice of a check that stands
       * further down. So after this the array is a new value: the old one, or none at all.
       */
      const sureArray = (array: Cell, type: string, what: string) => {
        const there = new Label()
        asm.op(OP.dup)
        asm.jump(OP.ifnonnull, there)
        asm.op(OP.pop)
        asm.text(what + because(array))
        asm.static_(RT, 'missing', '(Ljava/lang/String;)Ljava/lang/Object;')
        asm.cast(type)
        asm.bind(there)
      }
      /** An array and an index on top of the stack, to be looked at before one place of it is used. */
      const placeInArray = (array: Cell, n: number, doing: string) => {
        asm.op(OP.swap)
        if (!array.sure) sureArray(array, array.d.startsWith('[') ? array.d : `[${ARRAY_OF[n]}`, `Cannot ${doing} ${ARRAY_WORD[n]} array`)
        asm.op(OP.dup_x1, OP.arraylength)
        asm.static_(RT, 'within', '(II)I')
      }
      const stored = storeAt(b, pc)
      const isNamed = stored && code.locals.some(l => l.slot === stored.slot && l.from <= next && next < l.to)
      if (op >= OP.iaload && op <= OP.saload) {
        const [array, index] = [top(2), top(1)]
        // javac's own for-each over an array counts from 0 to its length.
        if (!(array.temp && index.temp)) placeInArray(array, op - OP.iaload, 'load from')
      } else if (op >= OP.iastore && op <= OP.sastore) {
        const n = op - OP.iastore
        const wide = n === 1 || n === 3
        asm.op(wide ? OP.dup2_x2 : OP.dup_x2, wide ? OP.pop2 : OP.pop)
        placeInArray(top(wide ? 4 : 3), n, 'store to')
        asm.op(wide ? OP.dup2_x2 : OP.dup2_x1, OP.pop2)
      } else if (op === OP.arraylength || (stored && !isNamed && top(1).d.startsWith('['))) {
        // A for-each keeps its array in a variable of javac's own, and reads the length from there.
        const array = top(1)
        if (!array.sure) sureArray(array, array.d.startsWith('[') ? array.d : '[Ljava/lang/Object;', 'Cannot read the array length')
        array.sure = true
      } else if (op === OP.athrow || op === OP.monitorenter) {
        if (!top(1).sure) {
          asm.op(OP.dup)
          notNull(top(1), op === OP.athrow ? 'Cannot throw exception' : 'Cannot enter synchronized block')
        }
      } else if (op === OP.getfield) {
        if (!top(1).sure) {
          asm.op(OP.dup)
          notNull(top(1), `Cannot read field "${pool.ref(r.u2()).name}"`)
        }
      } else if (op === OP.putfield) {
        const f = pool.ref(r.u2())
        const w = width(f.desc)
        if (!top(1 + w).sure) {
          if (w === 1) asm.op(OP.dup2, OP.pop)
          else asm.op(OP.dup2_x1, OP.pop2, OP.dup_x2)
          notNull(top(1 + w), `Cannot assign field "${f.name}"`)
        }
      } else if (op === OP.putstatic) {
        const f = pool.ref(r.u2())
        if (who && this.mine.has(f.owner) && !f.name.includes('$')) {
          asm.op(width(f.desc) === 2 ? OP.dup2 : OP.dup)
          asm.int(this.nameId(f.name))
          asm.static_(RT, 'share', `(${generic(f.desc)}I)V`)
        }
      } else if (op === OP.invokevirtual || op === OP.invokeinterface || op === OP.invokespecial) {
        const f = pool.ref(r.u2())
        const given = signature(f.desc).args
        const words = given.reduce((n, d) => n + width(d), 0)
        const target = top(words + 1)
        /** Puts the object on top and lets `look` take it. Java works out every argument first, so they step aside. */
        const withTarget = (look: () => void) => {
          if (words < 3) {
            if (words === 0) asm.op(OP.dup)
            else if (words === 1) asm.op(OP.dup2, OP.pop)
            else asm.op(OP.dup2_x1, OP.pop2, OP.dup_x2)
            return look()
          }
          const at: [number, number][] = given.map(d => {
            const slot = spare
            spare += width(d)
            return [kindOf(d), slot]
          })
          for (const [kind, slot] of [...at].reverse()) asm.local(true, kind, slot)
          asm.op(OP.dup)
          look()
          for (const [kind, slot] of at) asm.local(false, kind, slot)
        }
        if (f.name !== '<init>' && !target.sure) withTarget(() => notNull(target, `Cannot invoke "${method(f)}"`))
        // Only a stream that has a name can be used a second time.
        if (/^java\/util\/stream\/\w*Stream$/.test(f.owner) && !target.call && !HARMLESS.includes(f.name)) withTarget(() => asm.static_(RT, 'once', '(Ljava/lang/Object;)V'))
        if (f.owner === 'java/lang/String' && f.name === 'split') replaced = split(asm, given.length === 2, top(given.length).text)
      } else if (op === OP.checkcast) {
        const ix = r.u2()
        const to = pool.name(ix)
        const d = to.startsWith('[') ? to : `L${to};`
        if (top(1).d !== d && top(1).say !== 'null') {
          asm.op(OP.dup, OP.dup)
          asm.instanceOf(ix)
          asm.text(to.replace(/\//g, '.'))
          asm.static_(RT, 'cast', '(Ljava/lang/Object;ZLjava/lang/String;)V')
        }
      } else if (op === OP.newarray || op === OP.anewarray) {
        asm.op(OP.dup)
        asm.int(op === OP.newarray ? (BYTES[(b[pc + 1] ?? 0) - 4] ?? 4) : 4)
        asm.static_(RT, 'room', '(II)V')
      } else if (op === OP.multianewarray && (b[pc + 3] ?? 0) <= 3) {
        const lengths = Array.from({ length: b[pc + 3] ?? 0 }, () => spare++)
        const load = () => lengths.forEach(slot => asm.local(false, 0, slot))
        for (const slot of [...lengths].reverse()) asm.local(true, 0, slot)
        load()
        if (lengths.length === 2) asm.int(1)
        load()
        asm.int(width(pool.name(r.u2()).slice(lengths.length)) * 4)
        asm.static_(RT, 'room', '(IIII)V')
      } else if (op === 0x76 || op === 0x77) {
        // TeaVM takes the number from 0, which makes 0.0 of -0.0.
        asm.static_(RT, 'negative', op === 0x76 ? '(F)F' : '(D)D')
        replaced = true
      } else if (op === 0x72 || op === 0x73) {
        asm.static_(RT, 'rem', op === 0x72 ? '(FF)F' : '(DD)D')
        replaced = true
      } else if (op >= OP.ireturn && op <= OP.return && who) {
        if (op === OP.return) asm.static_(RT, 'leave', '()V')
        else {
          asm.op(width(result) === 2 ? OP.dup2 : OP.dup)
          asm.static_(RT, 'leave', `(${generic(result)})V`)
        }
      }

      if (stored && code.handlers.some(h => h.from <= pc && pc < h.to)) {
        const named = code.locals.find(l => l.slot === stored.slot && l.from <= next && next < l.to)
        replaced = keep(asm, stored, named?.desc ?? top(1).d)
      }

      // ---- the instruction itself

      if (branches(op) || op === OP.goto) {
        const to = pc + new Reader(b, pc + 1).s2()
        const verdict = deciding.get(pc)
        const lap = who && to <= pc ? this.lap(entries, governing, pc, to) : null
        const report = verdict
          ? (yes: boolean) => {
              asm.int(verdict.site)
              asm.int(yes ? 1 : 0)
              asm.static_(RT, 'test', '(IZ)V')
            }
          : null
        const around = () => {
          if (lap === null) return
          const mine = this.place.line(lap)
          if (mine) asm.int(here(to, lap))
          asm.static_(RT, mine ? 'line' : 'beat', mine ? '(I)V' : '()V')
        }
        if (op === OP.goto) {
          around()
          asm.jump(op, label(to))
        } else if (report || lap !== null) {
          const detour = new Label()
          asm.jump(op, detour)
          afterwards.push(() => {
            asm.bind(detour)
            if (verdict && verdict.taken !== null) report?.(verdict.taken)
            around()
            asm.jump(OP.goto, label(to))
          })
          if (verdict?.last) report?.(!verdict.taken)
        } else asm.jump(op, label(to))
      } else if (op === OP.tableswitch || op === OP.lookupswitch) {
        const ways = readSwitch(b, pc)
        if (ways.to.some(to => to !== ways.other)) asm.switch(ways, label)
        else {
          // With only a default, TeaVM forgets to work out what the switch looks at.
          asm.op(OP.pop)
          asm.jump(OP.goto, label(ways.other))
        }
      } else if (!replaced) asm.op(...b.subarray(pc, next))

      // ---- what it leaves behind

      if (stored && who) {
        const v = code.locals.find(l => l.slot === stored.slot && l.from <= next && next < l.to)
        if (v) report('set', v.desc, stored.slot, v.name)
      }
      if (op === OP.invokespecial && who?.kind === 'new' && pool.ref(new Reader(b, pc + 1).u2()).name === '<init>') {
        const f = pool.ref(new Reader(b, pc + 1).u2())
        if (top(signature(f.desc).args.reduce((n, d) => n + width(d), 0) + 1).raw) report('set', 'Ljava/lang/Object;', 0, 'this')
      }
      if (this.place.asks && (op === OP.invokevirtual || op === OP.invokeinterface)) {
        const f = pool.ref(new Reader(b, pc + 1).u2())
        const back = signature(f.desc).result
        const reads = (f.owner === 'java/util/Scanner' && f.name.startsWith('next')) || (f.owner === 'java/io/BufferedReader' && f.name === 'readLine')
        if (reads && ['I', 'D', 'Ljava/lang/String;'].includes(back)) {
          asm.op(back === 'D' ? OP.dup2 : OP.dup)
          asm.static_(RT, 'ask', `(${generic(back)})V`)
        }
      }

      stack = effect(b, pc, pool, s, temps, slot => code.locals.find(l => l.slot === slot && l.from <= pc && pc < l.to), isStatic, m.name === '<init>')
      if (branches(op) || op === OP.goto) bring(pc + new Reader(b, pc + 1).s2(), stack)
      if (op === OP.tableswitch || op === OP.lookupswitch) {
        const sw = readSwitch(b, pc)
        for (const t of [sw.other, ...sw.to]) bring(t, stack)
      }
      if (ends(op)) stack = null
      pc = next
    }
    asm.bind(label(b.length))
    for (const more of afterwards) more()

    const bytes = asm.done()
    const handlers: Handler[] = code.handlers
      .map(h => ({ from: label(h.from).at, to: label(h.to).at, at: label(h.at).at, type: h.type }))
      .filter(h => h.from < h.to)
    setCode(m, pool, {
      maxStack: code.maxStack + 8,
      maxLocals: spare + 2,
      bytes,
      handlers,
      lines: code.lines.map(l => ({ pc: label(l.pc).at, line: l.line })),
    })
  }

  /**
   * The line to report when a jump goes back to the start of a loop, or null when some
   * line is reported anyway. `while (i < 3) i++;` on one line has no line entry inside
   * the loop, so without this its laps would be invisible, and endless ones unstoppable.
   */
  private lap(entries: Map<number, number>, governing: (pc: number) => { pc: number; line: number } | undefined, pc: number, to: number): number | null {
    if (entries.has(to)) return null
    const now = governing(pc)
    const head = governing(to)
    if (!head) return 0
    return now && now.pc > to && now.line === head.line ? null : head.line
  }

  /**
   * Which jumps decide an if, while, for or do. source.ts foretells the jumps of every
   * condition in the order javac makes them. Anything else on the same lines that jumps
   * too (`x ? y : z`, a for-each) makes the count come out wrong, and then nothing is
   * reported: no verdict beats a false one.
   */
  private tests(tests: Test[], code: Code, jumps: Jump[]): Map<number, Verdict> {
    const found = new Map<number, Verdict>()
    const asked = jumps.filter(j => branches(j.op)).map(j => ({ ...j, line: code.lines.findLast(l => l.pc <= j.pc)?.line ?? 0 }))
    const groups: Test[][] = []
    let end = -1
    for (const t of tests) {
      const group = groups.at(-1)
      if (group && t.from <= end) group.push(t)
      else groups.push([t])
      end = Math.max(end, t.to)
    }
    for (const group of groups) {
      const from = Math.min(...group.map(t => t.from))
      const to = Math.max(...group.map(t => t.to))
      const parts = asked.filter(j => j.line >= from && j.line <= to)
      if (parts.length !== group.reduce((n, t) => n + t.takes.length, 0)) continue
      let at = 0
      const plan = group.map(t => ({ t, own: parts.slice(at, (at += t.takes.length)) }))
      if (!plan.every(({ t, own }) => agrees(t, own))) continue
      for (const { t, own } of plan) {
        const line = this.place.line(t.from)
        if (!line) continue
        const site = this.site(line, NOBODY, [])
        own.forEach((j, i) => found.set(j.pc, { site, last: i === own.length - 1, taken: t.takes[i] ?? null }))
      }
    }
    return found
  }
}

/**
 * Changes a variable so that a `catch` can rely on it. TeaVM follows values, not variables: of
 * `last = i` in a loop nothing is left but "last is i", from the start of the lap on, and a catch
 * would find the value of the lap before. What comes back from a call is new, and new right here.
 * `desc` is the type of an object. False when that is not known, and nothing has been done.
 */
function keep(asm: Asm, to: Store, desc: string): boolean {
  if (to.kind === 4 && !desc) return false
  if (to.by !== null) {
    asm.local(false, 0, to.slot)
    asm.int(to.by)
    asm.op(OP.iadd)
  }
  const type = ['I', 'J', 'F', 'D', 'Ljava/lang/Object;'][to.kind] ?? 'I'
  asm.static_(RT, 'keep', `(${type})${type}`)
  if (to.kind === 4) asm.cast(desc.startsWith('[') ? desc : desc.slice(1, -1))
  asm.local(true, to.kind, to.slot)
  return true
}

/** Sends "a,b".split(",") to unlit.Text, when the text is given and simple enough. */
function split(asm: Asm, limited: boolean, regex: string | null): boolean {
  const blanks = regex === '\\s+'
  const text = regex === null ? null : plainly(regex)
  if (!blanks && text === null) return false
  if (limited) asm.op(OP.swap)
  asm.op(OP.pop)
  if (!blanks) {
    asm.text(text ?? '')
    if (limited) asm.op(OP.swap)
  }
  if (!limited) asm.int(0)
  asm.static_('unlit/Text', blanks ? 'words' : 'split', `(Ljava/lang/String;${blanks ? '' : 'Ljava/lang/String;'}I)[Ljava/lang/String;`)
  return true
}

const NOBODY: Method = { name: '', cls: '', line: 0, kind: 'method' }

interface Who extends Method {
  /** the line of the closing brace, 0 when it is all on one line */
  end: number
  tests: Test[]
}

interface Jump {
  pc: number
  op: number
  to: number
}

interface Verdict {
  site: number
  /** the jump after which the answer is known either way */
  last: boolean
  /** the answer when it jumps, null when the condition goes on */
  taken: boolean | null
}

/** Jumps that settle a condition the same way must go to the same place, and nothing else may go there. */
function agrees(t: Test, own: Jump[]): boolean {
  const last = own.at(-1)
  if (!last) return false
  const ending = t.takes.at(-1)
  return own.every((j, i) => t.takes[i] !== ending || j.to === last.to)
}

function because(c: Cell): string {
  if (!c.say) return ''
  return c.call ? ` because the return value of "${c.say}" is null` : ` because "${c.say}" is null`
}

function merge(a: Cell, b: Cell): Cell {
  if (a === b) return a
  return cell(a.d === b.d ? a.d : '', { ...(a.say === b.say && a.call === b.call ? { say: a.say, call: a.call } : {}), sure: a.sure && b.sure, temp: a.temp && b.temp, raw: a.raw && b.raw, text: a.text === b.text ? a.text : null })
}

interface Store {
  slot: number
  /** as in Asm.local */
  kind: number
  /** what i++ and i += 5 add, null when the new value is on the stack */
  by: number | null
}

/** The local variable an instruction changes, if it changes one. */
function storeAt(b: Uint8Array, pc: number): Store | null {
  const op = b[pc] ?? 0
  const r = new Reader(b, pc + 1)
  if (op >= OP.istore && op <= OP.astore) return { slot: r.u1(), kind: op - OP.istore, by: null }
  if (op === OP.iinc) return { slot: r.u1(), kind: 0, by: (r.u1() << 24) >> 24 }
  if (op >= OP.istore_0 && op <= OP.astore_3) return { slot: (op - OP.istore_0) & 3, kind: (op - OP.istore_0) >> 2, by: null }
  if (op !== OP.wide) return null
  const real = r.u1()
  if (real >= OP.istore && real <= OP.astore) return { slot: r.u2(), kind: real - OP.istore, by: null }
  return real === OP.iinc ? { slot: r.u2(), kind: 0, by: r.s2() } : null
}

const TYPES = ['I', 'J', 'F', 'D'] as const
/** i2l to i2s: how many places they take and what they make */
const CONVERT: [number, string][] = [[1, 'J'], [1, 'F'], [1, 'D'], [2, 'I'], [2, 'F'], [2, 'D'], [1, 'I'], [1, 'J'], [1, 'D'], [2, 'I'], [2, 'J'], [2, 'F'], [1, 'I'], [1, 'I'], [1, 'I']]
const PRIMITIVE_ARRAY: Record<number, string> = { 4: '[Z', 5: '[C', 6: '[F', 7: '[D', 8: '[B', 9: '[S', 10: '[I', 11: '[J' }

/** What an instruction does to the stack: chapter 6 of the specification, seen from far away. */
function effect(b: Uint8Array, pc: number, pool: Pool, before: Cell[], temps: Map<number, Cell>, named: (slot: number) => { name: string; desc: string } | undefined, isStatic: boolean, isInit: boolean): Cell[] {
  const op = b[pc] ?? 0
  const r = new Reader(b, pc + 1)
  const s = [...before]
  const push = (c: Cell) => {
    s.push(c)
    if (width(c.d) === 2) s.push(PAD)
  }
  const pop = (n: number) => {
    s.length = Math.max(0, s.length - n)
  }
  const top = (n: number): Cell => s[s.length - n] ?? PAD
  const load = (kind: number, slot: number) => {
    const v = named(slot)
    if (slot === 0 && !isStatic && kind === 4) return push(cell(v?.desc ?? '', { say: 'this', sure: true, raw: isInit }))
    if (v) return push(cell(v.desc, { say: v.name }))
    push(temps.get(slot) ?? cell(['I', 'J', 'F', 'D', 'Ljava/lang/Object;'][kind] ?? 'I'))
  }
  const store = (kind: number, slot: number) => {
    const w = kind === 1 || kind === 3 ? 2 : 1
    temps.set(slot, { ...top(w), temp: true })
    pop(w)
  }

  if (op === 0) return s
  if (op === OP.aconst_null) push(cell('', { say: 'null' }))
  else if (op <= 0x08) push(cell('I', { say: String(op - OP.iconst_0) }))
  else if (op <= 0x0a) push(cell('J'))
  else if (op <= 0x0d) push(cell('F'))
  else if (op <= 0x0f) push(cell('D'))
  else if (op === OP.bipush) push(cell('I', { say: String((r.u1() << 24) >> 24) }))
  else if (op === OP.sipush) push(cell('I', { say: String(r.s2()) }))
  else if (op === OP.ldc || op === OP.ldc_w || op === OP.ldc2_w) {
    const ix = op === OP.ldc ? r.u1() : r.u2()
    const tag = pool.tagAt(ix)
    if (tag === 3) push(cell('I', { say: String(pool.int(ix)) }))
    else push(cell(({ 4: 'F', 5: 'J', 6: 'D', 7: 'Ljava/lang/Class;', 8: 'Ljava/lang/String;' } as Record<number, string>)[tag] ?? '', { sure: true, text: tag === 8 ? pool.name(ix) : null }))
  } else if (op <= OP.aload) load(op - OP.iload, r.u1())
  else if (op < OP.iaload) load((op - OP.iload_0) >> 2, (op - OP.iload_0) & 3)
  else if (op <= OP.saload) {
    const [array, index] = [top(2), top(1)]
    const n = op - OP.iaload
    pop(2)
    const say = array.say && index.say ? `${array.say}[${index.say}]` : ''
    push(cell(n === 4 ? (array.d.startsWith('[') ? array.d.slice(1) : 'Ljava/lang/Object;') : (TYPES[n] ?? 'I'), { say }))
  } else if (op <= OP.astore) store(op - OP.istore, r.u1())
  else if (op <= OP.astore_3) store((op - OP.istore_0) >> 2, (op - OP.istore_0) & 3)
  else if (op <= OP.sastore) pop(op - OP.iastore === 1 || op - OP.iastore === 3 ? 4 : 3)
  else if (op === OP.pop) pop(1)
  else if (op === OP.pop2) pop(2)
  else if (op >= OP.dup && op <= OP.dup2_x2) {
    const wide = op >= OP.dup2 ? 2 : 1
    const under = (op - OP.dup) % 3
    const copy = s.slice(s.length - wide)
    s.splice(s.length - wide - under, 0, ...copy)
  } else if (op === OP.swap) {
    const [a, c] = [top(2), top(1)]
    pop(2)
    s.push(c, a)
  } else if (op <= 0x73) {
    const d = TYPES[(op - 0x60) % 4] ?? 'I'
    const [a, c] = [top(2 * width(d)), top(width(d))]
    pop(2 * width(d))
    const sign = '+-*'[(op - 0x60) >> 2]
    push(cell(d, { say: d === 'I' && sign && a.say && c.say ? `${a.say} ${sign} ${c.say}` : '' }))
  } else if (op <= 0x77) return s.with(-width(TYPES[op - 0x74] ?? 'I'), cell(TYPES[op - 0x74] ?? 'I'))
  else if (op <= 0x7d) {
    const long = op % 2 === 1
    pop(long ? 3 : 2)
    push(cell(long ? 'J' : 'I'))
  } else if (op <= 0x83) {
    const long = op % 2 === 1
    pop(long ? 4 : 2)
    push(cell(long ? 'J' : 'I'))
  } else if (op === OP.iinc) return s
  else if (op <= 0x93) {
    const [n, to] = CONVERT[op - 0x85] ?? [1, 'I']
    pop(n)
    push(cell(to))
  } else if (op <= 0x98) {
    pop(op === 0x95 || op === 0x96 ? 2 : 4)
    push(cell('I'))
  } else if (op <= 0x9e) pop(1)
  else if (op <= OP.if_acmpne) pop(2)
  else if (op === OP.goto || op === OP.return) return s
  else if (op === OP.tableswitch || op === OP.lookupswitch) pop(1)
  else if (op <= OP.areturn) return []
  else if (op === OP.getstatic) {
    const f = pool.ref(r.u2())
    push(cell(f.desc, { say: `${short(f.owner)}.${f.name}`, sure: f.owner === 'java/lang/System' || f.desc === `L${f.owner};` }))
  } else if (op === OP.putstatic) pop(width(pool.ref(r.u2()).desc))
  else if (op === OP.getfield) {
    const f = pool.ref(r.u2())
    const owner = top(1)
    pop(1)
    push(cell(f.desc, { say: inner(owner, f.name) }))
  } else if (op === OP.putfield) pop(width(pool.ref(r.u2()).desc) + 1)
  else if (op <= OP.invokedynamic) {
    const f = pool.ref(r.u2())
    const { args, result } = signature(f.desc)
    pop(args.reduce((n, d) => n + width(d), 0) + (op === OP.invokestatic || op === OP.invokedynamic ? 0 : 1))
    if (result !== 'V') push(cell(result, op === OP.invokedynamic ? { sure: true } : { say: method(f), call: true, sure: neverNull(f) }))
    // `new Lamp(3)` leaves the object that `dup` kept: from here on it is a real one.
    if (f.name === '<init>') for (let i = 0; i < s.length; i++) if (s[i]?.raw && s[i]?.d === `L${f.owner};`) s[i] = cell(`L${f.owner};`, { sure: true })
  } else if (op === OP.new) push(cell(`L${pool.name(r.u2())};`, { sure: true, raw: true }))
  else if (op === OP.newarray) {
    pop(1)
    push(cell(PRIMITIVE_ARRAY[r.u1()] ?? '[I', { sure: true }))
  } else if (op === OP.anewarray) {
    const of = pool.name(r.u2())
    pop(1)
    push(cell('[' + (of.startsWith('[') ? of : `L${of};`), { sure: true }))
  } else if (op === OP.arraylength) {
    pop(1)
    push(cell('I'))
  } else if (op === OP.athrow || op === OP.monitorenter || op === OP.monitorexit || op === OP.ifnull || op === OP.ifnonnull) pop(1)
  else if (op === OP.checkcast) {
    const to = pool.name(r.u2())
    return s.with(-1, { ...top(1), d: to.startsWith('[') ? to : `L${to};` })
  } else if (op === OP.instanceof) {
    pop(1)
    push(cell('I'))
  } else if (op === OP.wide) {
    const real = r.u1()
    const slot = r.u2()
    if (real >= OP.iload && real <= OP.aload) load(real - OP.iload, slot)
    else if (real >= OP.istore && real <= OP.astore) store(real - OP.istore, slot)
  } else if (op === OP.multianewarray) {
    const d = pool.name(r.u2())
    pop(r.u1())
    push(cell(d, { sure: true }))
  } else throw new Error('instruction ' + op)
  return s
}

/** Weaves every class of one program. `classes` are javac's own files. */
export function weave(classes: Map<string, Uint8Array>, place: Place): Woven {
  const read = [...classes].map(([path, bytes]) => ({ path, c: readClass(bytes) }))
  const w = new Weaver(place, new Set(read.filter(x => !(x.c.access & ACC.interface)).map(x => x.c.name)))
  for (const { path, c } of read) w.out.classes.set(path, w.class(c))
  return w.out
}

/**
 * The class unlit.Entry: run(n) calls the n-th of `starts`. It is written here and not
 * compiled, so that the player's program and the library never name each other.
 */
export function entry(starts: { owner: string; name: string; desc: '()V' | '([Ljava/lang/String;)V' }[]): Uint8Array {
  const c = readClass(EMPTY_ENTRY())
  const asm = new Asm(c.pool)
  starts.forEach((s, i) => {
    const next = new Label()
    asm.op(OP.iload_0)
    asm.int(i)
    asm.jump(0xa0, next) // if_icmpne
    if (s.desc !== '()V') {
      asm.op(OP.iconst_0, OP.anewarray)
      asm.out.u2(c.pool.addClass('java/lang/String'))
    }
    asm.static_(s.owner, s.name, s.desc)
    asm.op(OP.return)
    asm.bind(next)
  })
  asm.op(OP.return)
  const m: Member = { access: 9, name: 'run', desc: '(I)V', attrs: [] }
  setCode(m, c.pool, { maxStack: 3, maxLocals: 1, bytes: asm.done(), handlers: [], lines: [] })
  c.methods.push(m)
  return writeClass(c)
}

/** public final class unlit.Entry {} with nothing in it */
function EMPTY_ENTRY(): Uint8Array {
  const text = (s: string) => [1, 0, s.length, ...new TextEncoder().encode(s)]
  return Uint8Array.from([
    0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 65, 0, 5,
    ...text('unlit/Entry'), 7, 0, 1, ...text('java/lang/Object'), 7, 0, 3,
    0, 0x31, 0, 2, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0,
  ])
}
