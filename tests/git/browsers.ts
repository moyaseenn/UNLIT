/**
 * The Git engine in real browsers, in one HTML file opened from the disk.
 *
 *   node tests/git/browsers.ts                 chromium, firefox and webkit
 *   node tests/git/browsers.ts firefox         only that one
 *
 * The page is built the way the game is, with the worker inside. It gets every
 * answer, mistake, example and question of the deck and all the other tries,
 * and each report has to be the one Node gives, down to the last commit id.
 * Then the same page is asked once more from an address, on port 4179.
 */
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { chromium, firefox, webkit, type BrowserType, type LaunchOptions } from 'playwright'
import { build, runnerImport } from 'vite'
import type { RunReport } from '../../src/engine/types.ts'

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url))
const out = at('../../.cache/git-lab')
const PORT = 4179

const BROWSERS: Record<string, [BrowserType, LaunchOptions]> = {
  chromium: [chromium, {}],
  // Playwright's Firefox trusts local files more than the Firefox people have, so that is put back.
  firefox: [firefox, { firefoxUserPrefs: { 'security.fileuri.strict_origin_policy': true } }],
  webkit: [webkit, {}],
}

const { tries, shows, exercises, inNode } = (await runnerImport<typeof import('./corpus')>(at('corpus.ts'), { logLevel: 'error' })).module
const wanted = await inNode()

/** Times differ from run to run, and nothing else may. */
const plain = (report: unknown): string => JSON.stringify(report, (key, value: unknown) => (key === 'ms' ? undefined : value))
const middle = (list: number[]): number => list.toSorted((a, b) => a - b)[list.length >> 1]!
const ms = (time: number): string => `${time.toFixed(1)} ms`

let failed = false
const claim = (holds: boolean, what: string): void => {
  if (holds) return
  failed = true
  console.log(`  FAILED  ${what}`)
}

async function visit(name: string, address: string): Promise<void> {
  const [type, options] = BROWSERS[name]!
  const browser = await type.launch(options)
  try {
    const page = await browser.newPage()
    const complaints: string[] = []
    page.on('pageerror', error => complaints.push(String(error)))
    page.on('console', message => message.type() === 'error' && complaints.push(message.text()))
    await page.goto(address)
    console.log(`\n${name} ${browser.version()}, ${address.split(':')[0]}`)

    const got = await page.evaluate(
      async questions => {
        const { git, lampsOf } = window
        const { tries, shows, exercises } = JSON.parse(questions) as Pick<typeof import('./corpus'), 'tries' | 'shows' | 'exercises'>
        const clock = async <T>(work: () => Promise<T>): Promise<[T, number]> => {
          const began = performance.now()
          const answer = await work()
          return [answer, performance.now() - began]
        }
        const [, warm] = await clock(() => git.warm())
        const runs: [RunReport, number][] = []
        for (const { task, sub } of tries) runs.push(await clock(() => git.run(task, sub, { trace: true })))
        const demos = []
        for (const [exercise, code] of shows) demos.push(await git.demo('git', code, { call: exercise, label: '' }))
        const lamps = []
        for (const exercise of exercises) lamps.push(await lampsOf(exercise))

        // One time also holds whatever else the computer was doing, so the slowest runs get more tries and the best counts.
        const slow = runs.map(([, time], i) => ({ time, ...tries[i]! })).toSorted((a, b) => b.time - a.time)
        let most = 0
        for (const { task, sub, time } of slow.slice(0, 20)) {
          let best = time
          for (let n = 0; n < 5; n++) best = Math.min(best, (await clock(() => git.run(task, sub)))[1])
          most = Math.max(most, best)
        }

        // Asked all at once, everyone still gets the answer to the own question.
        const together = await Promise.all(tries.slice(0, 40).map(({ task, sub }) => git.run(task, sub)))
        // Stopped in the middle, the run says so, and the next one works again.
        const { task, sub } = tries[0]!
        const cut = git.run(task, sub)
        git.stop()
        const stopped = await cut
        const [again, restart] = await clock(() => git.run(task, sub))
        git.stop()
        return { warm, runs, most, demos, lamps, together, stopped, again, restart, leaks: 'Buffer' in window }
      },
      JSON.stringify({ tries, shows, exercises }),
    )

    const times = got.runs.map(([, time]) => time)
    tries.forEach(({ kind, task, sub, passes }, i) => {
      const [report] = got.runs[i]!
      claim(report.ok === passes, `${kind} of ${task.exercise}: ${JSON.stringify(sub.code)}`)
      claim(plain(report) === plain(wanted.runs[i]), `the report on ${task.exercise} differs from Node's: ${JSON.stringify(sub.code)}`)
    })
    shows.forEach(([exercise, code], i) => claim(plain(got.demos[i]) === plain(wanted.demos[i]), `${exercise} shows something else than in Node: ${JSON.stringify(code)}`))
    claim(plain(got.lamps) === plain(wanted.lamps), 'the names of the lamps')
    claim(plain(got.together) === plain(wanted.runs.slice(0, 40)), 'forty runs at once')
    claim(got.stopped.error?.kind === 'Stopped' && !got.stopped.ok, 'stop() ends a run')
    claim(got.again.ok, 'a run after stop()')
    claim(got.most < 300, `the slowest run takes ${ms(got.most)}`)
    claim(!got.leaks, 'the page itself keeps no global Buffer')
    claim(!complaints.length, `the page complained: ${complaints.join(' | ')}`)

    const kinds = Map.groupBy(tries, one => one.kind)
    console.log(`  ${[...kinds].map(([kind, list]) => `${kind} ${list.length}`).join(', ')}, shown only ${shows.length}`)
    console.log(`  warm-up ${ms(got.warm)}, a run ${ms(middle(times))} in the middle, ${ms(got.most)} for the slowest (${ms(Math.max(...times))} once), first run after stop() ${ms(got.restart)}`)
  } finally {
    await browser.close()
  }
}

mkdirSync(out, { recursive: true })
const server = createServer((_request, answer) => answer.setHeader('content-type', 'text/html').end(readFileSync(`${out}/index.html`)))
try {
  await build({ root: at('lab'), configFile: at('../../vite.config.ts'), logLevel: 'warn', build: { outDir: out, emptyOutDir: true } })
  const html = readFileSync(`${out}/index.html`)
  console.log(`one file of ${(html.length / 1000).toFixed(0)} kB, ${(gzipSync(html).length / 1000).toFixed(0)} kB packed`)

  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BROWSERS)
  for (const name of names) await visit(name, pathToFileURL(`${out}/index.html`).href)
  await new Promise<void>(ready => server.listen(PORT, '127.0.0.1', ready))
  await visit(names[0]!, `http://127.0.0.1:${PORT}/`)
  console.log(failed ? '\nfailed' : '\nall good')
} finally {
  server.close()
  rmSync(out, { recursive: true, force: true })
}
process.exitCode = failed ? 1 : 0
