// Two packed games against each other, spot after spot in one browser.  node .cache/speed2.mjs <a.html,b.html> <spot,spot> [w h dpr]   SLOW=1,4
// Standing, then running for six seconds: pictures a second, the usual picture, the slowest of a hundred, the slowest of all, what the card is given.
import { chromium } from 'playwright'
import { basename } from 'node:path'
const [files, spots, w = '1366', h = '768', dpr = '1'] = process.argv.slice(2), slow = (process.env.SLOW ?? '1').split(',').map(Number), t00 = Date.now()
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'] })
for (const id of spots.split(',')) for (const file of files.split(',')) {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
  await p.goto(`file://${file}?at=${id}&go&full`); await p.waitForFunction('window.game && game.world && game.world.places.some(x => x)', null, { timeout: 120000 }); await p.waitForTimeout(5000)
  const c = await p.context().newCDPSession(p)
  const run = async (name, s) => {
    const r = await p.evaluate(s => new Promise(done => { const t0 = performance.now(), T = [t0]; const f = () => { const t = performance.now(); T.push(t); if (t - t0 < s * 1000) requestAnimationFrame(f); else { const d = T.slice(1).map((x, i) => x - T[i]).sort((a, b) => a - b), at = q => +d[Math.min(d.length - 1, Math.floor(d.length * q))].toFixed(1); done({ fps: Math.round((T.length - 1) / ((t - t0) / 1000)), usual: at(.5), of100: at(.99), worst: at(1), over50: d.filter(x => x > 50).length }) } }; requestAnimationFrame(f) }), s)
    const i = await p.evaluate(() => { const q = game.world.ink, info = q.renderer?.info ?? q.gl?.info ?? q.gpu?.info; return { level: q.level, built: game.world.places.filter(x => x).length, x: Math.round(game.world.body.x), tri: info?.render?.triangles, calls: info?.render?.calls } })
    console.log(id.padEnd(13), basename(file, '.html').padEnd(7), name.padEnd(12), JSON.stringify({ ...r, ...i }), Math.round((Date.now() - t00) / 1000) + ' s')
  }
  for (const k of slow) {
    await c.send('Emulation.setCPUThrottlingRate', { rate: k })
    await run('stands x' + k, 3); await p.keyboard.down(k === slow[0] ? 'ArrowRight' : 'ArrowLeft'); await run('runs x' + k, 5); await p.keyboard.up(k === slow[0] ? 'ArrowRight' : 'ArrowLeft')
  }
  await p.close()
}
await b.close()
