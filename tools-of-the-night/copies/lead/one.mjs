import { chromium } from 'playwright'
const [url, out] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 300)) }); p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 600))); p.on('crash', () => console.log('CRASH'))
await p.goto(url); const r = await p.evaluate(() => Promise.race([Promise.resolve(window.ready).then(v => 'ready ' + v), new Promise(d => setTimeout(() => d('not ready after 15 s'), 15000))])); console.log(r)
await p.waitForTimeout(1500); console.log(JSON.stringify(await p.evaluate(() => [game.world.frame, game.world.body?.x, game.world.every, game.scene, game.busy]))); await p.screenshot({ path: out }); await b.close()
