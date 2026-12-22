import { chromium } from 'playwright'
const [url, out, zoom = '7', count = '6', each = '20', which = '4'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 })
const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(4) } }
await p.evaluate(() => { for (const id of ['65-names']) for (const c of [0, 1, 2, 3]) { try { window.game.book.win(id, c, null) } catch {} } })
await go(60)
const info = await p.evaluate(k => {
  const w = window.game.world, seen = new Set(), flocks = []
  const dig = (v, d) => { if (!v || typeof v !== 'object' || seen.has(v) || d > 4 || seen.size > 60000) return; seen.add(v); if (Array.isArray(v.birds) && v.birds[0] && v.birds[0].at) flocks.push(v); if (v.isObject3D && d > 1) return; for (const key of Array.isArray(v) ? v.keys() : Object.keys(v)) { try { dig(v[key], d + 1) } catch {} } }
  dig(w, 0); const list = window.birdsHere = flocks.flatMap(f => f.birds)
  return list.map((g, i) => ({ i, at: [g.at.x, g.at.y, g.at.z].map(n => +n.toFixed(2)), home: g.home, keys: i ? 0 : Object.keys(g).join(' ') })).slice(0, 12)
}, 0)
console.log(JSON.stringify(info).slice(0, 1500))
const along = info[Number(which)].home?.along; console.log('walk to', along)
if (along !== undefined) { await p.evaluate(x => { const w = window.game.world; w.body.x = x - 6; if ('y' in w.body) w.body.y += 0.2 }, along); await go(400) }
for (let i = 0; i < Number(count); i++) {
  await p.evaluate(([k, z]) => { const c = window.game.world.camera, g = window.birdsHere[k], W = 1000 * z, v = g.at.clone(); c.clearViewOffset(); c.updateMatrixWorld(); v.y += 0.18; v.project(c); window.where = [v.x, v.y]; c.setViewOffset(W, W, (v.x + 1) / 2 * W - 500, (1 - v.y) / 2 * W - 500, 1000, 1000) }, [Number(which), Number(zoom)])
  await go(Number(each)); await p.screenshot({ path: `${out}-${i}.png` })
}
console.log(JSON.stringify(await p.evaluate(() => window.where))); await b.close()
