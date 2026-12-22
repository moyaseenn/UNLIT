// The name over a door in the real game, at every quality level.   node .cache/names-look.mjs <address or file://…> <out.png> <id,id,…> [levels]
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
const [url, out, ids = '65-names', lv = '5,3,2,1,0'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), pics = []
p.setDefaultTimeout(300000); p.on('pageerror', e => console.log('error:', (e.stack ?? e.message).slice(0, 400)))
for (const id of ids.split(',')) {
  await p.goto(`${url}?at=${id}&go&full`); await p.waitForFunction(() => window.game?.world?.island && game.world.places.filter(q => q).length > 3, null, { timeout: 300000 })
  const info = await p.evaluate(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), q = w.places[i]; w.put(l.s + 2.2 * (l.flip ?? 1)); const m = q?.letters?.mesh; if (!m) return 'no letters at all'; const P = m.geometry.getAttribute('position').array; let lo = 1e9, hi = -1e9; for (let k = 1; k < P.length; k += 3) { lo = Math.min(lo, P[k]); hi = Math.max(hi, P[k]) } return JSON.stringify({ corners: P.length / 3, lo, hi, words: q.notes.words.map(n => [n.text, n.mat, n.at.map(x => +x.toFixed(2)), n.size]), visible: m.visible, defines: m.material.defines }) }, id)
  console.log(id, info)
  for (const level of lv.split(',').map(Number)) {
    await p.evaluate(level => { const g = game; g.world.ink.setLevel(level); if (g.pace) g.pace.tick = () => {} }, level); await p.waitForTimeout(2500)
    const at = await p.evaluate(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), n = w.places[i].notes.words[0], V = w.camera.position.clone().set(...n.at).project(w.camera); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight, w.ink.level] }, id)
    const x = Math.max(0, Math.min(1366 - 420, at[0] - 210)), y = Math.max(0, Math.min(768 - 200, at[1] - 90)); pics.push(['data:image/png;base64,' + (await p.screenshot({ clip: { x, y, width: 420, height: 200 } })).toString('base64'), `${id} level ${at[2]}`])
  }
}
const c = lv.split(',').length; await p.setViewportSize({ width: Math.min(2100, c * 420), height: Math.ceil(pics.length / c) * 200 * Math.min(1, 2100 / (c * 420)) | 0 })
await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${c},1fr);font:12px sans-serif;color:#fff">${pics.map(([s, t]) => `<div style="position:relative"><img src="${s}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:2px;background:#000a">${t}</b></div>`).join('')}`)
await p.waitForTimeout(400); await p.screenshot({ path: out }); console.log(out); await b.close()
