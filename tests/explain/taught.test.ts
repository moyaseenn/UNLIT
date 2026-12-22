/**
 * Every house of the road, every step, with the mistakes a real beginner makes there: whatever Glim says
 * then, and why, may only bring up what the game has shown by that step.
 *
 *   WHY=<file> npx vitest run tests/explain/taught.test.ts      writes every sentence into that file
 *   HOUSES=65-loops,66-sets …                                   only these, from any island with Python
 */
import { writeFileSync } from 'node:fs'
import { beforeAll, expect, it } from 'vitest'
import { explain } from '../../src/engine/explain/index.ts'
import { road } from '../../src/content/path.ts'
import { places } from '../../src/content/town/all.ts'
import { metAt, strange } from '../../src/content/taught.ts'
import { specOf, type StepName } from '../../src/stage/spec.ts'
import { start } from '../python/start.ts'
import { mistakes } from './beginner.ts'

const only = process.env.HOUSES?.split(','), STEPS: StepName[] = ['floor0', 'floor1', 'floor2', 'beacon']
const houses = road.flatMap(r => r.lessons).filter(id => places.has(id) && (only ? only.includes(id) : /^65-/.test(id)))
let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() }, 400_000)
const lines: string[] = []

it.each(houses)('%s', async id => {
  const faults: string[] = []
  for (const step of STEPS) {
    const spec = await specOf(places.get(id)!, step), met = metAt(id, step)!, place = places.get(id)!, s = step === 'beacon' ? place.beacon : place.floors[Number(step.slice(-1)) as 0 | 1 | 2]
    const slips = typeof s.task === 'string' ? [] : (s.task.wrong ?? []).map((w, i) => ({ name: `slip ${i + 1}, ${w.slip}`, code: w.code }))
    lines.push(`\n=== ${id} ${step}\n${spec.answers[0]!.split('\n').map(r => `      ${r}`).join('\n')}`)
    for (const m of [...slips, ...mistakes(spec.answers[0]!)]) {
      const report = python.run(m.code, spec.task); if (report.ok) continue
      const e = explain({ task: spec.task, code: m.code, report, lang: 'python', met })
      const text = [e.say, e.more, e.fix && `\`${e.fix}\``].filter(Boolean).join(' '), odd = strange(text, met, `${m.code}\n${spec.starter}`)
      lines.push(`${odd.length ? `!! ${odd.join(' ')} !!` : '  '} [${m.name}] ${e.say}\n        why: ${e.more ?? '-'}${e.fix ? ` LIKE ${JSON.stringify(e.fix)}` : ''}`)
      if (odd.length) faults.push(`${step}, ${m.name}: ${odd.join(' ')} in "${text.replaceAll('\n', ' / ')}"`)
    }
  }
  if (process.env.WHY) writeFileSync(process.env.WHY, lines.join('\n'))
  expect(faults).toEqual([])
}, 300_000)
