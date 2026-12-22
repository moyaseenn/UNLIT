// Films the coding screen picture by picture: every clock stands still between two pictures (tools/watch/clock.js).
// node .cache/roll.mjs <url> <out folder> <w> <h> <plan.mjs>    the plan exports async hand => …
import { chromium } from 'playwright'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const [url, out, w, h, plan] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await page.addInitScript({ path: resolve('tools/watch/clock.js') })
await page.goto(url, { timeout: 180000, waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => window.tick && window.game?.world?.island, null, { timeout: 180000 })
await page.waitForTimeout(1500)
const cdp = await page.context().newCDPSession(page), t0 = Date.now(); let all = 0
const every = k => page.evaluate(k => { const w = window.game.world; w.every = k; w.drawn = 1 }, k), tick = k => page.evaluate(k => window.film.tick(k), k)
const snap = async file => { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true }); writeFileSync(file, Buffer.from(data, 'base64')); all++ }
const hand = {
  page, do: js => page.evaluate(js), press: k => page.keyboard.press(k), down: k => page.keyboard.down(k), up: k => page.keyboard.up(k),
  go: async s => { await every(1e9); for (let i = 0; i < Math.round(s * 10); i++) await tick(6) },
  type: async text => { await every(1e9); for (const c of text) { if (c === '\n') await page.keyboard.press('Enter'); else if (c === '\b') await page.keyboard.press('Backspace'); else await page.keyboard.type(c); await tick(3) } },
  until: async (test, most = 60) => { await every(1e9); for (let i = 0; i < most * 10; i++) { if (await page.evaluate(test)) return true; await tick(6) } console.log('never came:', test); return false },
  shot: async name => { await every(1); await tick(1); await snap(`${out}/${name}.jpg`) },
  /** films so many seconds, or until something is true and then `more` seconds */
  roll: async (name, s, fps = 15, test = null, more = 0.4) => {
    const dir = `${out}/${name}`, each = Math.round(60 / fps); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); await every(each); let left = Infinity
    for (let i = 0; i < s * fps && left > 0; i++) { await tick(each); await snap(`${dir}/${String(i).padStart(4, '0')}.jpg`); if (left < Infinity) left--; else if (test && await page.evaluate(test)) left = Math.round(more * fps) }
    console.log(name, 'filmed at', ((Date.now() - t0) / 1000).toFixed(0), 's')
  },
}
mkdirSync(out, { recursive: true })
await every(1e9); await page.evaluate(() => window.film.start())
await (await import(pathToFileURL(resolve(plan)).href)).default(hand)
await b.close(); console.log(all, 'pictures in', ((Date.now() - t0) / 1000).toFixed(0), 's')
