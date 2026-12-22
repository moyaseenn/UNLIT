// Builds the lab page the way the game is built (one HTML file, runtimes packed
// inside) and opens it from disk in a real browser, as a double-click would.
// It can also serve the page the way `npm run dev` does.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as playwright from 'playwright'
import { build, createServer } from 'vite'

const at = path => fileURLToPath(new URL(path, import.meta.url))
const out = at('../../.cache/python/lab')
const page = `${out}/lab.html`

export async function buildLab() {
  mkdirSync(out, { recursive: true })
  await build({
    root: at('lab'),
    configFile: at('../../vite.config.ts'),
    logLevel: 'error',
    build: { outDir: out, emptyOutDir: true },
  })
  const assets = at('../../public/assets/pyodide')
  const tags = readdirSync(assets).map(name => {
    const body = gzipSync(readFileSync(`${assets}/${name}`), { level: 9 }).toString('base64')
    return `<script type="unlit/asset" data-name="pyodide/${name}">${body}</script>`
  })
  const html = readFileSync(`${out}/index.html`, 'utf8')
  const end = html.lastIndexOf('</body>')
  writeFileSync(page, `${html.slice(0, end)}${tags.join('\n')}\n${html.slice(end)}`)
  return page
}

/** Vite's development server, where the worker is a module of its own and the runtimes are fetched. */
export async function serveLab() {
  const server = await createServer({
    root: at('lab'),
    configFile: at('../../vite.config.ts'),
    publicDir: at('../../public'),
    cacheDir: at('../../.cache/python/vite'),
    logLevel: 'error',
    server: { host: '127.0.0.1', port: 4175, strictPort: true, hmr: false, fs: { allow: [at('../..')] } },
  })
  await server.listen()
  return { url: 'http://127.0.0.1:4175/', close: () => server.close() }
}

/** Opens the lab in 'chromium', 'firefox' or 'webkit'. `problems` collects whatever the page complains about. */
export async function openLab(name, url = pathToFileURL(page).href) {
  const browser = await playwright[name].launch()
  const tab = await browser.newPage()
  const problems = []
  tab.on('pageerror', error => problems.push(String(error)))
  tab.on('console', message => message.type() === 'error' && problems.push(message.text()))
  await tab.goto(url)
  return { browser, tab, problems }
}
