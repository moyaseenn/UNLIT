// node .cache/sides.mjs <out> <w> <h> <house,house>   every floor of these houses: does the key show on both sides of whoever waits there, all along what one can stand on?
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, ids = '65-strings,65-names,65-variables'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const id of ids.split(',')) {
  const p = await b.newPage({ viewport: { width: +W, height: +H } }); p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
  await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(400)
  for (const n of [0, 1, 2, 3]) {
    const r = await p.evaluate(async ([id, n]) => {
      const g = game, w = g.world, { spots } = await import('/src/world/shot.ts'), { shapeOf } = await import('/src/world/shape.ts'), i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, s = spots(n, flip)
      const ink = w.ink; ink.__draw ??= ink.render.bind(ink); ink.render = () => {}; for (const k of ['opening', 'name']) g.book.see(k)
      for (let c = 0; c < n; c++) if (g.book.level(id) <= c) g.book.win(id, c, shapeOf('bear', true), 'x')
      w.light(i, n); const y = l.y + s.you[1]
      const on = w.ground.ledges(l.s + s.owner[0], 9).filter(q => (q.lit || q.stone || n === 0) && Math.abs(q.y - y) < 0.5 && q.x0 <= l.s + s.owner[0] && q.x1 >= l.s + s.owner[0])[0]
      const x0 = on ? Math.max(on.x0 + 0.3, l.s - 7) : l.s + s.owner[0] - 2.5, x1 = on ? Math.min(on.x1 - 0.3, l.s + 7) : l.s + s.you[0] + 2.5, key = []
      for (let x = x0; x <= x1 + 1e-6; x += (x1 - x0) / 14) { w.put(x, y); for (let q = 0; q < 4; q++) window.tick(1 / 60); const a = g['at'](); key.push(`${(x - l.s).toFixed(1)}${a && a.climb === n ? '+' : '-'}`) }
      return { floor: n + 1, flip, owner: s.owner[0], you: s.you[0], ledge: on ? [+(on.x0 - l.s).toFixed(1), +(on.x1 - l.s).toFixed(1)] : null, key: key.join(' ') }
    }, [id, n]).catch(e => String(e).slice(0, 300)); console.log(id, JSON.stringify(r))
  }
  await p.close()
}
await b.close(); console.log('done')
