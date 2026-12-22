// portraits of the owners from the game, whole and close: owners.mjs [port] [prefix] [ids...]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [port = '4176', pre = 'now', ...ids] = process.argv.slice(2), TEN = ids.length ? ids : ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions', '65-sequences', '65-loops', '65-functions', '65-types']
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 400)))
p.setDefaultNavigationTimeout(180000)
const go = async n => { for (let left = n; left > 0; left -= 15) { await p.evaluate(k => { const w = window.game.world; w.every = k; w.drawn = 1; for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(15, left)); await p.waitForTimeout(3) } }
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=${TEN[0]}&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 120000 }); await go(60)
  await p.evaluate(() => { const st = document.createElement('style'); st.textContent = 'body *{visibility:hidden!important} canvas{visibility:visible!important}'; document.head.append(st); window.LIT = true; const w = window.game.world, c = w.camera, base = Object.getPrototypeOf(c).updateProjectionMatrix; c.updateProjectionMatrix = function () { const L = window.LENS; if (L) { const f = w.island.strip.frame(L.s), a = L.who.at; this.position.set(a.x - f.tz * L.d + f.tx * L.side, a.y + L.up, a.z + f.tx * L.d + f.tz * L.side); this.lookAt(a.x, a.y + L.aim, a.z); this.fov = L.fov ?? 32; this.updateMatrixWorld() } return base.call(this) } })
  for (const id of TEN) {
    const told = await p.evaluate(id => { const w = window.game.world, i = w.island.lots.findIndex(q => q.id === id), l = w.lot(i), flip = w.island.lots[i].flip; window.LENS = null; if (window.LIT) { w.light(i, 2); w.settle() } const door = l.s + 3.45 * flip; w.put(door + 1.35); return [i, flip, +l.s.toFixed(1)] }, id); await go(110)
    const who = await p.evaluate(([i]) => { const w = window.game.world, o = w.places[i]?.owner; if (!o) return null; window.LENS = { who: o, s: o.along ?? w.lot(i).s, d: 3.1 * (o.tall ?? 1.3) / 1.3, up: (o.tall ?? 1.3) * 0.72, aim: (o.tall ?? 1.3) * 0.5, side: 0 }; return { tall: o.tall, pose: o.pose, at: [o.at.x, o.at.y, o.at.z].map(v => +v.toFixed(2)) } }, told)
    console.log(id, JSON.stringify(told), JSON.stringify(who)); if (!who) continue
    await go(2); await p.screenshot({ path: `ow/${pre}-${id}-all.jpg`, type: 'jpeg', quality: 88 })
    await p.evaluate(() => { const L = window.LENS, t = L.who.tall ?? 1.3; L.d = 1.45; L.up = t * 0.87 + 0.04; L.aim = t * 0.84 }); await go(2); await p.screenshot({ path: `ow/${pre}-${id}-face.jpg`, type: 'jpeg', quality: 88 })
  }
} finally { await b.close() }
