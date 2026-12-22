// One paper, and somebody who talks at every spot around it. Then Marisol at The Crane while our girl runs past.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [url, out] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
const tick = async n => { for (let i = 0; i < n; i += 12) { await p.evaluate(m => { for (let k = 0; k < m; k++) window.tick(1 / 60) }, Math.min(12, n - i)); await p.waitForTimeout(40) } }
await p.goto(`${url}?go&film&full&at=65-variables`, { timeout: 200000, waitUntil: "domcontentloaded" }); await p.waitForFunction('window.ready && window.tick && window.game && game.world', null, { timeout: 180000 }); await tick(240)
await p.screenshot({ path: `${out}street0.png` })
for (let i = 1; i < 9; i++) { await p.keyboard.down(i < 5 ? 'ArrowLeft' : 'ArrowRight'); await tick(24); if (i === 8) await p.keyboard.up('ArrowRight'); if (i === 4) await p.keyboard.up('ArrowLeft'); await p.screenshot({ path: `${out}street${i}.png` }) }
await tick(600)
await p.evaluate(async () => {
  const { Scrap } = await import('/src/world/scrap.ts'), room = await import('/src/stage/room.ts'); window.paper = new Scrap(game.world)
  window.put = (w, h, mx, my, letter, seed) => { const x = 683 - w / 2, y = 330 - h / 2, b = { x0: x, y0: y, x1: x + w, y1: y + h }, m = { x: mx, y: my, looks: mx < 683 ? 1 : -1, near: 4, far: 8 }, side = room.sideOf(b, m, letter); paper.cut(w, h, side, seed); paper.lay({ x, y, t: room.tongue(b, m, letter, side), grow: 1, open: 1, foot: letter * 0.6 }); return side }
})
let n = 0
for (const [w, h, letter] of [[300, 84, 24], [230, 50, 24], [190, 130, 21]]) {
  const X = [-60, -24, 0, 0.5, 1, 24, 60], spots = []
  for (const q of [0, 0.1, 0.2, 0.5, 0.8, 0.9, 1]) { spots.push([683 - w / 2 - 34, 330 - h / 2 + h * q], [683 + w / 2 + 34, 330 - h / 2 + h * q]) }
  for (const q of [0, 0.08, 0.2, 0.5, 0.8, 0.92, 1]) { spots.push([683 - w / 2 + w * q, 330 - h / 2 - 60], [683 - w / 2 + w * q, 330 + h / 2 + 60]) }
  for (const [x, y] of spots) { const side = await p.evaluate(a => put(...a), [w, h, x, y, letter, 3 + (n % 5)]); await tick(1); await p.screenshot({ path: `${out}t${String(n++).padStart(2, '0')}.png`, clip: { x: 683 - 230, y: 330 - 145, width: 460, height: 290 } }) }
}
console.log(n, 'tails'); await b.close()
