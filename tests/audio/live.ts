/**
 * The sound the way a player gets it: a real page, a real click, a real clock.
 *
 *   node tests/audio/live.ts [chromium] [firefox] [webkit]
 *
 * Builds the listening room into one HTML file with the game's own build
 * settings and opens it by its path, the way the finished game is opened.
 * Nothing reaches the loudspeakers: the page is tapped just before them.
 */
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Browser, Page } from 'playwright'
import { build } from 'vite'
import { browsers, cache, root, type BrowserName } from './rig.ts'

type Sound = typeof import('../../src/audio').sound

interface Tapped {
  contexts: AudioContext[]
  helpers: number
  delivered: number
  level(): number
}
declare global {
  interface Window {
    tapped: Tapped
    sound: Sound
    effectNames: readonly string[]
  }
}

const asked = process.argv.slice(2) as BrowserName[]
const single = join(cache, 'single')
await build({
  configFile: join(root, 'vite.config.ts'),
  root,
  logLevel: 'error',
  build: { outDir: single, emptyOutDir: true, rolldownOptions: { input: join(root, 'tests/audio/listen.html') } },
})
const file = pathToFileURL(join(single, 'tests/audio/listen.html')).href

/** Runs in the page before anything else. */
function tap(noHelpers: boolean): void {
  const meters: AnalyserNode[] = []
  window.tapped = {
    contexts: [],
    helpers: 0,
    delivered: 0,
    level: () => {
      let sum = 0
      for (const m of meters) {
        const x = new Float32Array(m.fftSize)
        m.getFloatTimeDomainData(x)
        for (const y of x) sum += y * y / x.length
      }
      return 10 * Math.log10(sum + 1e-20)
    },
  }
  const RealContext = window.AudioContext
  window.AudioContext = class extends RealContext {
    constructor(o?: AudioContextOptions) {
      super(o)
      window.tapped.contexts.push(this)
    }
  }
  const connect = AudioNode.prototype.connect as (this: AudioNode, to: AudioNode, ...ports: number[]) => AudioNode
  AudioNode.prototype.connect = function (this: AudioNode, to: AudioNode | AudioParam, ...ports: number[]) {
    if (to !== this.context.destination) return connect.call(this, to as AudioNode, ...ports)
    const meter = this.context.createAnalyser()
    meter.fftSize = 16384
    const shut = this.context.createGain()
    shut.gain.value = 0
    meters.push(meter)
    connect.call(this, meter)
    connect.call(meter, shut)
    return connect.call(shut, to as AudioNode)
  } as typeof AudioNode.prototype.connect
  const RealWorker = window.Worker
  window.Worker = class extends RealWorker {
    constructor(url: string | URL, o?: WorkerOptions) {
      if (noHelpers) throw new Error('helpers are not allowed here')
      super(url, o)
      window.tapped.helpers++
      this.addEventListener('message', () => window.tapped.delivered++)
    }
  }
}

const wait = (seconds: number) => new Promise(done => setTimeout(done, seconds * 1000))
const level = (page: Page) => page.evaluate(() => window.tapped.level())
/** the loudest it gets for a while */
async function loudest(page: Page, seconds: number): Promise<number> {
  let most = -200
  for (let i = 0; i < seconds * 8; i++) {
    most = Math.max(most, await level(page))
    await wait(0.125)
  }
  return most
}

/** Seconds of processor time the page has used so far, all its threads together. Only Chromium tells. */
async function used(browser: Browser): Promise<number> {
  const session = await browser.newBrowserCDPSession()
  const { processInfo } = await session.send('SystemInfo.getProcessInfo')
  await session.detach()
  return Math.max(...processInfo.filter(p => p.type === 'renderer').map(p => p.cpuTime))
}

let failed = 0
async function visit(which: BrowserName, noHelpers: boolean): Promise<void> {
  const say = (ok: boolean, what: string) => {
    if (!ok) failed++
    console.log(`${which}${noHelpers ? ' without helper' : ''}: ${ok ? 'ok  ' : 'FAIL'} ${what}`)
  }
  const browser = await browsers[which].launch()
  const page = await browser.newPage()
  const errors: string[] = []
  const asks: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
  page.on('request', r => !r.url().startsWith('file:') && !r.url().startsWith('blob:') && !r.url().startsWith('data:') && asks.push(r.url()))
  await page.addInitScript(tap, noHelpers)
  await page.goto(file)
  await page.waitForSelector('button')
  const press = (name: string) => page.getByRole('button', { name, exact: true }).click()

  say(await page.evaluate(() => window.tapped.contexts.length) === 0, 'nothing is opened before the first key')
  await press('street')
  await page.waitForFunction(() => window.tapped.contexts[0]?.state === 'running', undefined, { timeout: 10_000 })
  say(true, 'the first click opens the sound')
  await wait(3)
  const dark = await loudest(page, 2)
  say(dark > -75 && dark < -30, `a dark street is wind and sea: ${dark.toFixed(1)} dB`)

  const slide = (name: string, value: number) => page.getByRole('slider', { name }).evaluate((el, v) => {
    ;(el as HTMLInputElement).value = String(v)
    el.dispatchEvent(new Event('input'))
  }, value)
  await slide('lit', 1)
  await wait(9)
  const bright = await loudest(page, 6)
  say(bright > dark + 8 && bright < -8, `every light on is a whole band: ${bright.toFixed(1)} dB`)
  const { helpers, delivered } = await page.evaluate(() => ({ helpers: window.tapped.helpers, delivered: window.tapped.delivered }))
  say(noHelpers ? helpers === 0 : helpers === 1 && delivered > 40, noHelpers ? 'the page makes its own sounds' : `a helper made ${delivered} sounds`)

  await page.locator('textarea').click()
  await page.keyboard.type('for lamp in street:', { delay: 40 })
  await press('beacon')
  const beacon = await loudest(page, 3)
  say(beacon > -30, `a beacon is heard: ${beacon.toFixed(1)} dB`)

  const hide = (hidden: boolean) => page.evaluate(h => {
    Object.defineProperty(document, 'hidden', { value: h, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await hide(true)
  await wait(0.8)
  say(await page.evaluate(() => window.tapped.contexts[0]!.state) === 'suspended', 'a hidden tab is silent and costs nothing')
  await hide(false)
  await page.waitForFunction(() => window.tapped.contexts[0]!.state === 'running', undefined, { timeout: 5000 })
  await wait(2)
  const back = await loudest(page, 2)
  say(back > -60, `and carries on when it is looked at again: ${back.toFixed(1)} dB`)

  if (which === 'chromium' && !noHelpers) {
    for (const [scene, round] of [['street', 1], ['boss', 5]] as const) {
      await page.evaluate(([s, r]) => window.sound.music(s, { island: 'cogwick', lit: 1, round: r }), [scene, round] as const)
      await wait(12)
      const [from, began] = [await used(browser), performance.now()]
      await wait(30)
      const share = (await used(browser) - from) / ((performance.now() - began) / 1000)
      // The aim is five percent of one core. A machine with other work to do makes everybody slower, so it is only a fault well past that.
      say(share < 0.08, `the busiest ${scene} costs ${(share * 100).toFixed(1)}% of one core`)
    }
  }

  // Every scene and every effect in the same breath, twice.
  const count = await page.evaluate(() => {
    const { sound, effectNames } = window
    for (const scene of ['boss', 'race', 'map', 'shop', 'ending', 'code', 'title', 'street'] as const) sound.music(scene)
    for (const name of effectNames) sound.play(name as 'key')
    setTimeout(() => effectNames.forEach(name => sound.play(name as 'key')), 60)
    return effectNames.length * 2
  })
  const crowd = await loudest(page, 4)
  say(crowd < 0, `${count} effects at once stay inside: ${crowd.toFixed(1)} dB`)

  // Nobody should send these, and nothing should happen if they do.
  await page.evaluate(async () => {
    const { sound, effectNames } = window
    for (const x of [undefined, null, NaN, Infinity, -Infinity, -1, 0.5, 1e300, '', 'moth', {}, [], true] as never[]) {
      for (const name of effectNames as 'key'[]) sound.play(name, { n: x, of: x, step: x, depth: x, hour: x, pan: x, far: x, gain: x, force: x, seconds: x, ground: x, yes: x })
      sound.play(x)
      sound.stage(x, x)
      sound.setVolume(x, x)
      sound.setVolume('music', x)
      sound.music(x)
      sound.music('street', { island: x, lit: x, voices: x, round: x })
      sound.music('boss', { round: x })
      await new Promise(done => setTimeout(done, 120))
    }
    sound.setVolume('music', 0.7)
    sound.music('street', { island: 'saltwick', lit: 1 })
  })
  await wait(12)
  const after = await loudest(page, 6)
  say(after > -40 && after < -8, `nonsense leaves the music as it was: ${after.toFixed(1)} dB`)
  say(errors.length === 0, `nothing was complained about${errors.length ? `: ${[...new Set(errors)].slice(0, 5).join(' | ')}` : ''}`)
  say(asks.length === 0, `nothing was fetched${asks.length ? `: ${asks.slice(0, 3).join(' ')}` : ''}`)
  await browser.close()
}

for (const which of asked.length ? asked : (Object.keys(browsers) as BrowserName[])) await visit(which, false)
await visit(asked[0] ?? 'chromium', true)
console.log(failed ? `${failed} failed` : 'all of it works')
process.exitCode = failed ? 1 : 0
