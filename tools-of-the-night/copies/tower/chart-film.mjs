// A film of the map: the street, M, a new light goes on, over to Cogwick, the boat sails. node .cache/chart-film.mjs [port] [w] [h]
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
const [port = '4183', w = '1366', h = '768'] = process.argv.slice(2), dir = '/private/tmp/claude-501/s/257038339302/scratchpad/look/film'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.setDefaultTimeout(150000)
p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto(`http://127.0.0.1:${port}/?at=65-sequences&film`, { timeout: 150000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island && window.tick, null, { timeout: 150000 })
await p.evaluate(() => { const g = window.game; ['opening', 'door', 'name'].forEach(q => g.book.see(q)); const ids = g.world.island.lots.filter(l => l.kind === 'house').map(l => l.id); for (const id of ids.slice(0, 11)) { for (let i = 0; i < 4; i++) g.book.win(id, i, null, ''); if (id !== ids[10]) g.book.see('map:' + id) } })
let n = 0; const run = async (s, shoot = true) => { for (let i = 0; i < s * 30; i++) { await p.evaluate(() => window.tick(1 / 30)); if (shoot) await p.screenshot({ path: `${dir}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 }) } }
await run(6, false); await p.waitForTimeout(1500); await run(0.8)
await p.keyboard.press('KeyM'); for (let i = 0; i < 200; i++) { await p.evaluate(() => window.tick(1 / 30)); await p.waitForTimeout(40); if (await p.evaluate(() => !!document.querySelector('.table')?.dataset.id)) break }
await p.waitForTimeout(400); await run(3.2); await p.keyboard.press('ArrowRight'); await run(0.7); await p.keyboard.press('ArrowRight'); await run(1.3); await p.keyboard.press('ArrowDown'); await run(0.6); await p.keyboard.press('Enter')
for (let i = 0; i < 180; i++) { await run(1 / 30); if (await p.evaluate(() => !document.querySelector('.table'))) break }
console.log(n, 'pictures'); await b.close()
