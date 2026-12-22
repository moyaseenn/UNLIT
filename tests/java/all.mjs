// Runs every Java program there is an opinion about through the real engine, in a real
// browser, from one packed HTML file opened from disk.
//
//   node tests/java/all.mjs [chromium|firefox|webkit] [what ...]
//
// `what` is the beginning of an id or of a kind: 67-loops, 67-loops/3, answers, library.
//
// Every answer of the lesson deck has to pass, every mistake and every unfinished starter
// has to fail, every worked example has to show what the deck prints beside it, and every
// prediction has to be right (jobs.ts). The programs of cases.ts have to end exactly as
// written there, and the lines of library.txt have to print what a JDK prints. Every story
// is checked for sense on the way. Prints totals, and leaves with an error on any surprise.
import { caseJobs } from './cases.ts'
import { deckJobs } from './jobs.ts'
import { buildLab, openLab } from './lab.mjs'
import { libraryJobs } from './library.ts'

/** Pages that work side by side, each with a worker of its own. */
const TABS = 4

const [name = 'chromium', ...what] = process.argv.slice(2)
const jobs = [...caseJobs, ...libraryJobs, ...deckJobs].filter(({ id, kind }) => !what.length || what.some(start => id.startsWith(start) || kind.startsWith(start)))

await buildLab()
const { browser, open, problems } = await openLab(name)
const began = performance.now()
const verdicts = []
let next = 0

async function work() {
  const tab = await open()
  while (next < jobs.length) {
    const at = next++
    const verdict = await tab.evaluate(job => judge(java, job), jobs[at])
    verdicts[at] = verdict
    for (const surprise of verdict.surprises) console.log(`${jobs[at].kind} | ${jobs[at].id}${jobs[at].note ? ` (${jobs[at].note})` : ''}\n    ${surprise}`)
  }
}
await Promise.all(Array.from({ length: TABS }, work))
const seconds = (performance.now() - began) / 1000
await browser.close()

const totals = new Map()
for (const [at, { kind }] of jobs.entries()) {
  const sum = totals.get(kind) ?? { all: 0, good: 0, work: 0, events: 0, cut: 0 }
  const { surprises, work, events, truncated } = verdicts[at]
  totals.set(kind, { all: sum.all + 1, good: sum.good + !surprises.length, work: sum.work + work, events: sum.events + events, cut: sum.cut + truncated })
}
const number = n => n.toLocaleString('en-US')
for (const [kind, { all, good, work, events, cut }] of totals)
  console.log(`${`${good} of ${all}`.padStart(12)}  ${kind}, ${number(work)} lines ran, ${number(events)} events${cut ? `, ${cut} stories cut` : ''}`)

const times = verdicts.map(verdict => verdict.ms).sort((a, b) => a - b)
const part = share => Math.round(times[Math.floor(share * (times.length - 1))])
console.log(`${name}: ${jobs.length} programs in ${Math.round(seconds)} s, ${TABS} at a time. One took ${part(0.5)} ms in the middle, ${part(0.95)} ms at the 95th percent, ${part(1)} ms at most.`)
for (const problem of new Set(problems)) console.log(`the page complains: ${problem}`)
const surprised = verdicts.filter(verdict => verdict.surprises.length).length
console.log(surprised || problems.length ? `${surprised} surprises` : 'no surprises')
process.exit(surprised || problems.length ? 1 : 0)
