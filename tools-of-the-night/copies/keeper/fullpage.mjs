import { chromium } from 'playwright'
const [,, page, out] = process.argv
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1.25 })
await p.goto(page); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600)
await p.screenshot({ path: out, fullPage: true }); await b.close(); console.log('there:', out)
