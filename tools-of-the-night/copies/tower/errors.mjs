// What somebody sees when the game can't start: no picture at all, and something that broke on the way. And the first second.
import { chromium } from 'playwright'
const out = process.argv[2] ?? '.cache/t/e', b = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  for (const [name, w, h, init] of [
    ['draw', 1366, 768, () => { const was = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : was.call(this, k, ...a) } }],
    ['broke', 1366, 768, () => { let g; Object.defineProperty(window, 'game', { configurable: true, get: () => g, set: v => { g = v } }); const p = Promise.prototype.then; let n = 0; window.addEventListener('DOMContentLoaded', () => { const was = window.fetch; window.fetch = (...a) => was(...a) }); void p; void n }],
  ]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(240000); await p.addInitScript(init)
    p.on('pageerror', e => console.log(name, 'pageerror', e.message))
    if (name === 'broke') await p.route('**/src/world/fronts/**', r => r.abort()) // a piece of the town is missing
    await p.goto('http://127.0.0.1:4183/', { waitUntil: 'commit', timeout: 240000 }); await p.waitForSelector('#first', { timeout: 240000 }); await p.waitForTimeout(400); await p.screenshot({ path: `${out}-${name}-first.png`, timeout: 240000 })
    try { await p.waitForSelector('.sorry', { timeout: 90000 }); await p.waitForTimeout(1500); console.log(name, await p.evaluate(() => document.querySelector('.sorry').innerText)) } catch (e) { console.log(name, 'no paper', String(e).slice(0, 100)) }
    await p.screenshot({ path: `${out}-${name}.png`, timeout: 240000 }); await p.close()
  }
} finally { await b.close() }
