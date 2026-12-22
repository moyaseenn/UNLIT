// All houses of a street next to each other as small pictures on one sheet, lit or dark.  node .cache/row.mjs <out.png> <id,id,...> [whole|wholedark|lit|dark|top] [columns]
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, ids, what = 'whole', cols = '4'] = process.argv.slice(2), port = process.env.PORT ?? 4175, island = process.env.ISLAND ?? 'saltwick', W = Number(process.env.W ?? 520), H = Number(process.env.H ?? 560)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } }), pics = []
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)) })
const list = ids.split(',')
for (const id of list) {
  await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${id}&near=1&hold&q=${process.env.Q ?? 4}`)
  if (!await p.waitForFunction(() => window.ready, null, { timeout: 180000 }).then(() => true, () => false)) { console.log(id, 'never ready'); continue }
  await p.evaluate(async () => { try { await world.paint?.own.want('tower', await (await fetch('/assets/paint/tower.webp')).blob()) } catch {} })
  const t = await p.evaluate(([w, id]) => {
    const i = world.island.lots.findIndex(l => l.id === id), l = world.lot(i), n = world.island.lots.length
    for (let j = 0; j < n; j++) if (world.places[j]) world.light(j, /dark/.test(w) ? (j < i ? 5 : 0) : 5, false)
    world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.ink.shared.uFar.value = 200; world.put(l.s + 6)
    const V = world.camera.position.constructor, y = 8.6, f = world.out(l, 0, y, 0), e = world.out(l, 0, y - 1.4, 36); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 30 } }, 0.001)
    for (let q = 0; q < 40; q++) world.update(1 / 60, keys)
    return stats()
  }, [what, id])
  console.log(id, JSON.stringify({ tris: t.tris, calls: t.calls, all: t.all, ms: t.paintMs }))
  pics.push(['data:image/png;base64,' + (await p.screenshot()).toString('base64'), id])
}
const c = Number(cols); await p.setViewportSize({ width: c * W * 0.62 | 0, height: Math.ceil(pics.length / c) * H * 0.62 | 0 })
await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${c},1fr);font:12px sans-serif;color:#fff">${pics.map(([s, id]) => `<div style="position:relative"><img src="${s}" style="width:100%;display:block"><b style="position:absolute;left:6px;top:4px">${id}</b></div>`).join('')}</body>`)
await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(out); await b.close()
