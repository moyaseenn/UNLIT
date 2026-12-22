// What the people cost: triangles, draw calls, and time for one picture with and without them.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const base = process.env.URL || 'http://127.0.0.1:4174/', b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 })
console.log(JSON.stringify(await page.evaluate(async () => {
  const w = game.world, gl = w.ink.gl, c = gl.getContext(); w.put(w.lot(1).s); for (let i = 0; i < 30; i++) tick(1 / 30)
  const tris = w.folk.map(f => (f.mesh.geometry.index?.count ?? f.mesh.geometry.attributes.position.count) / 3), near = w.folk.filter(f => f.mesh.visible).length
  const px = new Uint8Array(4), once = () => { const t = performance.now(); tick(1 / 60); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); return performance.now() - t }
  const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length * 0.2)], run = () => mid(Array.from({ length: 90 }, once))
  const upd = () => mid(Array.from({ length: 41 }, () => { const t = performance.now(); for (const f of w.folk) if (f.mesh.visible) { f.update(1 / 60); f.light(w.clock, w.camera) } return performance.now() - t }))
  const all = [], none = [], js = []; const was = w.folk.slice()
  for (let k = 0; k < 4; k++) { all.push(run()); js.push(upd()); for (const f of was) f.mesh.visible = false; w.folk.length = 0; none.push(run()); w.folk.push(...was) }
  return { people: w.folk.length, near, trianglesEach: Math.round(tris.reduce((a, b) => a + b, 0) / tris.length), picture: all.map(x => +x.toFixed(1)), withoutPeople: none.map(x => +x.toFixed(1)), theirThinking: js.map(x => +x.toFixed(2)), level: w.ink.level }
}))); await b.close()
