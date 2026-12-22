/**
 * Nothing is asked for that nobody has shown: every sign, word and method that the shortest way to an answer
 * needs has been met on the road by the time somebody stands in front of the empty page, or stands in the
 * small game, the order or N.'s scrap right there.
 *
 *   ASKED=<file> npx vitest run tests/explain/asked.test.ts     writes down what only the scrap shows, too
 *   HOUSES=66-links,66-nodes …                                  only these
 */
import { writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { road } from '../../src/content/path.ts'
import { places } from '../../src/content/town/all.ts'
import { bits, metAt } from '../../src/content/taught.ts'
import type { StepName } from '../../src/stage/spec.ts'

const only = process.env.HOUSES?.split(','), STEPS: StepName[] = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']
const houses = road.flatMap(r => r.lessons).filter(id => places.has(id) && (only ? only.includes(id) : /^6[56]-/.test(id))), lines: string[] = []

it.each(houses)('%s', id => {
  const p = places.get(id)!, faults: string[] = []
  for (const step of STEPS) {
    const s = step === 'beacon' ? p.beacon : step.startsWith('return') ? p.returns[Number(step.slice(-1)) as 0 | 1 | 2] : p.floors[Number(step.slice(-1)) as 0 | 1 | 2]
    if (!s || typeof s.task === 'string') continue
    const met = metAt(id, step), bare = metAt(id, step, false); if (!met || !bare) continue
    // several right answers: the one that needs the least counts. Names of one's own (`self.rows`) and those the job gives ("its `data`") stand for themselves, and whoever knows `*` and `+=` knows `*=`
    const task = s.task, named = `${s.job} ${s.like ?? ''} ${Object.values(s.given ?? {}).join(' ')}`, own = (b: string, a: string): boolean => /^\.\w+$/.test(b) && named.includes(`\`${b.slice(1)}\``) || /^\w+=$/.test(b) && named.includes(`\`${b.slice(0, -1)}\``) && [...met].some(x => /^\w+=$/.test(x)) || /^\.\w+$/.test(b) && new RegExp(`(self\\${b}\\b|def ${b.slice(1)}\\b)`).test(a) || /^\w+=$/.test(b) && new RegExp(`def [^\\n]*\\b${b.slice(0, -1)}\\b`).test(a) || /^[-*/%]=$/.test(b) && met.has(b[0]!)
    const missing = (seen: ReadonlySet<string>): string[] => task.answers.map(a => [...bits(a)].filter(b => !seen.has(b) && !own(b, a))).sort((a, b) => a.length - b.length)[0] ?? []
    const least = missing(met), scrap = missing(bare)
    if (least.length) faults.push(`${step} needs ${least.join('  ')}`)
    if (scrap.length) lines.push(`${id} ${step}: only the scrap shows ${scrap.join('  ')}`)
  }
  if (process.env.ASKED) writeFileSync(process.env.ASKED, lines.join('\n') + '\n')
  expect(faults).toEqual([])
})
