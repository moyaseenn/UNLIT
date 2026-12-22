/**
 * Every program of the lesson deck, and what has to come of it: right answers pass,
 * mistakes and unfinished starters do not, examples show what the deck says they show.
 * tries.json holds more of both kinds for the same tasks: other ways to solve them, and
 * other ways to get them wrong.
 */
import { readFileSync } from 'node:fs'
import type { Practice, Skill, Step } from '../../src/content/deck/index.ts'
import type { Job } from './lab/judge.ts'

const read = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as T

type Try = [note: string, code: string]

export const skills = read<Skill[]>('../../src/content/deck/java.json')
const tries = read<Record<string, { right?: Try[]; wrong?: Try[] }>>('./tries.json')

function jobsOf(problem: Step | Practice): Job[] {
  const { id, mode, checks, form, memberRule, starter, answers } = problem
  const task = { id, mode, checks, form, memberRule }
  const more = tries[id] ?? {}
  const jobs: Job[] = answers.map(code => ({ id, kind: 'answers of the deck', task, code, passes: true }))
  for (const [note, code] of more.right ?? []) jobs.push({ id, kind: 'other right answers', task, code, note, passes: true })
  jobs.push({ id, kind: 'starters', task, code: starter, passes: false, note: 'the starter' })
  if ('wrong' in problem) for (const { slip, code } of problem.wrong) jobs.push({ id, kind: 'mistakes of the deck', task, code, note: slip, passes: false })
  for (const [note, code] of more.wrong ?? []) jobs.push({ id, kind: 'other mistakes', task, code, note, passes: false })
  if ('role' in problem) {
    const { example, exampleSetup: setup, exampleCall: call, result, predict } = problem
    if (example !== undefined) jobs.push({ id, kind: 'worked examples', code: example, show: { mode, check: { setup, call } }, prints: result ?? '' })
    if (predict) jobs.push({ id, kind: 'predictions', code: predict.code, show: { mode: predict.mode ?? mode, check: { setup: predict.setup, call: predict.call } }, prints: predict.options[predict.right] ?? '' })
  }
  return jobs
}

export const deckJobs: Job[] = skills.flatMap(skill => [...skill.steps, ...skill.practice]).flatMap(jobsOf)
