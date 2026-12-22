/**
 * Runs the Git part of the deck through the Git inside the game.
 *
 *   node tools/deck/verify-git.mjs [beginnings of ids ...]
 *
 * Every answer has to pass. Every planted mistake and every unfinished starter
 * has to fail. Every worked example has to print what the deck shows beside it,
 * and every question about a run has to have one right option, the marked one.
 * Leaves with an error on any surprise.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const path = file => fileURLToPath(new URL(`../../${file}`, import.meta.url))
// The engine's core knows nothing of pages and workers, so it runs here as it is.
const { module: git } = await runnerImport(path('src/engine/git/core.ts'), { logLevel: 'error' })

const ids = process.argv.slice(2)
const problems = JSON.parse(readFileSync(path('src/content/deck/git.json'), 'utf8'))
  .flatMap(skill => [...skill.steps, ...skill.practice])
  .filter(({ id }) => !ids.length || ids.some(start => id.startsWith(start)))

const counts = { answers: 0, mistakes: 0, starters: 0, examples: 0, questions: 0 }
const surprises = []
const expect = (kind, holds, say) => {
  counts[kind]++
  if (!holds) surprises.push(say())
}

/** What the last command of a run showed. A question about conflict marks is about the file the merge left behind. */
async function lastReply(exercise, code, options) {
  const { trace } = await git.demo(exercise, code)
  if (options.some(option => option.startsWith('<<<<<<<'))) {
    const torn = trace.findLast(event => event.k === 'repo').repo.files.find(file => file.state === 'conflict')
    return lastReply(exercise, `${code}\ncat ${torn.name}`, [])
  }
  const shown = trace.slice(trace.findLastIndex(event => event.k === 'line'))
  return shown.map(event => (event.k === 'out' ? event.s : event.k === 'err' ? event.msg : '')).join('').trimEnd()
}

/** Whether an option is what a reply says. Options show only the lines a question is about, without short codes. */
function fits(option, reply) {
  if (option === 'Nothing at all.') return !reply
  const lean = reply.replace(/^[0-9a-f]{7} /gm, '')
  return lean.includes(option) || option.split('\n').every(line => lean.split('\n').includes(line))
}

for (const { id, mode, checks, exercise, starter, answers, wrong = [], example, result, predict } of problems) {
  const passes = async code => (await git.run({ id, mode, checks, exercise }, { code }, false)).ok

  for (const code of answers) expect('answers', await passes(code), () => `${id}: an answer fails\n${code}`)
  for (const { slip, code } of wrong) expect('mistakes', !await passes(code), () => `${id}: passes, but should not (${slip})\n${code}`)
  expect('starters', !await passes(starter), () => `${id}: passes before anything is typed`)

  if (example) {
    const { out } = await git.demo(exercise, example)
    expect('examples', out.trimEnd() === result, () => `${id}: the example prints\n${out}and the deck shows\n${result}`)
  }
  if (predict) {
    const reply = await lastReply(exercise, predict.code, predict.options)
    const right = predict.options.filter(option => fits(option, reply))
    expect('questions', right.length === 1 && right[0] === predict.options[predict.right], () => `${id}: ${right.length} options fit\n${reply}`)
  }
}

for (const surprise of surprises) console.log(surprise + '\n')
console.log(`${problems.length} steps and problems: ` + Object.entries(counts).map(([kind, n]) => `${n} ${kind}`).join(', ') + `, ${surprises.length} surprises`)
process.exitCode = surprises.length ? 1 : 0
