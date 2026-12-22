// The bubble Mo circled, once more: Marisol on the left, our girl to her right, close up, in the finished file.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
const tick = async n => { for (let i = 0; i < n; i += 12) { await p.evaluate(m => { for (let k = 0; k < m; k++) window.tick(1 / 60) }, Math.min(12, n - i)); await p.waitForTimeout(40) } }
const said = () => p.evaluate(() => [...document.querySelectorAll('.say, .sheet, [class*=say]')].filter(e => e.offsetParent !== null && getComputedStyle(e).opacity !== '0' && (e.innerText || '').trim()).map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || '').trim().replace(/\s+/g, ' '), x: r.x, y: r.y, w: r.width, h: r.height } }))
await p.goto(`${url}?go&film&full&at=65-variables`, { timeout: 200000, waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.ready && window.tick && window.game && game.world', null, { timeout: 200000 }); await tick(120)
let n = 0; const seen = new Set()
const look = async tag => { const s = await said(); for (const q of s) { const key = q.t + Math.round(q.x / 60) + Math.round(q.y / 60); if (seen.has(key)) continue; seen.add(key); await tick(30); const r = (await said()).find(z => z.t === q.t) ?? q; const w = 460, h = 330; await p.screenshot({ path: `${out}c${n}.png`, clip: { x: Math.max(0, Math.min(1366 - w, r.x + r.w / 2 - w / 2)), y: Math.max(0, Math.min(768 - h, r.y + r.h / 2 - h / 2)), width: w, height: h } }); console.log(n++, tag, q.t, Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.round(r.h)) } }
await look('start')
for (const [key, times] of [['ArrowRight', 9], ['ArrowLeft', 4], ['ArrowRight', 3], ['ArrowLeft', 10], ['ArrowRight', 12]]) { await p.keyboard.down(key); for (let i = 0; i < times; i++) { await tick(20); await look(key) } await p.keyboard.up(key); await tick(36); await look('stand'); await tick(180); await look('stand') }
await b.close()
