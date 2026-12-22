// What a frame costs: the street view at every quality level, drawn many times and waited for.
//   node tools/look/cost.mjs <port> [levels, e.g. 5,3,1] [width height dpr]
import { chromium } from 'playwright'
const [port, levels = '5,4,3,2,1,0', w = '1440', h = '810', dpr = '2'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
p.on('pageerror', e => console.log('page error:', e.message))
p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 600)) })
await p.goto(`http://127.0.0.1:${port}/dev/world.html?at=h0&near=3&hold&q=5&ds=-1.2&lit=all`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
const out = await p.evaluate(async list => {
  const rows = [], keys = { left: false, right: false, up: false, down: false, jump: false }, gl = world.ink.gl.getContext(), px = new Uint8Array(4)
  const wait = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) }
  for (const q of list) {
    world.ink.setLevel(q); for (let i = 0; i < 12; i++) world.update(1 / 60, keys); wait()
    const ms = []
    for (let k = 0; k < 14; k++) { const n = 8, t0 = performance.now(); for (let i = 0; i < n; i++) world.update(1 / 60, keys); wait(); ms.push((performance.now() - t0) / n); await new Promise(r => setTimeout(r, 30)) }
    ms.sort((a, b) => a - b)
    rows.push({ level: q, best: +ms[0].toFixed(2), middle: +ms[ms.length >> 1].toFixed(2), calls: world.ink.calls, tris: world.ink.tris })
  }
  return rows
}, levels.split(',').map(Number))
for (const r of out) console.log(`level ${r.level}: best ${r.best} ms, middle ${r.middle} ms, ${r.calls} draw calls, ${r.tris} triangles`)
await b.close()
