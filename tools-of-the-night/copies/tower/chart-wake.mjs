// New lights go on while you watch: light some houses, open the map, and look at it every 200 ms. node .cache/chart-wake.mjs [port] [w] [h] [houses...]
import { chromium } from 'playwright'
const [port = '4183', w = '1366', h = '768'] = process.argv.slice(2), out = '/private/tmp/claude-501/s/257038339302/scratchpad/look/wake'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 500)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto(`http://127.0.0.1:${port}/?at=65-output&full`); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 120000 }); await p.waitForTimeout(2500); await p.evaluate(() => ['opening', 'door', 'name'].forEach(q => window.game.book.see(q)))
const win = ids => p.evaluate(ids => { const g = window.game; for (const id of ids) for (let i = 0; i < 4; i++) g.book.win(id, i, null, '') }, ids)
const ids = await p.evaluate(() => window.game.world.island.lots.map(l => l.id)); console.log(ids.join(' ')); await win(ids.slice(0, 5)); await p.keyboard.press('KeyM'); await p.waitForFunction(() => document.querySelector('.table')?.dataset.id, null, { timeout: 60000 }); await p.waitForTimeout(3500); await p.keyboard.press('Escape'); await p.waitForTimeout(900)
await win(ids.slice(5, 6)); const lit = await p.evaluate(() => [...document.querySelectorAll('script')].length); await p.keyboard.press('KeyM'); await p.waitForFunction(() => document.querySelector('.table')?.dataset.id, null, { timeout: 60000 }); const t = Date.now()
for (let i = 0; i < 8; i++) { await p.screenshot({ path: `${out}-${i}.png`, clip: { x: 0, y: +h * 0.45, width: +w * 0.5, height: +h * 0.42 } }); console.log(i, Date.now() - t, 'ms'); await p.waitForTimeout(120) }
console.log(await p.evaluate(() => [...window.game.world.island.lots.map(l => l.id)].slice(0, 7).map(h => [h, window.game.book.level(h), window.game.book.seen('map:' + h)].join(' ')).join(', ')), lit); await b.close()
