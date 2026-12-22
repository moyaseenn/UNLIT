/**
 * Makes the puzzle set from the seeds.
 *
 *   node tools/puzzles/build.ts                 make and prove everything, write src/content/puzzles
 *   node tools/puzzles/build.ts 65-loops 66-    only lessons that start like this, write nothing
 *
 * Prints how many puzzles each lesson has and every problem found. Exits
 * nonzero when anything is wrong, and then writes nothing.
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { checkOf, TRACKS, unpack, type PackedTrack } from '../../src/play/puzzles.ts'
import type { Mode } from '../../src/engine/types.ts'
import { grade, make, type Made } from './make.ts'
import { trouble } from './rules.ts'
import { openRunners } from './runner.ts'
import { Books, langOf, readRoad, type Lesson } from './scope.ts'
import { readSeeds, type Seed } from './seed.ts'
import { shelf } from './tally.ts'

const here = import.meta.dirname
const only = process.argv.slice(2)
const chosen = (id: string) => !only.length || only.some(o => id.startsWith(o))

const road = await readRoad()
const lessons = road.filter(l => chosen(l.id))
const seeds = readSeeds(join(here, 'seeds')).filter(s => chosen(s.lesson))
const known = new Set(road.map(l => l.id))
const problems = seeds.filter(s => !known.has(s.lesson)).map(s => `${s.at} no lesson called ${s.lesson}`)

const { pools, runners, close } = openRunners()
const books = new Books(pools)
await books.fill(road, new Set(lessons.map(l => langOf(l.track))))

function modeOf({ track }: Lesson, seed: Seed): Mode {
  const lang = langOf(track)
  if (lang === 'git') return 'git'
  if (lang === 'python') return seed.calls.length ? 'function' : 'stdout'
  return seed.code.includes('class Main ') ? 'java-file' : seed.calls.length ? 'members' : 'body'
}

const made: Made[] = []
for (const lesson of lessons) {
  const stems = seeds.filter(s => s.lesson === lesson.id)
  const own = await Promise.all(stems.map(async (seed, i) => {
    const result = await make(seed, i + 1, modeOf(lesson, seed), runners[langOf(lesson.track)])
    const { mode, code, checks } = result.stem
    const { early } = await books.check(lesson, mode, code, checks.map(checkOf))
    if (early.length) result.problems.push(`${seed.at} ${lesson.id}/${i + 1} not taught yet: ${early.join(', ')}`)
    const puzzles = unpack({ track: lesson.track, lang: langOf(lesson.track), stems: [result.stem] })
    // Puzzles of one seed share its code and its words, so each complaint is told once.
    const complaints = new Map(puzzles.flatMap(p => trouble(p).map(words => [words, p.kind])))
    for (const [words, kind] of complaints) result.problems.push(`${seed.at} ${lesson.id}/${i + 1} ${kind}: ${words}`)
    return result
  }))
  grade(own)
  made.push(...own)
}
problems.push(...made.flatMap(m => m.problems))
close()

const rows = made.flatMap(m => m.stem.rows.map(([kind]) => ({ lesson: m.seed.lesson, kind })))
for (const line of shelf(lessons.map(l => l.id), rows, only.length > 0)) console.log(line)
for (const p of problems) console.log(p)
console.log(`${problems.length} problems`)

if (!only.length && !problems.length) {
  for (const track of TRACKS) {
    const own = new Set(road.filter(l => l.track === track).map(l => l.id))
    const file: PackedTrack = { track, lang: langOf(track), stems: made.filter(m => own.has(m.seed.lesson)).map(m => m.stem) }
    writeFileSync(join(here, `../../src/content/puzzles/${track}.json`), JSON.stringify(file))
  }
}
process.exitCode = problems.length ? 1 : 0
