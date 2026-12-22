// Every board with a key and every paper: is it whole inside the picture? title, opening, street, coding screen, at a few sizes
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [file, out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const see = p => p.evaluate(() => { const W = innerWidth, H = innerHeight; return [...document.querySelectorAll('body *')].filter(e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 20 && r.height > 12 && s.visibility !== 'hidden' && +s.opacity > .2 && e.children.length < 6 && /\S/.test(e.textContent) && e.textContent.length < 160 && s.position !== 'static' }).map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), x: Math.round(r.left), y: Math.round(r.top), r: Math.round(W - r.right), b: Math.round(H - r.bottom) } }).filter(o => o.x < 4 || o.y < 4 || o.r < 4 || o.b < 4) })
for (const [w, h] of [[1366, 768]]) {
  const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
  const tick = async n => { for (let i = 0; i < n; i += 12) { await p.evaluate(() => { for (let k = 0; k < 12; k++) window.tick(1 / 60) }); await p.waitForTimeout(40) } }
  const shot = async n => { await p.screenshot({ path: `${out}${w}-${n}.png` }); const bad = await see(p); console.log(w, n, bad.length ? JSON.stringify(bad.slice(0, 5)) : 'all whole') }
  await p.goto(`file://${file}?go&film&full&at=65-strings`); await p.waitForFunction('window.ready && window.tick && window.game && game.world', null, { timeout: 90000 }); await tick(200)
  await shot('street')
  await p.evaluate(() => { const o = game.world.place(game.world.island.houses ? 0 : 0) }).catch(() => 0)
  await p.keyboard.down('ArrowRight'); await tick(72); await p.keyboard.up('ArrowRight'); await tick(300); await shot('door')
  await p.keyboard.press('Enter'); await p.waitForTimeout(2500); await tick(360); await shot('board1')
  for (let i = 0; i < 5; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(500); await tick(240); await shot('step' + i) }
  await c.close()
}
await b.close()
