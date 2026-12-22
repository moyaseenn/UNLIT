/**
 * How two copies of the same thing become one without losing anything.
 *
 * One player can exist several times: in two tabs, in two stores on one laptop,
 * or on two laptops after a file was carried across. None of those copies is
 * "the right one", so the game never chooses between them. It joins them, and
 * the result knows everything either copy knew.
 *
 * That is only safe if joining may happen in any order and any number of times,
 * so every Kind below keeps three laws: join(a, b) = join(b, a), the grouping
 * does not matter, and join(a, a) = a. Maps and shapes built from lawful kinds
 * are lawful too, which is why the whole save is described with these and never
 * merged by hand. tests/play/merge.test.ts checks the laws on random saves.
 *
 * A fourth promise the stores rely on: join(a, b) returns `a` itself (the same
 * object) when `b` adds nothing. "Did that copy know anything new?" is `===`.
 */
import type { Json } from '../engine/types'

export type Dict<T> = Readonly<Record<string, T>>
/** A map with a known set of possible keys, any of which may be missing. */
export type Keyed<K extends string | number, T> = Readonly<Partial<Record<K, T>>>

export interface Kind<T> {
  /** The clean value inside `raw`, or undefined when nothing in it is usable. Never throws. */
  read(raw: unknown): T | undefined
  join(a: T, b: T): T
}

export const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)

/**
 * Keys can come from a damaged file or another laptop. Names JavaScript objects
 * already have (`__proto__`, `constructor`) are refused, so looking up an id can
 * never find something that is not saved data.
 */
export const isKey = (key: string): boolean => key.length > 0 && key.length <= 120 && !(key in Object.prototype)

const rank = (x: unknown): number =>
  x === null || x === undefined ? 0 : typeof x === 'boolean' ? 1 : typeof x === 'number' ? 2 : typeof x === 'string' ? 3 : Array.isArray(x) ? 4 : 5

const pairs = (x: Record<string, unknown>): [string, unknown][] =>
  Object.entries(x)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))

/** One fixed order over every JSON value, 0 only when they say the same. It settles ties the same way on every laptop. */
export function order(a: unknown, b: unknown): number {
  if (a === b) return 0
  const gap = rank(a) - rank(b)
  if (gap !== 0) return gap
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : 1
  if (typeof a === 'boolean') return a ? 1 : -1
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const d = order(a[i], b[i])
      if (d !== 0) return d
    }
    return a.length - b.length
  }
  return isObject(a) && isObject(b) ? order(pairs(a), pairs(b)) : 0
}

const upTo = (most: number) => (raw: unknown): number | undefined =>
  typeof raw === 'number' && raw >= 0 && raw <= most ? raw : undefined

/**
 * A date in milliseconds. Anything past the year 2200 is damage, not a date. If
 * it were believed, it would win over every real change for the next 170 years.
 */
export const readDate = upTo(Date.UTC(2200, 0))
export const readCount = upTo(1e12)

export const readText = (longest: number) => (raw: unknown): string | undefined =>
  typeof raw === 'string' ? raw.slice(0, longest) : undefined

/** When something happened for the first time. */
export const earliest: Kind<number> = { read: readDate, join: Math.min }

/** When something happened last. */
export const latest: Kind<number> = { read: readDate, join: Math.max }

/** A count that only grows. */
export const most: Kind<number> = { read: readCount, join: Math.max }

/** Values that cannot be mixed, so one is kept: the better one, and `order` decides when neither is better. */
export const oneOf = <T>(read: Kind<T>['read'], better: (a: T, b: T) => number): Kind<T> => ({
  read,
  join: (a, b) => (a === b || (better(a, b) || order(a, b)) >= 0 ? a : b),
})

/** One word from a list written best first. A word from a newer game is kept, below all the known ones. */
export function ranked<T extends string>(bestFirst: readonly T[]): Kind<T> {
  const place = (x: T) => (bestFirst.includes(x) ? bestFirst.indexOf(x) : bestFirst.length)
  return oneOf(raw => (typeof raw === 'string' && isKey(raw) ? (raw as T) : undefined), (a, b) => place(b) - place(a))
}

/** Something the player can change their mind about: a name, a cloak, the text of a program. The last change wins. */
export interface Stamped<T> {
  readonly v: T
  readonly t: number
}

export const stamped = <T>(readValue: (raw: unknown) => T | undefined): Kind<Stamped<T>> =>
  oneOf(
    raw => {
      if (!isObject(raw)) return undefined
      const v = readValue(raw.v)
      // A value whose date is damaged is still worth having, but any dated one beats it.
      return v === undefined ? undefined : { ...rest(raw, 'v', 't'), v, t: readDate(raw.t) ?? 0 }
    },
    (a, b) => a.t - b.t,
  )

/**
 * Stamp a new value. A laptop's clock can be wrong or jump back, so the stamp is
 * always later than the one it replaces, whatever the clock says.
 */
export const stamp = <T>(was: Stamped<unknown> | undefined, v: T, now: number): Stamped<T> => ({
  v,
  t: Math.max(now, (was?.t ?? 0) + 1),
})

function joinKeys<T extends object>(a: T, b: T, kindOf: (key: string) => Kind<unknown>): T {
  const mine = a as Record<string, unknown>
  let out: Record<string, unknown> | undefined
  for (const [key, theirs] of Object.entries(b)) {
    if (theirs === undefined) continue
    const have = mine[key]
    const joined = have === undefined ? theirs : have === theirs ? have : kindOf(key).join(have, theirs)
    if (joined === have) continue
    out ??= { ...mine }
    out[key] = joined
  }
  return (out ?? a) as T
}

/** Everything either map has. A key both have is joined by the kind of its value. */
export const mapOf = <T, M extends object = Dict<T>>(kind: Kind<T>): Kind<M> => ({
  read(raw) {
    if (!isObject(raw)) return undefined
    const out: Record<string, T> = {}
    for (const [key, value] of Object.entries(raw)) {
      const clean = isKey(key) ? kind.read(value) : undefined
      if (clean !== undefined) out[key] = clean
    }
    return out as unknown as M
  },
  join: (a, b) => joinKeys(a, b, () => kind as Kind<unknown>),
})

const DEEPEST = 12

function readJson(raw: unknown, depth = 0): Json | undefined {
  if (raw === null || typeof raw === 'boolean' || typeof raw === 'string') return raw
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined
  if (typeof raw !== 'object' || depth >= DEEPEST) return undefined
  if (Array.isArray(raw)) return raw.map(x => readJson(x, depth + 1) ?? null)
  const out: { [k: string]: Json } = {}
  for (const [key, value] of Object.entries(raw)) {
    const clean = isKey(key) ? readJson(value, depth + 1) : undefined
    if (clean !== undefined) out[key] = clean
  }
  return out
}

/**
 * Any JSON at all. This is how a field written by a newer version of the game
 * passes through an older one: not understood, never dropped.
 */
export const anything: Kind<Json> = {
  read: readJson,
  join: (a, b) => (isObject(a) && isObject(b) ? joinKeys(a, b, () => anything as Kind<unknown>) : order(a, b) >= 0 ? a : b),
}

/**
 * What a newer version of the game wrote beside the fields this one knows. The
 * small values that are read as a whole take it along with this, so an older
 * game that writes the row again does not lose it.
 */
export function rest(raw: Record<string, unknown>, ...known: string[]): object {
  const out: Record<string, Json> = {}
  for (const [key, value] of Object.entries(raw)) {
    const clean = known.includes(key) || !isKey(key) ? undefined : readJson(value)
    if (clean !== undefined) out[key] = clean
  }
  return out
}

/** A fixed set of fields, each with its own kind. Fields it does not know are carried along as they are. */
export function shape<T extends object>(
  kinds: { readonly [K in keyof T]-?: Kind<Exclude<T[K], undefined>> },
  /** what a missing field starts as */
  empty: Partial<T>,
  /** without these there is nothing worth keeping */
  needs: readonly (keyof T & string)[] = [],
): Kind<T> {
  const kindOf = (key: string) => ((kinds as Record<string, unknown>)[key] ?? anything) as Kind<unknown>
  return {
    read(raw) {
      if (!isObject(raw)) return undefined
      const out: Record<string, unknown> = { ...empty }
      for (const [key, value] of Object.entries(raw)) {
        const clean = isKey(key) ? kindOf(key).read(value) : undefined
        if (clean !== undefined) out[key] = clean
      }
      return needs.every(key => out[key] !== undefined) ? (out as T) : undefined
    },
    join: (a, b) => joinKeys(a, b, kindOf),
  }
}

/**
 * A count that two tabs or two laptops can raise at the same time without
 * losing one. Each writer only ever raises its own number, the join keeps the
 * highest seen of each, and the count is the sum.
 */
export type Tally = Dict<number>

export const tally = mapOf(most)
export const total = (t: Tally): number => Object.values(t).reduce((sum, n) => sum + n, 0)
export const raise = (t: Tally, who: string, by = 1): Tally => ({ ...t, [who]: (t[who] ?? 0) + by })

/** The most places one row of bits can have. */
export const MOST_BITS = 4096

/**
 * A long row of yes or no (the embers hanging in a street) in very little room:
 * one hex digit for every four, first ones first, so the empty end can be cut.
 */
export const bits: Kind<string> = {
  read: raw => (typeof raw === 'string' && raw.length <= MOST_BITS / 4 && /^[0-9a-f]*$/.test(raw) ? raw.replace(/0+$/, '') : undefined),
  join(a, b) {
    let out = ''
    for (let i = 0; i < Math.max(a.length, b.length); i++) out += (digit(a, i) | digit(b, i)).toString(16)
    return out
  },
}

const digit = (row: string, i: number): number => parseInt(row[i] ?? '0', 16)

export const hasBit = (row: string, n: number): boolean => ((digit(row, n >> 2) >> (n & 3)) & 1) === 1
/** Places outside the row are ignored, because a row that is too long could not be read back. */
export const withBit = (row: string, n: number): string =>
  Number.isInteger(n) && n >= 0 && n < MOST_BITS ? bits.join(row, '0'.repeat(n >> 2) + (1 << (n & 3)).toString(16)) : row
export const countBits = (row: string): number => {
  let sum = 0
  for (let i = 0; i < row.length; i++) for (let d = digit(row, i); d > 0; d >>= 1) sum += d & 1
  return sum
}
