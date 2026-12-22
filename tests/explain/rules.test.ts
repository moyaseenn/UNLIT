/** Right answers that were reached another way: every way of working that the deck asks for has words of its own. */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import { methodRule, recursionRule } from '../../src/engine/python/rules.ts'
import type { Lang, Task } from '../../src/engine/types.ts'
import { faults } from './judge.ts'

/** Every job of the deck that asks for more than the right answer. */
const asking = ['py1', 'py2', 'java'].flatMap(deck => {
  const found: Task[] = [], look = (o: unknown): void => {
    if (!o || typeof o !== 'object') return
    const t = o as Task
    if (t.checks && (t.method || t.recursive || t.form || t.memberRule)) found.push(t)
    Object.values(o).forEach(look)
  }
  look(JSON.parse(readFileSync(`src/content/deck/${deck}.json`, 'utf8')))
  return found.map(task => ({ task, lang: (deck === 'java' ? 'java' : 'python') as Lang }))
})
/** What the Java engine can say about a program that is right and still not what was asked. */
const JAVA_RULES = [...readFileSync('src/engine/java/rules.ts', 'utf8').matchAll(/'((?:The output|Your result|The text) matches[^']*)'/g)].map(m => m[1]!)

const told = (task: Task, lang: Lang, message: string) => {
  const e = explain({ task, code: 'x = 1', lang, report: { ok: false, checks: task.checks.map((c, index) => ({ index, ok: true, gotText: '', wantText: String(c.want) })), rule: { message }, trace: [], traceIndex: 0, work: 0, ms: 0 } })
  expect(faults(e, 'x = 1')).toEqual([])
  return e
}

it('knows every way of working in the deck', () => {
  const ways = new Set(asking.map(({ task }) => task.method ?? task.form ?? task.memberRule ?? 'recursive'))
  expect(ways.size).toBeGreaterThan(15)
  for (const { task, lang } of asking) {
    if (lang === 'java') continue
    const e = told(task, lang, task.method ? methodRule(task.method) : recursionRule('halves'))
    expect(`${task.method ?? 'recursive'}: ${e.say}`).not.toMatch(/the way there is not the one/)
  }
})

it('knows everything that the Java engine asks for', () => {
  expect(JAVA_RULES.length).toBe(7)
  const says = JAVA_RULES.map(message => told({ id: 'a', mode: 'java-file', checks: [{ want: 'x' }] }, 'java', message).say)
  expect(new Set(says).size).toBe(7)
  for (const say of says) expect(say).not.toMatch(/the way there is not the one/)
})

it('says something true about a rule nobody has told it about', () => {
  expect(told({ id: 'a', mode: 'function', checks: [{ call: 'f()', want: 1 }] }, 'python', 'Stand on one leg.')).toMatchObject({ species: 'side-door', say: 'What came out is right, and the way there is not the one this job asks for.' })
})
