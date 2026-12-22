/**
 * The facts about one proven slip, and the small pieces of sentences that both
 * languages use to tell it.
 */
import { Bag, Dict, lettersOf, Real, Seq, type Machine, type Value } from './mini/machine'
import type { Slip } from './mini/slips'
import { walk, type At, type Expr, type Stmt } from './mini/tree'
import { tick, type Case, type Ways } from './say'

/** The facts about one slip, ready to be put into sentences. */
export interface Look {
  c: Case
  slip: Slip
  m: Machine
  java: boolean
  /** 'Line 3', and 'line 3' for the middle of a sentence */
  L: string
  l: string
  /** the code the slip is about, in ticks */
  code: string
  /** the code of any part of the tree, in ticks */
  text(at: At): string
  /** a value as the language writes it, in ticks; nothing when it cannot be written */
  value(v: Value | undefined): string | undefined
  /** what the watched code came to, the first time it ran tonight and the last time */
  gave: string | undefined
  last: string | undefined
  /** the parts it was made from */
  parts: (string | undefined)[]
  /** how often the line ran tonight */
  times: number
  /** the first row of the sign that this line made */
  readonly shown: string | undefined
  /** a value the night hands over, by name */
  given(name: string): Value | undefined
  tree: Stmt[]
}

export type Told = { species?: string; say: Ways; more?: Ways | undefined; fix?: string }
export type Teller = (k: Look) => Told
export type Row = [species: string, tell: Teller]

/** The kind of a value in plain words. */
export function kindWord(v: Value | undefined): string {
  if (v === null || v === undefined) return 'nothing'
  if (lettersOf(v) !== undefined) return 'a text'
  if (typeof v === 'boolean') return 'a yes or no'
  if (typeof v === 'number') return 'a whole number'
  if (v instanceof Real) return 'a decimal'
  if (v instanceof Dict) return 'a dictionary'
  if (v instanceof Bag) return 'a set'
  if (v instanceof Seq) return v.kind === 'tuple' ? 'a tuple' : v.kind === 'array' ? 'an array' : 'a list'
  return 'something else'
}

export const SIGNS: Ways = ['Say the sum in words first. More is `+`, less is `-`, so many times is `*`, shared out is `/`.', 'Say the sum in words first. The mark on the line has to say the same.']
export const LIMITS: Record<string, string> = {
  '>': '`>` leaves the limit itself out. `>=` lets it in.', '>=': '`>=` lets the limit itself in. `>` leaves it out.',
  '<': '`<` leaves the limit itself out. `<=` lets it in.', '<=': '`<=` lets the limit itself in. `<` leaves it out.',
}
export const ASKS: Record<string, string> = {
  '>': 'if the left side is bigger', '<': 'if the left side is smaller', '>=': 'if the left side is bigger or the same', '<=': 'if the left side is smaller or the same',
  '==': 'if the two sides are the same', '!=': 'if the two sides differ', 'in': 'if the left side is somewhere in the right one', 'not in': 'if the left side is nowhere in the right one',
  'is': 'if the two are one and the same thing', 'is not': 'if the two are not one and the same thing',
}
/** what easily confused tools do */
export const DOES: Record<string, string> = {
  '.upper': 'makes every letter a capital', '.lower': 'makes every letter small', '.title': 'gives every word a capital', '.capitalize': 'gives only the first letter a capital',
  '.startswith': 'looks at the front', '.endswith': 'looks at the end', '.find': 'finds the first place', '.rfind': 'finds the last place',
  '.strip': 'cuts spaces at both ends', '.lstrip': 'cuts spaces at the front', '.rstrip': 'cuts spaces at the end',
  '.append': 'puts in one thing, even a whole list', '.extend': 'puts in the things one by one', '.keys': 'gives the keys', '.values': 'gives the values', '.items': 'gives both together',
  '.remove': 'takes out the first one that is equal', '.pop': 'takes out the last one', 'sorted': 'puts them in order', 'list': 'makes a copy as it is',
  '.ljust': 'puts the spaces after', '.rjust': 'puts the spaces before', '.center': 'puts spaces on both sides', 'any': 'says yes when one is yes', 'all': 'says yes when every one is yes',
  'len': 'counts the things', 'sum': 'adds them up', 'max': 'takes the biggest', 'int': 'cuts off what is after the point', 'float': 'keeps what is after the point',
  'round': 'goes to the nearest whole number', 'floor': 'goes down', 'ceil': 'goes up', '.floor': 'goes down', '.ceil': 'goes up', '.round': 'goes to the nearest whole number',
  '.toUpperCase': 'makes every letter a capital', '.toLowerCase': 'makes every letter small', '.trim': 'cuts spaces at both ends', '.stripLeading': 'cuts spaces at the front', '.stripTrailing': 'cuts spaces at the end',
  '.startsWith': 'looks at the front', '.endsWith': 'looks at the end', '.contains': 'looks anywhere inside', '.equals': 'wants all of it the same', '.indexOf': 'finds the first place', '.lastIndexOf': 'finds the last place',
  '.isEmpty': 'says yes when there is nothing in it, not even a space', '.isBlank': 'says yes when there is nothing but spaces', '.isDigit': 'asks for a digit', '.isLetter': 'asks for a letter',
  '.next': 'reads one word', '.nextLine': 'reads the rest of the line', '.put': 'puts the new value over the old one', '.putIfAbsent': 'puts a value in only when the key is new',
  '.getFirst': 'looks at the first one', '.getLast': 'looks at the last one', '.poll': 'takes out the first one', '.pollLast': 'takes out the last one', '.addFirst': 'puts it at the front', '.addLast': 'puts it at the end',
}
/** what taking a tool away puts right */
export const NEEDLESS: Record<string, string> = {
  str: 'paper-number', int: 'paper-number', float: 'paper-number', '.lower': 'tall-letter', '.upper': 'tall-letter', '.title': 'tall-letter', '.capitalize': 'tall-letter',
  '.strip': 'wide-gap', '.lstrip': 'wide-gap', '.rstrip': 'wide-gap', len: 'wrong-hook', sorted: 'shuffler', reversed: 'shuffler', set: 'wrong-jar', list: 'wrong-jar', tuple: 'wrong-jar', '.split': 'wrong-jar',
  round: 'cut-coin', abs: 'crossed-sign', '.copy': 'twin', HashSet: 'wrong-jar', LinkedHashSet: 'wrong-jar', TreeSet: 'wrong-jar',
  '.toLowerCase': 'tall-letter', '.toUpperCase': 'tall-letter', '.equalsIgnoreCase': 'tall-letter', '.trim': 'wide-gap', '.reversed': 'mirror-wing', '.abs': 'crossed-sign', '.round': 'cut-coin', '.floor': 'cut-coin', '.ceil': 'cut-coin',
}

const inside = (tree: Expr, node: unknown): boolean => {
  let found = false
  walk([{ line: 0, col: 0, endLine: 0, end: 0, k: 'expr', x: tree }], { expr: e => { found ||= e === node } })
  return found
}

/** What followed from a yes or a no: which road was taken. */
export function road(k: Look, yes: boolean): string {
  const again = yes ? 'That is a yes, so I went round again.' : 'That is a no, so I stopped.'
  let out = yes ? 'That is a yes.' : 'That is a no.'
  walk(k.tree, { stmt: s => {
    if (s.k === 'if' && inside(s.test, k.slip.watch)) out = yes ? 'That is a yes, so I took that road.' : s.other.length ? 'That is a no, so I took the other road.' : 'That is a no, so I walked past.'
    if ((s.k === 'while' || s.k === 'again' || s.k === 'loop') && s.test && inside(s.test, k.slip.watch)) out = again
  } })
  return out
}

/** The comparison with its values, at the moment when the slip decided it. */
export function asked(k: Look): { values: string; yes: boolean } | undefined {
  const { watch, was, now } = k.slip
  if (watch.k !== 'cmp' || !was) return undefined
  for (const parts of k.m.seen) for (let i = 0; i + 1 < parts.length; i++) {
    if (watch.ops[i] !== was) continue
    const [a, b] = [parts[i]!, parts[i + 1]!], yes = k.m.test(was, a, b)
    if (now && k.m.test(now, a, b) === yes) continue
    const x = k.value(a), y = k.value(b)
    if (x && y) return { values: tick(`${x.slice(1, -1)} ${was} ${y.slice(1, -1)}`), yes }
  }
  return undefined
}

export const question = (more: (k: Look) => Ways | undefined): Teller => k => {
  const a = asked(k), here = k.text(k.slip.watch)
  return {
    say: a ? [`${k.L} asks ${a.values}. ${road(k, a.yes)}`, `${k.L} asks ${here}. ${road(k, a.yes)}`, `${k.L} asks a question, and tonight the answer is ${a.yes ? 'yes' : 'no'}.`]
      : [`${k.L} asks ${here}. Tonight that came out as ${k.gave ?? 'the other answer'}.`, `${k.L} asks a question that comes out the wrong way tonight.`],
    more: more(k),
  }
}

/** The numbers a range gives, written out. */
export function counted(k: Look): { list: string; from: number; to: number } | undefined {
  const nums = (k.m.seen[0] ?? []).slice(1)
  if (!nums.length || !nums.every(n => typeof n === 'number')) return undefined
  const [a, b, by = 1] = nums as number[], from = b === undefined ? 0 : a!, to = b ?? a!
  if (!by) return undefined
  const all: number[] = []
  for (let n = from; (by > 0 ? n < to : n > to) && all.length < 6; n += by) all.push(n)
  const last = from + Math.max(0, Math.ceil((to - from) / by) - 1) * by
  return { list: !all.length ? 'nothing at all' : all.length > 5 ? `\`${from}\` up to \`${last}\`` : tick(all.join(', ')), from, to }
}

export const nameIn = (s: Stmt | Expr): string | undefined => {
  if (s.k === 'local') return s.name
  const t = s.k === 'set' ? s.targets[0] : s.k === 'aug' ? s.target : s as Expr
  return t?.k === 'name' ? t.id : undefined
}
export const isPrint = (s: Expr | Stmt): boolean => s.k === 'expr' && s.x.k === 'call' && (s.x.fn.k === 'name' ? s.x.fn.id === 'print' : s.x.fn.k === 'attr' && /^print/.test(s.x.fn.name))
export const loopAround = (k: Look): (Stmt & { body: Stmt[] }) | undefined => {
  let out: Stmt | undefined
  walk(k.tree, { stmt: (s, _b, _i, around) => { if (s === k.slip.watch) out = around.findLast(a => a.k === 'for' || a.k === 'while' || a.k === 'loop' || a.k === 'again') } })
  return out as (Stmt & { body: Stmt[] }) | undefined
}
/** the `return` above a line in its own block, which keeps it from ever running */
export const leaverAbove = (k: Look): Stmt | undefined => {
  let out: Stmt | undefined
  walk(k.tree, { stmt: (s, block, i) => { if (s === k.slip.watch) out = block.slice(0, i).findLast(a => a.k === 'return') } })
  return out
}
/** the first statement that begins on this line */
export const statementOn = (k: Look, line: number): Stmt | undefined => {
  let out: Stmt | undefined
  walk(k.tree, { stmt: s => { if (s.line === line) out ??= s } })
  return out
}
/** Is the name that this line sets the best one so far: compared with the others, and replaced when one of them wins? */
export const rival = (k: Look): boolean => {
  const id = nameIn(k.slip.watch)
  let out = false
  if (id) walk(k.tree, { stmt: s => {
    if (s.k === 'if' && s.test.k === 'cmp' && [s.test.l, ...s.test.rs].some(e => e.k === 'name' && e.id === id)) out ||= s.body.some(b => b.k === 'set' && nameIn(b) === id)
  } })
  return out
}
export const often = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)
/** the piece of a sum that is worked out before the rest */
export const firstDone = (e: Expr): Expr => (e.k === 'bin' ? (e.l.k === 'bin' ? firstDone(e.l) : e.r.k === 'bin' ? firstDone(e.r) : e) : e)
/** the sum with its values: `10 + 3` */
export function sum(k: Look): string {
  const w = k.slip.watch, [a, b] = k.parts
  return a && b && (w.k === 'bin' || w.k === 'aug') ? tick(`${a.slice(1, -1)} ${w.op} ${b.slice(1, -1)}`) : k.code
}
export const result = (k: Look): string | undefined => (k.slip.watch.k === 'aug' ? k.parts[2] : k.gave)
/** a list or a dictionary, whichever is shared */
export const sharedKind = (k: Look): string => ([...k.m.gave, ...k.m.seen.flat(), k.slip.now ? k.given(k.slip.now) : undefined].some(v => v instanceof Dict) ? 'dictionary' : 'list')
