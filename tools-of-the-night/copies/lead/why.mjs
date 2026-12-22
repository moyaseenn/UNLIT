import { chromium } from 'playwright'
const url = process.argv[2], b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('console', m => { if (m.type() !== 'log' && m.type() !== 'debug') console.log('  says', m.text().slice(0, 200)) })
await p.goto(url); await p.waitForFunction('window.ready', null, { timeout: 30000 })
const read = () => {
  const w = game.world, k = w.ink, gl = k.gl, c = gl.domElement, t = document.createElement('canvas'); t.width = 32; t.height = 18
  const x = t.getContext('2d'); x.drawImage(c, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data, s = new Set()
  for (let i = 0; i < d.length; i += 4) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2])
  const bad = {}
  for (const [n, u] of Object.entries(k.shared ?? {})) { const v = u.value, a = typeof v === 'number' ? [v] : v && v.toArray ? v.toArray() : Array.isArray(v) ? v.flatMap(q => q && q.toArray ? q.toArray() : typeof q === 'number' ? [q] : []) : []; if (a.some(q => !Number.isFinite(q))) bad[n] = a.slice(0, 4).map(String) }
  const g = gl.getContext()
  return { colours: s.size, first: [...s][0], level: k.level, w: c.width, h: c.height, css: [c.clientWidth, c.clientHeight, getComputedStyle(c).opacity, getComputedStyle(c).visibility], drawn: w.drawn, lost: g.isContextLost(), error: g.getError(), bad, cam: w.camera.position.toArray().map(q => +q.toFixed(1)), clock: +w.clock.toFixed(2), veil: [...document.body.children].map(e => e.id || e.className).join(' ').slice(0, 200) }
}
for (let i = 0; i < 6; i++) { await p.waitForTimeout(700); console.log(JSON.stringify(await p.evaluate(read))) }
// one picture drawn by hand, read at once, with each level
console.log(JSON.stringify(await p.evaluate(() => { const w = game.world, k = w.ink, gl = k.gl.getContext(), out = []; for (let l = 0; l < 6; l++) { k.setLevel(l); k.render(w.scene, w.camera, w.town, w.walk.s, w.clock); const px = new Uint8Array(4), s = new Set(); for (let i = 1; i < 12; i++) for (let j = 1; j < 8; j++) { gl.readPixels(Math.floor(gl.drawingBufferWidth * i / 12), Math.floor(gl.drawingBufferHeight * j / 8), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); s.add(px.join()) } out.push([l, s.size, gl.getError()]) } return out })))
await b.close()
