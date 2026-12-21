/**
 * Exactly what a player sees at one step, and nothing else. For people who are
 * asked to play blind: read this, write the program, hand it to try.mts.
 *
 *   node tools/words/show.mts 65-loops floor0
 *   node tools/words/show.mts 65-loops beacon
 *   node tools/words/show.mts 65-loops return2
 *   add help1, help2 or help3 to pull a scrap off the wire
 */
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Floor, Job, Place, Step } from '../../src/content/town.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const [id, which = 'floor0', help] = process.argv.slice(2)
const place = ((await import(pathToFileURL(join(root, 'src/content/town/places', `${id}.ts`)).href)) as { place: Place }).place
const step: Step | Floor | undefined = which === 'beacon' ? place.beacon : which.startsWith('return') ? place.returns[Number(which.slice(6))] : place.floors[Number(which.slice(5))]
if (!step) throw new Error(`no ${which} in ${id}`)

let job: Job
if (typeof step.task === 'string') {
  const all = readdirSync(join(root, 'src/content/deck')).filter(f => f.endsWith('.json') && f !== 'outline.json')
  const found = all.flatMap(f => JSON.parse(readFileSync(join(root, 'src/content/deck', f), 'utf8'))).flatMap((l: { steps: Job[]; practice: Job[] }) => [...l.steps, ...l.practice]).find((s: Job & { id?: string }) => s.id === step.task)
  job = found as Job
} else job = step.task

const say = (s = ''): void => console.log(s)
const who = which.startsWith('return') ? (step as { who?: string }).who! : place.owner.name
if (which === 'floor0') say(`${place.name}. ${who}: "${place.arrive}"\n`)
if ('opener' in step) {
  const o = step.opener
  say(`GLIM: ${step.tell[0]}`)
  if (o.kind === 'carry') say(`You carry the flame through this program and choose where it goes at ${o.stops.map(s => `line ${s.line}${s.visit ? ` (time ${s.visit})` : ''}: ${s.pick === 'value' ? 'what does it make' : s.pick === 'lantern' ? 'which lantern' : 'which way'}`).join(', ')}.\n${o.code}`)
  if (o.kind === 'leap') say(`Three planks. Which one does this program say?\n${o.code}\n\n   A: ${JSON.stringify(o.planks[0])}\n   B: ${JSON.stringify(o.planks[1])}\n   C: ${JSON.stringify(o.planks[2])}\n   (afterwards: the right one is ${'ABC'[o.right]}. ${o.why})`)
  if (o.kind === 'toy') say(`A running program with dials {{start|choices}}. ${o.ask}\n${o.code}`)
  if (o.kind === 'set') say(`Night 3 is empty: ${o.ask}`)
  if (step.tell[1]) say(`GLIM: ${step.tell[1]}`)
  say()
}
say(`${who}: "${step.ask}"`)
say(`THE ORDER: ${step.job}`)
for (const [n, what] of Object.entries(step.given ?? {})) say(`   ${n}: ${what}`)
job.checks.slice(0, 2).forEach((c, i) => {
  say(`\nNIGHT ${i + 1}`)
  if (c.setup) say(`   already there:\n${c.setup.split('\n').map(l => `      ${l}`).join('\n')}`)
  if (c.call) say(`   they call: ${c.call}`)
  say(`   ${job.mode === 'function' ? 'has to give back' : 'the sign has to say'}: ${job.mode === 'function' ? JSON.stringify(c.want) : `\n${String(c.want).split('\n').map(l => `      ${l}`).join('\n')}`}`)
})
if (job.checks.length > 2) say(`\n${job.checks.length - 2} more nights stay shuttered until you run it.`)
if (job.frame) say(`\nOnly the part between « and » can be typed:\n${job.frame}`)
else if (job.starter) say(`\nAlready on the wall:\n${job.starter}`)
if (job.files) for (const [f, text] of Object.entries(job.files)) say(`\nA file called ${f}:\n${text}`)
if (help && 'scrap' in step) {
  const n = Number(help.slice(4))
  if (n >= 1) say(`\nSCRAP, note 1: ${step.scrap.notes[0]}`)
  if (n >= 2) say(`SCRAP, note 2: ${step.scrap.notes[1]}\n${step.scrap.code}`)
  if (n >= 3) say(`SCRAP, note 3:\n${step.scrap.notes[2]}`)
}
