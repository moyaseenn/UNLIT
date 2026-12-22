// the wind, 6 seconds lit and 6 asleep, 25 pictures a second
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
const D = process.argv[2]; rmSync(D, { recursive: true, force: true }); mkdirSync(D, { recursive: true }); let n = 0
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 960, height: 720 } })
for (const light of ['lit', 'dark']) { await p.goto(`${process.env.PAGE ?? 'http://127.0.0.1:4186/game/dev/paint.html'}?hold&what=tower&light=${light}&without=^port-(pot|leaf)&eye=-4.4,3.5,11.5&look=-4.3,3.5,0`); await p.waitForFunction(() => window.ready, null, { timeout: 40000 }); await p.evaluate(() => window.draw(0)); for (let i = 0; i < 150; i++) { await p.evaluate(() => window.draw(0.04)); await p.screenshot({ path: `${D}/${String(n++).padStart(4, '0')}.jpg`, quality: 92, type: 'jpeg' }) } }
await b.close(); console.log(n, 'pictures')
