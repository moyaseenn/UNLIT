// What a picture costs: milliseconds a frame, timed to the last pixel, for two servers side by side.
//   node .cache/cost.mjs 4174 4176
import { chromium } from 'playwright'
const ports = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const cases = [['retina laptop, best (q3, dpr2)', 3, 2], ['plain screen, best (q5, dpr1)', 5, 1], ['middle (q2, dpr1)', 2, 1], ['low (q1, dpr1)', 1, 1], ['lowest (q0, dpr1)', 0, 1]]
const views = [['street lit', 'lit=all'], ['street dark', ''], ['half', 'lit=h0:1&solid=h0:0:HELLO&want=h0:1:NORTH']]
for (const [cn, q, dpr] of cases) for (const [vn, qs] of (q === 3 || q === 5 ? views : views.slice(0, 1))) {
  const pages = []
  for (const port of ports) {
    const p = await b.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: dpr })
    p.on('pageerror', e => console.log(port, 'page error:', e.message))
    await p.goto(`http://127.0.0.1:${port}/dev/world.html?at=h0&near=3&hold&q=${q}&ds=-1.2&${qs}`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
    pages.push(p)
  }
  const got = ports.map(() => [])
  for (let round = 0; round < 6; round++) for (let i = 0; i < pages.length; i++) {
    got[i].push(...await pages[i].evaluate(() => {
      const ink = world.ink, gl = ink.gl.getContext(), px = new Uint8Array(4), out = []
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      for (let k = 0; k < 14; k++) { const t = performance.now(); ink.render(world.scene, world.camera, world.town, 0, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.push(performance.now() - t) }
      return out.slice(2)
    }))
  }
  const st = await Promise.all(pages.map(p => p.evaluate(() => stats())))
  console.log(`${cn} | ${vn}: ` + ports.map((port, i) => { const s = got[i].sort((a, b) => a - b); return `${port}: min ${s[0].toFixed(2)} p25 ${s[Math.floor(s.length * .25)].toFixed(2)} med ${s[Math.floor(s.length / 2)].toFixed(2)} ms, ${st[i].calls} calls ${st[i].tris} tris` }).join('  |  '))
  for (const p of pages) await p.close()
}
await b.close()
