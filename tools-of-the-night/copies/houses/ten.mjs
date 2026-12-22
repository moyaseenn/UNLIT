// From opening the file over the title and Play along the first ten houses: every picture's time, on a processor so many times slower.
//   node .cache/ten.mjs <file.html or address> [times slower] [seconds at the title] [w h]
import { chromium } from 'playwright'
import { basename } from 'node:path'
const [file, slow = '4', wait = '8', W = '1366', H = '768'] = process.argv.slice(2), url = /^http/.test(file) ? file : `file://${file}`
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), x = await b.newContext({ viewport: { width: +W, height: +H } })
let p = await x.newPage(); p.setDefaultTimeout(400000); const err = q => q.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 300))); err(p)
// somebody who has seen the opening and stands at the first house
await p.goto(url); await p.waitForFunction(() => window.game?.titling && game.world?.places?.filter(q => q).length > 5)
await p.evaluate(() => { game.book.see('opening'); game.book.see('name'); game.titling = false; const w = game.world, i = w.island.lots.findIndex(l => l.id === '65-strings'); w.put(w.lot(i).s - 4); game.note() }); await p.waitForTimeout(2500); await p.close()
p = await x.newPage(); p.setDefaultTimeout(600000); err(p); const c = await x.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +slow })
await p.addInitScript(() => { window.pics = []; let last = performance.now(); const f = () => { const t = performance.now(), g = window.game, w = g?.world; pics.push([t, t - last, w?.ink?.level ?? -1, w?.places?.reduce((n, q) => n + !!q, 0) ?? 0, w?.body ? +w.body.x.toFixed(1) : 0]); last = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })
const t0 = Date.now(); await p.goto(url); await p.waitForFunction(() => window.game?.titling && game.world?.places?.filter(q => q).length > 5)
console.log(`\n${basename(file)}, ${slow} times slower, ${W} x ${H}: the title stands after ${((Date.now() - t0) / 1000).toFixed(1)} s`)
const say = async (name, from = 0) => {
  const l = (await p.evaluate(() => pics.splice(0))).slice(from); if (l.length < 3) return console.log(name, 'too short'); const d = l.map(q => q[1]).sort((a, b) => a - b), q = k => d[Math.min(d.length - 1, Math.floor(d.length * k))].toFixed(0), sec = (l.at(-1)[0] - l[0][0]) / 1000
  console.log(`  ${name.padEnd(22)} ${(l.length / sec).toFixed(0).padStart(3)} a second for ${sec.toFixed(0)} s, half under ${q(.5)}, 1 of 10 over ${q(.9)}, 1 of 100 over ${q(.99)}, longest ${q(1)}, over 50 ms: ${d.filter(v => v > 50).length} of ${d.length}. Level ${[...new Set(l.map(q => q[2]))].join('>')}, places ${l[0][3]} to ${l.at(-1)[3]}, metre ${l[0][4]} to ${l.at(-1)[4]}`)
  const bad = l.filter(q => q[1] > 50).sort((a, b) => b[1] - a[1]).slice(0, 8); if (bad.length) console.log('      ' + bad.map(q => `${q[1].toFixed(0)} ms at ${((q[0] - l[0][0]) / 1000).toFixed(1)} s (metre ${q[4]}, ${q[3]} places, level ${q[2]})`).join(', '))
}
await say('while it opens'); await p.waitForTimeout(+wait * 1000); await say('the title', 3)
await p.keyboard.press('Enter'); await p.waitForFunction(() => !game.titling && !game.scene && game.input.free !== false); await p.waitForTimeout(1500); await say('from Play to the street')
const ends = await p.evaluate(() => { const w = game.world, l = w.island.lots; return ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions', '65-sequences', '65-loops', '65-functions', '65-types'].map(id => [id, w.lot(l.findIndex(q => q.id === id)).s]) })
await p.keyboard.down('ArrowRight')
for (const [id, s] of ends) {
  let last = -1, still = 0; for (let k = 0; k < 600; k++) { const at = await p.evaluate(() => game.world.body.x); if (at > s + 2) break; if (at - last < .15) still++; else still = 0; last = at; if (still === 6) await p.keyboard.press('Space'); if (still > 14) { await p.evaluate(m => game.world.put(game.world.body.x + m), 2); console.log(`      (something stands in the way at metre ${at.toFixed(1)}, put 2 m further)`); still = 0 } await p.waitForTimeout(150) }
  await say('to ' + id)
}
await p.keyboard.up('ArrowRight'); await p.waitForTimeout(4000); await say('stands there'); await b.close()
