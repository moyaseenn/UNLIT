// node .cache/ask.mjs <url> '<js that gives back text>'  : asks the running game something, with prep.js loaded
import { chromium } from 'playwright'
const [url, js] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try { const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => console.log('pageerror', e.message)); await p.addInitScript({ path: '.cache/prep.js' }); await p.goto(url, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction(() => window.game?.world?.island && window.tick, null, { timeout: 240000 }); console.log(await p.evaluate(js)) } finally { await b.close() }
