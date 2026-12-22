// node .cache/real.mjs <out> <w> <h> [url]   the clock on the wall, nobody touches a key: what does somebody see who stands in the street and waits?
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { eyes } from './walker.mjs'
const [out, W, H, base = 'http://127.0.0.1:4180/'] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const say = async (p, name) => { const e = await eyes(p), rects = await p.evaluate(() => [...document.querySelectorAll('.hint')].map(e => { const r = e.getBoundingClientRect(); return `${e.dataset.is} ${e.className} ${getComputedStyle(e).visibility} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}` })); console.log(name, JSON.stringify({ rx: e.rx, lot: e.lot, key: e.key, door: e.door, says: e.says, who: e.who, scene: e.scene, busy: e.busy }), rects.join(' | ')); await p.screenshot({ path: `${out}/${name}.jpg`, quality: 86, type: 'jpeg' }) }
for (const [name, q] of [['wall', '?go&full&at=65-names'], ['ticks', '?go&film&full&at=65-names']]) {
  const x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage(); p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
  try {
    await p.goto(base + q, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.game?.world?.island && !window.game.scene', null, { timeout: 240000 })
    if (name === 'wall') { let last = 0; for (const t of [1, 2, 3.5, 5, 7, 9, 12, 15]) { await p.waitForTimeout((t - last) * 1000); last = t; const c = await p.evaluate(() => game.world.clock.toFixed(1)); await say(p, `${name}-${String(t).padStart(4, '0')}`); console.log('   the clock of the game', c) } }
    else { await p.waitForTimeout(1500); await p.evaluate(() => { for (let i = 0; i < 700; i++) tick(1 / 60) }); await say(p, 'ticks-at-once'); for (let k = 0; k < 7; k++) { await p.evaluate(() => { for (let i = 0; i < 100; i++) tick(1 / 60) }); await p.waitForTimeout(5) } await say(p, 'ticks-in-seven') }
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)) }
  await x.close()
}
await b.close(); console.log('done')
