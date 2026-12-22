// Lights the first floor in the one file, closes the page, opens it again: is everything still there?
import { chromium } from 'playwright'
const url = process.argv[2], out = process.argv[3]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), c = await b.newContext({ viewport: { width: 1366, height: 768 } })
let p = await c.newPage(); p.on('pageerror', e => console.log('error', String(e).slice(0, 200)))
await p.goto(url + '?at=65-strings&save'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.waitForTimeout(1500)
await p.evaluate(() => { const g = window.game; void g.open(g.world.island.lots.findIndex(l => l.id === '65-strings')) }); await p.waitForFunction(() => window.game.busy, null, { timeout: 20000 }); await p.waitForTimeout(3500)
await p.keyboard.type('ahoy', { delay: 60 }); await p.keyboard.press('Enter'); await p.waitForFunction(() => window.game.book.level('65-strings') > 0, null, { timeout: 30000 }); await p.waitForTimeout(1500)
console.log('lit, closing the page', await p.evaluate(() => [window.game.book.level('65-strings'), window.game.world.body.x])); await p.close()
p = await c.newPage(); p.on('pageerror', e => console.log('error', String(e).slice(0, 200)))
await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.waitForTimeout(3000); await p.screenshot({ path: out + '-title.png' })
await p.keyboard.press('Enter'); await p.waitForTimeout(5000); await p.screenshot({ path: out + '-back.png' })
console.log('opened again', await p.evaluate(() => [window.game.book.level('65-strings'), window.game.world.body.x, window.game.scene])); await b.close()
