import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execFileSync } from 'node:child_process'
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1200, height: 600 }, deviceScaleFactor: 2 })).newPage()
await p.goto('file:///private/tmp/claude-501/s/257038339302/scratchpad/drive6/page/line.html'); await p.evaluate(() => document.fonts.ready); console.log(await p.evaluate(() => [document.fonts.check('46px Voice'), ...[...document.querySelectorAll('div')].map(d => d.offsetWidth + 'x' + d.offsetHeight)]))
for (const n of ['light', 'dark']) { await p.locator('#' + n).screenshot({ path: `page/line-${n}.png`, omitBackground: true }); execFileSync('magick', [`page/line-${n}.png`, '-quality', '94', '-define', 'webp:method=4', `/Users/yaseenmo/Developer/unlit-try/live/page/docs/github/line-${n}.webp`]) }
await b.close()
