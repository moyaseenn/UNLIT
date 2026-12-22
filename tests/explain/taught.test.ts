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
import { held } from './own.ts'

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
      // Where many answers are right, the test of the house speaks, and Glim only when the program stopped.
      if ((spec.test || spec.any) && !report.error && !report.checks.some(c => c.error)) {
        const bad = spec.test && await held(python, spec, m.code); if (!bad) continue
        const text = `${bad.says} ${bad.why ?? ''}`, odd = strange(text, met, `${m.code}\n${spec.starter}`), long = [bad.says.split(' ').length > 18 && 'more than 18 words', (bad.why ?? '').split(' ').length > 30 && 'more than 30 words', /[!;]|—|\b(?:just|simply|easy|obviously|correct|incorrect|Python)\b/.exec(text)?.[0]].filter(Boolean)
        lines.push(`${odd.length ? `!! ${odd.join(' ')} !!` : '  '} [${m.name}] ${bad.says}\n        why: ${bad.why ?? '-'}`)
        if (odd.length || long.length) faults.push(`${step}, ${m.name}: ${[...odd, ...long].join(' ')} in "${text}"`)
        continue
      }
      const own = `${m.code}\n${spec.starter}`, e = explain({ task: spec.task, code: m.code, report, lang: 'python', known: spec.known ?? [], clear: t => !strange(t, met, own).length })
      const text = [e.say, e.story, e.more, e.fix && `\`${e.fix}\``].filter(Boolean).join(' '), odd = strange(text, met, own)
      lines.push(`${odd.length ? `!! ${odd.join(' ')} !!` : '  '} [${m.name}] ${e.say}${e.story ? `\n        story: ${e.story}` : ''}\n        why: ${e.more ?? '-'}${e.fix ? ` LIKE ${JSON.stringify(e.fix)}` : ''}`)
      if (odd.length) faults.push(`${step}, ${m.name}: ${odd.join(' ')} in "${text.replaceAll('\n', ' / ')}"`)
    }
  }
  if (process.env.WHY) writeFileSync(process.env.WHY, lines.join('\n'))
  expect(faults).toEqual([])
}, 300_000)
