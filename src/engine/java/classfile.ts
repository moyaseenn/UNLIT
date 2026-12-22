/**
 * Reads and writes Java .class files.
 *
 * javac runs in this page and hands over real class files. Before TeaVM turns
 * them into WebAssembly, weave.ts adds a few calls to them. This file knows the
 * format those files are in (the constant pool, the members, the byte code) and
 * nothing about what the added calls mean.
 *
 * The numbers are the ones in the Java Virtual Machine Specification, chapter 4
 * (the file) and chapter 6 (the instructions).
 */

const decoder = new TextDecoder()

/** Java's "modified UTF-8": every UTF-16 unit on its own, and U+0000 in two bytes. */
function encode(text: string): Uint8Array {
  const out: number[] = []
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c !== 0 && c < 0x80) out.push(c)
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63))
    else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63))
  }
  return Uint8Array.from(out)
}

/** A growing byte buffer, big-endian like every class file. */
export class Bytes {
  private buf = new Uint8Array(1024)
  length = 0

  private room(n: number): void {
    if (this.length + n <= this.buf.length) return
    const next = new Uint8Array(Math.max(this.buf.length * 2, this.length + n))
    next.set(this.buf)
    this.buf = next
  }
  u1(v: number): void {
    this.room(1)
    this.buf[this.length++] = v
  }
  u2(v: number): void {
    this.room(2)
    this.buf[this.length++] = v >> 8
    this.buf[this.length++] = v
  }
  u4(v: number): void {
    this.u2(v >>> 16)
    this.u2(v & 0xffff)
  }
  raw(b: Uint8Array): void {
    this.room(b.length)
    this.buf.set(b, this.length)
    this.length += b.length
  }
  put2(at: number, v: number): void {
    this.buf[at] = v >> 8
    this.buf[at + 1] = v
  }
  put4(at: number, v: number): void {
    this.put2(at, v >>> 16)
    this.put2(at + 2, v & 0xffff)
  }
  done(): Uint8Array {
    return this.buf.slice(0, this.length)
  }
}

export class Reader {
  readonly b: Uint8Array
  at: number
  constructor(b: Uint8Array, at = 0) {
    this.b = b
    this.at = at
  }
  u1(): number {
    const v = this.b[this.at++]
    if (v === undefined) throw new Error('class file ends early')
    return v
  }
  u2(): number {
    return (this.u1() << 8) | this.u1()
  }
  s2(): number {
    return (this.u2() << 16) >> 16
  }
  s4(): number {
    return (this.u2() << 16) | this.u2()
  }
  take(n: number): Uint8Array {
    const from = this.at
    this.at += n
    return this.b.subarray(from, this.at)
  }
}

export interface Ref {
  owner: string
  name: string
  desc: string
}

const TAG = { utf8: 1, int: 3, float: 4, long: 5, double: 6, class: 7, string: 8, field: 9, method: 10, iface: 11, pair: 12, handle: 15, type: 16, condy: 17, indy: 18 } as const

/** The constant pool. Old entries keep their numbers, so old byte code stays right. */
export class Pool {
  private readonly tag: number[] = [0]
  private readonly a: number[] = [0]
  private readonly b: number[] = [0]
  private readonly text: (string | undefined)[] = [undefined]
  private readonly known = new Map<string, number>()
  private readonly out = new Bytes()

  constructor(from?: Reader) {
    if (!from) return
    const count = from.u2()
    const start = from.at
    while (this.tag.length < count) {
      const tag = from.u1()
      const ix = this.tag.length
      let a = 0
      let b = 0
      let text: string | undefined
      switch (tag) {
        case TAG.utf8:
          text = decoder.decode(from.take(from.u2()))
          break
        case TAG.int:
        case TAG.float:
          a = from.s4()
          break
        case TAG.long:
        case TAG.double:
          a = from.s4()
          b = from.s4()
          break
        case TAG.handle:
          a = from.u1()
          b = from.u2()
          break
        case TAG.class:
        case TAG.string:
        case TAG.type:
        case 19:
        case 20:
          a = from.u2()
          break
        case TAG.field:
        case TAG.method:
        case TAG.iface:
        case TAG.pair:
        case TAG.condy:
        case TAG.indy:
          a = from.u2()
          b = from.u2()
          break
        default:
          throw new Error('unknown constant ' + tag)
      }
      this.push(tag, a, b, text)
      this.known.set(text !== undefined ? '1 ' + text : tag === TAG.class || tag === TAG.string || tag === TAG.int ? `${tag} ${a}` : `${tag} ${a} ${b}`, ix)
      // Longs and doubles take two places. The second one is never used.
      if (tag === TAG.long || tag === TAG.double) this.push(0, 0, 0, undefined)
    }
    this.out.raw(from.b.subarray(start, from.at))
  }

  private push(tag: number, a: number, b: number, text: string | undefined): number {
    this.tag.push(tag)
    this.a.push(a)
    this.b.push(b)
    this.text.push(text)
    return this.tag.length - 1
  }

  tagAt(ix: number): number {
    return this.tag[ix] ?? 0
  }
  utf(ix: number): string {
    return this.text[ix] ?? ''
  }
  /** the name behind a Class, String or MethodType entry */
  name(ix: number): string {
    return this.utf(this.a[ix] ?? 0)
  }
  int(ix: number): number {
    return this.a[ix] ?? 0
  }
  /** a field or method, or the name and type of an invokedynamic */
  ref(ix: number): Ref {
    const pair = this.b[ix] ?? 0
    const dynamic = this.tag[ix] === TAG.indy || this.tag[ix] === TAG.condy
    return {
      owner: dynamic ? '' : this.name(this.a[ix] ?? 0),
      name: this.utf(this.a[pair] ?? 0),
      desc: this.utf(this.b[pair] ?? 0),
    }
  }

  /** which entry of BootstrapMethods an invokedynamic uses */
  bootstrap(ix: number): number {
    return this.a[ix] ?? 0
  }
  /** the method or field behind a MethodHandle, null for any other constant */
  handle(ix: number): Ref | null {
    return this.tag[ix] === TAG.handle ? this.ref(this.b[ix] ?? 0) : null
  }

  private add(key: string, tag: number, a: number, b: number, write: () => void): number {
    const old = this.known.get(key)
    if (old !== undefined) return old
    this.out.u1(tag)
    write()
    const ix = this.push(tag, a, b, undefined)
    if (ix > 0xffff) throw new Error('constant pool is full')
    this.known.set(key, ix)
    return ix
  }
  addUtf(text: string): number {
    const old = this.known.get('1 ' + text)
    if (old !== undefined) return old
    const bytes = encode(text)
    this.out.u1(TAG.utf8)
    this.out.u2(bytes.length)
    this.out.raw(bytes)
    const ix = this.push(TAG.utf8, 0, 0, text)
    this.known.set('1 ' + text, ix)
    return ix
  }
  addClass(name: string): number {
    const n = this.addUtf(name)
    return this.add('7 ' + n, TAG.class, n, 0, () => this.out.u2(n))
  }
  addString(text: string): number {
    const n = this.addUtf(text)
    return this.add('8 ' + n, TAG.string, n, 0, () => this.out.u2(n))
  }
  addInt(v: number): number {
    return this.add('3 ' + v, TAG.int, v, 0, () => this.out.u4(v))
  }
  private addPair(name: string, desc: string): number {
    const n = this.addUtf(name)
    const d = this.addUtf(desc)
    return this.add(`12 ${n} ${d}`, TAG.pair, n, d, () => {
      this.out.u2(n)
      this.out.u2(d)
    })
  }
  private addRef(tag: number, owner: string, name: string, desc: string): number {
    const c = this.addClass(owner)
    const p = this.addPair(name, desc)
    return this.add(`${tag} ${c} ${p}`, tag, c, p, () => {
      this.out.u2(c)
      this.out.u2(p)
    })
  }
  addField(owner: string, name: string, desc: string): number {
    return this.addRef(TAG.field, owner, name, desc)
  }
  addMethod(owner: string, name: string, desc: string, onInterface = false): number {
    return this.addRef(onInterface ? TAG.iface : TAG.method, owner, name, desc)
  }

  write(to: Bytes): void {
    to.u2(this.tag.length)
    to.raw(this.out.done())
  }
}

export interface Attr {
  name: string
  data: Uint8Array
}

export interface Member {
  access: number
  name: string
  desc: string
  attrs: Attr[]
}

export interface ClassFile {
  version: number
  pool: Pool
  access: number
  name: string
  parent: string
  interfaces: string[]
  fields: Member[]
  methods: Member[]
  attrs: Attr[]
}

export const ACC = { public: 0x1, private: 0x2, static: 0x8, bridge: 0x40, interface: 0x200, abstract: 0x400, synthetic: 0x1000, enum: 0x4000 } as const

function readAttrs(r: Reader, pool: Pool): Attr[] {
  return Array.from({ length: r.u2() }, () => {
    const name = pool.utf(r.u2())
    return { name, data: r.take(r.s4()) }
  })
}

function writeAttrs(to: Bytes, attrs: Attr[], pool: Pool): void {
  to.u2(attrs.length)
  for (const a of attrs) {
    to.u2(pool.addUtf(a.name))
    to.u4(a.data.length)
    to.raw(a.data)
  }
}

export function readClass(bytes: Uint8Array): ClassFile {
  const r = new Reader(bytes)
  if (r.s4() !== (0xcafebabe | 0)) throw new Error('not a class file')
  r.u2()
  const version = r.u2()
  const pool = new Pool(r)
  const access = r.u2()
  const name = pool.name(r.u2())
  const parent = pool.name(r.u2())
  const interfaces = Array.from({ length: r.u2() }, () => pool.name(r.u2()))
  const members = (): Member[] =>
    Array.from({ length: r.u2() }, () => ({
      access: r.u2(),
      name: pool.utf(r.u2()),
      desc: pool.utf(r.u2()),
      attrs: readAttrs(r, pool),
    }))
  const fields = members()
  const methods = members()
  return { version, pool, access, name, parent, interfaces, fields, methods, attrs: readAttrs(r, pool) }
}

export function writeClass(c: ClassFile): Uint8Array {
  // The members may still add constants while they are written, so they go first.
  const rest = new Bytes()
  rest.u2(c.access)
  rest.u2(c.pool.addClass(c.name))
  rest.u2(c.parent ? c.pool.addClass(c.parent) : 0)
  rest.u2(c.interfaces.length)
  for (const i of c.interfaces) rest.u2(c.pool.addClass(i))
  for (const list of [c.fields, c.methods]) {
    rest.u2(list.length)
    for (const m of list) {
      rest.u2(m.access)
      rest.u2(c.pool.addUtf(m.name))
      rest.u2(c.pool.addUtf(m.desc))
      writeAttrs(rest, m.attrs, c.pool)
    }
  }
  writeAttrs(rest, c.attrs, c.pool)
  const out = new Bytes()
  out.u4(0xcafebabe)
  out.u2(0)
  out.u2(c.version)
  c.pool.write(out)
  out.raw(rest.done())
  return out.done()
}

/** For every invokedynamic of a class: the constants its bootstrap method is given. */
export function bootstraps(c: ClassFile): number[][] {
  const attr = c.attrs.find(a => a.name === 'BootstrapMethods')
  if (!attr) return []
  const r = new Reader(attr.data)
  return Array.from({ length: r.u2() }, () => {
    r.u2()
    return Array.from({ length: r.u2() }, () => r.u2())
  })
}

export interface Handler {
  from: number
  to: number
  at: number
  /** constant pool number of the exception class, 0 for "any" */
  type: number
}

/** A named local variable, alive for from <= pc < to. */
export interface Local {
  from: number
  to: number
  name: string
  desc: string
  slot: number
}

export interface Code {
  maxStack: number
  maxLocals: number
  bytes: Uint8Array
  handlers: Handler[]
  /** first pc of a line, in pc order */
  lines: { pc: number; line: number }[]
  locals: Local[]
}

export function readCode(m: Member, pool: Pool): Code | null {
  const attr = m.attrs.find(a => a.name === 'Code')
  if (!attr) return null
  const r = new Reader(attr.data)
  const maxStack = r.u2()
  const maxLocals = r.u2()
  const bytes = r.take(r.s4())
  const handlers = Array.from({ length: r.u2() }, () => ({ from: r.u2(), to: r.u2(), at: r.u2(), type: r.u2() }))
  const lines: Code['lines'] = []
  const locals: Local[] = []
  for (const a of readAttrs(r, pool)) {
    const t = new Reader(a.data)
    if (a.name === 'LineNumberTable') for (let n = t.u2(); n > 0; n--) lines.push({ pc: t.u2(), line: t.u2() })
    if (a.name === 'LocalVariableTable')
      for (let n = t.u2(); n > 0; n--) {
        const from = t.u2()
        locals.push({ from, to: from + t.u2(), name: pool.utf(t.u2()), desc: pool.utf(t.u2()), slot: t.u2() })
      }
  }
  lines.sort((x, y) => x.pc - y.pc)
  return { maxStack, maxLocals, bytes, handlers, lines, locals }
}

export const OP = {
  aconst_null: 0x01, iconst_0: 0x03, lconst_0: 0x09, fconst_0: 0x0b, dconst_0: 0x0e, bipush: 0x10, sipush: 0x11, ldc: 0x12, ldc_w: 0x13, ldc2_w: 0x14,
  iload: 0x15, aload: 0x19, iload_0: 0x1a, aload_0: 0x2a, iaload: 0x2e, saload: 0x35,
  istore: 0x36, astore: 0x3a, istore_0: 0x3b, astore_3: 0x4e, iastore: 0x4f, sastore: 0x56,
  pop: 0x57, pop2: 0x58, dup: 0x59, dup_x1: 0x5a, dup_x2: 0x5b, dup2: 0x5c, dup2_x1: 0x5d, dup2_x2: 0x5e, swap: 0x5f,
  iadd: 0x60, iinc: 0x84, ifeq: 0x99, iflt: 0x9b, if_acmpne: 0xa6, goto: 0xa7, jsr: 0xa8, ret: 0xa9, tableswitch: 0xaa, lookupswitch: 0xab,
  ireturn: 0xac, areturn: 0xb0, return: 0xb1, getstatic: 0xb2, putstatic: 0xb3, getfield: 0xb4, putfield: 0xb5,
  invokevirtual: 0xb6, invokespecial: 0xb7, invokestatic: 0xb8, invokeinterface: 0xb9, invokedynamic: 0xba,
  new: 0xbb, newarray: 0xbc, anewarray: 0xbd, arraylength: 0xbe, athrow: 0xbf, checkcast: 0xc0, instanceof: 0xc1,
  monitorenter: 0xc2, monitorexit: 0xc3, wide: 0xc4, multianewarray: 0xc5, ifnull: 0xc6, ifnonnull: 0xc7, goto_w: 0xc8, jsr_w: 0xc9,
} as const

/** true for if…, ifnull and ifnonnull: a jump that may also fall through */
export const branches = (op: number): boolean => (op >= OP.ifeq && op <= OP.if_acmpne) || op === OP.ifnull || op === OP.ifnonnull

/** true when nothing falls through to the next instruction */
export const ends = (op: number): boolean =>
  op === OP.goto || op === OP.goto_w || op === OP.tableswitch || op === OP.lookupswitch || (op >= OP.ireturn && op <= OP.return) || op === OP.athrow

const THREE = new Set<number>([OP.sipush, OP.ldc_w, OP.ldc2_w, OP.iinc, OP.new, OP.anewarray, OP.checkcast, OP.instanceof, OP.ifnull, OP.ifnonnull])

/** How many bytes the instruction at `pc` takes. */
export function sizeAt(code: Uint8Array, pc: number): number {
  const op = code[pc] ?? 0
  if (op === OP.bipush || op === OP.ldc || op === OP.newarray || op === OP.ret) return 2
  if ((op >= OP.iload && op <= OP.aload) || (op >= OP.istore && op <= OP.astore)) return 2
  if (THREE.has(op) || (op >= OP.ifeq && op <= OP.jsr) || (op >= OP.getstatic && op <= OP.invokestatic)) return 3
  if (op === OP.invokeinterface || op === OP.invokedynamic || op === OP.goto_w || op === OP.jsr_w) return 5
  if (op === OP.multianewarray) return 4
  if (op === OP.wide) return code[pc + 1] === OP.iinc ? 6 : 4
  if (op === OP.tableswitch || op === OP.lookupswitch) {
    const r = new Reader(code, (pc + 4) & ~3)
    r.s4()
    if (op === OP.lookupswitch) return r.s4() * 8 + r.at - pc
    const low = r.s4()
    return (r.s4() - low + 1) * 4 + r.at - pc
  }
  return 1
}

export interface Switch {
  /** the pc it goes to when no case fits */
  other: number
  low: number
  keys: number[] | null
  to: number[]
}

export function readSwitch(code: Uint8Array, pc: number): Switch {
  const r = new Reader(code, (pc + 4) & ~3)
  const other = pc + r.s4()
  if (code[pc] === OP.tableswitch) {
    const low = r.s4()
    const to = Array.from({ length: r.s4() - low + 1 }, () => pc + r.s4())
    return { other, low, keys: null, to }
  }
  const keys: number[] = []
  const to: number[] = []
  for (let n = r.s4(); n > 0; n--) {
    keys.push(r.s4())
    to.push(pc + r.s4())
  }
  return { other, low: 0, keys, to }
}

/** A place in the code that jumps can name before it is reached. */
export class Label {
  at = -1
}

/** Writes byte code with labels, so code can be added anywhere without doing the sums. */
export class Asm {
  readonly pool: Pool
  readonly out = new Bytes()
  private readonly jumps: { at: number; from: number; to: Label; wide: boolean }[] = []

  constructor(pool: Pool) {
    this.pool = pool
  }
  get pc(): number {
    return this.out.length
  }
  bind(l: Label): void {
    l.at = this.pc
  }
  op(...bytes: number[]): void {
    for (const b of bytes) this.out.u1(b)
  }
  jump(op: number, to: Label): void {
    const from = this.pc
    this.op(op)
    this.jumps.push({ at: this.pc, from, to, wide: false })
    this.out.u2(0)
  }
  switch(s: Switch, to: (pc: number) => Label): void {
    const from = this.pc
    const far = (pc: number) => {
      this.jumps.push({ at: this.pc, from, to: to(pc), wide: true })
      this.out.u4(0)
    }
    this.op(s.keys ? OP.lookupswitch : OP.tableswitch)
    while (this.pc % 4) this.op(0)
    far(s.other)
    if (s.keys) {
      this.out.u4(s.keys.length)
      s.keys.forEach((k, i) => {
        this.out.u4(k)
        far(s.to[i] ?? s.other)
      })
    } else {
      this.out.u4(s.low)
      this.out.u4(s.low + s.to.length - 1)
      for (const t of s.to) far(t)
    }
  }
  private ix(op: number, index: number): void {
    this.op(op)
    this.out.u2(index)
  }
  static_(owner: string, name: string, desc: string): void {
    this.ix(OP.invokestatic, this.pool.addMethod(owner, name, desc))
  }
  getstatic(owner: string, name: string, desc: string): void {
    this.ix(OP.getstatic, this.pool.addField(owner, name, desc))
  }
  instanceOf(classIndex: number): void {
    this.ix(OP.instanceof, classIndex)
  }
  cast(type: string): void {
    this.ix(OP.checkcast, this.pool.addClass(type))
  }
  int(v: number): void {
    if (v >= -1 && v <= 5) this.op(OP.iconst_0 + v)
    else if (v >= -128 && v < 128) this.op(OP.bipush, v & 255)
    else if (v >= -32768 && v < 32768) this.op(OP.sipush, (v >> 8) & 255, v & 255)
    else this.ix(OP.ldc_w, this.pool.addInt(v))
  }
  text(s: string): void {
    const ix = this.pool.addString(s)
    if (ix < 256) this.op(OP.ldc, ix)
    else this.ix(OP.ldc_w, ix)
  }
  /** load (or store) a local: `kind` is 0 int, 1 long, 2 float, 3 double, 4 object */
  local(store: boolean, kind: number, slot: number): void {
    const op = (store ? OP.istore : OP.iload) + kind
    if (slot < 256) this.op(op, slot)
    else {
      this.op(OP.wide, op)
      this.out.u2(slot)
    }
  }
  done(): Uint8Array {
    for (const j of this.jumps) {
      if (j.to.at < 0) throw new Error('jump to nowhere')
      const by = j.to.at - j.from
      if (j.wide) this.out.put4(j.at, by)
      else {
        if (by < -32768 || by > 32767) throw new Error('jump too far')
        this.out.put2(j.at, by)
      }
    }
    if (this.pc > 0xffff) throw new Error('method too long')
    return this.out.done()
  }
}

/** Puts new code into a method. Frames for the verifier are left out: TeaVM works types out itself. */
export function setCode(m: Member, pool: Pool, code: { maxStack: number; maxLocals: number; bytes: Uint8Array; handlers: Handler[]; lines: Code['lines'] }): void {
  const out = new Bytes()
  out.u2(code.maxStack)
  out.u2(code.maxLocals)
  out.u4(code.bytes.length)
  out.raw(code.bytes)
  out.u2(code.handlers.length)
  for (const h of code.handlers) {
    out.u2(h.from)
    out.u2(h.to)
    out.u2(h.at)
    out.u2(h.type)
  }
  const table = new Bytes()
  table.u2(code.lines.length)
  for (const l of code.lines) {
    table.u2(l.pc)
    table.u2(l.line)
  }
  writeAttrs(out, code.lines.length ? [{ name: 'LineNumberTable', data: table.done() }] : [], pool)
  const at = m.attrs.findIndex(a => a.name === 'Code')
  const attr = { name: 'Code', data: out.done() }
  if (at < 0) m.attrs.push(attr)
  else m.attrs[at] = attr
}

/** '(I[JLjava/lang/String;)V' -> { args: ['I', '[J', 'Ljava/lang/String;'], result: 'V' } */
export function signature(desc: string): { args: string[]; result: string } {
  const args: string[] = []
  let at = 1
  const one = (): string => {
    const from = at
    while (desc[at] === '[') at++
    if (desc[at] === 'L') at = desc.indexOf(';', at)
    at++
    return desc.slice(from, at)
  }
  while (desc[at] !== ')') args.push(one())
  at++
  return { args, result: desc.slice(at) }
}

/** How many stack places a type takes: 2 for long and double, 0 for void. */
export const width = (desc: string): number => (desc === 'J' || desc === 'D' ? 2 : desc === 'V' ? 0 : 1)

/** The `kind` of Asm.local for a type. */
export const kindOf = (desc: string): number => (desc === 'J' ? 1 : desc === 'F' ? 2 : desc === 'D' ? 3 : desc[0] === 'L' || desc[0] === '[' ? 4 : 0)

/** 'Ljava/util/Map$Entry;' -> 'java.util.Map$Entry', '[I' -> 'int[]' */
export function spoken(desc: string): string {
  const depth = desc.lastIndexOf('[') + 1
  const core = desc.slice(depth)
  const names: Record<string, string> = { I: 'int', J: 'long', F: 'float', D: 'double', Z: 'boolean', C: 'char', B: 'byte', S: 'short', V: 'void' }
  return (names[core] ?? core.replace(/^L|;$/g, '').replace(/\//g, '.')) + '[]'.repeat(depth)
}
