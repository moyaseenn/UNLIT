// The game's own engines and its own puzzle files in one page, built the way the
// game is built and opened from disk, as a double-click would.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import * as playwright from 'playwright'
import { build } from 'vite'

const at = path => fileURLToPath(new URL(path, import.meta.url))
const out = at('../../.cache/puzzles/lab')
const page = `${out}/lab.html`

/** The scripts that carry a runtime, as tools/pack.mjs writes them into the game. */
const packed = folder => readdirSync(at(`../../public/assets/${folder}`)).map(name => {
  const body = gzipSync(readFileSync(at(`../../public/assets/${folder}/${name}`))).toString('base64')
  return `<script type="unlit/asset" data-name="${folder}/${name}">${body}</script>`
})

async function buildLab() {
  mkdirSync(out, { recursive: true })
  await build({
    root: at('lab'),
    configFile: at('../../vite.config.ts'),
    logLevel: 'error',
    build: { outDir: out, emptyOutDir: true },
  })
  const html = readFileSync(`${out}/index.html`, 'utf8')
  const end = html.lastIndexOf('</body>')
  writeFileSync(page, `${html.slice(0, end)}${[...packed('pyodide'), ...packed('java')].join('\n')}\n${html.slice(end)}`)
}

/**
 * Proves puzzles in 'chromium', 'firefox' or 'webkit', several pages at a time.
 * `jobs` are { id, track, at }. `tell` is called with the job and what is wrong with it.
 */
export async function proveInBrowser(name, jobs, hands, tell) {
  await buildLab()
  const browser = await playwright[name].launch()
  const waiting = [...jobs]
  const work = async () => {
    const tab = await browser.newPage()
    tab.on('pageerror', error => tell({ id: 'the page' }, [String(error)]))
    await tab.goto(pathToFileURL(page).href)
    for (let job = waiting.shift(); job; job = waiting.shift()) {
      tell(job, await tab.evaluate(({ track, at }) => window.proveAt(track, at), job))
    }
    await tab.close()
  }
  await Promise.all(Array.from({ length: hands }, work))
  await browser.close()
}
