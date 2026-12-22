// Is the picture dark in a browser that draws every picture, like a person's?
import { chromium } from 'playwright'
const url = process.argv[2], b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
const said = new Set(); p.on('console', m => { if (m.type() !== 'log' && m.type() !== 'debug') said.add(m.text().slice(0, 160)) }); p.on('pageerror', e => said.add('ERROR ' + String(e.stack || e).slice(0, 400)))
await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 30000 }); await p.waitForTimeout(2500)
const n = await p.evaluate(() => new Promise(done => requestAnimationFrame(() => { const c = document.querySelector('canvas'), t = document.createElement('canvas'); t.width = 64; t.height = 36; const x = t.getContext('2d'); x.drawImage(c, 0, 0, 64, 36); const d = x.getImageData(0, 0, 64, 36).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); done(s.size) })))
await p.screenshot({ path: '/private/tmp/claude-501/s/257038339302/scratchpad/dark.png' }); console.log(n < 40 ? 'DARK' : 'fine', n, [...said].slice(0, 4).join(' | ')); await b.close()
