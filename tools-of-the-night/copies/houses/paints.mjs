// walks through a whole island and says how many of the 256 paints are taken in the end
import { chromium } from 'playwright'
const island = process.argv[2] ?? 'saltwick', b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } })
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4175}/dev/world.html?paint&island=${island}&at=${process.argv[3] ?? '65-strings'}&near=1&hold&q=3`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
console.log(await p.evaluate(async () => { const c = await import('/src/render/paint/colours.ts'), first = c.paint('#010101'), n = world.island.lots.length, out = []; for (let i = 0; i < n; i++) { const t = performance.now(); try { if (!world.places[i]) world.raiseLot(i) } catch (e) { return 'STOPS at ' + i + ' ' + world.island.lots[i].id + ': ' + e.message } ; out.push([world.island.lots[i].id ?? world.island.lots[i].kind, Math.round(performance.now() - t)]) } return JSON.stringify({ first, last: c.paint('#010102'), ms: out }) }))
await b.close()
