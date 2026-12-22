/**
 * Runs a program on a task's own tries, in the rehearsal room.
 */
import { sameScreen } from '../../python/compare'
import type { Check, Json, Task } from '../../types'
import { Java } from './java'
import { Bag, Dict, Real, Scope, Seq, Thrown, TooLong, type Machine, type Value } from './machine'
import { Python } from './python'
import { readJava } from './read-java'
import { readPython, readPythonValue } from './read-python'
import { Beyond, type Expr, type Stmt } from './tree'

export interface Outcome {
  /** what it printed */
  out: string
  /** what it gave back, in function tasks */
  value?: Value
  /** the kind of error that stopped it */
  error?: string
  machine: Machine
}

/** What a run is asked to look out for, or to do otherwise. */
export type Ears = Pick<Machine, 'watch' | 'hear' | 'turn'>

export interface Room {
  /** the player's own program and files, by file name; '' is the main program */
  trees: Map<string, Stmt[]>
  /** what a check sets up before the program, and what it does after it */
  around(n: number): Stmt[]
  /** the call a check makes, in function tasks */
  call(n: number): Expr | undefined
  run(n: number, steps: number, ears?: Ears): Outcome
  /** what a check hands over under this name */
  given(n: number, name: string): Value | undefined
}

/** The replies and files a check can set out before the program runs. */
function supplies(setup: string, m: Python): boolean {
  const rows = setup.split('\n')
  if (rows[0] === '# Scripted input') { m.replies = rows.slice(1).filter(r => r.startsWith('"')).map(r => JSON.parse(r) as string); return true }
  m.replies = rows.filter(r => r.startsWith('# Typed ')).map(r => JSON.parse(r.slice(8)) as string)
  const name = /^# Memory file (\S+)$/.exec(rows[0]!)?.[1]
  if (name) m.files.set(name, JSON.parse(rows[1]!) as string)
  return Boolean(name)
}

export function pythonRoom(code: string, task: Task, files: Record<string, string>): Room {
  const trees = new Map([['', readPython(code)]])
  for (const [name, text] of Object.entries(files)) if (name.endsWith('.py')) trees.set(name, readPython(text))
  const sources = new Map([...trees].filter(([name]) => name).map(([name, tree]) => [name.slice(0, -3), tree]))
  const plan = task.checks.map(c => ({
    setup: c.setup ?? '',
    before: /^# (Scripted input|Memory file)/.test(c.setup ?? '') ? [] : readPython(c.setup ?? ''),
    call: task.mode === 'function' && c.call ? readPythonValue(c.call) : undefined,
  }))
  const main = trees.get('')!
  return {
    trees,
    around: n => plan[n]?.before ?? [],
    call: n => plan[n]?.call,
    given(n, name) {
      const m = new Python(5000, sources), { before, call } = plan[n]!
      const fn = call?.k === 'call' && call.fn.k === 'name' ? call.fn.id : '', def = main.find(s => s.k === 'def' && s.name === fn)
      const place = def?.k === 'def' ? def.params.findIndex(p => p.name === name) : -1, arg = call?.k === 'call' ? call.args[place] : undefined
      return quietly(() => { m.block(before, m.globals); return arg ? m.eval(arg, m.globals) : m.globals.vars.get(name) })
    },
    run(n, steps, ears) {
      const m = new Python(steps, sources), { setup, before, call } = plan[n]!
      for (const [name, text] of Object.entries(files)) if (!name.endsWith('.py')) m.files.set(name, text)
      return played(m, () => {
        if (!supplies(setup, m)) m.block(before, m.globals)
        Object.assign(m, ears)
        m.block(main, m.globals)
        return call && m.eval(call, m.globals)
      })
    },
  }
}

export function javaRoom(code: string, task: Task): Room {
  const { mode } = task, file = mode === 'java-file', main = readJava(code, file ? 'file' : mode === 'members' ? 'members' : 'body')
  const plan = task.checks.map(c => ({ before: file ? [] : readJava(c.setup ?? '', 'body'), after: file ? [] : readJava(c.call ?? '', 'body') }))
  return {
    trees: new Map([['', main]]),
    around: n => [...plan[n]!.before, ...plan[n]!.after],
    call: () => undefined,
    given(n, name) {
      const m = new Java(5000), s = new Scope(m.top)
      return quietly(() => { if (mode === 'members') m.members(main); m.block(plan[n]!.before, s); return s.vars.get(name) })
    },
    run(n, steps, ears) {
      const m = new Java(steps, file ? task.checks[n]!.setup ?? '' : ''), s = new Scope(m.top), { before, after } = plan[n]!
      Object.assign(m, ears)
      return played(m, () => {
        if (file) { m.main(main); return undefined }
        if (mode === 'members') m.members(main)
        m.block(before, s)
        if (mode === 'members' || !m.block(main, s)) m.block(after, s)
        return undefined
      })
    },
  }
}

function quietly(look: () => Value | undefined): Value | undefined {
  try { return look() } catch (e) { if (e instanceof Thrown || e instanceof TooLong || e instanceof Beyond) return undefined; throw e }
}
function played(m: Machine, run: () => Value | undefined): Outcome {
  try {
    const value = run()
    return { out: m.out, machine: m, ...(value !== undefined && { value }) }
  } catch (e) {
    if (e instanceof Thrown || e instanceof TooLong) return { out: m.out, machine: m, error: e.kind }
    // The libraries here do not check every argument the way the real ones do, and very
    // deep programs run out of JavaScript's own stack. Neither is worth a guess.
    if (e instanceof RangeError || e instanceof TypeError) throw new Beyond(e.message)
    throw e
  }
}

/** The same forgiveness the real check has: spaces at line ends and blank lines at the end do not count. */
export function seen(text: string): string {
  return text.replace(/\r\n/g, '\n').split('\n').map(r => r.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '')
}

const close = (a: number, b: number) => a === b || Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-6

/** Is this value the one a check asks for? */
export function meets(v: Value, want: Json | undefined): boolean {
  if (v instanceof Real) return typeof want === 'number' && close(v.v, want)
  if (typeof v === 'number') return typeof want === 'number' && (Number.isInteger(want) ? v === want : close(v, want))
  if (v === null || typeof v !== 'object') return v === want
  if (v instanceof Seq) return Array.isArray(want) && v.xs.length === want.length && v.xs.every((x, i) => meets(x, want[i]))
  if (v instanceof Dict) {
    if (want === null || typeof want !== 'object' || Array.isArray(want)) return false
    const rows = [...v.m.values()], names = Object.keys(want)
    return rows.length === names.length && rows.every(([k, x]) => { const name = k instanceof Real ? String(k.v) : typeof k === 'boolean' ? (k ? 'true' : 'false') : String(k); return name in want && meets(x, want[name]) })
  }
  if (v instanceof Bag) throw new Beyond('a set as an answer')
  return false
}

export function passes(o: Outcome, check: Check, task: Task): boolean {
  if (o.error) return false
  if (task.mode !== 'function') {
    const got = seen(o.out), want = seen(String(check.want))
    // Only a decimal with a long tail of noise needs the slower look.
    return got === want || (/\d{11}/.test(got) && sameScreen(got, want))
  }
  return meets(o.value ?? null, check.want) && !(task.list && o.value instanceof Seq && hasTuple(o.value))
}

/** A tuple anywhere is refused where a list is asked for. */
function hasTuple(v: Value): boolean {
  if (v instanceof Seq) return v.kind === 'tuple' || v.xs.some(hasTuple)
  return v instanceof Dict && [...v.m.values()].some(([, x]) => hasTuple(x))
}
