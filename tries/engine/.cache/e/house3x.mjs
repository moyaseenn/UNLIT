// the practice house at three times its size, around a few places of picture 10
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 1280 } })
p.on('pageerror', e => console.log('page error', e.message)); await p.goto('http://127.0.0.1:4187/house/index.html?mode=0'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
for (const [name, px, py] of [['rails', 1330, 1075], ['lean', 330, 900], ['tub', 960, 980]]) for (const mode of [6, 0]) {
  const url = await p.evaluate(async ([px, py, mode]) => { const { c10 } = await import('/house/src/cam.ts'); const f = c10.f, z = 24; S.aim({ M: c10.M, T: c10.T, f: f * 3 }, -(px - 800) / f * z, (py - 640) / f * z); S.draw(mode); return S.canvas.toDataURL('image/png') }, [px, py, mode])
  writeFileSync(`.cache/e/h3-${name}-${mode ? 'paint' : 'lit'}.png`, Buffer.from(url.split(',')[1], 'base64'))
}
console.log(await p.evaluate(() => [S.canvas.width, S.canvas.height])); await b.close()
