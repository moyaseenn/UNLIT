// Runs every Python program of the lesson deck through the real engine, in a real
// browser, from one packed HTML file opened from disk.
//
//   node tests/python/all.mjs [chromium|firefox|webkit] [ids or beginnings of ids ...]
//
// Every model answer has to pass, every planted wrong answer and every unfinished
// starter has to fail, every worked example has to show what the deck prints beside
// it, every prediction has to be right, and every planted fault has to show up in the
// story at the line the deck names. Every story is checked for sense on the way.
// Prints totals, and leaves with an error on any surprise.
import { readFileSync } from 'node:fs'
import { buildLab, openLab } from './lab.mjs'

const [name = 'chromium', ...ids] = process.argv.slice(2)
const skills = ['py1', 'py2', 'ai', 'math', 'ml'].flatMap(track =>
  JSON.parse(readFileSync(new URL(`../../src/content/deck/${track}.json`, import.meta.url), 'utf8')))
const problems = skills.flatMap(skill => [...skill.steps, ...skill.practice])
  .filter(problem => !ids.length || ids.some(id => problem.id.startsWith(id)))

const jobs = problems.flatMap(problem => {
  const { id, mode, checks, starter, files, list, recursive, method, answers, answerFiles, wrong, example, predict, watch } = problem
  const task = { id, mode, checks, starter, files, list, recursive, method }
  const run = (kind, sub, more) => ({ id, kind, task, sub, ...more })
  return [
    ...answers.map((code, i) => run('answer', { code, files: answerFiles?.[i] })),
    ...(wrong ?? []).map(({ slip, code, files }) => run('wrong answer', { code, files }, { note: slip })),
    run(watch ? 'planted fault' : 'starter', { code: starter }, { watch }),
    ...(example === undefined ? [] : [{ id, kind: 'example', code: example, mode,
      check: { setup: problem.exampleSetup, call: problem.exampleCall }, shows: problem.result, raises: problem.raises }]),
    ...(predict ? [{ id, kind: 'prediction', code: predict.code, mode: predict.mode ?? mode,
      check: { setup: predict.setup, call: predict.call }, shows: predict.options[predict.right] }] : []),
  ]
})

/** Runs in the page: does one job and gives back its surprises and its numbers. */
async function doJob(job) {
  const start = performance.now()
  const finish = (surprises, trace, truncated, work = 0) =>
    ({ surprises, work, events: trace.length, truncated: !!truncated, ms: performance.now() - start })

  if (!job.task) {
    const report = await python.demo(job.mode, job.code, job.check)
    const { out, error } = report
    const named = error && (job.raises === error.kind || (!job.raises && job.shows.includes(error.kind)))
    const right = error ? named && (job.kind === 'prediction' || sameScreen(out, job.shows)) : !job.raises && sameScreen(out, job.shows)
    const surprises = auditDemo(job.code, report)
    if (!right) surprises.push(`shows ${JSON.stringify(out)} ${error ? `${error.kind}: ${error.message}` : ''} and not ${JSON.stringify(job.shows)}`)
    return finish(surprises, report.trace, report.truncated)
  }

  const report = await python.run(job.task, job.sub)
  const surprises = auditRun(job.task, job.sub, report)
  if (report.ok !== (job.kind === 'answer')) {
    const bad = report.checks.find(check => !check.ok)
    surprises.push(report.ok ? `passes, but should not: ${job.note ?? ''}`
      : `fails: ${JSON.stringify(report.rule ?? report.error ?? { check: bad.index, got: bad.gotText, want: bad.wantText, error: bad.error })}`)
  }
  if (job.watch) surprises.push(...auditWatch(job.watch, report))
  return finish(surprises, report.trace, report.truncated, report.work)
}

await buildLab()
const { browser, tab, problems: complaints } = await openLab(name)
await tab.evaluate(source => { window.doJob = (0, eval)(`(${source})`) }, doJob.toString())
await tab.evaluate(() => python.warm())

const began = performance.now()
const tally = new Map()
const slow = []
let surprised = 0
for (let at = 0; at < jobs.length; at += 50) {
  const some = jobs.slice(at, at + 50)
  const results = await tab.evaluate(async some => {
    const results = []
    for (const job of some) results.push(await doJob(job))
    return results
  }, some)
  results.forEach((result, i) => {
    const job = some[i]
    const sum = tally.get(job.kind) ?? { good: 0, all: 0, work: 0, events: 0, truncated: 0 }
    tally.set(job.kind, sum)
    sum.all++
    sum.good += !result.surprises.length
    for (const key of ['work', 'events', 'truncated']) sum[key] += Number(result[key])
    slow.push([result.ms, `${job.id} ${job.kind}`])
    for (const words of result.surprises) {
      surprised++
      console.log(`${job.id} ${job.kind}: ${words}`)
    }
  })
}
const seconds = (performance.now() - began) / 1000
await browser.close()

const line = { answer: 'pass', 'wrong answer': 'fail', starter: 'fail', 'planted fault': 'fail where the deck says',
  example: 'show what the deck says', prediction: 'are right' }
console.log(`\n${problems.length} steps and problems, ${jobs.length} runs in ${name}, ${seconds.toFixed(1)} s`)
for (const [kind, { good, all, work, events, truncated }] of tally) {
  console.log(`  ${good} of ${all} ${kind}s ${line[kind]}   (${work} lines run, ${events} events, ${truncated} stories cut short)`)
}
slow.sort((a, b) => b[0] - a[0])
const middle = slow[Math.floor(slow.length / 2)]?.[0] ?? 0
console.log(`  one run: ${middle.toFixed(1)} ms in the middle, slowest ${slow.slice(0, 3).map(([ms, what]) => `${ms.toFixed(0)} ms (${what})`).join(', ')}`)
for (const words of complaints) console.log('the page complained:', words)
process.exit(surprised || complaints.length ? 1 : 0)
