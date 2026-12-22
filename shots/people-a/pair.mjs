// Our girl right next to people of the town, up close, in the real game.  node pair.mjs <out folder> <building to start at> <lot:seed[:how far she stands to the side[:metres[:turn]]]> ...   env URL, SIZE, POSE (what they do), HOUR
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, at, ...jobs] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', [W, H] = (process.env.SIZE || '1400x1000').split('x').map(Number)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${at}`, { waitUntil: 'domcontentloaded', timeout: 110000 }); await page.waitForFunction(() => window.tick, null, { timeout: 110000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
for (const j of jobs) {
  const [lot, seed, side = '-0.9', far = '3.6', turn = '0'] = j.split(':')
  const say = await page.evaluate(([lot, seed, side, far, turn, pose]) => {
    const w = game.world; w.go({ k: 'walk' }, 0.001); const l = w.lot(+lot); w.put(l.s - 1.2); for (let k = 0; k < 30; k++) tick(1 / 30); const f = w.folk.find(f => f.seed === +seed); if (!f) return 'nobody has the number ' + seed + ': ' + w.folk.map(f => f.seed).join(' ')
    if (pose && !f.held) { f.held = true; const was = f.update.bind(f); f.update = dt => { f.pose = pose; was(dt) } }
    w.put(f.along + side); for (let k = 0; k < 50; k++) tick(1 / 30); const p = w.now?.at ?? w.me?.at; const a = f.yaw + turn * Math.PI / 180, r = [Math.cos(f.yaw), -Math.sin(f.yaw)], m = [f.at.x + r[0] * side / 2, f.at.z + r[1] * side / 2], v = (x, y, z) => { const q = w.now.eye.clone(); q.set(x, y, z); return q }
    w.go({ k: 'still', pose: { eye: v(m[0] + Math.sin(a) * far, f.at.y + 1.0, m[1] + Math.cos(a) * far), look: v(m[0], f.at.y + 0.72, m[1]), fov: 30 } }, 0.001); for (let k = 0; k < 8; k++) tick(1 / 30); return ''
  }, [lot, seed, +side, +far, +turn, process.env.POSE || ''])
  if (say) { console.log(say); continue } await page.waitForTimeout(900); await page.evaluate(() => { for (let k = 0; k < 12; k++) tick(1 / 30) }); await page.screenshot({ path: `${out}/pair-${seed}.png` }); console.log(seed)
}
await b.close()
