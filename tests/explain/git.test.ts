/** The Git table, run on the game's own Git, and every other wrong line its own tests know. */
import { describe, expect, it } from 'vitest'
import { run } from '../../src/engine/git/core.ts'
import { explain, type Explanation } from '../../src/engine/explain/index.ts'
import type { RunReport, Task } from '../../src/engine/types.ts'
import { cases } from '../git/cases.ts'
import { wrong } from '../git/tries.ts'
import { GIT } from './git-cases.ts'
import { faults } from './judge.ts'

const tried = async (exercise: string, code: string): Promise<{ report: RunReport; e: Explanation }> => {
  const task: Task = { id: exercise, mode: 'git', checks: [], exercise }, report = await run(task, { code }, true)
  return { report, e: explain({ task, code, report, lang: 'git' }) }
}

describe('the table', () => {
  it.each(GIT.map(t => [`${t.exercise}: ${t.code.split('\n').at(-1)}`, t] as const))('%s', async (_, t) => {
    const { report, e } = await tried(t.exercise, t.code)
    expect(report.ok).toBe(false)
    expect(`${e.species}: ${e.say}`).toMatch(new RegExp(`^${t.species}: `))
    expect(e.say).toMatch(t.says)
    expect(faults(e, t.code)).toEqual([])
  })
})

describe('every other wrong line that is known', () => {
  const lines = [...wrong.map(([exercise, code]) => [exercise, code] as const), ...cases.map(([exercise, before, line]) => [exercise, before ? `${before}\n${line}` : line] as const)]
  it.each(lines)('%s: %s', async (exercise, code) => {
    const { report, e } = await tried(exercise, code)
    if (report.ok) return
    expect(faults(e, code)).toEqual([])
    // Git always knows what it refused or what is not so yet, so there is always something to say about it.
    const reason = (report.error ?? report.checks.find(c => !c.ok)?.error)?.detail?.reason
    if (reason !== 'too-long') expect(e.species).not.toBe('plain-moth')
  })
})
