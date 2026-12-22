/** Runs the test a house brought along itself (several right answers), the way a floor does it: night after night, until one of them shows what is wrong. */
import type { Broken, Night, Ran } from '../../src/content/build.ts'
import { plain } from '../../src/stage/alike.ts'
import { givenNames } from '../../src/stage/given.ts'
import type { Spec } from '../../src/stage/spec.ts'
import type { Json, Val } from '../../src/engine/types.ts'
import type { start } from '../python/start.ts'

const linesOf = (out: string): string[] => { const all = out.replace(/\s+$/, '').split('\n'); return all.length === 1 && !all[0] ? [] : all }
const written = (v: Json): string => JSON.stringify(v).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None')
export const setupOf = (n: Night): string => [n.setup ?? '', ...Object.entries(n.values ?? {}).map(([k, v]) => `${k} = ${written(v)}`)].filter(Boolean).join('\n')

/** Null when it holds, or when the program stops with an error on the way (then the error is what gets told). */
export async function held(python: Awaited<ReturnType<typeof start>>, spec: Spec, code: string): Promise<Broken | null> {
  try {
    return await spec.test!(async (night): Promise<Ran> => {
      const setup = setupOf(night), r = python.demo(code, { setup, ...(night.typed && { stdin: night.typed }) }), names: Record<string, Json[]> = {}
      if (r.error) throw new Error('stopped')
      const add = (n: string, v: Val): void => { (names[n] ??= []).push(plain(v.r)) }
      for (const [n, v] of givenNames({ setup }, 'python')) add(n, v)
      for (const e of r.trace) if (e.k === 'set' && e.d === 0) add(e.n, e.v)
      return { out: r.out, lines: linesOf(r.out), names }
    }, code, 0)
  } catch { return null }
}
