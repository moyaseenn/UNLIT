// Writes a class file again with only what is still needed. The library's classes come
// with tables for debuggers, and every change to a class leaves constants behind that
// nothing uses any more. Together that is a third of what the page would have to carry.
import { Bytes, OP, readClass, readCode, Reader, sizeAt } from '../classfile.ts'

/** What only debuggers, reflection and javac read. TeaVM needs none of it. */
export const DEBUG = [
  'LineNumberTable', 'LocalVariableTable', 'LocalVariableTypeTable', 'StackMapTable', 'SourceFile', 'Signature', 'MethodParameters', 'Exceptions',
  'NestHost', 'NestMembers', 'Deprecated',
]

/**
 * How things are laid out: c is the number of a constant, u any other number of two
 * bytes, b a number of one byte.
 */
const KINDS = { 3: 'uu', 4: 'uu', 5: 'uuuu', 6: 'uuuu', 7: 'c', 8: 'c', 9: 'cc', 10: 'cc', 11: 'cc', 12: 'cc', 15: 'bc', 16: 'c', 17: 'uc', 18: 'uc', 19: 'c', 20: 'c' }
const TEXT = 1
/** Longs and doubles take two places in the list. */
const places = tag => (tag === 5 || tag === 6 ? 2 : 1)

/** The old constants, and a new list with only those that somebody asks for. */
class Constants {
  old = [null]
  list = []
  count = 1
  numbers = new Map()

  constructor(r) {
    for (const n = r.u2(); this.old.length < n;) {
      const tag = r.u1()
      const from = r.at
      if (tag === TEXT) r.take(r.u2())
      else for (const k of KINDS[tag]) r.take(k === 'b' ? 1 : 2)
      this.old.push({ tag, data: r.b.subarray(from, r.at) })
      if (places(tag) === 2) this.old.push(null)
    }
  }
  text(ix) {
    return Buffer.from(this.old[ix].data.subarray(2)).toString()
  }
  /** Says all of what a constant means, so that two of a kind become one. */
  meaning(ix) {
    if (!ix) return ''
    const { tag, data } = this.old[ix]
    if (tag === TEXT) return Buffer.from(data).toString('latin1')
    const r = new Reader(data)
    return JSON.stringify([tag, ...[...KINDS[tag]].map(k => (k === 'c' ? this.meaning(r.u2()) : k === 'b' ? r.u1() : r.u2()))])
  }
  /** The number of an old constant in the new list. 0 means none, and stays 0. */
  use(ix) {
    if (!ix) return 0
    const meaning = this.meaning(ix)
    if (!this.numbers.has(meaning)) {
      this.numbers.set(meaning, this.count)
      this.list.push(this.old[ix])
      this.count += places(this.old[ix].tag)
    }
    return this.numbers.get(meaning)
  }
  /** Copies numbers and constants from one place to the other. */
  copy(from, to, layout) {
    for (const k of layout) {
      if (k === 'c') to.u2(this.use(from.u2()))
      else if (k === 'u') to.u2(from.u2())
      else to.u1(from.u1())
    }
  }
  write(to) {
    const out = new Bytes()
    // The list grows on the way: what a constant names joins the end of it.
    for (const { tag, data } of this.list) {
      out.u1(tag)
      if (tag === TEXT) out.raw(data)
      else this.copy(new Reader(data), out, KINDS[tag])
    }
    to.u2(this.count)
    to.raw(out.done())
  }
}

/** Instructions that name a constant with two bytes. */
const NAMING = new Set([
  OP.ldc_w, OP.ldc2_w, OP.getstatic, OP.putstatic, OP.getfield, OP.putfield, OP.invokevirtual, OP.invokespecial, OP.invokestatic,
  OP.invokeinterface, OP.invokedynamic, OP.new, OP.anewarray, OP.checkcast, OP.instanceof, OP.multianewarray,
])

/** The class without the parts named in `without`, and without unused constants. */
export function slim(data, without) {
  const r = new Reader(data)
  const head = r.take(8)
  const all = new Constants(r)
  const copy = (from, to, layout) => all.copy(from, to, layout)
  const many = (from, to, one) => {
    const n = from.u2()
    to.u2(n)
    for (let i = 0; i < n; i++) typeof one === 'string' ? copy(from, to, one) : one(from, to)
  }

  const value = (from, to) => {
    const tag = from.u1()
    to.u1(tag)
    if (tag === 0x40) note(from, to)
    else if (tag === 0x5b) many(from, to, value)
    else copy(from, to, tag === 0x65 ? 'cc' : 'c')
  }
  const note = (from, to) => {
    copy(from, to, 'c')
    many(from, to, (from, to) => {
      copy(from, to, 'c')
      value(from, to)
    })
  }
  const notes = (from, to) => many(from, to, note)
  const notesOfEach = (from, to) => {
    const n = from.u1()
    to.u1(n)
    for (let i = 0; i < n; i++) notes(from, to)
  }
  const code = (from, to) => {
    copy(from, to, 'uu')
    const bytes = Uint8Array.from(from.take(from.s4()))
    for (let pc = 0; pc < bytes.length; pc += sizeAt(bytes, pc)) {
      if (NAMING.has(bytes[pc])) {
        const ix = all.use((bytes[pc + 1] << 8) | bytes[pc + 2])
        bytes[pc + 1] = ix >> 8
        bytes[pc + 2] = ix
      } else if (bytes[pc] === OP.ldc) bytes[pc + 1] = all.use(bytes[pc + 1])
    }
    to.u4(bytes.length)
    to.raw(bytes)
    many(from, to, 'uuuc')
    attributes(from, to)
  }
  const one = layout => (from, to) => copy(from, to, layout)
  const list = one => (from, to) => many(from, to, one)
  const KNOWN = {
    Code: code,
    ConstantValue: one('c'),
    Signature: one('c'),
    SourceFile: one('c'),
    NestHost: one('c'),
    EnclosingMethod: one('cc'),
    Deprecated: one(''),
    Exceptions: list('c'),
    NestMembers: list('c'),
    PermittedSubclasses: list('c'),
    InnerClasses: list('cccu'),
    BootstrapMethods: list((from, to) => {
      copy(from, to, 'c')
      many(from, to, 'c')
    }),
    Record: list((from, to) => {
      copy(from, to, 'cc')
      attributes(from, to)
    }),
    RuntimeVisibleAnnotations: notes,
    RuntimeInvisibleAnnotations: notes,
    RuntimeVisibleParameterAnnotations: notesOfEach,
    RuntimeInvisibleParameterAnnotations: notesOfEach,
    AnnotationDefault: value,
  }
  function attributes(from, to) {
    const kept = []
    for (let n = from.u2(); n > 0; n--) {
      const name = from.u2()
      const inside = new Reader(from.take(from.s4()))
      const what = all.text(name)
      if (without.includes(what)) continue
      if (!KNOWN[what]) throw new Error('unknown part of a class: ' + what)
      const part = new Bytes()
      KNOWN[what](inside, part)
      kept.push({ name, part: part.done() })
    }
    to.u2(kept.length)
    for (const { name, part } of kept) {
      copy({ u2: () => name }, to, 'c')
      to.u4(part.length)
      to.raw(part)
    }
  }

  // ldc has a single byte for the number of its constant, so those come first.
  const c = readClass(data)
  for (const bytes of c.methods.map(m => readCode(m, c.pool)?.bytes ?? []))
    for (let pc = 0; pc < bytes.length; pc += sizeAt(bytes, pc)) if (bytes[pc] === OP.ldc) all.use(bytes[pc + 1])
  if (all.count > 256) throw new Error(`${c.name} has too many constants for ldc`)

  const body = new Bytes()
  copy(r, body, 'ucc')
  many(r, body, 'c')
  const members = list((from, to) => {
    copy(from, to, 'ucc')
    attributes(from, to)
  })
  members(r, body)
  members(r, body)
  attributes(r, body)

  const out = new Bytes()
  out.raw(head)
  all.write(out)
  out.raw(body.done())
  return Buffer.from(out.done())
}
