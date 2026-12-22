/** The mistakes that a house knows by heart: told in its own words, and only when they are the same mistake. */
import { expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import type { Known } from '../../src/engine/explain/known.ts'
import { pythonRoom, passes } from '../../src/engine/explain/mini/rehearse.ts'
import { STEPS } from '../../src/engine/explain/mini/slips.ts'
import type { Json, RunReport, Task } from '../../src/engine/types.ts'

const DOORS = ['Ana', 'Bo', 'Cy', 'Dee', 'Eve']
const task: Task = { id: 'case', mode: 'function', checks: [
  { call: `knocks(${JSON.stringify(DOORS)}, "Cy")`, want: 3 }, { call: `knocks(${JSON.stringify(DOORS)}, "Ana")`, want: 1 }, { call: `knocks(${JSON.stringify(DOORS)}, "Zed")`, want: 5 }, { call: 'knocks(["Ana", "Bo"], "Bo")', want: 2 },
] }
const all: Known[] = [
  { code: 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        if door == name:\n            break\n        count += 1\n    return count', slip: 'counts after looking, so the last knock is free' },
  { code: 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n    return count', slip: 'finds the door and goes on knocking' },
]
/** The report the real Python would give, made in the rehearsal room. All of these give numbers back. */
const report = (code: string): RunReport => {
  const checks = task.checks.map((c, index) => { const o = pythonRoom(code, task, {}).run(index, STEPS), got = (o.value ?? null) as Json; return { index, ok: passes(o, c, task), got, gotText: String(got), wantText: String(c.want), ...(o.error && { error: { kind: o.error, message: '' } }) } })
  return { ok: false, checks, trace: [], traceIndex: checks.findIndex(c => !c.ok), work: 40, ms: 1 }
}
const story = (code: string, known: Known[] = all) => explain({ task, code, report: report(code), lang: 'python', known }).story

it('says it straight out when it is the same program, whatever its names and spaces are', () => {
  expect(story('def knocks(row, who):\n    n = 0   # none yet\n\n    for d in row:\n        if d == who:\n            break\n        n = n + 1\n    return n')).toBe('Your program counts after looking, so the last knock is free.')
})
it('knows it again when somebody calls a name like a part of a program', () => {
  expect(story('def knocks(list, name):\n    call = 0\n    for str in list:\n        if str == name:\n            break\n        call += 1\n    return call')).toBe('Your program counts after looking, so the last knock is free.')
})
it('says what it looks like when another program does the same on every night', () => {
  expect(story('def knocks(doors, name):\n    return len(doors)')).toBe('It comes out as if your program finds the door and goes on knocking.')
})
it('says nothing about a mistake that it does not know', () => {
  expect(story('def knocks(doors, name):\n    return 7')).toBeUndefined()
  expect(story('def knocks(doors, name):\n    count = 0\n    for door in doors:\n        if door != name:\n            break\n        count += 1\n    return count')).toBeUndefined()
  expect(story('def knocks(doors, name):\n    return doors.index(name)')).toBeUndefined()
})
it('says nothing when it knows no mistakes at all', () => {
  expect(story('def knocks(doors, name):\n    return len(doors)', [])).toBeUndefined()
})
