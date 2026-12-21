// The same pictures of the same spot (the Radio Tower and its piece of street), so two ways of drawing can be compared.
//   node tools/look/spot.mjs <port> <out folder> [street door whole dark half code film]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [port, out, ...only] = process.argv.slice(2)
if (!port || !out) { console.error('node tools/look/spot.mjs <port> <out folder> [names]'); process.exit(1) }
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
async function page(url, w = 1440, h = 810, dpr = 2) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })
  p.on('pageerror', e => console.log('page error:', e.message))
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${port}/dev/${url}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 }); return p
}
const step = (p, n) => p.evaluate(n => { for (let i = 0; i < n; i++) world.update(1 / 60, keys) }, n)
const want = n => !only.length || only.includes(n)
async function shot(name, q, rig, ds = -1.2, frames = 100) {
  if (!want(name)) return
  const p = await page(`world.html?at=h0&near=3&hold&q=5&ds=${ds}&${q}`)
  if (rig) await p.evaluate(([dist, up, aim]) => { world.rig = { dist, up, aim } }, rig)
  await step(p, frames); await p.screenshot({ path: `${out}/${name}.png` })
  if (name === 'street') console.log('street view:', JSON.stringify(await p.evaluate(() => stats())))
  await p.close(); console.log(name)
}
await shot('street', 'lit=all')                                        // as the player sees it, everything lit
await shot('door', 'lit=all', [9, 2.2, 1.9], 2.6)                       // close by: does it hold up?
await shot('dark', '')                                                 // before anything is lit
await shot('half', 'lit=h0:1&solid=h0:0:HELLO&want=h0:1:NORTH')         // one floor lit: can you see where to jump?
await shot('code', 'lit=h0:1&stage=h0:1&solid=h0:0:HELLO&want=h0:1:NORTH') // the picture behind the code
if (want('whole')) { const p = await page('front.html?id=65-strings', 1440, 1200, 2); await p.evaluate(() => { world.ink.resize(1440, 1200, 2); window.picture('whole') }); await p.screenshot({ path: `${out}/whole.png` }); const r = await p.evaluate(() => window.report); console.log('whole', r.tris, 'triangles', r.wrong.length ? 'WRONG ' + r.wrong.join(' | ') : 'the contract holds'); await p.close() }
if (want('film')) { // running past, eight moments
  const p = await page('world.html?at=h0&near=3&hold&q=5&ds=-7&lit=all', 720, 405, 2); await p.evaluate(() => { keys.right = true }); const shots = []
  for (let i = 0; i < 8; i++) { await step(p, 13); shots.push((await p.screenshot()).toString('base64')) }
  await p.setViewportSize({ width: 1440, height: 1620 }); await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(2,720px)">${shots.map(s => `<img width=720 src="data:image/png;base64,${s}">`).join('')}</body>`); await p.screenshot({ path: `${out}/film.png` }); await p.close(); console.log('film')
}
await b.close()
