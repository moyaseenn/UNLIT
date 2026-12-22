// node .cache/real/cost.mjs "<levels>"   what the sea and the boats cost: the same picture with and without them, one after the other, in the street and from the harbour (where the sea fills half the picture)
import { sheets } from './sheets.mjs'
import { chromium } from 'playwright'
const [levels = '0 1 3'] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const q of levels.split(' ')) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('error', e.message))
  await sheets(p); await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4192}/dev/world.html?hold&island=saltwick&lit=all&s=30&paint&q=${q}`, { timeout: 180000, waitUntil: "domcontentloaded" }); await p.waitForFunction(() => window.ready, null, { timeout: 240000 }); await p.waitForTimeout(600)
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 })
  for (const view of ['street', 'harbour']) {
    const r = await p.evaluate(async view => {
      const g = window.world, k = g.ink, gl = k.gl.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), px = new Uint8Array(4), st = g.island.strip, wall = g.island.shore[0], edge = st.radiusAt(0) - wall, render = k.render.bind(k)
      const at = (s, o, y) => { const f = st.frame(s), r = -edge - o; return [f.x + f.tz * r, y, f.z - f.tx * r] }
      if (view === 'harbour') k.render = (sc, cam, town, s, t) => { cam.position.set(...at(47, 42, 8.5)); cam.up.set(0, 1, 0); cam.lookAt(...at(62, 3, 1.4)); cam.updateMatrixWorld(); render(sc, cam, town, 62, t) }
      const out = { on: { chip: [], code: [] }, off: { chip: [], code: [] } }, boats = g.boats
      for (let i = 0; i < 80; i++) {
        const on = i % 2 === 0; g.sea.visible = on; g.boats = on ? boats : null; if (boats && view === 'harbour') boats.sees = () => true
        const query = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, query); const t = performance.now(); g.update(1 / 60, window.keys); const code = performance.now() - t; gl.endQuery(ext.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
        while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) await new Promise(r => setTimeout(r, 0))
        const o = on ? out.on : out.off; o.code.push(code); o.chip.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6)
      }
      g.sea.visible = true; g.boats = boats; k.render = render; const mid = l => l.sort((a, b) => a - b)[l.length >> 1].toFixed(2)
      return `chip ${mid(out.on.chip)} with, ${mid(out.off.chip)} without; code ${mid(out.on.code)} with, ${mid(out.off.code)} without (6x slower)`
    }, view).catch(e => String(e).slice(0, 300))
    console.log('level', q, view, r)
  }
  await p.close()
}
await b.close()
