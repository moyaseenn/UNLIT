// Houses with their real answers on the wall, as they stand there when somebody has solved so many floors.  node .cache/answers.mjs <out.png> <id,id,...> [level 0-5] [columns] [y of the middle] [distance]
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, ids, lv = '5', cols = '4', mid = '6.6', dist = '24'] = process.argv.slice(2), port = process.env.PORT ?? 4175, island = process.env.ISLAND ?? 'saltwick', W = Number(process.env.W ?? 620), H = Number(process.env.H ?? 700), K = Number(process.env.K ?? 0.66)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } }), pics = []
p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
for (const id of ids.split(',')) {
  await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${id}&near=1&hold&q=${process.env.Q ?? 5}`)
  if (!await p.waitForFunction(() => window.ready, null, { timeout: 180000 }).then(() => true, () => false)) { console.log(id, 'never ready'); continue }
  const said = await p.evaluate(async ([id, level, mid, dist]) => {
    const { shapeOf } = await import('/src/world/shape.ts'), towns = await import('/src/content/town/all.ts'), all = Object.values(towns).flatMap(v => v instanceof Map ? [...v.values()] : Array.isArray(v) ? v : typeof v === 'object' && v ? Object.values(v).flat() : []), place = all.find(q => q && q.id === id)
    const i = world.island.lots.findIndex(l => l.id === id), l = world.lot(i), out = []
    for (let j = 0; j < world.island.lots.length; j++) if (world.places[j]) world.light(j, j === i ? level : j < i ? 5 : 0, false)
    ;[...(place?.floors ?? []), ...(place?.back ? [place.back] : place?.returns ? place.returns.slice(0, 1) : [])].forEach((f, c) => { const t = f.task, k = t.checks?.[0], any = t.any, a = world.answer(i, c); if (any && c >= level) { a.invite(); return } const s = k && k.want !== undefined ? shapeOf(k.want, t.mode === 'stdout') : shapeOf('NIGHT', true); out.push(s.kind + ' ' + (s.rows ?? []).map(r => r.map(x => x.text).join('')).join('/')); if (c < Math.min(4, level)) a.keep(s); else if (c === level) a.want(s) })
    world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.put(l.s + 6.2); const V = world.camera.position.constructor, f = world.out(l, 0, mid, 0), e = world.out(l, 0, mid + 0.9, dist); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001)
    for (let q = 0; q < 60; q++) world.update(1 / 60, keys)
    return out
  }, [id, Number(lv), Number(mid), Number(dist)])
  console.log(id, said.join(' | ').slice(0, 200)); pics.push(['data:image/png;base64,' + (await p.screenshot()).toString('base64'), id])
}
const c = Number(cols); await p.setViewportSize({ width: c * W * K | 0, height: Math.ceil(pics.length / c) * H * K | 0 })
await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${c},1fr);font:12px sans-serif;color:#fff">${pics.map(([s, id]) => `<div style="position:relative"><img src="${s}" style="width:100%;display:block"><b style="position:absolute;left:6px;top:4px">${id}</b></div>`).join('')}</body>`)
await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(out); await b.close()
