// A picture of lit houses in the packed game: node quay.mjs <out.png> <house she stands at> <w> <h> [dx]
import { chromium } from 'playwright'
const [out, at = '65-names', w = '1600', h = '900', dx = '9'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 200)))
await p.goto(`file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html?go&film&full&at=${at}`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 })
const go = async n => { for (let k = 0; k < n; k += 10) { await p.evaluate(() => { for (let i = 0; i < 10; i++) window.tick(1 / 60) }); await p.waitForTimeout(8) } }
await go(60)
console.log(await p.evaluate(([at, dx]) => { const g = game, ids = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans']; for (const id of ids) { const i = g.world.island.lots.findIndex(l => l.id === id); for (let n = 0; n < 4; n++) g.book.win(id, n, null, null); g.world.light(i, 5) } g.world.settle?.(); const i = g.world.island.lots.findIndex(l => l.id === at), l = g.world.lot(i); g.world.put(l.s + Number(dx), l.y); return `${at} ${i}` }, [at, dx]))
await go(400); await p.screenshot({ path: out }); await p.keyboard.down('ArrowRight'); await go(70); await p.screenshot({ path: out.replace('.png', '-2.png') }); await go(90); await p.screenshot({ path: out.replace('.png', '-3.png') }); await p.keyboard.up('ArrowRight'); await b.close()
