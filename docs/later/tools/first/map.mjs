// node .cache/map.mjs <out> <w> <h>   Somebody looks at the map and comes back: who calls then, and when? 1. closes it again (Escape), 2. goes to a door from there (Enter)
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage()
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/?full&film&at=65-names`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(600)
await p.evaluate(async () => {
  const g = game, w = g.world, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts')
  const i = w.island.lots.findIndex(l => l.id === '65-names'), s = await specOf(places.get('65-names'), 'floor0'), want = s.task.checks[0]?.want
  for (const k of ['opening', 'name', 'door']) g.book.see(k)
  const q = shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? ''), typeof want === 'string'); w.answer(i, 0).keep(q); g.book.win('65-names', 0, q); w.light(i, 1); w.settle(); w.put(w.lot(i).s + 1, 0); g.guide.stop(); void g.doorstep.back()
  const ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
})
let t = 0, k = 0; const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(3) } t += n / 60 }
const shot = async what => p.screenshot({ path: `${out}/${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 84, type: 'jpeg' })
const say = () => p.evaluate(() => { const w = game.world, l = w.island.strip.lotAt(w.body.x); return { at: game.guide.at, says: game.guide.talk.on ? game.guide.talk.text : '', way: game.hints.has('way'), door: game.hints.has('door'), scene: game.scene, table: document.body.classList.contains('at-table'), x: +(w.body.x - l.s).toFixed(1), house: w.island.lots[l.i].id } })
let was = ''; const watch = async (secs, what) => { const from = t; while (t - from < secs) { await T(15); const s = JSON.stringify(await say()); if (s !== was) { was = s; console.log(what, (t - from).toFixed(1), s); await shot(what) } } }
await watch(19, 'before'); await p.keyboard.press('KeyM'); await T(30); await p.waitForTimeout(400); await T(60); await shot('map'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); was = ''; await watch(8, 'closed')
await p.keyboard.press('KeyM'); await T(30); await p.waitForTimeout(400); await T(60); await p.keyboard.press('Enter'); await p.waitForTimeout(900); await T(30); await p.waitForTimeout(900); was = ''; await watch(8, 'landed')
await b.close(); console.log('done')
