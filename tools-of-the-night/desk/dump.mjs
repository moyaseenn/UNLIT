// dump.mjs out.json : every bone of both players over one scripted minute, so that rebuilding the code changes nothing
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', e => console.log(String(e.stack ?? e).slice(0, 600)))
const all = {}
try {
  for (const who of ['match', 'drop']) {
    await p.goto(`http://127.0.0.1:4194/dev/life.html?hold&who=${who}`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
    all[who] = await p.evaluate(() => {
      const pl = window.player, out = []; let v = 0, vy = 0, y = 0, dir = 1, t0 = null, n = 0, x = 0
      window.live(14, t => { t0 ??= t; const s = t - t0, dt = 1 / 60; const want = s < 1.5 ? 0 : s < 4 ? 1.1 : s < 6 ? 6.5 : s < 6.8 ? -6.5 : s < 7.6 ? 6.5 : s < 8.4 ? 0 : s < 9.5 ? 6.5 : 0; v += Math.max(-74 * dt, Math.min(62 * dt, want - v)); if (want) dir = Math.sign(want); if (Math.abs(s - 9) < dt / 2) vy = 11.9; if (y > 0 || vy > 0) { y += vy * dt; vy -= 30 * dt; if (y <= 0) { y = 0; vy = 0 } } if (n++ % 6 === 0) out.push(Array.from(pl.body.data).map(q => +q.toFixed(4))); return { v, vy, air: y > 0, dir, raise: s > 11 && s < 12 ? 1 : 0, y, room: s > 12.5 ? 0.5 : undefined } }, { draw: false }); return out
    })
  }
} finally { await b.close() }
const [, , file, old] = process.argv; writeFileSync(file, JSON.stringify(all)); if (old && existsSync(old)) { const was = JSON.parse(readFileSync(old, 'utf8')); for (const who of Object.keys(all)) { let worst = 0, at = ''; all[who].forEach((f, i) => f.forEach((q, j) => { const d = Math.abs(q - (was[who][i]?.[j] ?? 99)); if (d > worst) { worst = d; at = `picture ${i} bone ${Math.floor(j / 20)} number ${j % 20}` } })); console.log(who, 'pictures', all[who].length, 'biggest difference', worst.toFixed(4), at) } } else console.log('kept', Object.values(all).map(a => a.length))
