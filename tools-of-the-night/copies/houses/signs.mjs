// The shop signs of a whole island from close up, as Mo reads them, on one sheet.  node .cache/signs.mjs <out.png> <lit|dark> [island] [ids]
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, what = 'lit', island = 'saltwick', only = ''] = process.argv.slice(2), port = process.env.PORT ?? 4175, W = 560, H = 170
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } }), pics = []
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${only.split(',')[0] || (island === 'saltwick' ? '65-strings' : '66-indices')}&near=0&hold&q=${process.env.Q ?? 5}`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
const ids = only ? only.split(',') : await p.evaluate(() => world.island.lots.filter(l => l.kind === 'house').map(l => l.id))
for (const id of ids) {
  await p.evaluate(([w, id]) => {
    const i = world.island.lots.findIndex(l => l.id === id), q = world.island.lots[i], l = world.lot(i); world.raiseLot(i); world.light(i, w === 'dark' ? 0 : 5, false)
    world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.ink.shared.uFar.value = 200; world.put(l.s + (q.flip < 0 ? 5.5 : -5.5))
    const V = world.camera.position.constructor, x = 3.45 * q.flip, e = world.out(l, x * 0.9, 3.0, 9.2), f = world.out(l, x, 2.93, 1.3); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 11.5 } }, 0.001)
    for (let q = 0; q < 40; q++) world.update(1 / 60, keys)
  }, [what, id])
  pics.push(['data:image/png;base64,' + (await p.screenshot()).toString('base64'), id])
}
const c = 4; await p.setViewportSize({ width: 1680, height: Math.ceil(pics.length / c) * 128 })
await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${c},1fr);font:11px sans-serif;color:#fff">${pics.map(([s, id]) => `<div style="position:relative"><img src="${s}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:2px">${id}</b></div>`).join('')}</body>`)
await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(out, pics.length); await b.close()
