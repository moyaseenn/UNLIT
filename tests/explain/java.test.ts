/** The Java table, on the reports that record-java.mjs made with the game's own Java. */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import type { RunReport } from '../../src/engine/types.ts'
import { JAVA } from './java-cases.ts'
import { faults } from './judge.ts'
import { jobOf } from './try.ts'

const recorded = new Map((JSON.parse(readFileSync(new URL('./java-reports.json', import.meta.url), 'utf8')) as { key: string; report: RunReport }[]).map(r => [r.key, r.report]))

it.each(JAVA.map(t => [t.name, t] as const))('%s', (_, t) => {
  const task = jobOf(t), report = recorded.get(JSON.stringify([t.code, task]))
  if (!report) throw new Error('This program has no report yet. Run: node tests/explain/record-java.mjs')
  const e = explain({ task, code: t.code, report, lang: 'java' })
  expect(report.ok).toBe(false)
  expect(`${e.species}: ${e.say}`).toMatch(new RegExp(`^${t.species}: `))
  expect(e.say).toMatch(t.says)
  expect(faults(e, t.code)).toEqual([])
})
