// what the plants cost: node .cache/prices.mjs tower|plants
import { chromium } from 'playwright'
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', e => console.log(String(e).slice(0, 500)))
await p.goto('http://127.0.0.1:4186/game/dev/paint.html?hold&light=lit&what=' + (process.argv[2] ?? 'tower')); await p.waitForFunction(() => window.prices && window.ready, null, { timeout: 60000 })
const l = await p.evaluate(() => window.prices); await b.close()
if (Array.isArray(l)) { let s = 0; for (const [n, t, ...q] of l) { s += t; console.log(n.padEnd(34), String(t).padStart(5), q.length ? `  x ${q[0]} ${q[1]}  y ${q[2]} ${q[3]}  z ${q[4]} ${q[5]}${q[6] ? '  furthest left at plug height (y 3.4 to 5.4): ' + q[6].toFixed(2) + ', above: ' + q[7].toFixed(2) : ''}` : '') } console.log('together'.padEnd(34), String(s).padStart(5)) } else for (const [n, t] of Object.entries(l)) console.log(n.padEnd(28), t)
