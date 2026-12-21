/**
 * What somebody walking the road has met before a building, and what they are
 * about to meet there.
 *
 *   node tools/words/known.mts 65-loops
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { road } from '../../src/content/path.ts'
import type { Place } from '../../src/content/town.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const deckDir = join(root, 'src/content/deck')
type Lesson = { id: string; title: string; terms: { word: string; meaning: string }[]; steps: { example?: string; notes?: { code: string; says?: string }[] }[] }
const lessons = new Map<string, Lesson>()
for (const f of readdirSync(deckDir)) if (f.endsWith('.json') && f !== 'outline.json') for (const l of JSON.parse(readFileSync(join(deckDir, f), 'utf8'))) lessons.set(l.id, l)

const id = process.argv[2]
const all = road.flatMap(d => d.lessons.map(l => ({ l, d })))
const at = all.findIndex(x => x.l === id)
if (at < 0) {
  console.error('no such building on the road')
  process.exit(1)
}
const island = all[at]!.d.island
console.log(`Everything met before ${id}, in order. Nothing later may be used without showing it first.\n`)
for (const { l } of all.slice(0, at)) {
  const file = join(root, 'src/content/town/places', `${l}.ts`)
  const place = existsSync(file) ? ((await import(pathToFileURL(file).href)) as { place: Place }).place : null
  const deck = lessons.get(l)
  const code = place ? place.floors.map(f => f.scrap.code.split('\n').join(' ⏎ ')).join('   |   ') : (deck?.steps ?? []).slice(0, 3).map(s => s.example?.split('\n').join(' ⏎ ')).filter(Boolean).join('   |   ')
  const near = l.slice(0, 2) === id!.slice(0, 2) || all.length < 30
  console.log(`${l}: ${place?.idea ?? deck?.title ?? 'names'}${near && code ? `\n    ${code.slice(0, 400)}` : ''}`)
}
console.log(`\nIsland: ${island}. After ${id} come: ${all.slice(at + 1, at + 6).map(x => x.l).join(', ')}`)
