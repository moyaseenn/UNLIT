// Owners with our girl's lantern right beside them, as in the game: she comes from the right and looks at them.   node lamp.mjs <out folder> <house to start at> <lot,lot,…> [how far she stands, 1.75] [metres to the camera, 2.4]   env URL, POSE
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, at, lots, side = '1.75', far = '2.4'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${at}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
for (const i of lots.split(',')) {
  const say = await page.evaluate(([i, side, pose]) => { const w = game.world; w.go({ k: 'walk' }, 0.001); w.put(w.lot(i).s - 1.2); for (let k = 0; k < 20; k++) tick(1 / 30); const o = w.places[i]?.owner; if (!o) return 'nobody at ' + i; if (pose) { const was = o.update.bind(o); o.update = dt => { o.pose = pose; was(dt) } } w.put(o.along + side + 0.4); w.body.face = -1; w.body.vx = -1; for (let k = 0; k < 6; k++) tick(1 / 30); return '' }, [+i, +side, process.env.POSE || ''])
  if (say) { console.log(say); continue }
  await page.keyboard.down('ArrowLeft'); await page.evaluate(() => { for (let k = 0; k < 5; k++) tick(1 / 30) }); await page.keyboard.up('ArrowLeft')
  for (let t = 0; t < 25 && !(await page.evaluate(i => { tick(1 / 30); return game.world.places[i].owner.self?.there ?? true }, +i)); t++) await page.waitForTimeout(100)
  if (process.env.DARK === undefined) await page.waitForTimeout(700); const c = await page.evaluate(i => { for (let k = 0; k < 70; k++) tick(1 / 30); const w = game.world, o = w.places[i].owner, p = w.now.eye.clone(); p.set(o.at.x, o.at.y + o.tall * 0.55, o.at.z); p.project(w.camera); const q = w.now.eye.clone(); q.set(o.at.x, o.at.y + o.tall * 1.55, o.at.z); q.project(w.camera); return [(p.x + 1) * 640, (1 - p.y) * 360, (q.y - p.y) * 360, o.pose] }, +i)
  const r = c[2] * 0.62; await page.screenshot({ path: `${out}/${i}.png`, clip: { x: Math.max(0, c[0] - r * 0.85), y: Math.max(0, c[1] - r * 1.1), width: r * 2.1, height: r * 2.1 } }); console.log(i, c[3])
}
await b.close(); console.log('done')
