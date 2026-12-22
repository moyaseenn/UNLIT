/**
 * The kinds of value only Python has, its errors, and how its numbers are
 * rounded and written.
 */
import { Cls, Real, Thing, type Args, type Dict, type Kw, type Obj, type Value } from './machine'
import type { Python } from './python'
import { Beyond } from './tree'

export const NONE: Kw = new Map()

export class Range extends Thing {
  readonly length: number
  constructor(readonly from: number, readonly to: number, readonly by: number) {
    super()
    this.length = Math.max(0, Math.ceil((to - from) / by))
  }
}
/** Something that can be walked once: a generator, map, zip. */
export class Iter extends Thing { constructor(readonly it: Iterator<Value>) { super() } }
/** What keys(), values() and items() give. */
export class View extends Thing { constructor(readonly kind: 'keys' | 'values' | 'items', readonly of: Dict) { super() } }
/** Part of a list or text, as in xs[1:3]. */
export class Slice extends Thing { constructor(readonly a?: Value, readonly b?: Value, readonly c?: Value) { super() } }
/** super(): the parent's methods, still speaking to the same object */
export class Parent extends Thing { constructor(readonly self: Obj, readonly cls: Cls | null) { super() } }
export class Module extends Thing { constructor(readonly name: string, readonly members: Map<string, Value>) { super() } }
/** int, str, list: a class that also turns things into one of its own */
export class Kind extends Cls { constructor(name: string, base: Cls | null, readonly make: (args: Args, kw: Kw, m: Python) => Value) { super(name, base) } }

const ERRORS: Record<string, string> = {
  Exception: 'BaseException', ArithmeticError: 'Exception', ZeroDivisionError: 'ArithmeticError', OverflowError: 'ArithmeticError',
  LookupError: 'Exception', IndexError: 'LookupError', KeyError: 'LookupError', ValueError: 'Exception', TypeError: 'Exception',
  AttributeError: 'Exception', NameError: 'Exception', UnboundLocalError: 'NameError', RuntimeError: 'Exception', RecursionError: 'RuntimeError',
  NotImplementedError: 'RuntimeError', StopIteration: 'Exception', EOFError: 'Exception', ImportError: 'Exception', ModuleNotFoundError: 'ImportError',
  OSError: 'Exception', FileNotFoundError: 'OSError', AssertionError: 'Exception', StatisticsError: 'ValueError', JSONDecodeError: 'ValueError',
}
export const ROOT = new Cls('BaseException', null)
export const errors = new Map<string, Cls>([['BaseException', ROOT]])
for (const [name, base] of Object.entries(ERRORS)) errors.set(name, new Cls(name, errors.get(base)!))

export const isNumber = (v: Value): v is number | Real | boolean => typeof v === 'number' || typeof v === 'boolean' || v instanceof Real
export const real = (v: Value): number => (v instanceof Real ? v.v : Number(v))

export function whole(n: number): number {
  if (!Number.isSafeInteger(n)) throw new Beyond('a very big number')
  return n === 0 ? 0 : n
}

export function realText(v: number): string {
  if (Number.isNaN(v)) return 'nan'
  if (!Number.isFinite(v)) return v > 0 ? 'inf' : '-inf'
  const size = Math.abs(v)
  if (size && (size < 1e-4 || size >= 1e16)) return v.toExponential().replace(/e([+-])(\d)$/, 'e$10$2')
  return Object.is(v, -0) ? '-0.0' : Number.isInteger(v) ? v + '.0' : String(v)
}

/** Digits after the point the way Python rounds: to the nearest, and an exact half to the even side. */
export function fixed(v: number, places: number): string {
  const full = Math.abs(v).toFixed(Math.min(100, places + 60)), up = Math.abs(v).toFixed(places)
  const tail = places ? full.slice(full.indexOf('.') + 1 + places) : full.slice(full.indexOf('.') + 1)
  const odd = Number(up.at(-1)) % 2 === 1
  const text = /^50*$/.test(tail) && odd ? (Math.abs(v) - 0.5 / 10 ** places).toFixed(places) : up
  return (v < 0 || Object.is(v, -0) ? '-' : '') + text
}
