/** One Python that stays awake, for tests that decide as they go what to run next. Used by check.mts and builds.mts. */
import { spawn, type ChildProcessByStdio } from 'node:child_process'
import { createInterface } from 'node:readline'
import type { Readable, Writable } from 'node:stream'
import type { Broken, Night, Ran, Test } from '../../src/content/build.ts'
import { before } from '../../src/content/python.ts'

interface Said { out: string; error?: string; names?: Ran['names']; lines?: [number, ...unknown[]][] }
let py: ChildProcessByStdio<Writable, Readable, null> | null = null
const waiting: ((r: Said) => void)[] = []
export let runs = 0

export function python(code: string, setup: string, trace = false): Promise<Said> {
  if (!py) {
    py = spawn('python3', [new URL('run.py', import.meta.url).pathname, '--serve'], { stdio: ['pipe', 'pipe', 'inherit'] })
    createInterface({ input: py.stdout }).on('line', l => waiting.shift()?.(JSON.parse(l) as Said))
  }
  runs++
  return new Promise(done => {
    waiting.push(done)
    py!.stdin.write(`${JSON.stringify({ id: String(runs), code, setup, ...(trace ? { trace } : { names: true }) })}\n`)
  })
}

export const sleep = (): void => void py?.stdin.end()

/** A program on whatever nights a test asks for. */
export const asks = (code: string) => async (night: Night): Promise<Ran> => {
  const r = await python(code, before(night))
  if (r.error) throw Object.assign(new Error(r.error), { night })
  const lines = r.out.replace(/\s+$/, '').split('\n')
  return { out: r.out, lines: lines.length === 1 && !lines[0] ? [] : lines, names: r.names ?? {} }
}
/** How often each line had its turn on one night. */
export async function turnsOn(code: string, night: Night): Promise<Map<number, number>> {
  const out = new Map<number, number>()
  for (const [l] of (await python(code, before(night), true)).lines ?? []) if (l) out.set(l, (out.get(l) ?? 0) + 1)
  return out
}

/** The first thing that's wrong with this program, an error included. Null when the test is happy. */
export async function broken(test: Test, code: string, at = 0): Promise<Broken | null> {
  try {
    return await test(asks(code), code, at)
  } catch (e) {
    const err = e as Error & { night?: Night }
    if (!err.night) throw e
    return { night: err.night, says: `(it stops: ${err.message})` }
  }
}
