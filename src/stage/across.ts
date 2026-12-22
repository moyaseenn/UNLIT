/**
 * How much of the rope a floor needs, before anything hangs there. Sizes are settled once for all of it: a lantern comes
 * down as big as it stays, and none of them gets smaller only because another one comes. All in sizes of their letters.
 */
import type { Check, Lang, Val } from '../engine/types'
import { askedOf, givenNames, literal, namesOf } from './given'
import { lantern } from './lantern'
import type { Spec } from './spec'

/** from one lantern to the next */
const GAP = 1.1
/** a board with a question on it, `fare(6, 3)` */
const asks = (text: string): number => Math.min(30, text.length) * 0.6 + 3
/** the names a program ties, and what it says they get. each: one after the other out of that */
type Tied = Map<string, { from: string; each: boolean }>
const wide = (n: string, v: Val, note?: string): number => GAP + lantern([n], v, note === undefined ? {} : { given: true, ...(note && { note }) }).w / 10

/** Everything that hangs there side by side on the widest night, with what these programs hang there themselves. 0: nothing at all. */
export function across(s: Spec, small: readonly string[]): number {
  const code = s.answers[0] ?? s.starter
  const nights = s.task.checks.map(c => tonight(s, c, code)), main = ties(code, s.lang)
  // what a function works with hangs on a rope of its own, in front
  const own = [...main].map(([fn, names]) => {
    if (!fn) return Math.max(0, ...nights.filter(q => !q.fn).map(q => q.wide)) + rope(names, nights[0]?.held)
    const asked = nights.filter(q => q.fn === fn)
    return (asked.length ? Math.max(...asked.map(q => q.wide)) : namesOf(code, fn).reduce((n, p) => n + wide(p, NUMBER), asks(`${fn}(12)`))) + rope(names, nights[0]?.held)
  })
  return Math.max(0, ...nights.map(q => q.wide), ...own, ...small.map(c => rope(ties(c, s.lang).get('')!)))
}

/** What this night brings along, and what the town asks. */
function tonight(s: Spec, c: Check, code: string): { fn: string; wide: number; held: Map<string, Val> } {
  const asked = askedOf(c.call, s.lang, code, c.setup), args = (asked?.args ?? []).map((v, k): [string, Val] => [asked!.names[k] ?? '', v]), held = givenNames(c, s.lang)
  const hung = [...held].filter(([n]) => !args.length || !asked!.used.includes(n))
  return { fn: asked?.fn ?? '', held, wide: [...hung, ...args].reduce((n, [name, v]) => n + wide(name, v, typeof s.given[name] === 'string' ? s.given[name] : ''), c.call ? asks(c.call) : 0) }
}

/** `x = 3`, `a, b = b, a`, `for word in words:` */
const PYTHON = /^\s*(?:for ([\w, ]+) in (.+):|([A-Za-z_]\w*(?:, ?[A-Za-z_]\w*)*) *(?:[-+*/%]|\/\/)?= *(?!=)(.+))$/
/** `int n = 3;`, `for (int i = 0; ...`, `for (String word : words)` */
const JAVA = /^\s*(?:for \()?(?:final )?[A-Za-z_][\w<>[\], ]*? ([A-Za-z_]\w*) (:|=) ([^;{]+)/
/** Those of the program itself under '', those of a function under its name. */
function ties(code: string, lang: Lang): Map<string, Tied> {
  const all = new Map<string, Tied>([['', new Map()]]); let fn = ''
  for (const line of code.split('\n')) {
    const def = lang === 'java' ? null : /^\s*def (\w+)/.exec(line)
    if (def) { all.set((fn = def[1]!), new Map()); continue }
    if (/^\S/.test(line) && lang !== 'java') fn = ''
    const py = lang === 'java' ? null : PYTHON.exec(line), java = lang === 'java' ? JAVA.exec(line) : null, into = all.get(fn)!
    if (java) into.set(java[1]!, { from: java[3]!.replace(/\)\s*$/, ''), each: java[2] === ':' })
    else if (py) for (const n of (py[1] ?? py[3]!).split(',')) if (!into.has(n.trim())) into.set(n.trim(), { from: py[2] ?? py[4]!, each: !!py[1] })
  }
  return all
}

/** Nobody knows yet what a program will hang there, only about how much: a number gets a second digit, and what starts empty gets a few things. */
const NUMBER: Val = { t: 'int', r: '12' }
function rope(names: Tied, held: ReadonlyMap<string, Val> = new Map()): number {
  let sum = 0
  for (const [n, { from, each }] of names) if (!held.has(n)) sum += wide(n, about(from.trim(), each, held))
  return sum
}
function about(from: string, each: boolean, held: ReadonlyMap<string, Val>): Val {
  const v = held.get(from) ?? literal(from)
  if (each) return v?.xs?.length ? v.xs.reduce((a, b) => (b.r.length > a.r.length ? b : a)) : v?.t === 'str' ? { t: 'str', r: '"a"' } : NUMBER
  if (v?.kv && !v.kv.length) return { ...v, r: '{"a": 12, "b": 12}', kv: [['"a"', NUMBER], ['"b"', NUMBER]], n: 2 }
  if (v?.xs && !v.xs.length) return { ...v, r: '[12, 12, 12]', xs: [NUMBER, NUMBER, NUMBER], n: 3 }
  return !v || (v.t === 'int' && v.r.length < 2) ? NUMBER : v.t === 'str' && v.r.length < 6 ? { t: 'str', r: '"abcd"' } : v
}
