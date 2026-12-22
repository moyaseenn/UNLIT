// Is the face the brightest thing on everybody at night? Measures the mean brightness of skin and of clothes for each person of an island's street, where they stand.
//   node bright.mjs <house to start at> <from lot> <to lot> [out.png]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [at = '65-first', from = '0', to = '8', out = ''] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 300, height: 420 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${at}`, { timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 }); await page.addStyleTag({ content: 'body>*:not(canvas){visibility:hidden}canvas{visibility:visible!important}' })
const seen = new Set(), rows = []
for (let i = +from; i <= +to; i++) {
  const list = await page.evaluate(i => { const w = game.world; w.put(w.lot(i).s - 60); for (let k = 0; k < 3; k++) tick(1 / 30); w.put(w.lot(i).s); for (let k = 0; k < 30; k++) tick(1 / 30); w.put(w.lot(i).s + 14); for (let k = 0; k < 30; k++) tick(1 / 30); return w.folk.map((f, n) => [n, f.seed, Math.hypot(f.at.x - w.lot(i).x, f.at.z - w.lot(i).z)]).filter(x => x[2] < 6) }, i)
  for (const [n, seed] of list) {
    if (seen.has(seed)) continue; seen.add(seed)
    const got = await page.evaluate(async n => {
      const w = game.world, f = w.folk[n], v = (x, y, z) => { const q = w.now.eye.clone(); q.set(x, y, z); return q }, a = Math.atan2(w.camera.position.x - f.at.x, w.camera.position.z - f.at.z), h = f.tall * 0.55, far = f.tall * 1.9
      w.go({ k: 'still', pose: { eye: v(f.at.x + Math.sin(a) * far, f.at.y + h + 0.1, f.at.z + Math.cos(a) * far), look: v(f.at.x, f.at.y + h, f.at.z), fov: 36 } }, 0.001); for (let k = 0; k < 5; k++) tick(1 / 30)
      const gl = w.ink.gl, c = gl.getContext(), W = c.drawingBufferWidth, H = c.drawingBufferHeight, shot = () => { tick(0.0001); const d = new Uint8Array(W * H * 4); c.readPixels(0, 0, W, H, c.RGBA, c.UNSIGNED_BYTE, d); return d }
      const all = shot(), own = f.self?.mesh, body = f.mesh; own.visible = false; const noHead = shot(); own.visible = true; const kids = f.mesh.material; body.material = body.material; const lum = (d, k) => 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]
      body.visible = false; const none = shot(); body.visible = true
      let face = [], cloth = []; for (let k = 0; k < all.length; k += 4) { const dH = Math.abs(all[k] - noHead[k]) + Math.abs(all[k + 1] - noHead[k + 1]) + Math.abs(all[k + 2] - noHead[k + 2]), dB = Math.abs(noHead[k] - none[k]) + Math.abs(noHead[k + 1] - none[k + 1]) + Math.abs(noHead[k + 2] - none[k + 2]); const y = lum(all, k); if (dH > 18 && y > 14) face.push(y); else if (dB > 18 && y > 14) cloth.push(y) }
      const top = (l, q) => { l.sort((x, y) => x - y); return Math.round(l[Math.floor(l.length * q)] ?? 0) }; w.go({ k: 'walk' }, 0.001); return { face: top(face, 0.5), faceTop: top(face, 0.85), cloth: top(cloth, 0.5), clothTop: top(cloth, 0.85), n: [face.length, cloth.length] }
    }, n)
    rows.push([seed, got.face, got.faceTop, got.cloth, got.clothTop])
  }
}
console.log('seed: face (middle, bright part) | clothes (middle, bright part)'); for (const r of rows) console.log(`${r[0]}: ${r[1]} ${r[2]} | ${r[3]} ${r[4]} ${r[2] < r[4] ? '  <- clothes are brighter' : ''}`); await b.close()
