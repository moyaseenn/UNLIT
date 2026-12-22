// she stands on the stairs in the real page: numbers and a picture for every place. stand.mjs [port]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const port = process.argv[2] ?? 4194, b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
p.setDefaultNavigationTimeout(180000)
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 500)))
const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
const look = () => p.evaluate(() => { const w = window.game.world, k = w.kid, b = w.body, f = window.FL, r = v => +v.toFixed(3), st = w.island.strip; return { at: r((b.x - f.a) / f.run), x: r(b.x), y: r(b.y), group: r(k.group.position.y), tread: r(st.tread(b.x)), ground: r(st.ground(b.x)), on: b.on ? [b.on.id ?? null, !!b.on.stone] : null, stair: r(k.stair ?? 0), boots: k.boots.map(q => ({ k: r(q.k), going: q.going, at: q.at?.map(r), bears: r(q.bears ?? 0), stone: r(q.stone ?? 0), left: r(q.left ?? 0), way: q.way })) } })
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=65-strings&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 }); await go(60)
  console.log(JSON.stringify(await p.evaluate(() => { const w = window.game.world, i = w.island.lots.findIndex(q => q.id === '65-strings'), a = w.lot(i), b = w.lot(i + 1); window.FL = w.island.strip.steps(a, b); w.put(a.s1 - 1.7); return [i, a.s1, b.s0, a.y, b.y, window.FL] }))); await go(60)
  const shots = []
  for (const at of [1.55, 2.1, 0.3, 0.8, 1.2, 2.7]) {
    await p.evaluate(at => { const w = window.game.world, f = window.FL; w.put(f.a + f.run * at) }, at)
    for (const n of [1, 1, 2, 6, 80]) { await go(n); console.log(at, 'after', n, JSON.stringify(await look())) }
    const at2 = await p.evaluate(() => { const w = window.game.world, q = w.kid.group.position.clone(); q.y += 0.7; q.project(w.camera ?? window.game.camera); return [(q.x + 1) * innerWidth / 2, (1 - q.y) * innerHeight / 2] }).catch(() => [683, 420])
    await p.screenshot({ path: `s/st-${at}.png`, clip: { x: Math.max(0, at2[0] - 130), y: Math.max(0, at2[1] - 130), width: 260, height: 260 } })
  }
} finally { await b.close() }
