// do all owners have a body? nan.mjs <port> <light 0|2> <ids...>: goes from house to house and looks for broken numbers in the bones of head and coat
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [port, level, ...ids] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 400))); p.setDefaultNavigationTimeout(180000)
const go = async n => { for (let left = n; left > 0; left -= 15) { await p.evaluate(k => { const w = window.game.world; w.every = k; w.drawn = 1; for (let i = 0; i < k; i++) { window.tick(1 / 60); window.watch?.() } }, Math.min(15, left)); await p.waitForTimeout(3) } }
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=${ids[0]}&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 120000 })
  await p.evaluate(() => { const w = window.game.world, seen = new Set(); window.found = []; let n = 0; const bad = a => { for (const x of a) if (!Number.isFinite(x)) return true; return false }
    window.watch = () => { n++; for (const o of w.folk) { const s = o.self; if (!s) continue; const h = bad(s.body.tex.image.data), c = bad(s.coat.tex.image.data), pb = s.person.bones.findIndex(q => q && bad(q)); if ((h || c || pb >= 0) && !seen.has(o)) { seen.add(o); window.found.push({ tick: n, zone: o.zone, pose: o.pose, head: h, coat: c, bone: pb, at: [o.at.x, o.at.y, o.at.z].map(v => +v.toFixed?.(2)), yaw: o.yaw, along: o.along, there: s.there, fine: s.sheets.map(q => q.fine) }) } } } })
  await go(60)
  for (const id of ids) {
    const i = await p.evaluate(([id, level]) => { const w = window.game.world, i = w.island.lots.findIndex(q => q.id === id), l = w.lot(i); if (+level) { w.light(i, +level); w.settle() } w.put(l.s + 4.8 * w.island.lots[i].flip); return i }, [id, level]); await go(170); await p.waitForTimeout(400); await go(30)
    console.log(id, JSON.stringify(await p.evaluate(i => { const w = window.game.world, o = w.places[i]?.owner, s = o?.self, bad = a => { let n = 0; for (const x of a) if (!Number.isFinite(x)) n++; return n }; return !s ? 'nobody' : { there: s.there, fine: s.sheets.map(q => q.fine), headBad: bad(s.body.tex.image.data), coatBad: bad(s.coat.tex.image.data), bones: s.person.bones.map((q, k) => (q && bad(q) ? k : -1)).filter(k => k >= 0).slice(0, 12), folk: w.folk.length, pose: o.pose } }, i)))
  }
  console.log('first broken:', JSON.stringify(await p.evaluate(() => window.found)).slice(0, 2400))
} finally { await b.close() }
