/**
 * The languages the factory can run by itself: Python through judge.py and
 * Java through Judge.java. Both answer the same questions, one JSON line each.
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Ran, Runner, Step } from './make.ts'
import { Pool } from './workers.ts'

const here = import.meta.dirname

export const pythonPool = () => new Pool('python3', [join(here, 'judge.py')], 10)

/** Any JDK from 17 on will do: JAVA_HOME, one unpacked in .cache/puzzles/jdk, or the one on the path. */
export function javaPool(): Pool {
  const homes = [process.env.JAVA_HOME, join(here, '../../.cache/puzzles/jdk')].filter(h => h !== undefined)
  const java = homes.map(h => join(h, 'bin/java')).find(existsSync) ?? 'java'
  return new Pool(java, ['--add-modules', 'jdk.compiler', join(here, 'Judge.java')], 6)
}

export function runnerOf(pool: Pool): Runner {
  return {
    run: (mode, code, check) => pool.ask<Ran>({ op: 'run', mode, code, setup: check.setup ?? '', call: check.call ?? '' }),
    passes: async (mode, code, checks) => (await pool.ask<{ ok: boolean }>({ op: 'passes', mode, code, checks })).ok,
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
