// close-ups of every gap between two houses with her on the wall: node walls.mjs <address|html> <name> [lit|dark]
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
const [where, name, how = 'lit'] = process.argv.slice(2), url = (/^http/.test(where) ? where : `file://${resolve(where)}`), out = `.cache/smooth/walls/${name}`; mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await browser.newPage({ viewport: { width: 1366, height: 768 } }); p.setDefaultTimeout(400_000); p.on('pageerror', e => console.log('error', e.message.slice(0, 200)))
await p.goto(`${url}?at=65-types&film`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.tick && window.game?.world?.island, null, { polling: 200 }); await p.waitForTimeout(1500)
const n = await p.evaluate(() => window.game.world.island.lots.findIndex(l => l.id === '65-types'))
for (let i = 0; i <= n + 1; i++) await p.evaluate(([i, how]) => { const w = window.game.world; w.every = 1e9; w.raiseLot(i); if (w.island.lots[i].kind === 'house') w.light(i, how === 'lit' ? 5 : 1, false) }, [i, how])
const only = process.argv[5]?.split(',').map(Number)
for (let i = 3; i < n; i++) {
  if (only && !only.includes(i)) continue
  const spots = await p.evaluate(i => { const w = window.game.world, a = w.lot(i), b = w.lot(i + 1), mid = (a.s1 + b.s0) / 2, base = Math.min(a.y, b.y); return w.ledgeSets[i].filter(l => !l.stone && l.x0 < mid && l.x1 > mid && l.y - base < 8).map(l => ({ id: l.id, y: l.y, up: l.y - base, x0: l.x0, x1: l.x1, mid, fill: w.island.lots[i].fill, lot: w.island.lots[i].id })) }, i)
  if (!spots.length) spots.push(...await p.evaluate(i => { const w = window.game.world, a = w.lot(i), b = w.lot(i + 1), mid = (a.s1 + b.s0) / 2; return [{ id: 'street', y: w.island.strip.ground(mid), up: 0, x0: mid, x1: mid, mid, fill: w.island.lots[i].fill, lot: w.island.lots[i].id }] }, i))
  for (const s of spots) for (const [k, x] of [['mid', s.mid], ['end', s.x1 + 0.1]]) {
    if (only && k === 'end') continue
    if (s.id === 'street' && k === 'end') continue
    const at = await p.evaluate(({ x, y }) => { const w = window.game.world; w.put(x, y + 0.02); w.body.face = 1; for (let i = 0; i < 100; i++) window.tick(1 / 60); w.drawn = 0; window.tick(1 / 60); const k = w.kid.group.position; return { p: w.project([k.x, k.y, k.z]), lane: w.lane, on: w.body.on?.id, y: w.body.y } }, { x, y: s.y })
    const cx = Math.max(330, Math.min(1036, at.p.x)), cy = Math.max(230, Math.min(538, at.p.y - 40)), f = `${out}/${String(i).padStart(2, '0')}-${s.fill}-${s.up.toFixed(1)}-${k}.jpg`
    await p.screenshot({ path: f, quality: 88, type: 'jpeg', clip: { x: cx - 330, y: cy - 230, width: 660, height: 460 } }); console.log(f, s.lot, JSON.stringify({ on: at.on, lane: +at.lane.toFixed(2), y: +at.y.toFixed(2) }))
  }
}
await browser.close()
