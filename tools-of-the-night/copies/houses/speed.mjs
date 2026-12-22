// How fast the packed game is at the same spots.  node .cache/speed.mjs <file.html> <spot,spot,...> [w h dpr]
// Standing and running: pictures a second, the usual and the slowest picture. Nothing holds it back to 60, so one sees what is left on a weaker computer.
import { chromium } from 'playwright'
const [file, spots, w = '1366', h = '768', dpr = '1'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'] })
for (const id of spots.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
  await p.goto(`${file.startsWith('http') ? file : 'file://' + file}?at=${id}&go&full`); await p.waitForFunction('window.game && game.world && game.world.places.some(x => x)', null, { timeout: 120000 }); await p.waitForTimeout(7000)
  const run = async (name, s) => {
    const r = await p.evaluate(s => new Promise(done => { const t0 = performance.now(), T = [t0]; const f = () => { const t = performance.now(); T.push(t); if (t - t0 < s * 1000) requestAnimationFrame(f); else { const d = T.slice(1).map((x, i) => x - T[i]).sort((a, b) => a - b); done({ fps: Math.round((T.length - 1) / ((t - t0) / 1000)), mid: +d[d.length >> 1].toFixed(1), slow: +d[Math.floor(d.length * 0.98)].toFixed(1), worst: +d[d.length - 1].toFixed(0) }) } }; requestAnimationFrame(f) }), s)
    const i = await p.evaluate(() => { const q = game.world.ink; return { level: q.level, built: game.world.places.filter(x => x).length, x: Math.round(game.world.body.x) } }); console.log(id.padEnd(14), name.padEnd(6), JSON.stringify({ ...r, ...i }))
  }
  await run('stands', 4); await p.keyboard.down('ArrowRight'); await run('runs', 6); await p.keyboard.up('ArrowRight'); await p.close()
}
await b.close()
