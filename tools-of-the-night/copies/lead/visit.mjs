import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), c = await b.newContext({ viewport: { width: 1366, height: 768 } })
let p = await c.newPage(); const bad = []; const ear = q => { q.on('pageerror', e => bad.push(String(e).slice(0, 300))); q.on('console', m => m.type() === 'error' && bad.push(m.text().slice(0, 300))) }; ear(p)
const url = 'http://127.0.0.1:4191/'
await p.goto(url + '?at=65-strings&save&go'); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); await p.waitForTimeout(1500)
console.log('tonight', JSON.stringify(await p.evaluate(() => { const g = window.game; for (const id of ['65-strings', '65-names']) for (let i = 0; i < 4; i++) g.book.win(id, i, null, ''); g.book.see('opening'); g.book.see('name'); g.book.see('door'); return g.book.visitors('saltwick') }))); await p.waitForTimeout(1500); await p.close()
p = await c.newPage(); ear(p); await p.goto(url + '?later=3&go'); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); await p.waitForTimeout(3000)
console.log('in three days', JSON.stringify(await p.evaluate(() => { const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === '65-strings'); w.put(w.lot(i).s - 5); return [g.book.visitors('saltwick'), w.level(i), g.scene] })))
await p.waitForTimeout(1500); await p.keyboard.down('ArrowRight'); await p.waitForFunction(() => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '65-strings'); return w.body.x > w.lot(i).s - 1 }, null, { timeout: 20000 }); await p.keyboard.up('ArrowRight'); await p.waitForTimeout(900); await p.screenshot({ path: '.cache/v-a.png' })
await p.keyboard.press('Enter'); await p.waitForTimeout(5000); await p.screenshot({ path: '.cache/v-b.png' }); console.log('open', await p.evaluate(() => window.game.busy))
console.log('errors', bad); await b.close()
