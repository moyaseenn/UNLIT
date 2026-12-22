// Every key and every click of the captain's table, in the game itself. node .cache/chart-keys.mjs [port] [w] [h]
import { chromium } from 'playwright'
const port = process.argv[2] ?? '4183', w = +(process.argv[3] ?? 1366), h = +(process.argv[4] ?? 768), out = process.argv[5] ?? '/private/tmp/claude-501/s/257038339302/scratchpad/look/k'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: w, height: h } }); let bad = 0
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 500)) }); p.on('pageerror', e => { bad++; console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')) })
const ok = (what, yes, more = '') => { if (!yes) bad++; console.log(yes ? 'ok ' : 'NO ', what, more) }
// (the server of this copy is older than some pictures in public/, so they come straight from the folder)
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto(`http://127.0.0.1:${port}/?at=65-output&full`); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 120000 }); await p.waitForTimeout(2500); await p.evaluate(() => ['opening', 'door', 'name'].forEach(q => window.game.book.see(q)))
const at = () => p.evaluate(() => { const t = document.querySelector('.table'); return t ? { id: t.dataset.id, row: +t.dataset.row, says: t.querySelector('p').textContent, dark: getComputedStyle(t).opacity } : null }), island = () => p.evaluate(() => window.game.world.island.id), house = () => p.evaluate(() => { const g = window.game, w = g.world; return w.island.lots[w.island.strip.lotAt(w.body.x).i].id })
const open = async () => { const t = Date.now(); await p.keyboard.press('KeyM'); await p.waitForFunction(() => document.querySelector('.table')?.dataset.id, null, { timeout: 60000 }); await p.waitForFunction(() => { const t = document.querySelector('.table'); return !t.classList.contains('dark') && +getComputedStyle(t).opacity < .05 }, null, { timeout: 60000 }); return Date.now() - t }
const shut = () => p.waitForFunction(() => !document.querySelector('.table') && !document.body.classList.contains('at-table'), null, { timeout: 60000 })
let ms = await open(); ok('M opens it', !!(await at()), `${ms} ms the first time`); await p.screenshot({ path: `${out}-1.png` })
ok('it opens at the island where you are', (await at()).id === 'saltwick', JSON.stringify(await at()))
await p.keyboard.press('ArrowRight'); ok('right: the next island', (await at()).id === 'deepwick', (await at()).says); await p.keyboard.press('KeyD'); ok('D too', (await at()).id === 'cogwick', (await at()).says)
await p.keyboard.press('ArrowLeft'); await p.keyboard.press('KeyA'); await p.keyboard.press('ArrowLeft'); ok('left and A, and round the end', (await at()).id === 'dawnwick', (await at()).says); await p.keyboard.press('ArrowRight'); ok('and back round', (await at()).id === 'saltwick')
const r0 = (await at()).row; await p.keyboard.press('ArrowDown'); ok('down: the next street', (await at()).row === (r0 + 1) % 6, (await at()).says); await p.keyboard.press('KeyS'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('KeyW'); ok('S, up and W', (await at()).row === r0); await p.keyboard.press('ArrowUp'); ok('up, round the end', (await at()).row === (r0 + 5) % 6, (await at()).says)
await p.keyboard.press('Escape'); await shut(); ok('Esc stays', (await island()) === 'saltwick'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}-2.png` })
ms = await open(); ok('open again', true, `${ms} ms`); await p.keyboard.press('KeyM'); await shut(); ok('M closes it too', true)
await open(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); const want = (await at()).says; await p.keyboard.press('Enter'); await shut(); await p.waitForTimeout(700); ok('Enter: a street of this island', (await island()) === 'saltwick', `${want} -> ${await house()}`)
await open(); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space'); await p.waitForTimeout(1400); await p.screenshot({ path: `${out}-3.png` }); await shut(); await p.waitForTimeout(900); ok('Space sails to another island', (await island()) === 'cogwick', await house()); await p.screenshot({ path: `${out}-4.png` })
// the mouse: where a thing is in the picture comes from the table's own camera
const click = async (x, y) => { await p.mouse.move(x * w, y * h); await p.waitForTimeout(60); const c = await p.evaluate(() => document.querySelector('.table').style.cursor); await p.mouse.click(x * w, y * h); return c }
await open(); ok('the boat stands at the new island', (await at()).id === 'cogwick', (await at()).says)
const spots = JSON.parse(process.env.SPOTS ?? '{"foxwick":[0.44,0.42],"dawnwick":[0.62,0.45],"saltwick":[0.14,0.7]}'); for (const [id, [x, y]] of Object.entries(spots)) { const c = await click(x, y); ok(`click on ${id}`, (await at()).id === id && c === 'pointer', JSON.stringify([c, (await at()).id])) }
await p.waitForTimeout(500); await p.screenshot({ path: `${out}-5.png` })
await click(0.256, 0.914); ok('click on the right arrow', (await at()).id === 'deepwick', (await at()).says); await click(0.4175, 0.914); ok('click on the down arrow', (await at()).row === 1, (await at()).says)
await click(0.72, 0.914); await shut(); ok('click on stay', (await island()) === 'cogwick')
await open(); await click(0.8, 0.59); await shut(); await p.waitForTimeout(600); ok('click on a street goes there', true, await house())
// nothing runs when it is closed, and the street is drawn again
ok('closed: the street is drawn, the table is not', await p.evaluate(async () => { const w = window.game.world, n = w.drawn; await new Promise(r => setTimeout(r, 600)); return w.drawn > n && w.every !== Infinity }))
console.log(bad ? `${bad} things wrong` : 'all good'); await b.close()
