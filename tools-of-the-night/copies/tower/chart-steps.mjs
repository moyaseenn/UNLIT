import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('pageerror', e.message)); await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto('http://127.0.0.1:4183/?at=65-output&full'); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 120000 }); await p.waitForTimeout(1500)
console.log(await p.evaluate(async () => {
  const m = await import('/src/world/chart.ts'), ink = window.game.world.ink, t0 = performance.now(), t = new m.ChartTable(ink), out = ['new ' + (performance.now() - t0).toFixed(1)]; let i = 0
  for (;;) { const s = performance.now(), end = t.step(); out.push(`step ${i++} ${(performance.now() - s).toFixed(1)}`); await new Promise(r => setTimeout(r, 60)); if (end) break }
  const px = new Uint8Array(4), gl = ink.gl.getContext(), s = performance.now(); t.put('saltwick'); t.lit(() => 0.5); t.pick('cogwick', 0); const a = performance.now(); t.draw(0, innerWidth, innerHeight); const c = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const d = performance.now()
  t.draw(0.016, innerWidth, innerHeight); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const e = performance.now(); out.push(`first: prepare ${(a - s).toFixed(1)} draw ${(c - a).toFixed(1)} gpu ${(d - c).toFixed(1)}, second ${(e - d).toFixed(1)}`)
  const times = []; for (let k = 0; k < 40; k++) { const s = performance.now(); t.draw(0.016, innerWidth, innerHeight); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - s) } times.sort((a, b) => a - b); out.push(`each picture ${times[20].toFixed(1)} ms, level ${ink.level}`)
  const st = []; for (let k = 0; k < 40; k++) { const s = performance.now(); window.game.world.update(0.016, {}); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); st.push(performance.now() - s) } st.sort((a, b) => a - b); out.push(`the street ${st[20].toFixed(1)} ms`)
  return out.join('\n')
})); await b.close()
