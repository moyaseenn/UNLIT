// The same picture from the real game and from my copy, and how far they differ.   node ab.mjs <out folder> <house to start at> <lot,lot,…>   env DPR, SIZE, FAR (metres to the owner, else the picture while walking)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, at, lots] = process.argv.slice(2), [W, H] = (process.env.SIZE || '1280x720').split('x').map(Number), dpr = +(process.env.DPR || 1); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [name, base] of [['before', 'http://127.0.0.1:4176/'], ['after', 'http://127.0.0.1:4174/']]) {
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
  await page.goto(`${base}?film&go${at === '-' ? '' : '&at=' + at}`, { waitUntil: 'domcontentloaded', timeout: 110000 }); await page.waitForFunction(() => window.tick, null, { timeout: 110000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
  for (const i of lots.split(',')) {
    await page.evaluate(([i, far]) => { const w = game.world; w.go({ k: 'walk' }, 0.001); w.put(w.lot(i).s - 1.2); for (let k = 0; k < 30; k++) tick(1 / 30); const o = w.places[i]?.owner; if (far && o) { const v = (x, y, z) => { const q = w.now.eye.clone(); q.set(x, y, z); return q }, h = o.tall * 0.6, a = o.yaw; w.go({ k: 'still', pose: { eye: v(o.at.x + Math.sin(a) * far, o.at.y + h + 0.1, o.at.z + Math.cos(a) * far), look: v(o.at.x, o.at.y + h, o.at.z), fov: 36 } }, 0.001) } tick(1 / 30) }, [+i, +(process.env.FAR || 0)])
    await page.waitForTimeout(3500); await page.evaluate(() => { for (let k = 0; k < 4; k++) tick(1 / 30) }); await page.screenshot({ path: `${out}/${i}-${name}.png` })
  }
  await page.close()
}
await b.close(); console.log('done')
