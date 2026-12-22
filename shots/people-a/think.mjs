// Where the people's thinking goes: ms per picture for everybody in view at the market.  env URL
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const base = process.env.URL || 'http://127.0.0.1:4174/', b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 })
console.log(JSON.stringify(await page.evaluate(async () => {
  const w = game.world; w.put(w.lot(1).s); for (let i = 0; i < 30; i++) tick(1 / 30); const F = w.folk.filter(f => f.mesh.visible), mid = a => a.sort((x, y) => x - y)[a.length >> 1], time = (fn, n = 151) => +mid(Array.from({ length: n }, () => { const t = performance.now(); for (const f of F) fn(f); return performance.now() - t })).toFixed(3)
  const o = { people: F.length, update: time(f => f.update(1 / 60)), light: time(f => f.light(w.clock, w.camera)) }
  if (F[0].self) { // which part of the update
    const spent = {}, wrap = (obj, name, label) => { const was = obj[name]; obj[name] = function (...a) { const t = performance.now(), r = was.apply(this, a); spent[label] = (spent[label] ?? 0) + performance.now() - t; return r } }
    const S = Object.getPrototypeOf(F[0].self), P = Object.getPrototypeOf(F[0].self.person), B = Object.getPrototypeOf(F[0].self.coat); wrap(P, 'move', 'person.move'); wrap(S, 'move', 'somebody.move'); wrap(S, 'face', 'face'); wrap(B, 'pose', 'pose'); wrap(B, 'light', 'body.light'); wrap(Object.getPrototypeOf(F[0]), 'aim', 'aim'); wrap(Object.getPrototypeOf(F[0]), 'grips', 'grips')
    const n = 300; for (let i = 0; i < n; i++) for (const f of F) { f.update(1 / 60); f.light(w.clock, w.camera) } for (const k in spent) o[k] = +(spent[k] / n).toFixed(3)
  }
  return o
}))); await b.close()
