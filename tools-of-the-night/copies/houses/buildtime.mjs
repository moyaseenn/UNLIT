// How long does each lot take to build, and how big is it? node .cache/buildtime.mjs [island] [from] [to]
import { chromium } from 'playwright'
const [island = 'saltwick', from = 0, to = 12] = process.argv.slice(2), port = process.env.PORT ?? 4175
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('page error:', e.message))
await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=5&near=0&hold&q=5`)
await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
const out = await p.evaluate(([a, b]) => { const r = []; for (let i = a; i < Math.min(b, world.places.length); i++) { const had = !!world.places[i]; const t = performance.now(); world.raiseLot(i); const ms = performance.now() - t; let tris = 0; world.places[i].group.traverse(o => { if (o.geometry?.index) tris += o.geometry.index.count / 3 }); r.push([i, world.island.lots[i].kind, world.island.lots[i].id, had ? 'had' : ms.toFixed(0) + ' ms', tris]) } return r }, [Number(from), Number(to)])
for (const r of out) console.log(r.join('\t')); await b.close()
