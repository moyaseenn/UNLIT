import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [url, out, y = '0'] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 1500 } })
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(3500); await p.evaluate(y => scrollTo(0, y), +y); await p.waitForTimeout(2500); await p.screenshot({ path: out }); console.log(await p.title()); await b.close()
