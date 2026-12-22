// node .cache/look.mjs out w h '<query>' '<shots json: [{eye,look,fov,pose,face,tip,name}]>'  several views of who=parrot in one picture
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const [out, w, h, query, file] = process.argv.slice(2), shots = JSON.parse(readFileSync(file, 'utf8'))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4188/dev/life.html?hold&' + query); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }).catch(e => console.log('not ready', e.message))
if (process.env.SHEET) { const s = await p.evaluate(n => window.sheet(n), process.env.SHEET); const { writeFileSync } = await import('node:fs'); writeFileSync(out + '-sheet.png', Buffer.from(s.replace(/^data:[^,]*,/, ''), 'base64')) }
for (const s of shots) { await p.evaluate(s => { Object.assign(window, { pose: s.pose ?? {}, face: s.face ?? 0, tip: s.tip ?? 0 }); if (s.eye) window.view.eye = s.eye; if (s.look) window.view.look = s.look; if (s.fov) { window.camera.fov = s.fov; window.camera.updateProjectionMatrix() } window.draw(s.t ?? 1) }, s); await p.screenshot({ path: `${out}-${s.name}.png` }) }
console.log('tris', await p.evaluate(() => window.tris)); await b.close()
