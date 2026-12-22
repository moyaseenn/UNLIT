// What stands inside the ferry? node .cache/ferry-look.mjs [port] [at] [out]
import { chromium } from 'playwright'
const [port = '4183', at = '66-indices', out = '/private/tmp/claude-501/s/257038339302/scratchpad/look/ferry'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 300)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
p.setDefaultTimeout(150000); await p.goto(`http://127.0.0.1:${port}/?at=${at}&full`, { timeout: 150000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 120000 }); await p.waitForTimeout(2000); await p.evaluate(() => ['opening', 'door', 'name'].forEach(q => window.game.book.see(q)))
console.log(await p.evaluate(() => { const g = window.game, w = g.world; g.busy = false; const body = g.body ?? g.me ?? null; return [Object.keys(g).join(' ').slice(0, 700), Object.keys(w).join(' ').slice(0, 900)].join('\n') }))
await p.screenshot({ path: `${out}-0.png` }); await b.close()
