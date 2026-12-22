// Marisol's call in the finished file, close up: does the paper's corner hold beside the one who talks?
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
const tick = async n => { for (let i = 0; i < n; i += 12) { await p.evaluate(m => { for (let k = 0; k < m; k++) window.tick(1 / 60) }, Math.min(12, n - i)); await p.waitForTimeout(40) } }
await p.goto(`${url}?go&film&full&at=65-variables`, { timeout: 200000, waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.ready && window.tick && window.game && game.world', null, { timeout: 200000 }); await tick(120)
let n = 0; const seen = new Set()
await p.keyboard.down('ArrowLeft'); await tick(140); await p.keyboard.up('ArrowLeft')
for (let i = 0; i < 90; i++) {
  const say = await p.evaluate(() => [...document.querySelectorAll('.say, .sheet, [class*=say]')].filter(e => e.offsetParent !== null && getComputedStyle(e).opacity !== '0' && (e.innerText || '').trim()).map(e => (e.innerText || '').trim().replace(/\s+/g, ' ')).join(' / '))
  if (say && !seen.has(say)) { await tick(40); seen.add(say); await p.screenshot({ path: `${out}m${n}.png` }); console.log(n++, say) }
  if (n > 5) break
  if (i % 12 === 0) await p.keyboard.down(i % 24 ? 'ArrowLeft' : 'ArrowRight'); if (i % 12 === 6) { await p.keyboard.up('ArrowLeft'); await p.keyboard.up('ArrowRight') }
  await tick(24)
}
await b.close()
