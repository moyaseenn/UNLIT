/**
 * The save in real browsers, on a real page opened from the disk.
 *
 *   node tests/play/browsers.ts                      everything, in all three
 *   node tests/play/browsers.ts firefox kill tabs    one browser, some scenarios
 *
 * Each scenario gets a browser profile and a folder of its own, and may close,
 * kill and reopen the browser as often as it likes. Everything it makes goes in
 * .cache/play and is removed at the end, unless the scenario failed.
 */
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium, firefox, webkit, type BrowserContext, type Page } from 'playwright'
import { build } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { scenarios } from './scenarios.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const SCRATCH = join(ROOT, '.cache/play/browsers')

const BROWSERS = {
  // The whole browser without a window, and not the smaller one Playwright would take.
  chromium: { type: chromium, options: { channel: 'chromium' } },
  // Playwright's Firefox lets all local files share one storage. The Firefox people have does not, so that is put back.
  firefox: { type: firefox, options: { firefoxUserPrefs: { 'security.fileuri.strict_origin_policy': true } } },
  webkit: { type: webkit, options: {} },
}
export type BrowserName = keyof typeof BROWSERS

/** What a scenario works with: one laptop with one browser on it. */
export class Laptop {
  readonly browser: BrowserName
  readonly dir: string
  readonly file: string
  context: BrowserContext | null = null

  constructor(browser: BrowserName, dir: string) {
    this.browser = browser
    this.dir = dir
    this.file = join(dir, 'game', 'UNLIT.html')
    mkdirSync(dirname(this.file), { recursive: true })
    cpSync(join(SCRATCH, 'page/index.html'), this.file)
  }

  /** Start the browser with the same profile as before. */
  async start(prefs: Record<string, unknown> = {}): Promise<BrowserContext> {
    const { type, options } = BROWSERS[this.browser]
    this.context = await type.launchPersistentContext(join(this.dir, 'profile'), {
      ...options,
      ...('firefoxUserPrefs' in options && { firefoxUserPrefs: { ...options.firefoxUserPrefs, ...(prefs as Record<string, string>) } }),
      headless: true,
      acceptDownloads: true,
    })
    return this.context
  }

  /** Double-click the file: a tab with the save opened. `before` runs in the page before anything else does. */
  async open(before?: () => void, file = this.file): Promise<Page> {
    const context = this.context ?? (await this.start())
    const page = await context.newPage()
    page.on('pageerror', error => console.log(`    page error: ${error.message}`))
    if (before) await page.addInitScript(before)
    await page.goto(pathToFileURL(file).href)
    await page.evaluate(() => window.ready)
    return page
  }

  async close(): Promise<void> {
    await this.context?.close()
    this.context = null
  }

  /** Pull the plug: every process of this browser is gone at once, with nothing written on the way out. */
  async kill(): Promise<void> {
    for (const pid of this.pids()) stop(pid, 'SIGKILL')
    await this.context?.close().catch(() => undefined)
    this.context = null
  }

  /** What happens to a browser when somebody shuts the laptop down: it is asked to go, and does so in its own way. */
  async shutDown(): Promise<void> {
    const pids = this.pids()
    stop(pids[0]!, 'SIGTERM')
    for (let i = 0; i < 100 && this.pids().length > 0; i++) await new Promise(done => setTimeout(done, 50))
    await this.kill()
  }

  /** The processes that were started with this laptop's own profile, the browser itself first. */
  private pids(): number[] {
    return execFileSync('/bin/sh', ['-c', `pgrep -f -- '${join(this.dir, 'profile')}' || true`], { encoding: 'utf8' })
      .split('\n')
      .map(Number)
      .filter(pid => pid > 0 && pid !== process.pid)
      .sort((a, b) => a - b)
  }
}

function stop(pid: number, how: 'SIGTERM' | 'SIGKILL'): void {
  try {
    process.kill(pid, how)
  } catch {
    // It was gone already, together with the one before it.
  }
}

/** Long enough for the slowest scenario on a laptop that is busy with something else. */
const LIMIT = 600_000
const tooLong = (): Promise<never> => new Promise((_, fail) => setTimeout(() => fail(new Error(`still not done after ${LIMIT / 1000} s`)), LIMIT).unref())

async function main(): Promise<number> {
  const asked = process.argv.slice(2)
  const names = (Object.keys(BROWSERS) as BrowserName[]).filter(name => asked.includes(name) || !asked.some(word => word in BROWSERS))
  const wanted = asked.filter(word => !(word in BROWSERS))
  mkdirSync(SCRATCH, { recursive: true })
  await build({
    configFile: false,
    logLevel: 'error',
    root: join(ROOT, 'tests/play'),
    plugins: [viteSingleFile()],
    build: { outDir: join(SCRATCH, 'page'), emptyOutDir: true, rolldownOptions: { input: join(ROOT, 'tests/play/index.html') } },
  })

  // The Mac has a line for test browsers, and whoever closes their last one goes to its end. One that does nothing holds the place, or a scenario that restarts thirty times waits thirty times.
  const place = await chromium.launch({ channel: 'chromium', headless: true })
  let passed = 0
  const failed: string[] = []
  for (const browser of names) {
    console.log(`\n${browser}`)
    for (const { name, only, run } of scenarios) {
      if ((only && !only.includes(browser)) || (wanted.length > 0 && !wanted.some(word => name.includes(word)))) continue
      const dir = join(SCRATCH, `${browser}-${name.replace(/\W+/g, '-')}`)
      rmSync(dir, { recursive: true, force: true })
      const laptop = new Laptop(browser, dir)
      const start = Date.now()
      try {
        const note = await Promise.race([run(laptop), tooLong()])
        passed++
        console.log(`  ok    ${name} (${((Date.now() - start) / 1000).toFixed(1)} s)${note ? `: ${note}` : ''}`)
        await laptop.close()
        rmSync(dir, { recursive: true, force: true })
      } catch (error) {
        failed.push(`${browser}: ${name}`)
        console.log(`  FAIL  ${name}: ${error instanceof Error ? error.message : String(error)}`)
        await laptop.kill()
      }
    }
  }
  await place.close()
  console.log(`\n${passed} passed, ${failed.length} failed${failed.length > 0 ? `\n  ${failed.join('\n  ')}` : ''}`)
  return failed.length > 0 ? 1 : 0
}

// Playwright only closes the browsers when somebody stops this, and the next scenario would start new ones.
process.once('SIGTERM', () => process.exit(143))
process.exit(await main())
