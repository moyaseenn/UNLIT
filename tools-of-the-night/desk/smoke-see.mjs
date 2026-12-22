// looks at a page with pictures: node smoke-see.mjs <html> <png> <w> <h>
import { createRequire } from 'module'
const { chromium } = createRequire('/Users/yaseenmo/Developer/unlit-try/live/tower/package.json')('playwright')
const [html, png, w = '1240', h = '1700'] = process.argv.slice(2)
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } })
await p.goto('file://' + html, { waitUntil: 'networkidle', timeout: 90000 }).catch(e => console.log(e.message.slice(0, 100)))
await p.screenshot({ path: png }); await b.close()
