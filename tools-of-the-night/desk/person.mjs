// person.mjs plan.json : the bench for bodies. { size, page?, shots: [{ live, now: "(t,i)=>({at,yaw})", view?, out? }] }
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const plan = JSON.parse(readFileSync(process.argv[2], 'utf8')), [w, h] = plan.size ?? [1400, 520]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h } })
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 900))); p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 700)) })
try { await p.goto(`http://127.0.0.1:4194/dev/person.html?${plan.page ?? ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 25000 }); await p.waitForTimeout(400); console.log('tris', await p.evaluate(() => window.tris.join(' ')))
  for (const s of plan.shots) { const r = await p.evaluate(s => { if (s.view) Object.assign(window.view, s.view); window.live(s.live, new Function('return ' + (s.now ?? window.NOW))()); if (s.now) window.NOW = s.now; return s.js ? new Function(s.js)() : undefined }, s); if (r !== undefined) console.log(JSON.stringify(r)); if (s.out) { await p.evaluate(() => new Promise(r => requestAnimationFrame(r))); await p.evaluate(() => window.live(1 / 60, new Function('return ' + window.NOW)())); await p.screenshot({ path: s.out }) } }
} finally { await b.close() }
