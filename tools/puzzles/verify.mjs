/**
 * Proves the stored puzzles once more, read the way the game reads them.
 *
 *   node tools/puzzles/verify.mjs [beginnings of lesson ids ...]
 *       with python3, a JDK and the game's own Git. Also counts again how many
 *       orders pass, and that a puzzle uses nothing that comes later on the road.
 *       A building may leave out what the deck shows at the same place. Puzzles
 *       that use it are counted, and with --town they are listed and count as bad.
 *
 *   node tools/puzzles/verify.mjs --browser=chromium [beginnings ...]
 *       with the engines of the game, in one HTML file opened from disk.
 *       firefox and webkit work as well. --tabs=3 sets how many pages work at once.
 *
 * Prints every bad puzzle, and exits nonzero when there is one.
 */
import { readFileSync } from 'node:fs'
import { codeOf, trackOf, TRACKS, unpack } from '../../src/play/puzzles.ts'
import { prove } from './prove.ts'
import { trouble } from './rules.ts'
import { openRunners } from './runner.ts'
import { Books, langOf, readRoad } from './scope.ts'
import { shelf } from './tally.ts'

const args = process.argv.slice(2)
const option = name => args.find(a => a.startsWith(`--${name}=`))?.split('=')[1]
const only = args.filter(a => !a.startsWith('--'))
const chosen = lesson => !only.length || only.some(o => lesson.startsWith(o))

const road = await readRoad()
const lessons = new Map(road.map(l => [l.id, l]))
const stored = TRACKS.flatMap(track => {
  const file = JSON.parse(readFileSync(new URL(`../../src/content/puzzles/${track}.json`, import.meta.url), 'utf8'))
  return unpack(file).map((puzzle, at) => ({ id: puzzle.id, track, at, puzzle }))
}).filter(({ puzzle }) => chosen(puzzle.lesson))

let bad = 0
let unshown = 0
const tell = ({ id }, wrong) => {
  for (const words of wrong) console.log(`${id}  ${words}`)
  bad += wrong.length ? 1 : 0
}

// ---- What can be seen without running anything ----

const ids = new Set()
for (const job of stored) {
  const { id, lesson, lang } = job.puzzle
  tell(job, [
    ...(ids.has(id) ? ['another puzzle has the same id'] : []),
    ...(!lessons.has(lesson) || trackOf(lesson) !== job.track || langOf(job.track) !== lang ? [`does not belong to ${job.track}`] : []),
    ...trouble(job.puzzle),
  ])
  ids.add(id)
}

// ---- What has to be run ----

const name = option('browser')
if (name) {
  const { proveInBrowser } = await import('./browser.mjs')
  await proveInBrowser(name, stored.map(({ id, track, at }) => ({ id, track, at })), Number(option('tabs') ?? 3), tell)
} else {
  const { pools, runners, engines, close } = openRunners()
  const books = new Books(pools)
  await books.fill(road, new Set(stored.map(job => job.puzzle.lang)))

  /** The program as it should be. */
  const whole = p => {
    if (p.kind === 'mend') return codeOf(p, { fills: p.holes.map(h => h.fit) })
    if (p.kind === 'order') return codeOf(p, { order: p.answer })
    return p.kind === 'hunt' ? codeOf(p, { line: p.line, text: p.fix }) : p.code
  }

  const strict = args.includes('--town')

  /** Beyond the proof itself: the number of right orders, and nothing that comes too early. */
  const extras = async p => {
    const { mode, checks, exercise } = p.task ?? { mode: p.mode, checks: [p.check] }
    const code = whole(p)
    const { early, unseen } = await books.check(lessons.get(p.lesson), mode, code, checks)
    const wrong = early.length ? [`not taught yet: ${early.join(', ')}`] : []
    if (unseen.length) unshown++
    if (unseen.length && strict) wrong.push(`not shown in town yet: ${unseen.join(', ')}`)
    if (p.kind === 'order') {
      const { ways } = await runners[p.lang].orders(mode, code.split('\n'), checks, exercise ? { exercise } : {})
      if (ways !== p.ways) wrong.push(`${ways} orders pass, not ${p.ways}`)
    }
    return wrong
  }
  await Promise.all(stored.map(async job => {
    const { puzzle } = job
    tell(job, [...await prove(puzzle, engines[puzzle.lang]), ...await extras(puzzle)])
  }))
  close()
}

const rows = stored.map(({ puzzle }) => ({ lesson: puzzle.lesson, kind: puzzle.kind[0] }))
for (const line of shelf(road.map(l => l.id).filter(chosen), rows, only.length > 0)) console.log(line)
if (unshown) console.log(`${unshown} puzzles use something their buildings leave out, --town lists them`)
console.log(bad ? `${bad} bad puzzles` : `all good${name ? ` in ${name}` : ''}`)
process.exit(bad ? 1 : 0)
