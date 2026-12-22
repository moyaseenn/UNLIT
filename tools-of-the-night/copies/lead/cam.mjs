// The lead's own measurement of the camera, without the maker's tool: node cam.mjs <file or url> <out prefix>
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 120000 })
const go = async (n, label, shots = 0) => p.evaluate(async ([n, label]) => {
  const w = game.world, rows = (window.rows ??= [])
  for (let i = 0; i < n; i++) { window.tick(1 / 60); const c = w.camera, k = w.kid.group.position, f = w.project([k.x, k.y, k.z]), h = w.project([k.x, k.y + 1.25, k.z]), d = c.getWorldDirection(new (c.position.constructor)()); rows.push([label, c.position.x, c.position.y, c.position.z, d.x, d.y, d.z, c.fov, f.x / innerWidth, h.y / innerHeight, f.y / innerHeight, w.body.x, w.body.y, w.shot.k]); if (i % 20 === 19) await new Promise(r => setTimeout(r, 2)) }
}, [n, label])
const R = 'ArrowRight', L = 'ArrowLeft', down = k => p.keyboard.down(k), up = k => p.keyboard.up(k)
await go(120, 'still')
await down(R); await go(150, 'run right'); await up(R); await go(50, 'stop')
await down(L); await go(60, 'run left'); await up(L); await go(40, 'stop')
for (let i = 0; i < 8; i++) { const k = i % 2 ? L : R; await down(k); await go(13, 'to and fro'); await up(k) }
await go(60, 'stop')
await down('Space'); await go(18, 'jump on the spot'); await up('Space'); await go(60, 'jump on the spot')
await down(R); for (let i = 0; i < 4; i++) { await down('Space'); await go(16, 'run and jump'); await up('Space'); await go(30, 'run and jump') } await up(R); await go(60, 'stop')
await p.screenshot({ path: `${out}-street.png` })
// off a high roof
const roof = await p.evaluate(() => { const w = game.world; let best = null; for (let i = 0; i < 6; i++) for (const l of (w.ledgeSets[i] ?? [])) { const h = l.y - w.island.strip.ground(l.x1 + 1); if (!l.bounce && h > 6 && h < 16 && (!best || h > best.h)) best = { h, x0: l.x0, x1: l.x1, y: l.y } } if (best) w.put(Math.max(best.x0 + 0.2, best.x1 - 2), best.y); return best && best.h })
console.log('roof', roof)
await go(90, 'on the roof'); await down(R); await go(60, 'fall'); await up(R); await go(120, 'fall'); await p.screenshot({ path: `${out}-fell.png` })
// into a program and out of it again
const at = await p.evaluate(() => { const w = game.world, i = w.island.lots.findIndex(l => l.id === '65-names'), o = w.places[i]?.owner; w.put((o ? o.along : w.lot(i).s) - 4); return i })
await go(120, 'at the house'); await down(R); await go(38, 'walks to the owner'); await up(R); await go(60, 'at the owner')
await p.keyboard.press('Enter'); for (let i = 0; i < 200 && !(await p.evaluate("game.world.shot.k==='stage'")); i++) await p.waitForTimeout(50)
await go(150, 'into the program'); await p.screenshot({ path: `${out}-in.png` }); await p.keyboard.press('Escape'); await go(150, 'out of the program'); await p.screenshot({ path: `${out}-out.png` })
const rows = await p.evaluate('rows'); await b.close(); writeFileSync(`${out}.json`, JSON.stringify(rows))
const by = {}; for (let i = 3; i < rows.length; i++) {
  const lab = rows[i][0], v = j => [1, 2, 3].map(c => (rows[j][c] - rows[j - 1][c]) * 60), a = [0, 1, 2].map(c => (v(i)[c] - v(i - 1)[c]) * 60), a0 = [0, 1, 2].map(c => (v(i - 1)[c] - v(i - 2)[c]) * 60), len = q => Math.hypot(...q)
  const dot = Math.min(1, [4, 5, 6].reduce((s, c) => s + rows[i][c] * rows[i - 1][c], 0)), turn = Math.acos(dot) * 180 / Math.PI * 60
  const m = (by[lab] ??= { pictures: 0, fast: 0, hard: 0, jerk: 0, turn: 0, xmin: 1, xmax: 0, top: 1, bottom: 0, out: 0 })
  m.pictures++; m.fast = Math.max(m.fast, len(v(i))); m.hard = Math.max(m.hard, len(a)); m.jerk = Math.max(m.jerk, len(a.map((q, c) => (q - a0[c]) * 60))); m.turn = Math.max(m.turn, turn); m.xmin = Math.min(m.xmin, rows[i][8]); m.xmax = Math.max(m.xmax, rows[i][8]); m.top = Math.min(m.top, rows[i][9]); m.bottom = Math.max(m.bottom, rows[i][10])
  if (rows[i][8] < 0 || rows[i][8] > 1 || rows[i][9] < 0 || rows[i][10] > 1) m.out++
}
for (const [k, m] of Object.entries(by)) console.log(k.padEnd(20), `pictures ${m.pictures}  fastest ${m.fast.toFixed(1)} m/s  hardest ${m.hard.toFixed(0)} m/s2  jerk ${m.jerk.toFixed(0)}  turns ${m.turn.toFixed(0)} deg/s  she is at ${m.xmin.toFixed(2)} to ${m.xmax.toFixed(2)} across, ${m.top.toFixed(2)} to ${m.bottom.toFixed(2)} down, out of the picture ${m.out}`)
