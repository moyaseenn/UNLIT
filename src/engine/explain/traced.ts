/**
 * Follows the wrong value back to the line that made it, the way a person with
 * a pencil would: the sign shows 7, line 3 printed it, and line 3 worked out
 * 5 + 2.
 *
 * Everything said here happened in the run. What should have happened instead
 * stays open, because that is not known. A question in the middle of the way is
 * blamed only when other answers to it, and to nothing else, put every night right.
 */
import type { Json } from '../types'
import { align } from './compare'
import { calledIn } from './evidence'
import { code, type Asked, type Back, type Event, type Heard, type Save, type Values } from './heard'
import { finding, firstRow, isList, needs, noText, tonight, written, type Look, type Rule } from './look'
import { called } from './mini/graft'
import { Bag, Dict, lettersOf, Obj, Real, Seq, type Machine, type Value } from './mini/machine'
import { meets, passes } from './mini/rehearse'
import { STEPS } from './mini/slips'
import { Beyond, walk, type Expr, type Stmt } from './mini/tree'
import { plural, printed, rowsOf, short, tall, tick, type Finding } from './say'

/** One place in the program, what it gave there, and what was needed from it. */
interface Spot extends Back { got: Json | undefined; want: Json | undefined; asText: boolean }

const bag = (v: Value): v is Seq | Dict | Bag => v instanceof Seq || v instanceof Dict || v instanceof Bag
const inside = (outer: Stmt, s: Stmt): boolean => { let found = false; walk([outer], { stmt: x => { found ||= x === s } }); return found }
const parting = (a: string, b: string): number => { const i = [...a].findIndex((ch, i) => ch !== b[i]); return i < 0 ? a.length : i }

// Writing a piece of code with tonight's values in it -----------------------------

const JOINTS: Record<string, string> = { and: '&&', or: '||' }
const LEVEL: Record<string, number> = { '+': 5, '-': 5, '*': 6, '/': 6, '//': 6, '%': 6, '**': 8 }
class Unknown extends Error {}
function worked(h: Heard, e: Expr, values: Values, level = 0): string {
  const inner = (x: Expr, n: number) => worked(h, x, values, n), wrap = (text: string, n: number) => (n < level ? `(${text})` : text)
  const shown = (x: Expr) => { const text = code(h.m, values.get(x), 18); if (text === undefined) throw new Unknown(); return text }
  switch (e.k) {
    case 'bin': { const n = LEVEL[e.op] ?? 5; return wrap(`${inner(e.l, n)} ${e.op} ${inner(e.r, n + 0.5)}`, n) }
    case 'un': return e.op !== 'not' ? shown(e) : h.java ? `!${inner(e.x, 9)}` : wrap(`not ${inner(e.x, 3)}`, 3)
    case 'cmp': return wrap([inner(e.l, 4.5), ...e.ops.flatMap((op, i) => (values.has(e.rs[i]!) ? [op, inner(e.rs[i]!, 4.5)] : []))].join(' '), 4)
    case 'bool': { const n = e.op === 'and' ? 2 : 1, seen = e.xs.filter(x => values.has(x)).map(x => inner(x, n + 0.5)); return wrap([...seen, ...(seen.length < e.xs.length ? ['…'] : [])].join(` ${h.java ? JOINTS[e.op] : e.op} `), n) }
    case 'call':
      if (level || e.kw.length || e.args.some(a => a.k === 'star')) return shown(e)
      if (e.fn.k === 'attr' && values.get(e.fn.x) instanceof Obj) throw new Unknown()
      return `${e.fn.k === 'attr' ? `${shown(e.fn.x)}.${e.fn.name}` : e.fn.k === 'name' ? e.fn.id : '…'}(${e.args.map(shown).join(', ')})`
    default: return shown(e)
  }
}
/** the same, in ticks, or nothing when it would be too long to read */
function sum(h: Heard, e: Expr, values: Values): string | undefined {
  try { const text = worked(h, e, values); return text.length <= 40 ? tick(text) : undefined } catch (x) { if (x instanceof Unknown) return undefined; throw x }
}
/** 'Line 3 asks `n > limit`, tonight `4 > 4`', in one way or two */
function asks(k: Look, h: Heard, a: { test: Expr } | { x: Expr }, values: Values): string[] {
  const x = 'test' in a ? a.test : a.x, here = source(k, x), did = sum(h, x, values), L = `Line ${x.line} asks`
  return !did || did === here ? [`${L} ${here}`] : [`${L} ${here}, tonight ${did}`, `${L} ${did}`]
}
const source = (k: Look, x: Expr): string => { const row = k.c.code.split('\n')[x.line - 1] ?? ''; return tick(short(x.endLine === x.line ? row.slice(x.col - 1, x.end - 1) : row.slice(x.col - 1).trim() + ' …', 30)) }
const sit = (x: Expr): Partial<Finding> => ({ line: x.line, ...(x.endLine === x.line && { span: [x.col, x.end] as [number, number] }) })
const answer = (yes: boolean): string => (yes ? 'That is a yes' : 'That is a no')

/** Does it use only what was handed in or typed in, and what a loop is at? Then the line itself is what went wrong. */
function fromOutside(h: Heard, x: Expr, stmt: Stmt): boolean {
  let out = true
  walk([{ ...stmt, k: 'expr', x }], { expr: e => {
    if (e.k === 'name' && (h.plan.saved.has(e.id) || h.plan.own.has(e.id) || e.id === 'self' || e.id === 'this')) out = false
  } })
  return out
}
/** a given name that no line of the program reads */
function unused(k: Look, h: Heard): string | undefined {
  // A night that makes objects has names of its own, and those are not handed in.
  if (k.c.task.mode === 'members' && !calledIn(k.c)?.params.includes(k.given[0]?.name ?? '')) return undefined
  const read = new Set<string>()
  walk(h.plan.tree, { expr: e => { if (e.k === 'name') read.add(e.id) } })
  const id = k.given.find(g => g.name && !read.has(g.name))?.name
  return id && `\`${id}\` ${k.c.value ? 'is handed in' : 'hangs up there tonight'}, and no line uses it. See what the order says about it.`
}

/** A `return` that came before the only line with one of the given names. Then nobody asked about that one tonight. */
function early(k: Look, h: Heard, s: Spot): string | undefined {
  if (s.stmt.k !== 'return') return undefined
  const before = new Set<string>(), after = new Map<string, number>()
  walk(h.plan.tree, { expr: e => { if (e.k === 'name' && (e.line <= s.stmt.line || !after.has(e.id))) { if (e.line <= s.stmt.line) before.add(e.id); else after.set(e.id, e.line) } } })
  const id = k.given.find(g => g.name && !before.has(g.name) && after.has(g.name))?.name, line = after.get(id ?? ''), home = (t: Stmt) => h.plan.around.get(t)?.home
  const there = [...h.plan.mine].filter(t => t.line === line && home(t) === home(s.stmt))
  return there.length && !there.some(t => h.m.ran.get(t)) ? `A \`return\` leaves at once. So line ${line}, the one with \`${id}\`, never got its turn tonight.` : undefined
}

// One answer the other way round --------------------------------------------------

/** All the runs for this together may take so many steps, and a run may ask about so many different values. */
const ALL = 150_000, KINDS = 12

/** The values a question is about: both sides of each comparison in it. */
const sides = (e: Expr): Expr[] => (e.k === 'cmp' ? [e.l, ...e.rs] : e.k === 'bool' ? e.xs.flatMap(sides) : e.k === 'un' && e.op === 'not' ? sides(e.x) : [e])
const about = (m: Machine, parts: Expr[], values: Values): string => parts.map(p => (values.has(p) ? code(m, values.get(p), 60) ?? '?' : '…')).join(' | ')
/**
 * Can another answer to it make sense? A limit or a place can be the wrong one.
 * But `'B' == 'COPY'` is a no for ever, and so is a name that is not in a list.
 */
function arguable(e: Expr): boolean {
  if (e.k === 'bool') return e.xs.every(arguable)
  if (e.k === 'un' && e.op === 'not') return arguable(e.x)
  return e.k === 'cmp' && (e.ops.every(op => /^[<>]=?$/.test(op)) || (/^[=!]=$/.test(e.ops[0]!) && [e.l, ...e.rs].some(p => p.k === 'num' || (p.k === 'str' && p.v.length === 1))))
}

/**
 * Is there another answer to this one question that puts every night right? The
 * same values must get the same answer on every night, so a lucky turn on one
 * night does not count. Gives back the values that need the other answer.
 */
function otherAnswers(k: Look, test: Expr, budget: { left: number }): Set<string> | undefined {
  const { room, bad } = k.r!, parts = sides(test), one = Math.min(STEPS, 1500 + (STEPS - bad.machine.steps) * 3), other = new Set<string>()
  let telling = !k.heard()!.asks.some(a => a.test === test && a.loop)
  const run = (n: number, turns: Set<string>) => {
    const now: Values = new Map(), seen = new Set<string>()
    let m: Machine | undefined
    const o = room.run(n, one, {
      hear: (at, v, machine) => { m = machine; if (parts.includes(at as Expr)) now.set(at as Expr, v) },
      turn: { at: test, now: () => { const key = m ? about(m, parts, now) : ''; now.clear(); seen.add(key); return turns.has(key) } },
    })
    budget.left -= one - Math.max(0, o.machine.steps)
    return { right: passes(o, k.c.task.checks[n]!, k.c.task), seen }
  }
  const nights = k.c.report.checks
  for (const n of [...nights.filter(n => !n.ok), ...nights.filter(n => n.ok)]) {
    const first = run(n.index, other)
    if (first.right) continue
    const kinds = [...first.seen].filter(x => !other.has(x)), mends = n.ok || kinds.length > KINDS ? [] : kinds.filter(x => budget.left > 0 && run(n.index, new Set([...other, x])).right)
    if (mends.length !== 1) return undefined
    // In a loop that looks for one thing, a yes in any round would do. Only a round that stands out tells something.
    telling ||= kinds.length > 1
    other.add(mends[0]!)
  }
  return telling && budget.left > 0 && nights.every(n => run(n.index, other).right) ? other : undefined
}

/** One question is to blame, and every night proves it. */
export const turned: Rule = k => {
  const h = k.heard()
  if (!h) return undefined
  const tests = [...new Set(h.asks.filter(a => h.plan.mine.has(a.stmt) && arguable(a.test)).map(a => a.test))].slice(-8), budget = { left: ALL }
  const found = tests.flatMap(test => {
    try {
      const other = budget.left > 0 ? otherAnswers(k, test, budget) : undefined, parts = sides(test)
      const a = other && h.asks.find(a => a.test === test && other.has(about(h.m, parts, a.values)))
      return a ? [a] : []
    } catch (e) {
      if (e instanceof Beyond) return []
      throw e
    }
  })
  const a = found[0]
  if (!a || found.length > 1) return undefined
  const known = fromOutside(h, a.test, a.stmt), when = a.loop && a.round ? ` in round ${a.round}` : '', turn = 'Down the other road, tonight comes out right.'
  return finding(k, known ? 'wrong-hinge' : 'plain-moth', [
    ...asks(k, h, a, a.values).map(q => `${q}${when}. ${answer(a.yes)}. ${turn}`),
    `The question on line ${a.test.line} gets a ${a.yes ? 'yes' : 'no'}${when}. ${turn}`,
  ], known ? 'Ask that question yourself, out loud, with tonight\'s values in it.' : 'Either the question is off, or one of the values in it. Look at the line that made each of them.', sit(a.test))
}

// From the end of the story back to its start -------------------------------------

/** The value in a print that wrote the first wrong letter. */
function inPrint(k: Look, h: Heard): Spot | undefined {
  const { x, values } = h.end, row = firstRow(k), g = k.g[row]!, w = k.w[row]!
  if (x.k !== 'call' || x.args.some(a => a.k === 'star')) return undefined
  const word = (name: string, usual: string) => { const e = x.kw.find(([n]) => n === name)?.[1], v = e && values.get(e); return e ? (typeof v === 'string' ? v : '') : usual }
  const texts = x.args.map(a => h.m.text(values.get(a) ?? null)), sep = word('sep', ' '), all = texts.join(sep), wrong = parting(g, w)
  // The print has to have written this one row and nothing else.
  const from = all.includes('\n') ? -1 : g.indexOf(all)
  if (from < 0) return undefined
  for (let i = 0, at = from; i < texts.length; at += texts[i]!.length + sep.length, i++) {
    const t = texts[i]!, before = g.slice(0, at), after = g.slice(at + t.length)
    if (wrong < at || wrong > at + t.length) continue
    const fits = w.length >= before.length + after.length && w.startsWith(before) && w.endsWith(after), arg = x.args[i]!, v = values.get(arg) ?? null, want = fits ? w.slice(before.length, w.length - after.length) : undefined
    // An object writes itself with its own toString, and that is where the text was made.
    const own = v instanceof Obj ? h.end.backs.get(x) : undefined
    if (own && h.m.text(own.v) === t) return { ...own, got: t, want, asText: true }
    // Java prints a list as [a, b]. Then the things in it stand across from each other.
    const things = h.java && v instanceof Seq && want !== undefined && /^\[.*\]$/.test(want) ? v.xs.map(y => h.m.text(y)) : undefined
    if (things && `[${things.join(', ')}]` === t && !things.some(y => y.includes(', '))) return { ...h.end, x: arg, v, got: things, want: want === '[]' ? [] : want!.slice(1, -1).split(', '), asText: true }
    return { ...h.end, x: arg, v, got: t, want, asText: true }
  }
  return undefined
}

/** the name, or the field and the object it belongs to, that this spot reads */
function read(h: Heard, s: Spot): { id: string; of?: Obj } | undefined {
  const { x } = s, of = x.k === 'attr' ? s.values.get(x.x) : s.self
  if (x.k === 'attr') return of instanceof Obj ? { id: x.name, of } : undefined
  if (x.k !== 'name') return undefined
  const home = h.plan.around.get(s.stmt)?.home, local = (home?.k === 'def' && home.params.some(p => p.name === x.id)) || h.saves.some(v => v.id === x.id && v.call === s.call && !v.of)
  return !local && of instanceof Obj && of.fields.has(x.id) ? { id: x.id, of } : { id: x.id }
}
/** Everything that was saved there before this moment. The last of it has to be what the spot reads, or something else had a hand in it. */
const savesOf = (h: Heard, s: Spot): Save[] => {
  const from = read(h, s), own = from ? h.saves.filter(v => v.id === from.id && v.at < s.at && v.of === from.of && (from.of || v.call === s.call)) : [], v = own.at(-1)?.v
  return v === s.v || code(h.m, v) === code(h.m, s.v) ? own : []
}

/** a line that would have given the name another value, and that never ran tonight */
function missed(h: Heard, s: Spot, first?: Save): Stmt | undefined {
  const from = read(h, s), homeOf = (t: Stmt) => h.plan.around.get(t)?.home, home = homeOf(s.stmt)
  // A field gets its first value when the object is made, and that is no line that runs.
  return from && [...h.plan.mine].find(t => t !== first?.stmt && (from.of ? homeOf(t) : homeOf(t) === home) && setsName(t, from.id) && !h.m.ran.get(t))
}

/** Goes from a value to the piece of code that made it, as far as that is plain to see. */
function deeper(h: Heard, s: Spot): Spot {
  const { x, v, got, want, values } = s, to = (x: Expr, got: Json | undefined, want: Json | undefined, asText = s.asText) => deeper(h, { ...s, x, v: values.get(x) ?? null, got, want, asText })
  const back = s.backs.get(x)
  if (back && (back.v === v || code(h.m, back.v) === code(h.m, v))) return deeper(h, { ...back, got, want, asText: s.asText })
  if (x.k === 'cond') return to(h.m.truth(values.get(x.test) ?? null) ? x.a : x.b, got, want)
  if (x.k === 'items' && isList(got) && isList(want) && got.length === want.length && x.xs.length === got.length) {
    const i = got.findIndex((g, i) => JSON.stringify(g) !== JSON.stringify(want[i]))
    if (i >= 0) return to(x.xs[i]!, got[i], want[i])
  }
  if (typeof want === 'string' && typeof got === 'string') {
    if (/^(str|\.valueOf|\.toString)$/.test(called(x)) && x.k === 'call' && x.args.length === 1) return to(x.args[0]!, got, want, true)
    // Texts from a row, with something between each two.
    if (called(x) === '.join' && x.k === 'call' && x.fn.k === 'attr' && x.args.length === 1) {
      const sep = values.get(x.fn.x), row = values.get(x.args[0]!)
      if (typeof sep === 'string' && sep && row instanceof Seq && row.xs.join(sep) === got) return to(x.args[0]!, row.xs as string[], want.split(sep), false)
    }
    const parts = x.k === 'bin' && x.op === '+' && lettersOf(v) !== undefined ? [x.l, x.r] : x.k === 'format' && x.parts.every(p => typeof p === 'string' || (!p.spec.length && !p.how)) ? x.parts.map(p => (typeof p === 'string' ? p : p.x)) : []
    const texts = parts.map(p => (typeof p === 'string' ? p : h.m.text(values.get(p) ?? null))), wrong = parting(got, want)
    for (let i = 0, at = 0; i < parts.length; at += texts[i]!.length, i++) {
      const p = parts[i]!, after = texts.slice(i + 1).join('')
      if (wrong > at + texts[i]!.length || (wrong === at + texts[i]!.length && i < parts.length - 1 && after)) continue
      if (typeof p === 'string' || !want.endsWith(after) || want.length < at + after.length) break
      return to(p, texts[i], want.slice(at, want.length - after.length), true)
    }
  }
  if (x.k === 'name' && !bag(v)) {
    const own = savesOf(h, s), only = own[0]
    if (own.length === 1 && only!.stmt.k === 'set' && !missed(h, s, only)) return deeper(h, { ...only!, got, want, asText: s.asText })
  }
  return s
}

// What to say ---------------------------------------------------------------------

export const told: Rule = k => {
  const h = k.heard(), first = h && (k.c.value ? { ...h.end, got: k.c.bad.got, want: k.c.check.want, asText: false } : inPrint(k, h))
  if (!first) return undefined
  const s = deeper(h, first)
  return idle(k, h) ?? rounds(k, h, s) ?? spoken(k, h, s)
}

/** A question that cannot come out otherwise, a road with nothing on it, or a loop that is left in its first round. */
function idle(k: Look, h: Heard): Finding | undefined {
  const set = [...h.plan.mine].find(s => s.k === 'if' && ['lit', 'num', 'str'].includes(s.test.k) && h.m.ran.get(s)) as (Stmt & { k: 'if' }) | undefined
  if (set) return finding(k, 'frozen-answer', `${source(k, set.test)} on line ${set.line} is always a ${h.m.truth((set.test as { v: Value }).v) ? 'yes' : 'no'}, whatever I am given.`, 'A question needs something in it that can change, such as a name.', sit(set.test))
  const out = [...h.plan.mine].find(s => (s.k === 'return' || s.k === 'break') && h.m.ran.get(s) === 1 && hurry(h, s) > 1)
  if (out) return finding(k, 'early-bird', `Line ${out.line} leaves the loop in its very first round. There were ${hurry(h, out)} things to look at tonight.`, 'No question stands in front of that line, so no second round ever comes. Leave when the answer is certain, and not before.', { line: out.line })
  const s = [...h.plan.mine].find(s => s.k === 'pass' && h.m.ran.get(s) && !h.plan.around.get(s)?.catching), n = s ? h.m.ran.get(s)! : 0
  return s && finding(k, 'dead-end', `Line ${s.line} says \`pass\`, which does nothing. I came there ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`} tonight.`, '`pass` keeps a road open while it is empty. See if something has to happen there.', { line: s.line })
}

/** For a line that leaves its loop without any question: how many things that loop had to walk through. */
function hurry(h: Heard, s: Stmt): number {
  const at = h.plan.around.get(s), loop = at?.loops.at(-1), row = loop?.k === 'for' && loop.body === at?.block ? h.rows.get(loop.iter) : undefined
  return row instanceof Seq ? row.xs.length : typeof row === 'string' ? row.length : 0
}

function spoken(k: Look, h: Heard, s: Spot): Finding | undefined {
  const { x, v, want } = s, L = `Line ${x.line}`, plain = code(h.m, v)
  // The night brings lines of its own, and nobody can see those.
  if (plain === undefined || !h.plan.mine.has(s.stmt) || bag(v)) return undefined
  const gave = s.asText ? printed(h.m.text(v)) : tick(plain), known = fromOutside(h, x, s.stmt), spare = unused(k, h) ?? early(k, h, s), did = sum(h, x, s.values)
  const row = Math.max(0, firstRow(k)), part = s.asText && String(s.got) !== k.g[row]
  const need = want === undefined ? needs(k, printed(k.w[row]!)) : part ? (k.c.value ? `${tall(printed(String(want)))} was needed in that place.` : `The sign has ${printed(String(want))} in that place.`) : needs(k, s.asText ? printed(String(want)) : tick(short(written(k, want))))
  // A yes or no that a question gave.
  if (typeof v === 'boolean' && !['lit', 'name', 'attr', 'call', 'sub'].includes(x.k) && String(want).toLowerCase() === String(!v)) {
    const then = `${answer(v)}, and tonight needs a ${v ? 'no' : 'yes'}.`
    return finding(k, known ? 'wrong-hinge' : 'plain-moth', [...asks(k, h, s, s.values).map(q => `${q}. ${then}`), `The question on line ${x.line} gets a ${v ? 'yes' : 'no'}, and tonight needs a ${v ? 'no' : 'yes'}.`], spare ?? (known ? 'Ask that question yourself, out loud, with tonight\'s values in it.' : 'If one of those values looks wrong, go to the line that made it.'), sit(x))
  }
  const said = fixed(k, h, s, gave, need) ?? history(k, h, s, need)
  if (said) return said
  // Two boxes and three quarters are three boxes, and nobody rounded anything.
  const whole = Number(String(want ?? 'none'))
  if (x.k === 'bin' && !Number.isInteger(Number(plain)) && Number.isInteger(whole) && Math.ceil(Number(plain)) === whole && !/\bround\(|:\.0f/i.test(k.c.answer ?? '')) {
    return finding(k, 'cut-coin', [did && `${L} works out ${did} and gets ${gave}. What is left over counts as one more.`, `${L} gets ${gave}. What is left over counts as one more.`],
      h.java ? 'A division of whole numbers drops the rest. `%` says how much that is.' : ['`//` drops what is left over, and `%` says how much that is.', '`//` drops what is left over.', 'A piece of one still counts as a whole one.'], sit(x))
  }
  if (x.k === 'bin' && (typeof v === 'number' || v instanceof Real)) {
    const wrongSum = known && (typeof want === 'number' || /^-?\d/.test(String(want ?? '')))
    return finding(k, wrongSum ? 'crossed-sign' : 'plain-moth', [did && `${L} works out ${did} and gets ${gave}. ${need}`, `${L} works out ${source(k, x)} and gets ${gave}. ${need}`, `${L} gets ${gave}. ${need}`],
      spare ?? (wrongSum ? 'Work tonight out in your head, one step at a time. The line leaves one of them out, or does one too often.' : 'If one of those numbers looks wrong, go to the line that made it.'), sit(x))
  }
  if (x.k === 'sub' && x.i.k !== 'slice') {
    const from = s.values.get(x.x), at = code(h.m, s.values.get(x.i))
    if (from instanceof Dict) return finding(k, 'plain-moth', [at && `${L} looks under the key ${tick(at)} and finds ${gave}. ${need}`, `${L} takes ${source(k, x)} and gets ${gave}. ${need}`], spare ?? tonight(k), sit(x))
    return finding(k, known ? 'wrong-hook' : 'plain-moth', [at && `${L} takes the one in place ${tick(at)} and gets ${gave}. ${need}`, `${L} takes ${source(k, x)} and gets ${gave}. ${need}`], spare ?? (h.java ? 'Places count from `0`. Say in words which one you mean, then count to it.' : ['Places count from `0`, and `-1` is the last one. Say in words which one you mean, then count to it.', 'Places count from `0`. Say in words which one you mean, then count to it.']), sit(x))
  }
  if (x.k === 'call') return finding(k, 'plain-moth', [did && `${L} works out ${did} and gets ${gave}. ${need}`, `${L} works out ${source(k, x)} and gets ${gave}. ${need}`], spare ?? tonight(k), sit(x))
  // It is right, and something else on that line is not.
  if (need === needs(k, gave)) return undefined
  if (x.k === 'name' || x.k === 'attr') return finding(k, 'plain-moth', [`${L} uses ${source(k, x)}, and tonight that is ${gave}. ${need}`], spare ?? tonight(k), sit(x))
  return undefined
}

/** The questions of a program that does the job, with the first two the other way round: the line of the one that has to come first, or 0. `!=` is `==` seen from the other side. */
function sooner(k: Look): number {
  const asked = (text: string): { q: string; line: number }[] => rowsOf(text).flatMap((r, i) => { const q = /^\s*(?:el)?if\s+(.+?)\s*:\s*$/.exec(noText(r))?.[1]; return q ? [{ q: q.replace(/\s+/g, '').replace('!=', '=='), line: i + 1 }] : [] })
  const [mine, ...rest] = asked(k.c.code), [first, second] = asked(k.c.answer ?? '')
  return mine && first && second && mine.q !== first.q && mine.q === second.q ? rest.find(r => r.q === first.q)?.line ?? 0 : 0
}

/** The answer is a value somebody typed in, and a question sent me to it. */
function fixed(k: Look, h: Heard, s: Spot, gave: string, need: string): Finding | undefined {
  const { x, want } = s
  if (!(x.k === 'str' || x.k === 'num' || x.k === 'lit' || (x.k === 'un' && x.x.k === 'num'))) return undefined
  const asked = h.asks.filter(a => a.at < s.at && a.call === s.call), last = asked.at(-1), line = typeof want === 'string' ? lineSaying(h, want) : undefined
  // The needed word is in the program, and no road led to it.
  if (last && line && line !== x.line) {
    const then = `${answer(last.yes)}, and out came ${gave}.`, first = sooner(k)
    return finding(k, fromOutside(h, last.test, last.stmt) ? 'wrong-hinge' : 'plain-moth', [...asks(k, h, last, last.values).map(q => `${q}. ${then} ${need}`), `The answer on line ${last.test.line} was a ${last.yes ? 'yes' : 'no'}, and out came ${gave}. ${need}`],
      [first > 0 && `The first yes wins, and the rest is never asked. The question from line ${first} has to come first.`, `${tall(printed(want as string))} stands on line ${line}, and tonight no road led there.`], sit(last.test))
  }
  if (line || typeof want !== 'string' || !/\p{L}{2}/u.test(want) || /^(true|false|null|none)$/i.test(want) || k.given.some(g => g.text.includes(want)) || !k.c.report.checks.some(n => n.ok)) return undefined
  return finding(k, 'forgotten-corner', [`Tonight ${gave} came out, from line ${x.line}. ${tall(printed(want))} was needed, and no line of the program says that.`, `${tall(printed(want))} was needed tonight, and no line of the program says that.`], unused(k, h) ?? tonight(k), { line: x.line })
}
/** the line where this word stands in the program */
function lineSaying(h: Heard, word: string): number | undefined {
  let line: number | undefined
  walk(h.plan.tree, { expr: e => { if (e.k === 'str' && e.v === word) line ??= e.line } })
  return line
}

/** The value has a name. How it came to be what it is, step by step. */
function history(k: Look, h: Heard, s: Spot, need: string): Finding | undefined {
  const own = savesOf(h, s), from = read(h, s), { x } = s
  if (!from || (!own.length && !from.of)) return undefined
  const show = (v: Value) => tick(code(h.m, v, 16) ?? '…'), name = source(k, x), end = own.at(-1), first = own[0]
  const right = (v: Value) => (s.asText ? h.m.text(v) === String(s.want) : meets(v, s.want)), at = own.findLastIndex(e => right(e.v))
  // It was right for a while. The first value does not count, since every total begins somewhere.
  if (s.want !== undefined && at > 0 && at < own.length - 1) {
    const next = own[at + 1]!, who = next.who
    return finding(k, next.stmt.k === 'aug' ? 'plain-moth' : 'forgetter', [`${name} was ${show(own[at]!.v)} for a while, and that was needed. Then line ${next.stmt.line} made it ${show(next.v)}.`],
      who ? `That happened when \`${who[0]}\` was ${show(who[1])}. See what should have kept me from that line.` : 'See what should have kept me from that line at that moment.', { line: next.stmt.line })
  }
  if (own.length < 2) {
    const other = missed(h, s, first), stays = first ? ` from line ${first.stmt.line}` : '', maker = first && h.plan.around.get(first.stmt)?.home
    // A word that stands nowhere in the program says more than the road I did not take.
    const corner = other && first && fixed(k, h, { ...s, ...first }, tick(code(h.m, s.v) ?? '…'), need)
    if (corner?.species === 'forgotten-corner') return corner
    if (!other) return first && from.of && first.stmt.line !== x.line && maker?.k === 'def' && !/^(__init__|<init>|<compact>)$/.test(maker.name) ? finding(k, 'plain-moth', [`Line ${first.stmt.line} set ${name} to ${show(first.v)}, and line ${x.line} uses that. ${need}`], tonight(k), { line: first.stmt.line }) : undefined
    const guard = h.plan.around.get(other)?.ifs.at(-1), asked = h.asks.filter(a => a.stmt === guard && (from.of ? a.self === from.of : a.call === s.call)), nos = asked.length > 0 && !asked.some(a => a.yes)
    const why = nos ? `The question on line ${guard!.line} got a no ${asked.length === 1 ? 'tonight' : `all ${asked.length} times`}` : `Line ${other.line} never ran tonight`
    return finding(k, 'stale-loaf', [`${why}, so ${name} is still ${show(s.v)}${stays}. ${need}`, `${why}, so ${name} is still ${show(s.v)}. ${need}`], tonight(k), { line: nos ? guard!.line : first?.stmt.line ?? other.line })
  }
  const steps = own.map(e => show(e.v)).filter((t, i, all) => t !== all[i - 1]), some = steps.length > 5 ? [...steps.slice(0, 4), '…', steps.at(-1)!] : steps
  if (steps.length < 2) return undefined
  const round = own.some(e => e.loop)
  return finding(k, 'plain-moth', [`${name} goes ${some.join(', ')} tonight. ${need}`, `${name} ends at ${steps.at(-1)} tonight. ${need}`],
    round ? `Press Esc, then walk through it with the arrow keys. Look at ${name} after every round, and stop where it goes wrong.` : `Press Esc, then walk through it with the arrow keys. Look at ${name} after every line, and stop where it goes wrong.`, { line: end!.stmt.line })
}
const setsName = (s: Stmt, id: string): boolean => (s.k === 'aug' ? [s.target] : s.k === 'set' ? s.targets : []).some(t => (t.k === 'name' && t.id === id) || (t.k === 'attr' && t.name === id))

// Rows that a loop put together ---------------------------------------------------

/** Which round put the wrong thing in, or left the right one out. */
function rounds(k: Look, h: Heard, s: Spot): Finding | undefined {
  const { got, want, x, v } = s
  if (!(v instanceof Seq) || !isList(got) || !isList(want)) return undefined
  const made = savesOf(h, s), from = x.k === 'comp' ? x : made.length === 1 && made[0]!.x.k === 'comp' ? made[0]!.x : undefined
  const puts = h.puts.filter(p => p.call === s.call && p.at < s.at && h.plan.mine.has(p.stmt) && p.row === (from ?? (x.k === 'name' ? x.id : '')))
  // Only when these things, one after the other, are exactly the row that came out.
  if (!puts.length || puts.length !== got.length || !puts.every((p, i) => (s.asText ? h.m.text(p.v) === got[i] : meets(p.v, got[i])))) return undefined
  const a = got.map(g => JSON.stringify(g)), b = want.map(w => JSON.stringify(w)), show = (json: string) => (s.asText ? printed(JSON.parse(json) as string, 20) : tick(short(written(k, JSON.parse(json) as Json), 20)))
  if (a.length === b.length) {
    const i = a.findIndex((g, i) => g !== b[i])
    return i < 0 ? undefined : spoken(k, h, deeper(h, { ...puts[i]!, got: got[i], want: want[i], asText: s.asText }))
  }
  const pairs = align(a, b), loop = puts[0]!.loop, asked = h.asks.filter(q => q.call === s.call && (from?.k === 'comp' ? from.gens[0]!.tests.includes(q.test) : q.loop === loop))
  const blame = (q: Asked, then: string) => { const known = fromOutside(h, q.test, q.stmt); return finding(k, known ? 'wrong-hinge' : 'plain-moth', [...asks(k, h, q, q.values).map(said => `${said}. ${answer(q.yes)}, so ${then}`), `The answer on line ${q.test.line} was a ${q.yes ? 'yes' : 'no'}, so ${then}`], known ? 'Take that one value through the question by hand, and see what it leaves out.' : 'Either the question is off, or one of the values in it.', sit(q.test)) }
  if (pairs.length === b.length && a.length > b.length) {
    const kept = new Set(pairs.map(([i]) => i)), i = a.findIndex((_, i) => !kept.has(i)), put = puts[i]!, twice = b.includes(a[i]!)
    const why = from ? asked.filter(q => q.yes)[i] : asked.filter(q => q.yes && q.round === put.round && inside(q.stmt, put.stmt)).at(-1)
    if (why) return blame(why, `${show(a[i]!)} went in${twice ? ' again' : ''}. Tonight does not need it${twice ? ' twice' : ''}.`)
    return put.who && !twice ? finding(k, 'plain-moth', [`${tall(show(a[i]!))} went in when \`${put.who[0]}\` was ${tick(code(h.m, put.who[1], 16) ?? '…')}. Tonight does not need it.`], 'No question on the way there could have kept it out.', { line: put.stmt.line }) : undefined
  }
  if (pairs.length !== a.length || a.length > b.length) return undefined
  const there = new Set(pairs.map(([, j]) => j)), j = b.findIndex((_, j) => !there.has(j)), lost = show(b[j]!)
  // The needed thing was in the loop's hand, and a question turned it away.
  const hands = (from?.k === 'comp' ? from.gens[0]!.target : loop?.k === 'for' ? loop.target : undefined), itself = hands?.k === 'name' && puts.every(p => p.x.k === 'name' && p.x.id === hands.id)
  const away = itself ? asked.find(q => { const at = atHand(q, from); return !q.yes && at !== undefined && JSON.stringify(s.asText ? h.m.text(at) : plainOf(at)) === b[j] && (from || inside(q.stmt, puts[0]!.stmt)) }) : undefined
  if (away) return blame(away, `${lost} stayed out. It was needed.`)
  // One thing for every round, and one round with nothing.
  if (from || !loop || (h.m.ran.get(loop.body[0]!) ?? 0) !== b.length || !pairs.every(([i, j]) => puts[i]!.round === j + 1)) return undefined
  const at = asked.filter(q => q.round === j + 1).at(-1), hand = at?.who, value = hand && code(h.m, hand[1], 16)
  return finding(k, 'forgotten-corner', [value && `\`${hand[0]}\` is ${tick(value)} in round ${j + 1}, and nothing went in. ${lost} was needed there.`, `Round ${j + 1} of the loop put nothing in. ${lost} was needed there.`], `The loop made ${plural(b.length, 'round')}, and tonight every one of them has to put something in.`, { line: at?.test.line ?? loop.line })
}
/** the thing the loop or the comprehension was at when it asked */
function atHand(q: Asked & Event, comp: Expr | undefined): Value | undefined {
  const t = comp?.k === 'comp' ? comp.gens[0]!.target : undefined
  return comp ? (t?.k === 'name' ? [...q.values].find(([e]) => e.k === 'name' && e.id === t.id)?.[1] : undefined) : q.who?.[1]
}
const plainOf = (v: Value): Json | undefined => (v === null || typeof v !== 'object' ? v : v instanceof Real ? v.v : v instanceof Seq ? v.xs.map(x => plainOf(x) ?? null) : undefined)
