// Three programs that come out wrong, all the notes, and then one line of N.'s own: node .cache/stuck.mjs <out> <house> <floor> [WxH]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [out = '.cache/stuck', id = '65-names', climb = '1', size = '1366x768'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), n = Number(climb)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })).newPage(), errors = []
p.on('pageerror', e => errors.push(e.message))
await p.goto(`http://127.0.0.1:4192/?at=${id}`)
await p.waitForFunction(() => window.game?.world?.island?.lots && window.ready && !window.game.scene, null, { timeout: 90000 })
await p.evaluate(([h, n]) => { const g = window.game, w = g.world; for (let k = 0; k < n; k++) g.book.win(h, k, null, ''); const at = w.island.lots.findIndex(l => l.id === h), l = w.lot(at), f = w.island.lots[at].flip; w.put(l.s + [3.45, 3.75, -3.75, 1.9][n] * f, l.y + n * 3.6); w.light(at, n); void g.open(at, n) }, [id, n])
const keys = () => p.evaluate(() => [...document.querySelectorAll('.keys button')].map(b => b.textContent.trim()))
const press = label => p.evaluate(l => { const b = [...document.querySelectorAll('.keys button')].find(b => b.textContent.includes(l)); b?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return !!b }, label)
// through the small game, whatever it is: Enter until the wall can be written on
for (let k = 0; k < 160; k++) { if ((await keys()).some(t => t.includes('Light it'))) break; await p.keyboard.press('Enter'); await p.waitForTimeout(450) }
console.log('writing:', (await keys()).join(' | '))
for (let k = 0; k < 3; k++) {
  await p.waitForTimeout(700)
  await p.keyboard.press('Meta+a'); await p.keyboard.press('Backspace'); await p.keyboard.type('print("no")')
  await p.keyboard.press('Meta+Enter')
  for (let q = 0; q < 60; q++) { await p.waitForTimeout(400); const now = await keys(); if (now.some(t => t.includes('Light it') || t === 'EnterWrite' || t.includes('Write'))) break; await p.keyboard.press('Enter') }
  console.log(`after ${k + 1} wrong:`, (await keys()).join(' | '))
}
for (let k = 0; k < 8; k++) {
  const now = await keys(), label = now.some(t => t.includes('Show me one line')) ? 'Show me one line' : "N.'s scrap"
  if (!(await press(label))) { console.log('no help on the keys:', now.join(' | ')); break }
  await p.waitForTimeout(650)
  console.log(`${label}:`, (await p.evaluate(() => document.querySelector('.scrap')?.innerText ?? '')).replace(/\n+/g, ' / '))
  if (label.startsWith('Show') || k === 3) await p.screenshot({ path: `${out}/${id}-${n}-${k}.jpg`, type: 'jpeg', quality: 80 })
}
console.log(errors.length ? errors : 'no errors')
await b.close()
