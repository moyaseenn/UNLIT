#!/usr/bin/env node
/**
 * Does anybody ever see a house pop up? The game starts at a house, she runs to the right without a stop (and then back to the left), and every time a
 * place of the street is finished this asks: could the camera see any of it in that very picture? It also says how long the longest pictures took,
 * because a street that stops for a moment is as bad as a house that jumps up.
 *
 *   node tools/fronts/popin.mjs --url http://127.0.0.1:<port of your server> [--at 65-strings] [--lots 12] [--slow 4]
 *
 * --slow makes the computer that many times slower, like an old laptop. It ends with 0 when nobody saw anything pop up, else with 1.
 */
import { chromium } from 'playwright'

const argv = process.argv.slice(2), opt = (n, or) => { const i = argv.indexOf(`--${n}`); return i < 0 ? or : argv[i + 1] }
const url = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, ''), at = opt('at', '65-strings'), lots = Number(opt('lots', 12)), slow = Number(opt('slow', 1))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1366, height: 768 } })
page.setDefaultTimeout(400000); page.setDefaultNavigationTimeout(400000); page.on('pageerror', e => console.log('page error:', e.message))
await page.goto(`${url}/?at=${at}&go&full&film`); await page.waitForFunction(() => window.ready && window.tick, null, { timeout: 400000 })
await page.evaluate(() => (window.game ?? window.unlit)?.book?.see('door')) // the very first door opens by itself, and then nobody runs anywhere
if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow })
const run = async (key, far) => {
  await page.evaluate(() => {
    const w = (window.game ?? window.unlit)?.world ?? window.world; window.w = w; window.log = []; const old = Object.getPrototypeOf(w).raiseLot
    w.raiseLot = function (i, built) {
      const t = performance.now(), done = old.call(this, i, built); if (!done) return done
      const p = this.places[i], c = this.camera; c.updateMatrixWorld(); const F = this.view.constructor, M = this.lens.constructor, V = c.position.constructor, view = new F().setFromProjectionMatrix(new M().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); let seen = 0
      // corner by corner, not box by box: a box round a house that is turned away is much bigger than the house
      for (const m of p.parts) { const P = m.geometry.getAttribute('position'), q = new V(); for (let v = 0; v < P.count; v += 7) { q.fromBufferAttribute(P, v).applyMatrix4(m.matrixWorld); if (view.containsPoint(q)) seen++ } }
      window.log.push({ i, id: this.island.lots[i].id, her: +this.body.x.toFixed(1), house: +this.lot(i).s.toFixed(1), seen, ms: Math.round(performance.now() - t), whole: !built }); return done
    }
  })
  await page.keyboard.down(key); const from = await page.evaluate(() => window.w.body.x), long = []; let n = 0
  for (; n < 6000; n += 10) {
    const r = await page.evaluate(() => { const out = []; for (let i = 0; i < 10; i++) { const t = performance.now(); window.tick(1 / 60); out.push(performance.now() - t) } return { x: window.w.body.x, out } }); long.push(...r.out); await page.waitForTimeout(2)
    if (Math.abs(r.x - from) > far * 13) break
  }
  await page.keyboard.up(key); const log = await page.evaluate(() => window.log); long.sort((a, b) => b - a); const x = await page.evaluate(() => window.w.body.x)
  console.log(`${key}: ${Math.abs(x - from).toFixed(0)} m in ${(n / 60).toFixed(1)} s, ${log.length} places went up, the five longest pictures took ${long.slice(0, 5).map(m => m.toFixed(0)).join(', ')} ms, half of them less than ${long[long.length >> 1]?.toFixed(1)} ms`)
  for (const e of log) if (e.seen || e.whole) console.log(`   ${e.id}: ${e.seen ? `one sees it pop up (${e.seen} corners)` : 'out of sight'}${e.whole ? ', built in one go' : ''}, she at ${e.her} m, the house at ${e.house} m, ${e.ms} ms`)
  return log.filter(e => e.seen).length
}
const bad = await run('ArrowRight', lots) + await run('ArrowLeft', Math.min(6, lots)); await b.close()
console.log(bad ? `${bad} places popped up in the picture` : 'nobody saw a house pop up'); process.exit(bad ? 1 : 0)
