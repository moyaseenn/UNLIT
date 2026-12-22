// So much of vitest as tests/explain needs, in one process: node --no-warnings --import ./.cache/dirs.mjs .cache/lite-run.mjs <test files>
import { isDeepStrictEqual, inspect } from 'node:util'
export const jobs = [], befores = []
const show = v => { const t = typeof v === 'string' ? JSON.stringify(v) : inspect(v, { depth: 4, breakLength: 200 }); return t.length > 400 ? t.slice(0, 400) + '…' : t }
const fail = text => { throw new Error(text) }
const has = (a, b) => (typeof a === 'string' ? a.includes(b) : [...a].some(x => Object.is(x, b)))
const TESTS = {
  toBe: (a, b) => Object.is(a, b), toEqual: (a, b) => isDeepStrictEqual(a, b), toStrictEqual: (a, b) => isDeepStrictEqual(a, b), toMatch: (a, b) => (typeof b === 'string' ? String(a).includes(b) : b.test(String(a))), toContain: has, toBeUndefined: a => a === undefined, toBeDefined: a => a !== undefined,
  toBeTruthy: a => !!a, toBeFalsy: a => !a, toBeNull: a => a === null, toBeGreaterThan: (a, b) => a > b, toBeGreaterThanOrEqual: (a, b) => a >= b, toBeLessThan: (a, b) => a < b, toBeLessThanOrEqual: (a, b) => a <= b, toHaveLength: (a, n) => a.length === n, toMatchObject: (a, b) => Object.entries(b).every(([k, v]) => isDeepStrictEqual(a[k], v)),
}
export const expect = (value, note) => {
  const make = not => Object.fromEntries(Object.entries(TESTS).map(([name, f]) => [name, want => { if (!!f(value, want) === not) fail(`${note ? note + ': ' : ''}${not ? 'not ' : ''}${name}\n      got  ${show(value)}\n      want ${show(want)}`) }]))
  return { ...make(false), not: make(true) }
}
const add = (name, f) => jobs.push([String(name), f])
const each = list => (name, f) => list.forEach(row => { const all = Array.isArray(row) ? row : [row]; let i = 0; add(name.replace(/%[sdij]/g, () => String(all[i++])), () => f(...all)) })
export const it = Object.assign(add, { each, skip: () => 0, concurrent: Object.assign(add, { each }) }), test = it, describe = Object.assign((_, f) => f(), { each: list => (_, f) => list.forEach(r => f(...[r].flat())) })
export const beforeAll = f => befores.push(f), afterAll = () => 0, beforeEach = () => 0, afterEach = () => 0
export const vi = { setConfig: () => 0, fn: f => f ?? (() => undefined) }
