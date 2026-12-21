/**
 * Tries every build:  node tools/words/builds.mts [id ...] [--say]
 * Each answer has to grant every wish of its slice, each wrong program has to
 * break the wish it says, and what came before must never be enough for the next
 * slice. --say prints what the owner's helper says about each wrong program.
 */
import { readdirSync } from 'node:fs'
import { slicesOf, wishesAt, type BuildPlan } from '../../src/content/build.ts'
import { broken, runs, sleep } from './live.mts'
import { houses } from './maps.mts'

const args = process.argv.slice(2)
const loud = args.includes('--say')
const only = args.filter(a => !a.startsWith('--'))
const dir = new URL('../../src/content/builds/', import.meta.url)
const builds: BuildPlan[] = []
for (const f of readdirSync(dir).filter(f => f.endsWith('.ts'))) builds.push(((await import(new URL(f, dir).href)) as { build: BuildPlan }).build)

let wrong = 0
let where = ''
const no = (what: string): void => {
  wrong++
  console.log(`  WRONG    ${where}: ${what}`)
}
const count = (s: string): number => s.replace(/`[^`]*`/g, 'x').split(/\s+/).filter(Boolean).length
const text = (s: string, what: string, max: number): void => {
  if (count(s) > max) no(`${what} is ${count(s)} words, the limit is ${max}: "${s}"`)
  if (/[;—–]|!!|\bsimply\b|\beasy\b|\bdisplay\b/.test(s)) no(`${what} has something in it that we never write: "${s}"`)
}

for (const b of builds) {
  if (only.length && !only.includes(b.id)) continue
  where = b.id
  const street = [...houses.values()].find(h => h.street.build.id === b.id)
  if (!street) no('no street has this build')
  else {
    const streets = street.course.streets
    const known = new Set(streets.slice(0, streets.indexOf(street.street) + 1).flatMap(s => s.lessons.flatMap(l => l.skills.map(k => k.id))))
    for (const id of Object.keys(b.uses)) if (!known.has(id)) no(`uses ${id}, which nobody has taught by then`)
    for (const id of street.street.build.uses) if (!(id in b.uses)) no(`the map says it needs ${id}, but uses doesn't`)
  }
  text(b.arrive, 'arrive', 14)
  text(b.lit, 'lit', 12)
  const slices = slicesOf(b)
  let before: string[] = []
  for (const [i, s] of slices.entries()) {
    where = `${b.id} ${i === slices.length - 1 ? 'change' : `slice ${i + 1}`}`
    text(s.ask, 'ask', 14)
    text(s.done, 'done', 12)
    s.help.forEach((h, k) => text(h, `help ${k + 1}`, 34))
    for (const w of s.wishes) {
      text(w.says, 'wish', 18)
      text(w.job, 'wish job', 48)
    }
    const now = wishesAt(b, i)
    if (new Set(s.answers).size < 2) no('two answers that are the same')
    for (const [k, a] of s.answers.entries())
      for (const w of now) {
        const r = await broken(w.wish.test, a)
        if (r) no(`answer ${k + 1} breaks wish ${w.no} on ${JSON.stringify(r.night.values ?? {})}: ${r.says}`)
      }
    for (const [k, a] of before.entries()) {
      const left = await Promise.all(now.filter(w => w.fresh).map(w => broken(w.wish.test, a)))
      if (!left.some(Boolean)) no(`answer ${k + 1} of the slice before does this one already`)
    }
    for (const w of s.wrong) {
      text(w.slip, 'slip', 16)
      const wish = now.find(x => x.no === w.wish)
      if (!wish) {
        no(`a wrong program points at wish ${w.wish}, which isn't there`)
        continue
      }
      const r = await broken(wish.wish.test, w.code)
      if (!r) no(`wish ${w.wish} doesn't notice a program that ${w.slip}`)
      else {
        text(r.says, `what wish ${w.wish} says`, 22)
        if (loud) console.log(`  ${where}, wish ${w.wish}, ${w.slip}\n      on ${JSON.stringify(r.night.values ?? {})}: ${r.says}`)
      }
    }
    before = s.answers
  }
  where = b.id
  const long = b.change.answers[0].split('\n').filter(l => l.trim()).length
  if (Math.abs(long - b.lines) > b.lines * 0.3) no(`says ${b.lines} lines, but the first answer has ${long}`)
}
sleep()
console.log(`${builds.length} build${builds.length === 1 ? '' : 's'}, ${runs} programs run, ${wrong} wrong`)
process.exit(wrong ? 1 : 0)
