// the practice house at three times its size: node house3y.mjs name,px,py[,zoom] ...   (places of picture 10)
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 1280 } })
p.on('pageerror', e => console.log('page error', e.message)); await p.goto('http://127.0.0.1:4187/house/index.html?mode=0'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
for (const a of process.argv.slice(2)) { const [name, px, py, zoom = 3] = a.split(','); for (const mode of [0]) {
  const url = await p.evaluate(async ([px, py, mode, Z]) => { const { c10 } = await import('/house/src/cam.ts'); const f = c10.f, z = 24; S.aim({ M: c10.M, T: c10.T, f: f * Z }, -(px - 800) / f * z, (py - 640) / f * z); S.draw(mode); return S.canvas.toDataURL('image/png') }, [+px, +py, mode, +zoom])
  writeFileSync(`.cache/e/h3-${name}.png`, Buffer.from(url.split(',')[1], 'base64'))
} }
await b.close()
