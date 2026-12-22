// life.mjs plan.json : pictures from dev/life.html of my live copy. plan: { page, size, shots: [{ out, t, lit?, words?, view?: {eye, look, fov} }], sheet?: { who, out } }
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'; import { execSync } from 'node:child_process'
const plan = JSON.parse(readFileSync(process.argv[2], 'utf8')), [w, h] = plan.size ?? [900, 600], b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h } })
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 700))); p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)) })
try {
  await p.goto(`http://127.0.0.1:4194/dev/life.html?hold&${plan.page ?? ''}`); await p.waitForFunction(() => window.ready, null, { timeout: 25000 }); console.log('triangles', await p.evaluate(() => window.tris))
  for (const s of plan.shots ?? []) { const png = await p.evaluate(s => { if (s.js) new Function(s.js)(); if (s.view) { Object.assign(window.view, s.view); if (s.view.fov) { window.camera.fov = s.view.fov; window.camera.updateProjectionMatrix() } } if (s.live) window.live(s.live, new Function('t', 'return ' + s.now), s); else window.draw(s.t ?? 0, s); return window.ink.gl.domElement.toDataURL('image/png').slice(22) }, s); writeFileSync(s.out, Buffer.from(png, 'base64')) }
  for (const s of plan.sheets ?? []) { writeFileSync(s.out + '.png', Buffer.from(await p.evaluate(w => window.sheet(w), s.who), 'base64')); execSync(`magick ${s.out}.png -quality 90 -define webp:method=6 ${s.out}`) }
} finally { await b.close() }
