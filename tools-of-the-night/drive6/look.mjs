// How the front pages of real games look on GitHub, only to see the order of things and the proportions
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
await Promise.all(process.argv.slice(2).map(async r => {
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } })
  try {
    await p.goto(`https://github.com/${r}`, { waitUntil: 'load', timeout: 45000 }); await p.waitForTimeout(2500)
    const a = p.locator('article.markdown-body').first(); await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(1200)
    const box = await a.boundingBox(); console.log(r, JSON.stringify(box))
    await a.screenshot({ path: `readmes/${r.replace('/', '-')}.png`, timeout: 30000 })
  } catch (e) { console.log(r, 'no', String(e).slice(0, 160)) }
}))
await b.close()
