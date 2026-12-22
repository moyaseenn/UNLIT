// Builds the lab page the way the game is built (one HTML file, runtimes packed
// inside) and opens it from disk in a real browser, as a double-click would.
// It can also serve the page the way `npm run dev` does.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer as createHttpServer, request } from 'node:http'
import { gzipSync } from 'node:zlib'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as playwright from 'playwright'
import { build, createServer } from 'vite'

const at = path => fileURLToPath(new URL(path, import.meta.url))
const out = at('../../.cache/java/lab')
const page = `${out}/lab.html`

/** Returns what the page is made of, in bytes: { 'compiler.wasm': [raw, gzipped], … }. */
export async function buildLab() {
  mkdirSync(out, { recursive: true })
  await build({
    root: at('lab'),
    configFile: at('../../vite.config.ts'),
    logLevel: 'warn',
    build: { outDir: out, emptyOutDir: true },
  })
  const html = readFileSync(`${out}/index.html`, 'utf8')
  const sizes = { 'the page with the worker': [Buffer.byteLength(html), gzipSync(html, { level: 9 }).length] }
  const assets = at('../../public/assets/java')
  const tags = readdirSync(assets).map(name => {
    const raw = readFileSync(`${assets}/${name}`)
    const small = gzipSync(raw, { level: 9 })
    sizes[name] = [raw.length, small.length]
    return `<script type="unlit/asset" data-name="java/${name}">${small.toString('base64')}</script>`
  })
  const end = html.lastIndexOf('</body>')
  writeFileSync(page, `${html.slice(0, end)}${tags.join('\n')}\n${html.slice(end)}`)
  return sizes
}

/**
 * Vite's development server, where the worker is a module of its own and the runtimes are
 * fetched. It listens at a socket file and not at a port, so it is in no other server's
 * way. `answer` is for Playwright, which hands it whatever the browser asks for.
 */
export async function serveLab() {
  const vite = await createServer({
    root: at('lab'),
    configFile: at('../../vite.config.ts'),
    publicDir: at('../../public'),
    cacheDir: at('../../.cache/java/vite'),
    logLevel: 'warn',
    server: { middlewareMode: true, hmr: false, ws: false, fs: { allow: [at('../..')] } },
  })
  const socketPath = at('../../.cache/java/dev.sock')
  rmSync(socketPath, { force: true })
  const http = createHttpServer(vite.middlewares)
  await new Promise(resolve => http.listen(socketPath, resolve))

  const answer = route => new Promise((resolve, reject) => {
    const { pathname, search } = new URL(route.request().url())
    // The page's half of Vite's live updates. They are off, and it would complain about that.
    if (pathname === '/@vite/client') return resolve(route.fulfill({ contentType: 'text/javascript', body: '' }))
    const headers = { ...route.request().headers(), host: 'localhost' }
    request({ socketPath, path: pathname + search, headers }, response => {
      const parts = []
      response.on('data', part => parts.push(part))
      response.on('end', () => resolve(route.fulfill({ status: response.statusCode, headers: response.headers, body: Buffer.concat(parts) })))
    }).on('error', reject).end()
  })
  const close = async () => {
    http.close()
    await vite.close()
  }
  return { url: 'http://lab.localhost/', answer, close }
}

/** Playwright's Firefox trusts local files more than the Firefox people have, so that is put back. */
const OPTIONS = { firefox: { firefoxUserPrefs: { 'security.fileuri.strict_origin_policy': true } } }

/** Opens the lab in 'chromium', 'firefox' or 'webkit', from disk or from serveLab(). `problems` collects whatever the page complains about. */
export async function openLab(name, server) {
  const browser = await playwright[name].launch(OPTIONS[name])
  const problems = []
  const open = async () => {
    const tab = await browser.newPage()
    tab.on('pageerror', error => problems.push(String(error)))
    tab.on('console', message => message.type() === 'error' && problems.push(message.text()))
    tab.on('crash', () => problems.push('the page crashed'))
    if (server) await tab.route(`${server.url}**`, server.answer)
    await tab.goto(server?.url ?? pathToFileURL(page).href)
    return tab
  }
  return { browser, open, problems }
}
