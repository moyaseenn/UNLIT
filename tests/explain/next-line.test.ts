/** The last help: the first line a program doesn't have yet, in the player's own names. */
import { expect, it } from 'vitest'
import { given, nextLine } from '../../src/engine/explain/next-line.ts'
import type { Lang, Task } from '../../src/engine/types.ts'
import { places } from '../../src/content/town/all.ts'
import type { Place } from '../../src/content/town.ts'
import { loadSkill } from '../../src/content/deck/index.ts'
import { specOf, type StepName } from '../../src/stage/spec.ts'

const STEPS: readonly StepName[] = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']

const task: Task = { id: 'case', mode: 'function', checks: [{ call: 'knocks(["Ana", "Bo"], "Bo")', want: 2 }] }
const theirs = given(task, 'doors: the row of doors, name: who we look for'), LOOP = 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n        if door == name:\n            break\n    return count', SHORT = 'def knocks(doors, name):\n    if name in doors:\n        return doors.index(name) + 1\n    return len(doors)'
const next = (code: string, skip = 0, answers = [SHORT, LOOP]) => nextLine(code, answers, 'python', theirs, skip)

it('shows the first line that is missing, in the names of the player, under the line before it', () => {
  expect(next('def knocks(doors, name):\n    n = 0\n    for d in doors:\n        if d == name:\n            break\n    return n')).toEqual({ before: 'for d in doors:', line: '    n += 1' })
})
it('goes on to the next one when somebody asks again', () => {
  const code = 'def knocks(doors, name):\n    n = 0\n    for d in doors:\n    return n'
  expect([0, 1, 2, 3].map(k => next(code, k))).toEqual([{ before: 'for d in doors:', line: '    n += 1' }, { before: 'n += 1', line: 'if d == name:' }, { before: 'if d == name:', line: '    break' }, { before: 'for d in doors:', line: '    n += 1' }])
})
it('takes the way that somebody has begun', () => {
  expect(next('def knocks(doors, name):\n    if name in doors:\n        return doors.index(name)\n    return len(doors)')).toEqual({ before: 'if name in doors:', line: '    return doors.index(name) + 1' })
})
it('sees a line that stands too far out', () => {
  expect(next('def knocks(doors, name):\n    n = 0\n    for d in doors:\n        n += 1\n        if d == name:\n            break\n        return n')).toEqual({ before: '        break', line: 'return n' })
})
it('says so when every line is there and one is too much', () => {
  expect(next(LOOP.replace('            break', '            break\n        count += 1'))).toBe('extra')
})
it('begins at the beginning when nothing stands there yet', () => {
  expect(next('')).toEqual({ line: 'def knocks(doors, name):' })
  expect(next('def knocks(doors, name):\n    ')).toEqual({ before: 'def knocks(doors, name):', line: '    if name in doors:' })
})
it('leaves Git alone, where nobody makes up a word', () => {
  expect(nextLine('git add boat.txt', ['git add boat.txt\ngit commit -m "The boat"'], 'git', new Set())).toEqual({ before: 'git add boat.txt', line: 'git commit -m "The boat"' })
})

/** What a step has to do with this. A Git house would open its folder in a worker for the rest, so its answers come straight from the deck. */
async function stepOf(place: Place, step: StepName): Promise<{ id: string; lang: Lang; starter: string; answers: string[]; names: Set<string> }> {
  if (place.id.startsWith('git-')) {
    const n = Number(step.slice(-1)), s = step === 'beacon' ? place.beacon : step.startsWith('return') ? place.returns[n as 0] : place.floors[n as 0], skill = await loadSkill(place.id)
    return { id: String(s.task), lang: 'git', starter: '', answers: [...skill.steps, ...skill.practice].find(x => x.id === s.task)!.answers, names: new Set() }
  }
  const s = await specOf(place, step)
  return { ...s, names: given(s.task, s.starter, s.job, s.like ?? '', ...Object.keys(s.given)) }
}

/** Nobody stands in front of a house for ever: whoever writes down each line that N. shows, under the line that stands above it, has a program that works in the end. */
const spots = [...places.values()].filter(p => !process.env.HOUSES || process.env.HOUSES.split(',').some(h => p.id.startsWith(h)))
it.each(spots.map(p => [p.id, p] as const))('leads to the end in %s', async (_id, place) => {
  for (const step of STEPS) {
    const s = await stepOf(place, step), { names } = s
    const plain = (a: string): string => a.split('\n').map(l => (s.lang === 'java' ? l.trim() : l.trimEnd())).filter(l => (s.lang === 'java' ? /\w/.test(l) : l)).join('\n'), same = (a: string, b: string): boolean => plain(a) === plain(b)
    for (const start of ['', s.starter]) {
      let code = start.split('\n').map(l => l.trimEnd()).filter(Boolean)
      for (let k = 0; k < 90; k++) {
        const next = nextLine(code.join('\n'), s.answers, s.lang, names)
        if (!next || next === 'extra') break
        // where it goes: under the line that stands above it, as far in as it's shown
        const trim = (l: string): string => l.trim(), after = next.before === undefined ? -1 : code.map(trim).lastIndexOf(next.before.trim())
        expect(next.before === undefined || after >= 0, `${s.id}: "${next.before}" isn't in the program`).toBe(true)
        const wide = (l: string): number => l.length - l.trimStart().length, by = next.before === undefined ? 0 : wide(code[after]!) + wide(next.line) - wide(next.before)
        code.splice(after + 1, 0, ' '.repeat(Math.max(0, by)) + next.line.trim())
      }
      if (start === '') expect(s.answers.some(a => same(a, code.join('\n'))), `${s.id}: from an empty wall it ends as\n${code.join('\n')}`).toBe(true)
    }
  }
})
