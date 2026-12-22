// Who jumps from one picture to the next: walks the player down the street and watches every hand, foot, head and hem of everybody, 30 pictures a second.
//   node jumps.mjs <building to start at> <seconds> [metres a second a hand may have, 5]    env URL
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [at, sec = '20', most = '5'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 400, height: 260 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go${at === '-' ? '' : '&at=' + at}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 }); await page.evaluate(() => { game.world.go({ k: 'walk' }, 0.001); for (let i = 0; i < 20; i++) tick(1 / 30) })
await page.keyboard.down('ArrowRight')
const r = await page.evaluate(([sec, most]) => {
  const w = game.world, was = new Map(), found = new Map(), seen = new Set(), s0 = w.body.x; let frames = 0
  const spots = f => { const q = f.self.person, fr = q.frame, B = q.bones, p = (b, v) => { const m = B[b]; return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3] - f.at.x, m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7] - f.at.y, m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11] - f.at.z] }, z = fr.shoulder[1], o = { head: p(4, [0, fr.neck + 0.15, 0]), chest: p(2, [0, fr.neck - 0.1, 0]) }; for (const s of [0, 1]) { const d = s ? -1 : 1; o['hand' + s] = p(19 + s, [0, fr.wrist - 0.06, z * d]); o['elbow' + s] = p(15 + s, [0, fr.elbow, z * d]); o['foot' + s] = p(11 + s, [0.05, 0.03, fr.hip[1] * d]); o['knee' + s] = p(7 + s, [0, fr.knee, fr.hip[1] * d]) } for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; o['hem' + k] = p(33 + k, [Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3]) } return o }
  const limit = { hand: most, elbow: most, head: 2.5, chest: 2, foot: 4, knee: 3.5, hem: 4.5 }
  for (let i = 0; i < sec * 30; i++) {
    tick(1 / 30); frames++
    for (const f of w.folk) { if (!f.self || !f.mesh.visible) continue; seen.add(f.seed); const now = spots(f), old = was.get(f); was.set(f, { now, pose: f.pose, i }); if (!old || old.i !== i - 1) continue
      for (const k in now) { const v = Math.hypot(now[k][0] - old.now[k][0], now[k][1] - old.now[k][1], now[k][2] - old.now[k][2]) * 30, kind = k.replace(/\d+/, ''); if (!(v < limit[kind])) { const id = f.seed + ' ' + kind, o = found.get(id); if (!o || !(v <= o.v)) found.set(id, { v, n: (o?.n ?? 0) + 1, what: `${k} ${v.toFixed(1)} m/s at ${(i / 30).toFixed(1)} s, ${old.pose} -> ${f.pose}, walks ${f.pace.toFixed(2)}` }); else o.n++ } } }
  }
  return { walked: w.body.x - s0, seen: seen.size, list: [...found].sort((a, b) => b[1].v - a[1].v).map(([id, o]) => `${id}: ${o.n} times, worst ${o.what}`) }
}, [+sec, +most])
console.log(`${r.seen} people, the player walked ${r.walked.toFixed(1)} m`); console.log(r.list.slice(0, 60).join('\n')); await b.close()
