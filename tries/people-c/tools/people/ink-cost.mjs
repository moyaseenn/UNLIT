// What the ink costs: twenty bodies in one picture, each way, on this Mac's graphics chip and once more with no graphics chip at all.
import { chromium } from 'playwright'
const run = async (name, args, frames) => {
  const b = await chromium.launch({ args }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); console.log('\n' + name)
  try {
    await p.goto('http://127.0.0.1:4172/dev/ink.html'); await p.waitForFunction('window.ready', null, { timeout: 180000 })
    console.log(await p.evaluate(() => { const g = window.gl.getContext(), d = g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown' }))
    for (const [n, tall, shape] of [[0, 6, 'light'], [20, 6, 'light'], [20, 3.2, 'light'], [20, 6, 'far']]) for (const way of n ? [0, 1, 2, 3] : [0]) {
      const r = await p.evaluate(({ n, tall, way, frames, shape }) => {
        const row = Array.from({ length: n }, (_, i) => ({ x: (i % 10 - 4.5) * tall * 0.17, z: i < 10 ? -0.8 : 0.5, beat: i * 0.7, color: i % 4 })), tris = window.set([{ shape, way, rect: [0, 0, 1280, 720], row, tall }], 1280, 720), g = window.gl.getContext(), one = new Uint8Array(4)
        window.swing.row = 4; const wait = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, one); for (let i = 0; i < 4; i++) window.step(1 / 60); wait()
        const all = []; for (let i = 0; i < frames; i++) { const t = performance.now(); window.step(1 / 60); wait(); all.push(performance.now() - t) } all.sort((a, b) => a - b)
        return { tris: tris[0] ?? 0, mid: all[all.length >> 1], slow: all[Math.floor(all.length * 0.95)] }
      }, { n, tall, way, frames, shape })
      console.log(`${String(n).padStart(2)} bodies of ${r.tris} triangles, ${tall === 6 ? '215' : '400'} dots tall, ${['today', 'computed', 'skin', 'drawn'][way].padEnd(8)}: ${r.mid.toFixed(2)} ms, slowest of twenty ${r.slow.toFixed(2)} ms`)
    }
    // the part the processor does: turning the bones and holding the light for twenty bodies
    console.log('bones and held light for twenty bodies: ' + await p.evaluate(() => { const v = window.views()[0], t = performance.now(); for (let i = 0; i < 100; i++) window.think(1 / 60); return ((performance.now() - t) / 100).toFixed(3) + ' ms for ' + v.actors.length + ' bodies' }))
  } finally { await b.close() }
}
await run('GRAPHICS CHIP', ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'], 200)
await run('NO GRAPHICS CHIP (the processor paints)', ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], 12)
