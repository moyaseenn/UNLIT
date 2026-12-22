import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 640, height: 360 } })
p.on('console', (m) => { if (m.text().startsWith('ADVERT')) console.log(m.text()) })
await p.goto('http://127.0.0.1:4173/?shot=play&manual=1&q=low'); await p.waitForFunction('window.ready', null, { timeout: 120000 })
await b.close()
