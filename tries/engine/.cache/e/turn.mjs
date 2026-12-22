import { chromium } from 'playwright'
await new Promise(r => setTimeout(r, 1300))
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto('http://127.0.0.1:4187/dev/tmp-turn.html'); await p.waitForFunction(() => window.out, null, { timeout: 20000 }); console.log((await p.evaluate(() => window.out)).join('\n')); await b.close()
