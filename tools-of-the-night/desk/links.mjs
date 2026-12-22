import { chromium } from '/Users/yaseenmo/Developer/unlit-try/paint-cloth/node_modules/playwright/index.mjs'
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1500, height: 1100 } })
await Promise.all(process.argv.slice(2).map(async q => { const p = await c.newPage(); await p.goto('https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); const l = await p.$$eval('a.sdms-image-result', e => e.slice(0, 26).map(a => decodeURIComponent(a.href.split('/wiki/')[1] ?? a.href))); console.log(q + '\n  ' + l.join('\n  ')) }))
await b.close()
