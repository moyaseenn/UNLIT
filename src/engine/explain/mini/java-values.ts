/**
 * The values that only Java has, and how Java writes, compares and counts them.
 * Shared by java.ts and java-library.ts.
 */
import { Bag, Cls, Dict, Fn, lettersOf, Obj, Real, Scope, Thing, type Value } from './machine'
import { Beyond, type Stmt } from './tree'

/** A long. Plain numbers are ints. */
export class Long extends Thing { constructor(readonly v: number) { super(); if (!Number.isSafeInteger(v)) throw new Beyond('a very big long') } }
export class Char extends Thing { constructor(readonly c: string) { super() } get code(): number { return this.c.charCodeAt(0) } }

type ClassStmt = Stmt & { k: 'class' }
type DefStmt = Stmt & { k: 'def' }

export class JavaClass extends Cls {
  /** static fields, with the types they were given */
  readonly fixed = new Scope(null)
  /** the types of the other fields */
  readonly types = new Map<string, string>()
  constructor(name: string, base: JavaClass | null, readonly faces: JavaClass[] = [], readonly def?: ClassStmt, readonly scope: Scope = new Scope(null)) {
    super(name, base)
  }
  override under(other: Cls): boolean { return super.under(other) || this.faces.some(f => f.under(other)) || (this.base?.under(other) ?? false) }
  override find(name: string): Value | undefined {
    const mine = super.find(name)
    if (mine) return mine
    for (let c: Cls | null = this; c; c = c.base) for (const f of (c as JavaClass).faces) { const v = f.find(name); if (v) return v }
    return undefined
  }
}
/** A method of the program, or one of its constructors. */
export class Method extends Fn {
  constructor(readonly def: DefStmt, scope: Scope, readonly owner: JavaClass) { super(def.name, def.params, def.body, scope, new Map(), owner) }
}
/** All methods of a class with one name. */
export class Overloads extends Thing { readonly all: Method[] = []; constructor(readonly name: string) { super() } }
/** A class of Java's own library, for its static methods and constants. */
export class Shelf extends Thing { constructor(readonly name: string) { super() } }
/** Something of the library with a state of its own: a Scanner, a StringBuilder, an iterator. */
export class Tool extends Thing {
  text = ''
  at = 0
  xs: Value[] = []
  constructor(readonly kind: string) { super() }
}

export class JMap extends Dict {
  /** the most things it ever had, which settles the order of a HashMap */
  most = 0
  constructor(kind: string, readonly by: Value = null) { super(kind) }
}
export class JSet extends Bag {
  most = 0
  constructor(kind: string, readonly by: Value = null) { super(kind) }
}

const TREE: Record<string, string> = {
  Exception: 'Throwable', Error: 'Throwable', RuntimeException: 'Exception', IOException: 'Exception', InterruptedException: 'Exception', CloneNotSupportedException: 'Exception', FileNotFoundException: 'IOException', UncheckedIOException: 'RuntimeException',
  IllegalArgumentException: 'RuntimeException', NumberFormatException: 'IllegalArgumentException', IllegalStateException: 'RuntimeException', ArithmeticException: 'RuntimeException', ClassCastException: 'RuntimeException',
  NullPointerException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', NegativeArraySizeException: 'RuntimeException',
  NoSuchElementException: 'RuntimeException', InputMismatchException: 'NoSuchElementException', UnsupportedOperationException: 'RuntimeException', ConcurrentModificationException: 'RuntimeException', ArrayStoreException: 'RuntimeException', EmptyStackException: 'RuntimeException',
  VirtualMachineError: 'Error', StackOverflowError: 'VirtualMachineError', OutOfMemoryError: 'VirtualMachineError', AssertionError: 'Error',
}
/** Java's own exceptions, by name. */
export const thrown = new Map<string, JavaClass>()
const makeThrown = (name: string): JavaClass => thrown.get(name) ?? (() => { const c = new JavaClass(name, TREE[name] ? makeThrown(TREE[name]!) : null); thrown.set(name, c); return c })()
for (const name of Object.keys(TREE)) makeThrown(name)

/** 1.0E10, 0.5, 100.0: the shortest digits, the way Double.toString sets them out. */
export function realText(v: number): string {
  if (Number.isNaN(v)) return 'NaN'
  if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity'
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0'
  const size = Math.abs(v)
  if (size >= 1e-3 && size < 1e7) { const t = String(v); return t.includes('.') ? t : t + '.0' }
  const [digits, power] = v.toExponential().split('e')
  return `${digits!.includes('.') ? digits : digits + '.0'}E${Number(power)}`
}

/** what a number is worth, whichever kind it is, and nothing for anything else */
export const amount = (v: Value | undefined): number | undefined => (typeof v === 'number' ? v : v instanceof Real || v instanceof Long ? v.v : v instanceof Char ? v.code : undefined)

export function textHash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  return h
}
const bits = new DataView(new ArrayBuffer(8))
/** the hash of a simple value, or nothing when it is an object */
export function plainHash(v: Value): number | undefined {
  const s = lettersOf(v)
  if (s !== undefined) return textHash(s)
  if (v === null) return 0
  if (typeof v === 'number') return v
  if (typeof v === 'boolean') return v ? 1231 : 1237
  if (v instanceof Char) return v.code
  if (v instanceof Long) return (v.v | 0) ^ Math.floor(v.v / 2 ** 32)
  if (v instanceof Real) { bits.setFloat64(0, v.v); return bits.getInt32(0) ^ bits.getInt32(4) }
  return undefined
}

/** the hash of an object that nobody wrote a hashCode for: only its own, and another one in every run */
export const bornWith = (o: Obj): number => 0x1000000 + o.id * 7919
export const isBornWith = (v: Value, hash: number): boolean => v instanceof Obj && hash === bornWith(v)

/** The buckets of a HashMap decide in which order it is walked. */
export function byBucket<T>(rows: T[], hash: (row: T) => number, most: number): T[] {
  let size = 16
  while (most > size * 0.75) size *= 2
  const place = (row: T) => { const h = hash(row); return (h ^ (h >>> 16)) & (size - 1) }
  return rows.map((row, i) => [place(row), i, row] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, , row]) => row)
}

/** 'Solution$Point' has no name here: only the last part is ever seen. */
export const isEnum = (v: Value): v is Obj => v instanceof Obj && (v.cls as JavaClass).def?.shape === 'enum'

/** String.format, for the marks that beginners use. */
export function format(pattern: string, args: Value[], text: (v: Value) => string, bad: (message: string) => never): string {
  let next = 0
  return pattern.replace(/%([-0,+ ]*)(\d+)?(?:\.(\d+))?([a-zA-Z%])/g, (_, flags: string, width: string | undefined, places: string | undefined, mark: string) => {
    if (mark === 'n') return '\n'
    if (mark === '%') return '%'
    if (next >= args.length) return bad(`Format specifier '${_}'`)
    const v = args[next++]!, n = amount(v)
    let out: string
    if (mark === 'd') { if (n === undefined || v instanceof Real || v instanceof Char) return bad(`d != ${kindName(v)}`); out = grouped(String(Math.abs(n)), flags) }
    else if (mark === 'f') { if (!(v instanceof Real)) return bad(`f != ${kindName(v)}`); out = grouped(rounded(Math.abs(v.v), places === undefined ? 6 : Number(places)), flags) }
    else if (/[sS]/.test(mark)) { out = text(v); if (places !== undefined) out = out.slice(0, Number(places)); if (mark === 'S') out = out.toUpperCase() }
    else if (mark === 'c') { if (!(v instanceof Char)) return bad(`c != ${kindName(v)}`); out = v.c }
    else if (mark === 'b') out = String(v === true || (v !== null && typeof v !== 'boolean'))
    else if (mark === 'x' && typeof v === 'number') out = (v >>> 0).toString(16)
    else throw new Beyond('format %' + mark)
    const sign = /[df]/.test(mark) ? (n! < 0 || Object.is(n, -0) ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') : '', room = Number(width ?? 0) - sign.length
    return flags.includes('-') ? (sign + out).padEnd(Number(width ?? 0)) : flags.includes('0') ? sign + out.padStart(room, '0') : (sign + out).padStart(Number(width ?? 0))
  })
}
const kindName = (v: Value): string => (v === null ? 'null' : lettersOf(v) !== undefined ? 'java.lang.String' : typeof v === 'number' ? 'java.lang.Integer' : v instanceof Real ? 'java.lang.Double' : v instanceof Char ? 'java.lang.Character' : 'java.lang.Object')
const grouped = (digits: string, flags: string): string => (flags.includes(',') ? digits.replace(/^\d+/, whole => whole.replace(/\B(?=(\d{3})+$)/g, ',')) : digits)
/** half goes up, on the digits a person sees */
function rounded(v: number, places: number): string {
  const [whole = '0', rest = ''] = (/e/.test(String(v)) ? v.toFixed(20) : String(v)).split('.')
  if (rest.length <= places) return places ? `${whole}.${rest.padEnd(places, '0')}` : whole
  const kept = BigInt(whole + rest.slice(0, places)) + (rest[places]! >= '5' ? 1n : 0n), digits = String(kept).padStart(places + 1, '0')
  return places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits
}
