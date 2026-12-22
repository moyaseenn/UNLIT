// Puts her on a house, high enough over what she should land on, lets her fall and looks with the game's own walking camera.   node .cache/stand.mjs <out.png> <id> <x:y,x:y,…> [level 0-5] [columns]
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const [out, id, spots, lv = '5', cols = '3'] = process.argv.slice(2), port = process.env.PORT ?? 4175, island = process.env.ISLAND ?? 'saltwick', W = Number(process.env.W ?? 1366), H = Number(process.env.H ?? 768), K = Number(process.env.K ?? 0.5)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } }), pics = []
p.setDefaultTimeout(300000)
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${id}&near=1&hold&q=5`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
await p.evaluate(async () => { try { await world.paint?.own.want('tower', await (await fetch('/assets/paint/tower.webp')).blob()) } catch (e) { console.warn('no sheet for the tower: ' + e) } })
await p.evaluate(async ([id, level]) => {
  const { shapeOf } = await import('/src/world/shape.ts'), towns = await import('/src/content/town/all.ts'), all = Object.values(towns).flatMap(v => v instanceof Map ? [...v.values()] : Array.isArray(v) ? v : typeof v === 'object' && v ? Object.values(v).flat() : []), place = all.find(q => q && q.id === id)
  const i = world.island.lots.findIndex(l => l.id === id); for (let j = 0; j < world.island.lots.length; j++) if (world.places[j]) world.light(j, j === i ? level : j < i ? 5 : 0, false)
  ;[...(place?.floors ?? []), ...(place?.back ? [place.back] : place?.returns ? place.returns.slice(0, 1) : [])].forEach((f, c) => { const t = f.task, k = t.checks?.[0], any = t.any, a = world.answer(i, c); if (any && c >= level) { a.invite(); return } const s = k && k.want !== undefined ? shapeOf(k.want, t.mode === 'stdout') : shapeOf('NIGHT', true); if (c < Math.min(4, level)) a.keep(s); else if (c === level) a.want(s) })
  for (let q = 0; q < 90; q++) world.update(1 / 60, keys)
}, [id, Number(lv)])
for (const s of spots.split(',')) {
  const hold = s.endsWith('!'), [x, y] = s.replace('!', '').split(':').map(Number) // x:y! keeps her in the air right there, as in the middle of a jump
  const r = await p.evaluate(([id, x, y, hold]) => {
    const i = world.island.lots.findIndex(l => l.id === id), l = world.lot(i), f = l.flip ?? world.island.lots[i].flip ?? 1; world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.put(l.s + f * x, world.island.strip.ground(l.s + f * x) + y); world.go({ k: 'walk' }, 0.001)
    const b = world.body; for (let q = 0; q < 240; q++) { if (hold) { b.x = l.s + f * x; b.y = world.island.strip.ground(b.x) + y; if ('vy' in b) b.vy = 0 } world.update(1 / 60, keys) } return { x: +((b.x - l.s) * f).toFixed(2), y: +(b.y - world.island.strip.ground(b.x)).toFixed(2), lane: +(b.lane ?? 0).toFixed(2) }
  }, [id, x, y, hold])
  console.log(s, JSON.stringify(r)); pics.push(['data:image/png;base64,' + (await p.screenshot()).toString('base64'), `${s} > ${r.x} ${r.y}`])
}
const c = Number(cols); await p.setViewportSize({ width: c * W * K | 0, height: Math.ceil(pics.length / c) * H * K | 0 })
await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${c},1fr);font:12px sans-serif;color:#fff">${pics.map(([s, id]) => `<div style="position:relative"><img src="${s}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:2px;background:#000a;padding:1px 4px">${id}</b></div>`).join('')}`)
await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(out); await b.close()
