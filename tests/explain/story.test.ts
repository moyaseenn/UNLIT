/**
 * What a house says about its own mistakes, for every house with Python in it: whoever makes one of them (a
 * whole program in `wrong`, a gap in `fills`) hears that sentence, also when Python can't even read the
 * program, and the sentence brings up nothing that hasn't been shown by then.
 *
 *   HOUSES=65-loops,66-sets npx vitest run tests/explain/story.test.ts      only these
 */
import { beforeAll, expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import { known } from '../../src/engine/explain/known.ts'
import { road } from '../../src/content/path.ts'
import { mistakes } from '../../src/content/mistakes.ts'
import { metAt, strange } from '../../src/content/taught.ts'
import { places } from '../../src/content/town/all.ts'
import { specOf, type StepName } from '../../src/stage/spec.ts'
import { start } from '../python/start.ts'

const only = process.env.HOUSES?.split(','), STEPS: StepName[] = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']
const houses = road.flatMap(r => r.lessons).filter(id => places.has(id) && /^6[56]-/.test(id) && (!only || only.includes(id)))
let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() }, 400_000)

it.each(houses)('%s', async id => {
  const faults: string[] = [], place = places.get(id)!
  for (const step of STEPS) {
    const n = Number(step.slice(-1)), s = step === 'beacon' ? place.beacon : step.startsWith('return') ? place.returns[n as 0] : place.floors[n as 0]
    if (typeof s.task === 'string') continue
    const spec = await specOf(place, step), all = mistakes(s.task), met = metAt(id, step)
    for (const m of all) {
      const report = python.run(m.code, spec.task), says = `Your program ${m.slip}.`
      // Where a hook has to hang in the right place, the house judges for itself (stage/floor.ts, odd).
      if (report.ok && !spec.test) { faults.push(`${step}: nothing is wrong with ${JSON.stringify(m.code)} (${m.slip})`); continue }
      const story = spec.test ? known('python', m.code, spec.task, report, spec.task.files ?? {}, all) : explain({ task: spec.task, code: m.code, report, lang: 'python', known: all, met }).story
      if (!all.some(o => story?.includes(o.slip))) faults.push(`${step}: "${m.slip}" isn't said, only "${story ?? 'what is said to everybody'}"`)
      if (met) { const odd = strange(says, met, `${m.code}\n${spec.starter}\n${s.job}`); if (odd.length) faults.push(`${step}: ${odd.join(' ')} hasn't been shown yet: "${m.slip}"`) }
    }
  }
  expect(faults).toEqual([])
}, 300_000)
