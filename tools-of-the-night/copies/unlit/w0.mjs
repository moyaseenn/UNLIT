import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)) })
let t = Date.now()
await p.goto('http://127.0.0.1:4176/?film'); await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
console.log('up after', Date.now() - t)
t = Date.now()
for (let i = 0; i < 30; i++) await p.evaluate(() => window.tick(1 / 60))
console.log('30 ticks', Date.now() - t)
await p.screenshot({ path: '/Users/yaseenmo/Developer/unlit-try/shots/watcher/first.png' })
console.log(await p.evaluate(() => {
  const w = game.world
  return { painted: w.ink.painted, level: w.ink.level, tris: w.ink.tris, calls: w.ink.calls, places: w.places.filter(Boolean).length, folk: w.folk.length, body: { x: w.body.x, y: w.body.y }, kid: w.kid.group.position, cam: w.camera.position }
}))
await b.close()
