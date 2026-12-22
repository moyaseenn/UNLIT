/**
 * Runs the Java table through the game's own Java and keeps the reports in
 * java-reports.json, because one program takes the engine a second or more.
 *
 *   node tests/explain/record-java.mjs          the programs that are new or changed
 *   node tests/explain/record-java.mjs --all    every one, after the engine has changed
 *
 * java.test.ts says when a program has no report that belongs to it.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { Compiler } from '../../src/engine/java/compiler.ts'
import { Session } from '../../src/engine/java/session.ts'
import { JAVA } from './java-cases.ts'
import { jobOf } from './try.ts'

/** More threads would only take the laptop away from everybody else. */
const THREADS = 2
const FILE = new URL('./java-reports.json', import.meta.url)
/** what a report belongs to: change any of it, and the program has to run again */
const keyOf = t => JSON.stringify([t.code, jobOf(t)])

if (isMainThread) {
  const kept = new Map(process.argv.includes('--all') || !existsSync(FILE) ? [] : JSON.parse(readFileSync(FILE, 'utf8')).map(r => [r.key, r.report]))
  const due = JAVA.map(keyOf).flatMap((key, i) => (kept.has(key) ? [] : [i])), from = Date.now()
  await Promise.all(Array.from({ length: Math.min(THREADS, due.length) }, () => new Promise((done, fail) => {
    const hand = new Worker(new URL(import.meta.url)), more = () => { const i = due.shift(); if (i === undefined) void hand.terminate().then(done); else hand.postMessage(i) }
    hand.on('error', fail)
    hand.on('message', got => { if (got) { kept.set(keyOf(JAVA[got.i]), got.report); console.log(JAVA[got.i].name) } more() })
  })))
  writeFileSync(FILE, `[\n${JAVA.map(t => JSON.stringify({ key: keyOf(t), report: kept.get(keyOf(t)) })).join(',\n')}\n]\n`)
  console.log(`${JAVA.length} reports, ${Math.round((Date.now() - from) / 1000)} seconds`)
} else {
  const asset = name => readFileSync(new URL(`../../public/assets/java/${name}`, import.meta.url)), bytes = name => Uint8Array.from(asset(name)).buffer
  const session = new Session(await Compiler.start({ loader: asset('loader.js').toString(), compiler: bytes('compiler.wasm'), sdk: bytes('sdk.bin'), library: bytes('library.bin') }))
  parentPort.on('message', async i => parentPort.postMessage({ i, report: await session.run(jobOf(JAVA[i]), { code: JAVA[i].code }, true) }))
  parentPort.postMessage(null)
}
