// The heads of everybody in the street who isn't an owner, as a player sees them from the front, only close. One sheet.
//   node hair.mjs <out folder> <house to start at> [from lot=0] [to lot=99] [most=60]      env URL, TURN (degrees round them, 0 from the front of the street), FAR (metres, 1.35)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [out, at, from = '0', to = '99', most = '60'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4176', turn = +(process.env.TURN || 0), far = +(process.env.FAR || 1.35); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 320, height: 360 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}/?film&go&at=${at}`, { waitUntil: 'domcontentloaded', timeout: 180000 }); await page.waitForFunction(() => window.tick && window.game, null, { timeout: 180000 }); await page.addStyleTag({ content: '.talk,.bubble,.says,.hint,.hud,.name{display:none!important}' })
const n = await page.evaluate(() => game.world.island.lots.length), seen = new Set(), files = []
for (let i = +from; i < Math.min(n, +to + 1) && files.length < +most; i++) {
  const here = await page.evaluate(i => { const w = game.world, l = w.lot(i); game.guide.stop(); w.go({ k: 'walk' }, 0.001); w.put(l.s); for (let k = 0; k < 50; k++) tick(1 / 30); const owners = new Set(w.places.map(p => p?.owner)); return w.folk.filter(f => !owners.has(f) && Math.abs(f.along - l.s) < 9).map(f => f.seed) }, i)
  for (const seed of here) {
    if (seen.has(seed) || files.length >= +most) continue; seen.add(seed); await page.waitForTimeout(250)
    const told = await page.evaluate(([seed, i, far, turn]) => {
      const w = game.world, l = w.lot(i), f = w.folk.find(f => f.seed === seed), m = f.middle(), v = p => { const q = w.now.eye.clone(); q.set(...p); return q }, a = (turn * Math.PI) / 180, x = f.along - l.s, y = m.y - l.y
      w.go({ k: 'still', pose: { eye: v(w.out(l, x + Math.sin(a) * far, y + 0.06, f.out + Math.cos(a) * far)), look: v([m.x, m.y - 0.03, m.z]), fov: 24 } }, 0.001); for (let k = 0; k < 4; k++) tick(1 / 30); return { there: f.there, pose: f.pose, who: f.who.build + ' ' + (f.who.hair ?? '') + ' ' + (f.who.extra ?? '') }
    }, [seed, i, far, turn])
    const f = `${out}/${String(files.length).padStart(2, '0')}-${seed}.png`; await page.screenshot({ path: f }); files.push(f); console.log(files.length - 1, 'lot', i, 'seed', seed, JSON.stringify(told))
  }
}
await b.close(); if (files.length) console.log(String(execFileSync('python3', ['/Users/yaseenmo/Developer/unlit-try/shots/people-a/sheet.py', `${out}/all.png`, '10', '200', '0,0,1,1', ...files])).trim())
