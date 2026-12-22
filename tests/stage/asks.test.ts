/**
 * Every question that is answered by typing, in every house of CS 65: whoever has the right thing in mind is right, and is told in one line how it is
 * really written. And whoever types something else is not.
 *
 *   ASKS=<file> npx vitest run tests/stage/asks.test.ts     writes down every question, what counts, and why the usual wrong answers don't
 */
import { writeFileSync } from 'node:fs'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { road } from '../../src/content/path'
import { places } from '../../src/content/town/all'
import { read } from '../../src/stage/alike'
import { wanted } from '../../src/stage/openers/carry'
import { toMoments } from '../../src/stage/script'
import { start } from '../python/start'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() }, 400_000)
const said: string[] = []
afterAll(() => { if (process.env.ASKS) writeFileSync(process.env.ASKS, said.join('\n') + '\n') })

const stops = road.flatMap(r => r.lessons).filter(id => id.startsWith('65-')).flatMap(id => (places.get(id)?.floors ?? []).flatMap((f, floor) => (f.opener.kind === 'carry' ? f.opener.stops.filter(s => s.pick === 'value').map(stop => ({ id, floor: floor + 1, code: (f.opener as { code: string }).code, stop })) : [])))
it.each(stops)('$id floor $floor, line $stop.line', ({ id, floor, code, stop }) => {
  const moments = toMoments(python.demo(code, {}).trace); let seen = 0
  const at = moments.findIndex(m => m.kind === 'line' && m.line === stop.line && ++seen === (stop.visit ?? 1))
  expect(at).toBeGreaterThan(-1)
  const text = code.split('\n')[stop.line - 1]!, { what, truth, line, ...o } = wanted(moments, at, text)
  expect(truth).not.toBe('')
  expect(read(truth, truth, o)).toBe('same')
  // what somebody new types: no quotes, no brackets, small letters, a space too many, a number in words
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
  const likely = new Set([truth.replace(/["']/g, ''), truth.replace(/^[[({]|[\])}]$/g, ''), truth.replace(/["'[\](){}]/g, ''), ` ${truth}  `, `"${truth.replace(/["']/g, '')}"`, ...(o.exact ? [] : [truth.toLowerCase()]), ...(/^(True|False)$/.test(truth) ? [truth === 'True' ? 'yes' : 'no'] : []), ...(/^\d$|^10$/.test(truth) ? [WORDS[Number(truth)]!] : []), ...(/^-?\d+\.0$/.test(truth) ? [truth.slice(0, -2)] : []), ...(o.name ? [`${o.name} = ${truth}`] : [])].filter(t => t.trim()))
  said.push(`\n${id} floor ${floor}: ${text.trim()}   ${what}   ${truth}`)
  for (const t of likely) { const r = read(t, truth, o); expect(r, t).not.toBe(null); if (r && r !== 'same') { expect(r.says, t).toMatch(/^Yes\. (?:\S+ ){2,16}\S+$/); said.push(`   ${t}  ->  ${r.says}`) } }
  // and what isn't it: the line itself, the names in it, what was there before, another number
  const inside = /\((.*)\)\s*$/.exec(text)?.[1] ?? /=\s*(.*)$/.exec(text)?.[1] ?? text.trim(), n = /-?\d+/.exec(truth)?.[0]
  const wrong = new Set([inside, inside.replace(/["']/g, ''), ...[...line.held.keys()], ...[...line.held.values()], ...(line.was ? [line.was] : []), ...(n ? [truth.replace(n, String(Number(n) + 1)), truth.replace(n, String(Number(n) - 1))] : [])])
  for (const t of wrong) if (read(t, truth, o) === null) said.push(`   ${t}  ->  NO  ${o.why!(t) ?? '-'}`)
  if (n) for (const d of [1, -1, 10]) expect(read(truth.replace(n, String(Number(n) + d)), truth, o)).toBe(null)
})
