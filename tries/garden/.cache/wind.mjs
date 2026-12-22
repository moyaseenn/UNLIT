// how far do the plants move? the same picture at a few moments, lit and asleep
import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } })
for (const light of ['lit', 'dark']) { await p.goto(`http://127.0.0.1:4186/game/dev/paint.html?hold&what=tower&light=${light}&without=^port-(pot|leaf)&eye=-4.6,1.6,6&look=-4.5,1.5,0`); await p.waitForFunction(() => window.ready, null, { timeout: 40000 }); for (const t of [0, 0.7, 1.4, 2.1, 2.8]) { await p.evaluate(t => { window.draw(t); window.draw(t) }, t); await p.waitForTimeout(80); await p.screenshot({ path: `.cache/pl/w-${light}-${t}.png` }) } }
await b.close()
