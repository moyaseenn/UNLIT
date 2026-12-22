// node .cache/titles.mjs <url base> <out dir> [w h]   the title picture of a save that ended on each island
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [base, out, w = '1366', h = '768', only = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const ids = only ? only.split(',') : ['saltwick', 'deepwick', 'javashire', '']
const first = await b.newPage(); await first.goto(base + '?go&full'); await first.waitForFunction(() => window.game?.world?.island, null, { timeout: 90000 })
const all = await first.evaluate(() => window.islandIds ?? null).catch(() => null); await first.close()
const list = only ? ids : (all ?? ids).filter(Boolean)
for (const spec of list) {
  const [id, lot] = spec.split('@')
  const c = await b.newContext({ viewport: { width: +w, height: +h } }), p = await c.newPage()
  p.on('pageerror', e => console.log(id, 'pageerror', e.message))
  await p.goto(base + '?go&full'); await p.waitForFunction(() => window.game?.world?.island, null, { timeout: 90000 })
  await p.evaluate(async ([id, lot]) => { const g = window.game; g.book.see('opening'); g.book.see('name'); g.book.see('door'); try { g.sail(id, lot || undefined) } catch (e) { console.log(e) } g.note?.(); await new Promise(r => setTimeout(r, 1500)); dispatchEvent(new Event('pagehide')) }, [id, lot]).catch(e => console.log(id, e.message))
  await p.waitForTimeout(1500)
  await p.goto(base + '?full'); await p.waitForFunction(() => window.game?.world?.island, null, { timeout: 90000 })
  await p.waitForTimeout(4500); await p.screenshot({ path: `${out}/${id}${lot ? '-' + lot : ''}.jpg`, type: 'jpeg', quality: 80 })
  await p.keyboard.press('Enter'); for (const t of [1, 2, 3, 4]) { await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${id}${lot ? '-' + lot : ''}-play${t}.jpg`, type: 'jpeg', quality: 80 }) }
  await p.waitForTimeout(1500)
  console.log(id, JSON.stringify(await p.evaluate(() => { const w = window.game.world, b = w.body, s = b.x; return { stand: window.game.book.stand(), scene: window.game.scene, titling: window.game.titling, island: w.island.id, x: +b.x.toFixed(1), y: +b.y.toFixed(1), ground: +w.island.strip.ground(s).toFixed(1), smooth: +w.island.strip.smoothY(s).toFixed(1), R: +w.island.strip.radiusAt(s).toFixed(1), side: w.island.strip.side, len: +w.island.strip.max.toFixed(0) } })))
  await c.close()
}
await b.close()
