/**
 * What the old lessons hold about one idea: problems, answers, slips.
 *
 *   node tools/words/deck.mts 65-loops            everything
 *   node tools/words/deck.mts 65-loops steps      only the five steps
 *   node tools/words/deck.mts 65-loops practice   only the fresh problems
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = join(dirname(fileURLToPath(import.meta.url)), '../../src/content/deck')
const [id, part] = process.argv.slice(2)
type S = Record<string, any>
const lesson = readdirSync(dir)
  .filter(f => f.endsWith('.json') && f !== 'outline.json')
  .flatMap(f => JSON.parse(readFileSync(join(dir, f), 'utf8')) as S[])
  .find(l => l.id === id)
if (!lesson) {
  console.error(`the deck has no ${id}`)
  process.exit(1)
}
const say = (s = ''): void => console.log(s)
const code = (s: string): string => s.split('\n').map(l => `      ${l}`).join('\n')
const nights = (s: S): void => {
  for (const c of s.checks) say(`    night: ${[c.setup && `with ${c.setup.replaceAll('\n', ' ; ')}`, c.call && `call ${c.call.replaceAll('\n', ' ; ')}`, c.want !== undefined && `wants ${JSON.stringify(c.want)}`, c.label && `(${c.label})`].filter(Boolean).join(' · ')}`)
}
say(`${lesson.id} · ${lesson.title}`)
say(`why it matters: ${lesson.why}`)
if (lesson.reasoning) say(`the thought: ${JSON.stringify(lesson.reasoning)}`)
for (const t of lesson.terms ?? []) say(`  ${t.word}: ${t.meaning}`)
if (part !== 'practice') {
  for (const s of lesson.steps.filter((x: S) => x.role !== 'encore')) {
    say(`\n== ${s.id} · ${s.name} · ${s.role} · ${s.mode}${s.method ? ` · must use ${s.method}` : ''}${s.exercise ? ` · git ${s.exercise}` : ''}`)
    say(`  old words (never copy): ${s.prompt}`)
    if (s.example) say(`  example:\n${code(s.example)}\n    gives ${JSON.stringify(s.result ?? '')}`)
    if (s.starter) say(`  starter:\n${code(s.starter)}`)
    nights(s)
    say(`  answer:\n${code(s.answers?.[0] ?? '')}`)
  }
}
if (part !== 'steps') {
  if (!lesson.practice?.length) say('\nNo fresh problems here. The three returns are yours to invent.')
  for (const s of lesson.practice ?? []) {
    say(`\n-- ${s.id} · ${s.name} · ${s.use} · ${s.mode}`)
    say(`  old words (never copy): ${s.prompt}`)
    if (s.starter) say(`  starter:\n${code(s.starter)}`)
    nights(s)
    say(`  answer:\n${code(s.answers?.[0] ?? '')}`)
    for (const w of s.wrong ?? []) say(`  slip: ${w.slip}`)
  }
}
