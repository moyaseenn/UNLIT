/** The Git part of the deck, run through the engine without a page. */
import { describe, expect, it } from 'vitest'
import { taskOf } from '../../src/content/deck'
import { demo, lampsOf, run } from '../../src/engine/git/core'
import { lastReply, problems, replyTo, steps } from './play'

describe('every job in the deck', () => {
  it('is there', () => {
    expect(steps).toHaveLength(100)
    expect(problems).toHaveLength(190)
  })

  it.each(problems)('$id', { timeout: 60_000 }, async problem => {
    const task = taskOf(problem)
    for (const code of problem.answers) {
      const report = await run(task, { code })
      expect(report.checks.filter(check => !check.ok), code).toEqual([])
      expect(report.ok, code).toBe(true)
      expect(report.checks).toHaveLength(problem.checks.length)
    }
    // The page asks for the names of the lamps before anything runs.
    expect(lampsOf(problem.exercise!)).toHaveLength(problem.checks.length)

    const empty = await run(task, { code: problem.starter })
    expect(empty.ok).toBe(false)
    expect(empty.error?.message).toBe('nothing was typed yet')

    for (const { slip, code } of 'wrong' in problem ? problem.wrong : []) {
      const report = await run(task, { code })
      expect(report.ok, slip).toBe(false)
      expect(replyTo(report), slip).toMatch(/\w+ \w+/)
    }
  })
})

const taught = steps.filter(step => step.example)

/** Options show only the lines a question is about, and leave out the short names of commits. */
function says(reply: string, option: string): boolean {
  if (option === 'Nothing at all.') return reply === ''
  const lines = reply.replace(/^[0-9a-f]{7} /gm, '').split('\n')
  return reply.includes(option) || option.split('\n').every(line => lines.includes(line))
}

describe('what the deck says Git will say', () => {
  it.each(taught)('the worked example of $id', async ({ exercise, example, result }) => {
    const { out, error } = await demo(exercise, example!)
    expect(out.trimEnd()).toBe(result)
    expect(error).toBeUndefined()
  })

  it.each(taught)('the question of $id', async ({ exercise, predict }) => {
    const { code, options, right } = predict!
    // One question is about the marks a stopped merge leaves in the file.
    const torn = options.some(option => option.startsWith('<<<<<<<'))
    const reply = await lastReply(exercise, torn ? `${code}\ncat guide.md` : code)
    expect(options.filter(option => says(reply, option))).toEqual([options[right]])
  })
})

/** The first three steps of a skill teach. In all the others nobody helps. */
const alone = steps.filter(step => step.role !== 'guided')

describe('what the replies give away', () => {
  it.each(alone)('$id keeps its answer to itself', async ({ exercise, answers }) => {
    const lines = new Set(answers.flatMap(answer => answer.split('\n')).filter(line => line.split(' ').length > 2))
    // Every answer cut short, once after each line, is a try that has not got there yet.
    for (const answer of answers) {
      const all = answer.split('\n')
      for (let n = 0; n < all.length; n++) {
        const report = await run({ id: 'alone', mode: 'git', checks: [], exercise }, { code: all.slice(0, n).join('\n') })
        const said = [replyTo(report), ...report.checks.map(check => check.wantText)].join('\n')
        for (const line of lines) expect(said).not.toContain(line)
      }
    }
  })
})
