// Goes up to people in the real game and takes their picture.  node near.mjs <out folder> <building to start at, or -> <seed[:metres[:turn[:height looked at]]]> ...
//   seed: which person (f.seed). turn: degrees round them, 0 = from where their front looks. env: SIZE, URL, FOV (30), WAIT (seconds, 1), JS (run before every picture; f is the person), FRAMES (so many pictures each, .2 s apart)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, at, ...jobs] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', [W, H] = (process.env.SIZE || '900x1100').split('x').map(Number), fov = +(process.env.FOV || 30), frames = +(process.env.FRAMES || 1)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300))); page.on('console', m => m.type() === 'error' && console.log('console:', m.text().slice(0, 300)))
await page.goto(`${base}?film&go${at === '-' ? '' : '&at=' + at}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
for (const j of jobs) {
  const [seed, far = '2.4', turn = '0', high] = j.split(':'); if (process.env.LOT) await page.evaluate(i => { const w = game.world; w.go({ k: 'walk' }, 0.001); w.put(w.lot(i).s - 1.2); for (let k = 0; k < 45; k++) tick(1 / 30) }, +process.env.LOT); const look = async () => page.evaluate(([seed, far, turn, high, fov]) => { const w = game.world, f = w.folk.find(f => f.seed === +seed); if (!f) return 'nobody has the number ' + seed + ': ' + w.folk.map(f => f.seed).join(' '); const a = f.yaw + turn * Math.PI / 180, y = high === undefined ? f.tall * 0.52 : +high, v = (x, y, z) => { const p = w.now.eye.clone(); p.set(x, y, z); return p }; w.go({ k: 'still', pose: { eye: v(f.at.x + Math.sin(a) * far, f.at.y + y + far * 0.08, f.at.z + Math.cos(a) * far), look: v(f.at.x, f.at.y + y, f.at.z), fov } }, 0.001); return '' }, [seed, +far, +turn, high, fov])
  const bad = await look(); if (bad) { console.log(bad); continue }
  if (process.env.JS) console.log(await page.evaluate(([seed, js]) => { const f = game.world.folk.find(f => f.seed === +seed); return String(new Function('f', js)(f) ?? '') }, [seed, process.env.JS]))
  for (let i = 0; i < Math.round(+(process.env.WAIT || 1) * 30); i++) await page.evaluate(() => tick(1 / 30))
  await look(); for (let k = 0; k < frames; k++) { for (let i = 0; i < (k ? 6 : 2); i++) await page.evaluate(() => tick(1 / 30)); await page.screenshot({ path: `${out}/${seed}${turn === '0' ? '' : '_' + turn}${frames > 1 ? '_' + k : ''}.png` }) }
  console.log(seed, turn)
}
await b.close()
