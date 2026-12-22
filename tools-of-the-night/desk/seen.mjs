// Which chunks are drawn, and which of those really reach the picture.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const q of process.argv.slice(2)) {
  const p = await b.newPage({ viewport: { width: 756, height: 424 } })
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)))
  await p.goto(`http://127.0.0.1:4173/?${q}&manual=1&q=low`)
  await p.waitForFunction('window.ready', null, { timeout: 240000 })
  const rows = await p.evaluate(() => {
    const gl = stage.r.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight
    const snap = () => { stage.render(game.time); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px }
    const frame = stage.frame; stage.post.grain = 0
    const cull = stage.town.chunks, out = []
    stage.lampOn = false
    const base = (stage.frame = 0, snap())
    for (const c of cull) {
      if (!c.visible) continue
      // take it out of the picture only
      const m = c.material, keep = c.geometry.drawRange.count
      const r = stage.r.render.bind(stage.r)
      c.layers.set(5)
      stage.frame = 0
      const now = snap(); c.layers.set(0)
      let n = 0; for (let i = 0; i < now.length; i += 4) if (Math.abs(now[i] - base[i]) + Math.abs(now[i + 1] - base[i + 1]) + Math.abs(now[i + 2] - base[i + 2]) > 24) n++
      const s = c.geometry.boundingSphere, cp = stage.cam.position, v = s.center
      out.push([c.userData.zone, Math.round(c.geometry.index.count / 3000) + 'k', 'changed ' + n, 'side ' + ((v.x * cp.x + v.z * cp.z) / Math.hypot(v.x, v.z) / Math.hypot(cp.x, cp.z)).toFixed(2), 'y ' + v.y.toFixed(1)].join(' '))
    }
    return out
  })
  console.log(q); for (const r of rows) console.log('   ', r)
  await p.close()
}
await b.close()
