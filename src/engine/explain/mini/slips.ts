/**
 * Finds the one thing that, changed, makes a wrong program right.
 *
 * A guess about a mistake is worth nothing until it has been tried. So the
 * program is run here first exactly as it stands, and must give exactly what
 * the real engine reported. Only then are single small edits tried, likeliest
 * first, and one is believed only when every try would come out right.
 */
import type { Lang, RunError, RunReport, Task } from '../../types'
import { JAVA, PYTHON } from './dialect'
import { editsFor } from './edits'
import { wordsIn } from './edits-words'
import type { Edit } from './graft'
import { Bag, Dict, lettersOf, Real, Seq, type Machine, type Value } from './machine'
import { javaRoom, meets, passes, pythonRoom, seen, type Outcome, type Room } from './rehearse'
import { Beyond, walk, type At, type Expr, type Stmt } from './tree'

export interface Slip extends Edit {
  /** the file it is in; '' is the main program */
  file: string
  /** the first try that fails, run as the player wrote it, with the parts of the watched node */
  as: Outcome
}

export interface Rehearsal {
  room: Room
  /** the first failing try, run here */
  bad: Outcome
  slip?: Slip
  /** the likeliest change on one line alone that would do as well */
  on(line: number): Slip | undefined
  /** Would every night come out right with this change? */
  mends(change: () => () => void): boolean
}

/** Steps for the program as it stands, and for all the edits together: well under a tenth of a second. */
export const STEPS = 60_000
const ALL = 300_000

export function rehearse(lang: Lang, code: string, task: Task, report: RunReport, files: Record<string, string>): Rehearsal | undefined {
  if (lang === 'git') return undefined
  try {
    const room = lang === 'java' ? javaRoom(code, task) : pythonRoom(code, task, files)
    const first = report.checks.findIndex(c => !c.ok)
    // One night may come to something this small reader does not know, like the root of a number below zero. The others still show that it reads the program right, and a change has to light that night as well.
    const runs = report.checks.map((c, i) => (i === Math.max(0, first) ? room.run(c.index, STEPS) : within(() => room.run(c.index, STEPS))))
    if (!report.checks.every((c, i) => !runs[i] || agrees(runs[i], c, task))) return undefined
    // A program that never ends says nothing about how long the right one takes. Its other nights do, and without any the right one is taken to be short.
    const ran = runs.filter(o => o !== undefined), ends = ran.filter(o => !/Limit$/.test(o.error ?? '')), used = Math.max(0, ...ends.map(o => STEPS - o.machine.steps)), endless = ends.length < ran.length
    // An edit that starts to run much longer than the original has made an endless loop.
    const one = Math.min(STEPS, 6000 + used * 4), bad = report.checks[Math.max(0, first)]?.index ?? 0
    const find = (only?: number) => (first < 0 ? undefined : findSlip(room, lang, task, bad, one, only, endless ? 2 * ALL : ALL)), slip = find(), purse = { left: ALL }
    return { room, bad: runs[Math.max(0, first)]!, ...(slip && { slip }), on: find, mends: change => first >= 0 && purse.left > 0 && lights(room, task, bad, one, change, purse) }
  } catch (e) {
    if (e instanceof Beyond) return undefined
    throw e
  }
}

/** What this gives, or nothing when it is more than this small reader knows. */
function within<T>(run: () => T): T | undefined { try { return run() } catch (e) { if (e instanceof Beyond) return undefined; throw e } }

/** The piece of code that was at work when an error came, and the values it was made from, as the language writes them; '' for one that cannot be written. */
export interface Culprit { at?: At; parts: string[] }

export function culprit(r: Rehearsal, lang: Lang, error: RunError, n: number): Culprit {
  if (lang === 'java') return lastAtWork(r, error.line, n)
  let node: Expr | Stmt | undefined
  const here = (e: Expr | Stmt) => e.line === error.line && e.col === error.col && e.endLine === e.line && e.end === error.endCol
  walk(r.room.trees.get(error.file ?? '') ?? [], { expr: e => { if (!node && /^(bin|cmp|call|sub|un)$/.test(e.k) && here(e)) node = e }, stmt: s => { if (s.k === 'aug' && here(s)) node = s } })
  if (!node) return { parts: [] }
  const m = r.room.run(n, STEPS, { watch: node }).machine, parts = m.seen.at(-1) ?? []
  return { parts: writtenOut(m, node.k === 'cmp' ? parts.slice(-2) : parts) }
}
function writtenOut(m: Machine, vs: Value[]): string[] {
  m.steps = 20_000
  return vs.map(v => { try { return m.repr(v) } catch { return '' } })
}

/**
 * Java names only the line. The last thing whose value was heard before the
 * error is a part of the piece that then failed.
 */
function lastAtWork(r: Rehearsal, line: number | undefined, n: number): Culprit {
  let last: Expr | Stmt | undefined
  const values = new Map<unknown, Value>()
  const m = r.room.run(n, STEPS, { hear: (at, v) => { last = at; values.set(at, v) } }).machine, stmt = m.now?.stmt
  if (!line || !stmt || !last || stmt.line > line || stmt.endLine < line) return { parts: [] }
  const holder = (part: unknown): Expr | undefined => {
    let found: Expr | undefined
    walk([stmt], { expr: e => { if (Object.values(e).some(v => v === part || (Array.isArray(v) && v.includes(part)))) found = e } })
    return found
  }
  // A value that broke on its way into a name has no piece around it.
  let at = holder(last) ?? (last.k === 'call' ? last : undefined)
  // What stands in front of the brackets is only the handle of the call.
  if (at?.k === 'attr') { const call = holder(at); if (call?.k === 'call' && call.fn === at) at = call }
  if (!at) return { parts: [] }
  const parts = at.k === 'call' ? [at.fn.k === 'attr' ? at.fn.x : at.fn, ...at.args] : at.k === 'bin' ? [at.l, at.r] : at.k === 'sub' ? [at.x, at.i] : at.k === 'cast' ? [at.x] : []
  return { at, parts: writtenOut(m, parts.map(p => values.get(p) ?? null)) }
}

/** Did this run here end the way the real one did? */
export function agrees(o: Outcome, c: RunReport['checks'][number], task: Task): boolean {
  if (c.error || o.error) return c.error?.kind === o.error
  if (task.mode !== 'function') return seen(o.out) === seen(String(c.got ?? ''))
  return c.got === undefined || meets(o.value ?? null, c.got)
}

/** every word in what the nights hand over and want back */
function wordsOf(x: unknown, out = new Set<string>()): string[] {
  if (typeof x === 'string') wordsIn(x).forEach(w => out.add(w)); else if (x && typeof x === 'object') Object.values(x).forEach(v => wordsOf(v, out))
  return [...out]
}

/** The names a night sets before the program runs, with their values on the first one. */
function given(task: Task, room: Room): Map<string, string> {
  const names = new Map<string, string>()
  if (task.mode === 'stdout' || task.mode === 'body') for (const s of room.around(0)) if (s.k === 'set') for (const t of s.targets) if (t.k === 'name') {
    const v = room.given(0, t.id)
    names.set(t.id, typeof v === 'string' || typeof v === 'number' ? String(v) : '')
  }
  return names
}

/**
 * A change can mend a program by accident. This asks whether the run really
 * shows the slip that the change stands for: a text beside a number, a list
 * that is shared, a zero that counted as no.
 */
function shows(e: Edit, m: Machine, given: (name: string) => Value | undefined): boolean {
  const values = [...m.gave, ...m.seen.flat()], some = (test: (v: Value) => boolean) => values.some(test)
  const isText = (v: Value | undefined) => lettersOf(v) !== undefined
  const kindOf = (v: Value | undefined) => (v instanceof Real || typeof v === 'number' ? 'number' : isText(v) ? 'text' : v === null || typeof v !== 'object' ? typeof v : 'thing')
  const texts = (test: (s: string) => boolean): boolean => {
    const v = e.was ? given(e.was) : undefined, own = (x: Value | undefined) => { const s = lettersOf(x); return s !== undefined && test(s) }
    return v === undefined ? !values.length || some(own) : own(v)
  }
  switch (e.slip) {
    case 'paper': return e.watch.k !== 'cmp' || m.seen.some(p => (e.was === 'text' ? p.every(isText) : p.length > 1 && kindOf(p[0]) !== kindOf(p[1])))
    case 'shared': return e.was !== 'append' && e.was !== undefined ? true : some(v => (v instanceof Seq && v.kind !== 'tuple') || v instanceof Dict)
    case 'zero': return some(v => v !== null && !m.truth(v))
    // A single letter or thing `in` a row is a fair question. A word inside a longer word is the slip.
    case 'test': return e.was !== 'in' || m.seen.every(p => p.every(isText))
    // Only a place that stays the same from round to round is a frozen one.
    case 'frozen': return e.now !== '[ ]' || (m.gave.length > 1 && new Set(m.gave).size === 1)
    // What stands in order already needs no sorting, and a range or a map is no row yet.
    case 'unsorted': return [...values, e.was ? given(e.was) : undefined].some(v => v instanceof Bag || (v instanceof Seq && v.xs.some((x, i) => i > 0 && later(m, v.xs[i - 1]!, x))))
    case 'step': case 'off': return values.every(v => kindOf(v) === 'number')
    case 'case': return e.now === 'letters' || texts(e.now === 'strip' ? s => s !== s.trim() : s => s !== (e.now === 'upper' ? s.toUpperCase() : s.toLowerCase()))
    default: return true
  }
}

/** Does the second of two neighbours belong in front of the first? Two kinds that cannot be compared have no order. */
function later(m: Machine, a: Value, b: Value): boolean { try { return m.test('<', b, a) } catch { return false } }

/** Does every night come out right with this change? The failing one goes first, since most changes do not mend it. `purse` pays for the steps. */
function lights(room: Room, task: Task, bad: number, one: number, change: () => () => void, purse: { left: number }): boolean {
  const undo = change()
  try {
    return within(() => [bad, ...task.checks.map((_, i) => i).filter(i => i !== bad)].every(i => { const o = room.run(i, one); purse.left -= one - Math.max(0, o.machine.steps); return passes(o, task.checks[i]!, task) })) ?? false
  } finally { undo() }
}

function findSlip(room: Room, lang: Lang, task: Task, bad: number, one: number, only?: number, most = ALL): Slip | undefined {
  const words = wordsOf(task.checks), all = [...room.trees].flatMap(([file, tree]) => editsFor(tree as Stmt[], lang === 'java' ? JAVA : PYTHON, file ? new Map() : given(task, room), task.mode === 'function', words).map(e => ({ ...e, file })))
  const purse = { left: most }
  for (const e of all.sort((a, b) => a.rank - b.rank)) {
    if (purse.left < 0) return undefined
    if (only !== undefined && (e.at.line !== only || e.file)) continue
    if (!lights(room, task, bad, one, () => e.apply(), purse)) continue
    const as = room.run(bad, STEPS, { watch: e.watch })
    if (shows(e, as.machine, name => room.given(bad, name))) return { ...e, as }
  }
  return undefined
}
