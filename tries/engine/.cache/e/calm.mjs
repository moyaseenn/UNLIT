// node .cache/e/calm.mjs "name=query" ...   how much the front of the house trembles while the camera slides past: pictures laid over each other, spread over 16 of them
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), W = +(process.env.W ?? 1280), H = +(process.env.H ?? 720); mkdirSync('.cache/e/calm', { recursive: true })
for (const j of process.argv.slice(2)) {
  const i = j.indexOf('='), name = j.slice(0, i), p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&dpr=1&${j.slice(i + 1)}&cam=game&light=lit`); await p.waitForFunction(() => window.ready)
  const at = []
  for (let k = 0; k < 16; k++) { at.push(await p.evaluate(k => { go(6 + k * 0.0713); draw(0); const V = camera.position.clone(); const pr = (x, y, z) => { const v = V.clone().set(x, y, z).project(camera); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight] }; return [pr(4.35, 3.1, 0), pr(8.4, 0, 0)] }, k)); await p.screenshot({ path: `.cache/e/calm/${name}-${k}.png` }) }
  writeFileSync(`.cache/e/calm/${name}.json`, JSON.stringify(at)); await p.close()
}
await b.close()
