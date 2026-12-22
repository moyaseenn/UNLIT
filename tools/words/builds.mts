/**
 * Tries every build:  node tools/words/builds.mts [id ...] [--say]
 * Each answer has to grant every wish of its slice, each wrong program has to
 * break the wish it says, and what came before must never be enough for the next
 * slice. --say prints what the owner's helper says about each wrong program.
 */
import { readdirSync } from 'node:fs'
import { slicesOf, wishesAt, type BuildPlan } from '../../src/content/build.ts'
import { asks, broken, runs, sleep, turnsOn } from './live.mts'
import { houses } from './maps.mts'
import { lastBefore } from './shown.mts'
import { road } from '../../src/content/path.ts'
import { misplaced, together } from '../../src/stage/turn.ts'

const args = process.argv.slice(2)
const loud = args.includes('--say')
const only = args.filter(a => !a.startsWith('--'))
const dir = new URL('../../src/content/builds/', import.meta.url)
const builds: BuildPlan[] = []
for (const f of readdirSync(dir).filter(f => f.endsWith('.ts') && f !== 'index.ts')) builds.push(((await import(new URL(f, dir).href)) as { build: BuildPlan }).build)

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
  for (const [n, g] of Object.entries(b.given)) if (!g.turns.some(t => JSON.stringify(t) === JSON.stringify(g.tonight))) no(`${n} is ${JSON.stringify(g.tonight)} tonight, and nobody can turn it to that`)
  const last = lastBefore(b.id), all = road.flatMap(d => d.lessons), hasStep = (step: string): boolean => { const [house, light] = step.split('/'); return /^(floor[012]|beacon)$/.test(light ?? '') && all.indexOf(house!) >= 0 && all.indexOf(house!) <= all.indexOf(last) }
  text(b.lit, 'lit', 12)
  const slices = slicesOf(b)
  let before: string[] = []
  for (const [i, s] of slices.entries()) {
    where = `${b.id} ${i === slices.length - 1 ? 'change' : `slice ${i + 1}`}`
    text(s.ask, 'ask', 14)
    text(s.done, 'done', 12)
    text(s.guess.asks, 'guess', 20)
    text(s.guess.walk, 'guess walk', 24)
    text(s.from.idea, 'from', 16)
    if (!s.from.has.test(s.from.code)) no(`the lines from ${s.from.step} don't have in them what it says: ${s.from.idea}`)
    if (!hasStep(s.from.step)) no(`from points at ${s.from.step}, which isn't on the road before this build`)
    for (const n of Object.keys(s.guess.night)) if (!(n in b.given)) no(`the guess hangs up ${n}, which isn't one of the given things`)
    for (const [k, a] of s.answers.entries()) {
      let came: unknown
      const r = await broken(async run => { came = s.guess.came(await run({ values: { ...Object.fromEntries(Object.entries(b.given).map(([n, g]) => [n, g.tonight])), ...s.guess.night }, typed: s.guess.typed })); return null }, a, i)
      const flat = (x: unknown): string => String(x).toLowerCase().replace(/\s+/g, '')
      if (r || !s.guess.want.map(flat).includes(flat(came))) no(`answer ${k + 1} gives ${JSON.stringify(came)} on the night of the guess, wanted ${s.guess.want.join(' or ')}${r ? `: ${r.says}` : ''}`)
    }
    s.help.forEach((h, k) => text(h, `help ${k + 1}`, 34)); if (!s.help[0].includes('?')) no(`help 1 has to ask something before it shows anything`)
    for (const w of s.wishes) {
      text(w.says, 'wish', 18)
      text(w.job, 'wish job', 48)
    }
    const now = wishesAt(b, i)
    if (new Set(s.answers).size < 2) no('two answers that are the same')
    for (const [k, a] of s.answers.entries())
      for (const w of now) {
        const r = await broken(w.wish.test, a, i)
        if (r) no(`answer ${k + 1} breaks wish ${w.no} on ${JSON.stringify(r.night.values ?? {})}: ${r.says}`)
      }
    for (const [k, a] of before.entries()) {
      const left = await Promise.all(now.filter(w => w.fresh).map(w => broken(w.wish.test, a, i)))
      if (!left.some(Boolean)) no(`answer ${k + 1} of the slice before does this one already`)
    }
    for (const w of s.wrong) {
      text(w.slip, 'slip', 16)
      const wish = now.find(x => x.no === w.wish)
      if (!wish) {
        no(`a wrong program points at wish ${w.wish}, which isn't there`)
        continue
      }
      const r = await broken(wish.wish.test, w.code, i)
      if (!r) no(`wish ${w.wish} doesn't notice a program that ${w.slip}`)
      else {
        text(r.says, `what wish ${w.wish} says`, 22)
        const it = /^\(it stops(?!: EOFError)/.test(r.says) ? null : await misplaced({ code: w.code, test: wish.wish.test, at: i, bad: r, turns: await turnsOn(w.code, r.night), run: asks, kept: now.filter(x => x.no < w.wish).map(x => x.wish.test) })
        if (it) { if (!r.says.startsWith('(')) text(together(r.says, it.say), 'what he says about the line', 32); text(it.why, 'why', 30); text(it.help, 'what helps', 34) }
        if (it?.line !== w.turn) no(`a program that ${w.slip}: ${w.turn ? `line ${w.turn} stands in the wrong place, and he ${it ? `points at line ${it.line}` : 'has nothing to say about it'}` : `he points at line ${it!.line}, and nobody expected that`}`)
        if (loud) console.log(`  ${where}, wish ${w.wish}, ${w.slip}\n      on ${JSON.stringify(r.night.values ?? {})}${r.night.typed ? `, typed ${r.night.typed.join(' ')}` : ''}: ${it ? `${together(r.says, it.say)}\n      Why? ${it.why}\n      What helps? ${it.help}` : r.says}`)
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
