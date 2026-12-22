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
import { TRACKS, type PackedTrack } from '../../src/play/puzzles.ts'
import type { Mode } from '../../src/engine/types.ts'
import { make, shownCode, type Made } from './make.ts'
import { ideasOf, javaPool, pythonPool, runnerOf } from './runner.ts'
import { ownNames, readDeck, type Lesson } from './scope.ts'
import { readSeeds, type Seed } from './seed.ts'

const here = import.meta.dirname
const only = process.argv.slice(2)
const chosen = (id: string) => !only.length || only.some(o => id.startsWith(o))

const deck = readDeck()
const seeds = readSeeds(join(here, 'seeds')).filter(s => chosen(s.lesson))
const known = new Set(deck.map(l => l.id))
const problems = seeds.filter(s => !known.has(s.lesson)).map(s => `${s.at} no lesson called ${s.lesson}`)

const pools = { python: pythonPool(), java: javaPool() }
const runners = { python: runnerOf(pools.python), java: runnerOf(pools.java) }
const langOf = (l: Lesson) => (l.track === 'java' ? 'java' : 'python')

function modeOf(lesson: Lesson, seed: Seed): Mode {
  if (langOf(lesson) === 'python') return seed.calls.length ? 'function' : 'stdout'
  return seed.code.includes('class Main ') ? 'java-file' : seed.calls.length ? 'members' : 'body'
}

/** Only ever part of what is given: a file to read from, without a file. */
const SCENERY = new Set(['StringReader'])

/** Ideas shown by the end of each lesson, in a book of its own for each language. */
const taught = new Map<string, Set<string>>()
const sofar = { python: new Set<string>(), java: new Set<string>() }
const wanted = new Set(deck.filter(l => chosen(l.id)).map(langOf))
for (const l of deck.filter(d => d.track !== 'git' && wanted.has(langOf(d)))) {
  const lang = langOf(l)
  for (const p of l.programs) for (const idea of await ideasOf(pools[lang], p).catch(() => [])) sofar[lang].add(idea)
  taught.set(l.id, new Set(sofar[lang]))
}

const made: Made[] = []
for (const lesson of deck.filter(l => chosen(l.id))) {
  const stems = seeds.filter(s => s.lesson === lesson.id)
  made.push(...await Promise.all(stems.map(async (seed, i) => {
    const mode = modeOf(lesson, seed)
    const lang = langOf(lesson)
    const result = await make(seed, i + 1, mode, runners[lang])
    const own = lang === 'java' ? ownNames([seed.code, ...seed.given].join('\n')) : new Set<string>()
    const allowed = taught.get(lesson.id)!.union(own)
    const programs = [shownCode(mode, seed.code, seed.calls[0]), ...(mode === 'members' ? seed.calls.map(c => (/[;}]$/.test(c) ? c : `x = ${c};`)) : []), ...(mode === 'java-file' ? [] : seed.given.filter(g => !g.startsWith('#')))]
    for (const p of programs) {
      const early = (await ideasOf(pools[lang], p).catch(() => [])).filter(x => !allowed.has(x) && !SCENERY.has(x))
      if (early.length) result.problems.push(`${seed.at} ${lesson.id}/${i + 1} not taught yet: ${early.join(', ')}`)
    }
    return result
  })))
}
problems.push(...made.flatMap(m => m.problems))
pools.python.close()
pools.java.close()

const kinds = ['g', 'm', 'o', 'h', 's'] as const
const asked = { g: 6, m: 6, o: 4, h: 4, s: 0 }
const total = { g: 0, m: 0, o: 0, h: 0, s: 0 }
for (const l of deck.filter(d => chosen(d.id))) {
  const rows = made.filter(m => m.seed.lesson === l.id).flatMap(m => m.stem.rows)
  if (!rows.length && only.length) continue
  const n = Object.fromEntries(kinds.map(k => [k, rows.filter(r => r[0] === k).length])) as typeof total
  for (const k of kinds) total[k] += n[k]
  const short = kinds.filter(k => n[k] < asked[k])
  if (only.length || short.length) console.log(l.id.padEnd(22), kinds.map(k => `${k}${n[k]}`).join(' '), short.length ? `short of ${short.join(' ')}` : '')
}
console.log('all'.padEnd(22), kinds.map(k => `${k}${total[k]}`).join(' '), 'sum', kinds.reduce((a, k) => a + total[k], 0))
for (const p of problems) console.log(p)
console.log(`${problems.length} problems`)

if (!only.length && !problems.length) {
  for (const track of TRACKS) {
    const own = new Set(deck.filter(l => l.track === track).map(l => l.id))
    const stems = made.filter(m => own.has(m.seed.lesson)).map(m => m.stem)
    const lang = track === 'java' ? 'java' : track === 'git' ? 'git' : 'python'
    const file: PackedTrack = { track, lang, stems }
    writeFileSync(join(here, `../../src/content/puzzles/${track}.json`), JSON.stringify(file))
  }
}
process.exitCode = problems.length ? 1 : 0
