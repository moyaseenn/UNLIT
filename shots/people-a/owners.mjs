// Every owner of an island up close, in the real game, as one sheet.   node owners.mjs <out.png> <house to start at> <from lot> <to lot> [lit|dark]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [out, at, from, to, js = ''] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', far = +(process.env.FAR || 3.1)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 480, height: 560 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${at}`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' }); if (js) await page.evaluate(js)
const dir = out.replace(/\.png$/, ''); mkdirSync(dir, { recursive: true }); const names = []
for (let i = +from; i <= +to; i++) {
  const name = await page.evaluate(([i, far]) => {
    const w = game.world; w.put(w.lot(i).s - 1.2); for (let k = 0; k < 45; k++) tick(1 / 30); const p = w.places[i], o = p?.owner; if (!o) return null
    const l = w.lot(i), flip = w.island.lots[i].flip, a = o.yaw - 0.3 * flip, v = (x, y, z) => { const q = w.now.eye.clone(); q.set(x, y, z); return q }, d = [Math.sin(a), Math.cos(a)], h = o.tall * 0.62
    w.go({ k: 'still', pose: { eye: v(o.at.x + d[0] * far + d[1] * 0.5, o.at.y + h + 0.25, o.at.z + d[1] * far - d[0] * 0.5), look: v(o.at.x, o.at.y + h, o.at.z), fov: 34 } }, 0.001); for (let k = 0; k < 6; k++) tick(1 / 30); return w.island.lots[i].id + ' ' + o.pose
  }, [i, far])
  if (!name) continue; for (let t = 0; t < 20 && !(await page.evaluate(i => { tick(1 / 30); return game.world.places[i].owner.self?.there ?? true }, i)); t++) await page.waitForTimeout(100); await page.evaluate(() => tick(1 / 30)); await page.screenshot({ path: `${dir}/${i}.png` }); names.push([i, name]); await page.evaluate(() => game.world.go({ k: 'walk' }, 0.001))
}
writeFileSync(`${dir}/names.json`, JSON.stringify(names)); console.log(names.map(n => n.join(':')).join(', ')); await b.close()
