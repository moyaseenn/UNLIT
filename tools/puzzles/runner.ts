/**
 * What runs a puzzle while it is made and checked: Python through judge.py and
 * Java through Judge.java, which answer the same questions, one JSON line each,
 * and Git through the game's own engine.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Lang, TraceEvent } from '../../src/engine/types.ts'
import { gitEngine, gitRunner } from './git.ts'
import type { Passed, Ran, Runner, Step } from './make.ts'
import type { Judging } from './prove.ts'
import { Pool } from './workers.ts'

const here = import.meta.dirname

const pythonPool = () => new Pool('python3', [join(here, 'judge.py')], 10)

/** Any JDK from 17 on will do: JAVA_HOME, one unpacked in .cache/puzzles/jdk, or the one on the path. */
function javaPool(): Pool {
  const homes = [process.env.JAVA_HOME, join(here, '../../.cache/puzzles/jdk')].filter(h => h !== undefined)
  const java = homes.map(h => join(h, 'bin/java')).find(existsSync) ?? 'java'
  return new Pool(java, ['--add-modules', 'jdk.compiler', join(here, 'Judge.java')], 6)
}

function runnerOf(pool: Pool): Runner {
  return {
    run: (mode, code, check) => pool.ask<Ran>({ op: 'run', mode, code, setup: check.setup ?? '', call: check.call ?? '' }),
    passes: (mode, code, checks) => pool.ask<Passed>({ op: 'passes', mode, code, checks }),
    orders: (mode, lines, checks) => pool.ask({ op: 'orders', mode, lines, checks }),
    async steps(mode, code, check) {
      const { steps } = await pool.ask<{ steps: [number, Record<string, string>][] }>({ op: 'moments', mode, code, setup: check.setup ?? '' })
      return steps.map(([line, names]): Step => ({ line, names }))
    },
  }
}

/** The pieces of its language a program uses. */
export async function ideasOf(pool: Pool, code: string): Promise<string[]> {
  return (await pool.ask<{ ideas: string[] }>({ op: 'ideas', code })).ideas
}

/** The steps of a program as the game's engines tell them, as far as step puzzles look: lines and names. */
function asStory(steps: readonly Step[]): TraceEvent[] {
  let held: Step['names'] = {}
  return steps.flatMap(({ line, names }): TraceEvent[] => {
    const changed = Object.entries(names).filter(([name, r]) => held[name] !== r)
    held = names
    return [{ k: 'line', l: line, d: 0 }, ...changed.map(([n, r]): TraceEvent => ({ k: 'set', n, v: { t: 'other', r }, d: 0 }))]
  })
}

/** Lets the judge of the game use a runner. */
function engineOf(runner: Runner): Judging {
  return {
    async run({ mode, checks }, { code }) {
      const { ok, endless, caught = [] } = await runner.passes(mode, code, checks, {})
      const error = endless ? { kind: 'TimeLimit', message: 'runs on and on' } : undefined
      const results = checks.map((_, index) => ({ index, ok: !caught.includes(index), gotText: '', wantText: '' }))
      return { ok, error, checks: results, trace: [], traceIndex: 0, work: 0, ms: 0 }
    },
    async demo(mode, code, check = {}) {
      const [{ out, err }, steps] = await Promise.all([runner.run(mode, code, check, {}), runner.steps(mode, code, check, {})])
      return { out, error: err ? { kind: err.kind, message: err.message, line: err.line ?? undefined } : undefined, trace: asStory(steps ?? []) }
    },
  }
}

/** Everything that is needed to run puzzles. Nothing starts before it is asked for. */
export function openRunners() {
  const pools = { python: pythonPool(), java: javaPool() }
  const runners: Record<Lang, Runner> = { python: runnerOf(pools.python), java: runnerOf(pools.java), git: gitRunner }
  const engines: Record<Lang, Judging> = { python: engineOf(runners.python), java: engineOf(runners.java), git: gitEngine }
  return { pools, runners, engines, close: () => Object.values(pools).forEach(p => p.close()) }
}
