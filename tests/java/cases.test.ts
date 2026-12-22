/**
 * The engine without its worker, in Node: every case of cases.ts and every line of
 * library.txt. It answers quickly while the engine is worked on. all.mjs runs the same
 * programs, and the whole lesson deck, in a real browser.
 */
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { Compiler } from '../../src/engine/java/compiler.ts'
import { Session } from '../../src/engine/java/session.ts'
import { caseJobs } from './cases.ts'
import { judge } from './lab/judge.ts'
import { libraryJobs } from './library.ts'

/** Long, because a program takes a third of a second to make, and much longer on a busy laptop. */
const PATIENCE = 60_000

let java: Parameters<typeof judge>[0]

beforeAll(async () => {
  const asset = (name: string) => readFileSync(new URL(`../../public/assets/java/${name}`, import.meta.url))
  const bytes = (name: string) => Uint8Array.from(asset(name)).buffer
  const compiler = await Compiler.start({ loader: asset('loader.js').toString(), compiler: bytes('compiler.wasm'), sdk: bytes('sdk.bin'), library: bytes('library.bin') })
  const session = new Session(compiler)
  java = { run: (task, sub) => session.run(task, sub, true), demo: (mode, code, check) => session.demo(mode, code, check) }
}, PATIENCE)

const jobs = [...caseJobs, ...libraryJobs]
describe.each([...new Set(jobs.map(job => job.kind))])('%s', kind => {
  it.each(jobs.filter(job => job.kind === kind))('$id', async job => {
    expect((await judge(java, job)).surprises).toEqual([])
  }, PATIENCE)
})
