// node .cache/look.mjs <out.png> '<query>' <dist,up,aim> <w,h,dpr> <frames> ['js to run before the frames']
import { chromium } from 'playwright'
const [out, query, rig, size, frames, code] = process.argv.slice(2)
const [w, h, d] = size.split(',').map(Number), [dist, up, aim] = rig.split(',').map(Number)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d ?? 2 })
  p.on('pageerror', e => console.log('page error:', e.message.slice(0, 600))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 900)) })
  await p.goto(`http://127.0.0.1:4171/dev/world.html?at=h0&near=1&hold&q=5&${query}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
  await p.evaluate(([dist, up, aim]) => { world.rig = { dist, up, aim }; world.kid.group.visible = false }, [dist, up, aim])
  if (code) await p.evaluate(code)
  await p.evaluate(n => { for (let i = 0; i < n; i++) world.update(1 / 60, keys) }, Number(frames))
  await p.screenshot({ path: out })
  console.log(await p.evaluate(() => { const f = world.folk[world.folk.length - 1]; const g = f.mesh.geometry; return JSON.stringify({ tris: g.drawRange.count / 3, verts: f.paper?.n }) }))
} finally { await b.close() }
