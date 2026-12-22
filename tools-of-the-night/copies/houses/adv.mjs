import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } })
await p.goto(`http://127.0.0.1:4175/dev/world.html?paint&island=saltwick&at=65-names&near=0&hold&q=1`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
console.log(await p.evaluate(async () => { const g = world.ink.glyphs, L = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz '&-.0123456789"; const adv = Object.fromEntries([...L].map(c => [c, +g.get(c, 'sign').adv.toFixed(3)])); const m = await import('/src/world/islands/deepwick.ts'); const deep = Object.values(m).find(v => v && v.lots) ?? null; const names = [...world.island.lots, ...(deep?.lots ?? [])].filter(l => l.kind === 'house').map(l => l.name); return JSON.stringify({ adv, wide: names.map(n => [n, +(g.width(n, 'sign') / 0.62 * 0.36).toFixed(2)]).sort((a, b) => b[1] - a[1]).slice(0, 24) }) }))
await b.close()
