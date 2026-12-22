// a wrong line on the second floor of the Radio Tower: the moth comes, sits, and leaves when the line is right. moth-line.mjs [port]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const port = process.argv[2] ?? 4194, b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
p.setDefaultNavigationTimeout(180000)
await p.addInitScript({ path: '/Users/yaseenmo/Developer/unlit-try/live/people-c/tools/watch/clock.js' })
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 500)))
let filming = false
const go = async n => { if (filming) { await p.evaluate(k => window.film.tick(k), n); return } for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
const keys = () => p.evaluate(() => window.game.stage?.el.querySelector('.keys')?.textContent ?? '')
const see = () => p.evaluate(() => { const r = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round) }; return [...document.querySelectorAll('.on-line .moth')].map(e => (e.classList.contains('off') ? 'off ' : '') + r(e)) })
const clip = { x: 380, y: 60, width: 986, height: 560 }
const film = async (name, n, each) => { for (let i = 0; i < n; i++) { if (i) await go(each); await p.screenshot({ path: `s/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 82, clip }); console.log(name, i, JSON.stringify(await see())) } }
const ready = async () => { for (let k = 0; k < 300; k++) { const q = await keys(); if (/Light it/.test(q)) return true; if (/Go on|Try that/.test(q)) { await p.keyboard.press('Enter'); await go(8) } else await go(12) } return false }
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=65-strings&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 }); await go(60)
  console.log(JSON.stringify(await p.evaluate(async () => { const g = window.game, w = g.world, i = w.island.lots.findIndex(q => q.id === '65-strings'), l = w.lot(i), flip = w.island.lots[i].flip
    const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), one = await specOf(places.get('65-strings'), 'floor0'), want = one.task.checks[0]?.want, a = w.answer(i, 0)
    a.keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? 1), true)); g.book.win('65-strings', 0, a.shown, one.answers[0]); w.light(i, 1); w.settle(); const two = await specOf(places.get('65-strings'), 'floor1'); g.book.keep(two.id, two.starter); w.put(l.s + 3.75 * flip, l.y + 3.6); return [i, flip, two.starter, two.answers[0]] })))
  await go(90); await p.keyboard.press('Enter'); await go(60); console.log('busy', await p.evaluate(() => window.game.busy)); const ok = await ready(); console.log('ready', ok); if (!ok) { await p.screenshot({ path: 's/ml-before.png' }); throw new Error('the board never opened') } await go(30)
  await p.keyboard.type('print(Mo)'); await p.keyboard.press('Enter'); await p.keyboard.type('print("MO!!!!")'); await go(20); await p.screenshot({ path: 's/ml-before.png' })
  await p.evaluate(() => window.film.start()); filming = true; await p.keyboard.press('Meta+Enter'); let k = 0; for (; k < 400 && !(await see()).length; k++) await go(2); console.log('moth after', k * 2)
  await film('ml', 34, 2); await go(120); await p.screenshot({ path: 's/ml-sits.png', clip }); console.log('keys', await keys())
  for (let q = 0; q < 200 && !/Light it/.test(await keys()); q++) { if (/Go on|Try that/.test(await keys())) await p.keyboard.press('Enter'); await go(8) }
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('Home'); for (let q = 0; q < 6; q++) await p.keyboard.press('ArrowRight'); await p.keyboard.type('"'); await p.keyboard.press('End'); await p.keyboard.press('ArrowLeft'); await p.keyboard.type('"'); await go(20); await p.screenshot({ path: 's/ml-fixed.png' })
  await p.keyboard.press('Meta+Enter'); for (k = 0; k < 400 && !(await see()).some(q => q.startsWith('off')); k++) await go(2); console.log('leaves after', k * 2); await film('mo', 18, 2)
} finally { await b.close() }
