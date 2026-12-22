// how long the planting of the tower takes while the page loads
import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } })
for (const what of ['tower&without=^port-(pot|leaf)', 'tower&without=^port-(pot|leaf)', 'tower&without=^port-(pot|leaf)&noplants', 'tower&without=^port-(pot|leaf)&noplants']) { await p.goto('http://127.0.0.1:4186/game/dev/paint.html?hold&light=lit&what=' + what); await p.waitForFunction(() => window.ready, null, { timeout: 40000 }); console.log(what.includes('noplants') ? 'without' : 'with   ', JSON.stringify(await p.evaluate(() => window.info?.() ?? {})).slice(0, 300), await p.evaluate(() => window.planted ?? '')) }
await b.close()
