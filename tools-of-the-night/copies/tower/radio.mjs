import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1200, height: 900 } })
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto('http://127.0.0.1:4183/?at=65-strings&full'); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 120000 }); await p.waitForTimeout(2000)
await p.evaluate(() => { const g = window.game, w = g.world; ['opening', 'door', 'name'].forEach(q => g.book.see(q)); const i = w.island.lots.findIndex(l => l.id === '65-strings'); w.light(i, 5, false); w.put(w.lot(i).s + 1.5) }); await p.waitForTimeout(4000); await p.screenshot({ path: '/private/tmp/claude-501/s/257038339302/scratchpad/look/radio.png' }); await b.close()
