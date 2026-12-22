// A laptop N times slower, from the first second on. Every long picture says which piece of work it spent its time on.
//   node .cache/slow.mjs <a.html,b.html or an address> <at> <times slower> <seconds standing> <seconds running> [w h]
import { chromium } from 'playwright'
import { basename } from 'node:path'
const [files, at = '65-names', slow = '4', stand = '20', run = '12', W = '1366', H = '768'] = process.argv.slice(2)
for (const file of files.split(',')) {
  const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +W, height: +H } }); p.setDefaultTimeout(400000); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 300)))
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +slow })
  const url = /^http/.test(file) ? file : `file://${file}`, t0 = Date.now()
  await p.goto(`${url}?at=${at}&go&full`); await p.waitForFunction('window.game && game.world && game.world.places.some(x => x)', null, { timeout: 400000 })
  console.log(`\n${basename(file)} at ${at}, ${slow} times slower: opens after ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  await p.evaluate(() => {
    const g = window.game, w = g.world, sum = {}; window.w = w; window.log = []; window.levels = []
    const wrap = (o, name, as = name) => { let q = o; while (q && !Object.prototype.hasOwnProperty.call(q, name)) q = Object.getPrototypeOf(q); if (!q) return console.log('no', as); const old = o[name]; o[name] = function (...a) { const t = performance.now(); try { return old.apply(this, a) } finally { sum[as] = (sum[as] ?? 0) + performance.now() - t } } }
    for (const n of ['raiseLot', 'person', 'settle', 'buildSome', 'update', 'gulls']) wrap(w, n)
    for (const n of ['wake', 'hang']) wrap(g, n)
    wrap(w.ink, 'render', 'ink.render'); wrap(w.ink, 'setLevel'); const set = w.ink.setLevel; w.ink.setLevel = function (n) { const was = this.level; const r = set.call(this, n); if (was !== this.level) levels.push([Math.round(performance.now()), was, this.level]); return r }
    wrap(w.ink.gl, 'render', 'gpu')
    let last = performance.now(); const f = () => { const t = performance.now(); log.push([t, t - last, w.places.filter(q => q).length, w.ink.level, Object.fromEntries(Object.entries(sum).filter(e => e[1] > 4).map(([k, v]) => [k, Math.round(v)]))]); for (const k in sum) delete sum[k]; last = t; requestAnimationFrame(f) }; requestAnimationFrame(f)
  })
  const say = async name => {
    const r = await p.evaluate(() => { const l = log.splice(0), v = levels.splice(0); return { l, v } }), d = r.l.map(q => q[1]).sort((a, b) => a - b), q = x => d[Math.min(d.length - 1, Math.floor(d.length * x))]
    console.log(`  ${name}: ${r.l.length} pictures, ${(r.l.length / ((r.l.at(-1)[0] - r.l[0][0]) / 1000)).toFixed(0)} a second, half under ${q(.5).toFixed(0)} ms, 1 of 10 over ${q(.9).toFixed(0)}, 1 of 100 over ${q(.99).toFixed(0)}, longest ${q(1).toFixed(0)}, over 50 ms: ${d.filter(x => x > 50).length}. Places ${r.l[0][2]} to ${r.l.at(-1)[2]}, level ${r.l[0][3]} to ${r.l.at(-1)[3]}`)
    if (r.v.length) console.log('    levels: ' + r.v.map(([t, a, z]) => `${a}>${z} at ${((t - r.l[0][0]) / 1000).toFixed(1)}s`).join(', '))
    for (const m of [...r.l].sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(`    ${m[1].toFixed(0).padStart(5)} ms at ${((m[0] - r.l[0][0]) / 1000).toFixed(1)} s, level ${m[3]}, ${m[2]} places  ${JSON.stringify(m[4])}`)
    const all = {}; for (const m of r.l) for (const [k, v] of Object.entries(m[4])) all[k] = (all[k] ?? 0) + v; console.log('    all together: ' + Object.entries(all).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '))
  }
  await p.waitForTimeout(+stand * 1000); await say('stands')
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(+run * 1000); await p.keyboard.up('ArrowRight'); await say('runs')
  await b.close()
}
