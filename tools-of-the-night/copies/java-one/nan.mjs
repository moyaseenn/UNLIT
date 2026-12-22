// When does an owner's body break? node .cache/nan.mjs 66-indices
import { chromium } from 'playwright'
const id = process.argv[2] ?? '66-indices'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('console', m => m.text().startsWith('NAN') && console.log(m.text()))
await p.addInitScript(() => {
  let done = false, old = null
  const bad = x => typeof x === 'number' && !Number.isFinite(x)
  const loop = () => {
    requestAnimationFrame(loop)
    const g = window.game, w = g?.world; if (!w?.places || done) return
    for (const pl of w.places) for (const f of [pl?.owner].filter(Boolean)) {
      const me = f.self?.person; if (!me) continue
      const flat = me.bones.flat()
      if (flat.some(bad)) {
        done = true
        const out = { lot: pl.i, pose: f.pose, yaw: f.yaw, at: f.at && [f.at.x, f.at.y, f.at.z], bones: me.bones.map((m, i) => (m.some(bad) ? i : -1)).filter(i => i >= 0) }
        for (const k of ['round', 'bend', 'over', 'twist', 'low', 'gaze', 'nod', 'tilt']) out[k] = [me[k].x, me[k].v]
        for (const k of Object.keys(f)) { const v = f[k]; if (bad(v)) out['folk.' + k] = String(v); if ((Array.isArray(v) || v instanceof Float32Array || v instanceof Float64Array) && [...v].some(bad)) out['folk.' + k] = [...v].map(String).join(',').slice(0, 300) }
        for (const k of Object.keys(me)) { const v = me[k]; if (bad(v)) out['person.' + k] = String(v); if (Array.isArray(v) && v.flat(3).some(bad)) out['person.' + k] = 'NaN inside' }
        console.log('NAN ' + JSON.stringify(out) + ' | before: ' + old)
      }
      if (pl.i === (w.near ?? -1) || f.pose !== 'idle') old = JSON.stringify({ lot: pl.i, pose: f.pose, twist: me.twist.x, gaze: me.gaze.x })
    }
  }
  loop()
})
await p.goto(`http://127.0.0.1:4192/?at=${id}`)
await p.waitForFunction(() => window.ready && window.game?.world?.places, null, { timeout: 90000 })
await p.waitForTimeout(2500)
await p.evaluate(h => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === h), l = w.lot(i), f = w.island.lots[i].flip; w.put(l.s + 3.45 * f, l.y) }, id)
for (let k = 0; k < 24; k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(700) }
await p.screenshot({ path: '.cache/deep/nan.jpg', type: 'jpeg', quality: 80 })
await b.close()
