// How far may the light wander before the black follows? The lamp stands, only the hand trembles.
// node tools/people/ink-more/hold.mjs
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const src = readFileSync(new URL('../ink-measure.mjs', import.meta.url), 'utf8'), lap = src.slice(src.indexOf('const lap = ') + 12, src.indexOf('\ntry {'))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), p = await b.newPage()
try {
  await p.goto('http://127.0.0.1:4172/dev/ink.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 })
  console.log('LAMP STANDS, ONLY THE HAND SWINGS (3 cm): dots that change per second, average of six places'); console.log('way off rate | dots a second | drawn again in 8 s')
  for (const way of [1, 2, 3]) for (const [off, rate] of way === 1 ? [[0, 1000]] : [[0, 1000], [4, 30], [7, 12], [4, 0], [7, 0]]) { let sum = 0, again = 0; for (const from of [0.3, 1.2, 2.2, 3.4, 4.5, 5.6]) { const r = await p.evaluate(`(() => { window.swing.round = 0; window.swing.from = ${from}; window.hold.off = ${off}; window.hold.rate = ${rate > 999 ? 1000 : rate}; const f = window.go; return (${lap})({ shape: 'man', way: ${way}, still: true, fps: 60 }) })()`); sum += r.dots; again += r.redraws } console.log(way, String(off).padStart(3), String(rate).padStart(5), '|', (sum / 6 * 60).toFixed(0).padStart(6), '|', (again / 6).toFixed(1)) }
} finally { await b.close() }
