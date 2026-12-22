// does engine's own page draw right now, untouched? only looks
import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1440, height: 810 } }); const bad = []
p.on('console', m => { if (m.type() === 'error') bad.push(m.text().replace(/\s+/g, ' ').slice(0, 330)) }); p.on('pageerror', e => bad.push(String(e).slice(0, 300)))
await p.goto('http://127.0.0.1:4187/dev/paint.html?hold&' + (process.argv[2] ?? 'what=tower&light=lit&cam=game')); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }).catch(() => bad.push('no ready sign')); await p.evaluate(() => { window.draw?.(0); window.draw?.(0) }); await p.waitForTimeout(150)
await p.screenshot({ path: '.cache/pl/' + (process.argv[3] ?? 'own') + '.png' }); console.log(JSON.stringify(await p.evaluate(() => { const i = window.info?.(); return i && { calls: i.calls, tris: i.triangles ?? i.tris } })), bad.length ? bad : 'no errors'); await b.close()
