/**
 * Runs a program against a step and says what the game would say.
 *
 *   node tools/words/try.mts 65-loops floor0 path/to/program.py
 *   node tools/words/try.mts 65-loops floor0 -            reads the program from stdin
 */
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Floor, Job, Place, Step } from '../../src/content/town.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const [id, which = 'floor0', file = '-'] = process.argv.slice(2)
const code = readFileSync(file === '-' ? 0 : file, 'utf8')
const place = ((await import(pathToFileURL(join(root, 'src/content/town/places', `${id}.ts`)).href)) as { place: Place }).place
const step: Step | Floor | undefined = which === 'beacon' ? place.beacon : which.startsWith('return') ? place.returns[Number(which.slice(6))] : place.floors[Number(which.slice(5))]
if (!step) throw new Error(`no ${which} in ${id}`)
const job =
  typeof step.task === 'string'
    ? (readdirSync(join(root, 'src/content/deck'))
        .filter(f => f.endsWith('.json') && f !== 'outline.json')
        .flatMap(f => JSON.parse(readFileSync(join(root, 'src/content/deck', f), 'utf8')))
        .flatMap((l: { steps: Job[]; practice: Job[] }) => [...l.steps, ...l.practice])
        .find((s: Job & { id?: string }) => s.id === step.task) as Job)
    : step.task
if (job.mode !== 'stdout' && job.mode !== 'function') {
  console.log(`This one is ${job.mode}, which this tool can't run.`)
  process.exit(2)
}
const queue = job.checks.map((c, i) => (job.mode === 'stdout' ? { id: String(i), code, setup: c.setup } : { id: String(i), code: (c.setup ? `${c.setup}\n` : '') + code, call: c.call }))
const ran = spawnSync('python3', [join(root, 'tools/words/run.py')], { input: JSON.stringify(queue), encoding: 'utf8' })
const res = JSON.parse(ran.stdout) as Record<string, { out: string; value?: unknown; text?: string; error?: string }>
const tidy = (s: unknown): string => String(s).replace(/\s+$/, '')
let bad = 0
job.checks.forEach((c, i) => {
  const r = res[String(i)]!
  const near = typeof r.value === 'number' && typeof c.want === 'number' && Math.abs(r.value - c.want) < 1e-6
  const ok = !r.error && (job.mode === 'stdout' ? tidy(r.out) === tidy(c.want) : near || JSON.stringify(r.value) === JSON.stringify(c.want) || close(r.value, c.want))
  if (ok || bad) return
  bad++
  console.log(`NIGHT ${i + 1} stays dark.${c.setup ? `\n   it started with: ${c.setup.replaceAll('\n', ' ; ')}` : ''}${c.call ? `\n   the call was: ${c.call}` : ''}\n   ${r.error ? `it stopped: ${r.error}` : `it said: ${JSON.stringify(job.mode === 'stdout' ? r.out : r.value)}`}\n   it should be: ${JSON.stringify(c.want)}`)
})
function close(a: unknown, b: unknown): boolean {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-6
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => close(x, b[i]))
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const k = Object.keys(b)
    if ('tuple' in a && Array.isArray(b)) return close((a as { tuple: unknown }).tuple, b)
    return k.length === Object.keys(a).length && k.every(x => close((a as Record<string, unknown>)[x], (b as Record<string, unknown>)[x]))
  }
  return a === b
}
if (!bad) console.log(`LIT. All ${job.checks.length} nights.`)
process.exit(bad ? 1 : 0)
