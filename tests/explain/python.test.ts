/** The Python table, run on the game's own Python: each program with its moth, and the words that name the right thing. */
import { beforeAll, expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import { start } from '../python/start.ts'
import { faults } from './judge.ts'
import { PYTHON } from './python-cases.ts'
import { jobOf } from './try.ts'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() })

it.each(PYTHON.map(t => [t.name, t] as const))('%s', (_, t) => {
  const task = jobOf(t), report = python.run(t.code, task), e = explain({ task, code: t.code, report, lang: 'python', ...(t.answer && { answer: t.answer }) })
  expect(report.ok).toBe(false)
  expect(`${e.species}: ${e.say}`).toMatch(new RegExp(`^${t.species}: `))
  expect(e.say).toMatch(t.says)
  if (t.more) expect(e.more).toMatch(t.more)
  expect(faults(e, t.code)).toEqual([])
})
