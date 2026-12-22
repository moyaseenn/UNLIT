// One browser, everything of this piece that a player sees: the cards game's sentence and question, all the notes, then one line of N.'s own, then the right program.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const out = '.cache/once'; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [id, n, right] of [['65-loops', 1, null], ['65-names', 3, null]]) {
  const p = await (await b.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })).newPage(), errors = []
  p.on('pageerror', e => errors.push(e.message))
  await p.goto(`http://127.0.0.1:4192/?at=${id}`)
  await p.waitForFunction(() => window.game?.world?.island?.lots && window.ready && !window.game.scene, null, { timeout: 120000 })
  await p.evaluate(([h, n]) => { const g = window.game, w = g.world; for (let k = 0; k < n; k++) g.book.win(h, k, null, ''); const at = w.island.lots.findIndex(l => l.id === h), l = w.lot(at), f = w.island.lots[at].flip; w.put(l.s + [3.45, 3.75, -3.75, 1.9][n] * f, l.y + n * 3.6); w.light(at, n); void g.open(at, n) }, [id, n])
  const keys = () => p.evaluate(() => [...document.querySelectorAll('.keys button')].map(b => b.textContent.trim()))
  const press = label => p.evaluate(l => { const b = [...document.querySelectorAll('.keys button')].find(b => b.textContent.includes(l)); b?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return !!b }, label)
  const glim = () => p.evaluate(() => (window.game.stage.glim.up ? window.game.stage.glim.el.textContent : ''))
  const shot = name => p.screenshot({ path: `${out}/${id}-${n}-${name}.jpg`, type: 'jpeg', quality: 82 })
  let was = '', cards = false
  for (let k = 0; k < 200; k++) {
    if ((await keys()).some(t => t.includes('Light it'))) break
    const said = await glim(); if (said && said !== was) { was = said; console.log(`${id} ${n}: "${said}"`); await p.waitForTimeout(700) }
    if (!cards && await p.evaluate(() => !!document.querySelector('.ticket'))) { cards = true; await p.waitForTimeout(500); await shot('cards') }
    await p.keyboard.press('Enter'); await p.waitForTimeout(450)
  }
  console.log(`${id} ${n} writing:`, (await keys()).join(' | '))
  const type = async code => { await p.waitForTimeout(600); await p.keyboard.press('Meta+a'); await p.keyboard.press('Backspace'); await p.keyboard.type(code); await p.keyboard.press('Meta+Enter') }
  for (let k = 0; k < 3; k++) {
    await type('print("no")')
    for (let q = 0; q < 70; q++) { await p.waitForTimeout(350); if ((await keys()).some(t => t.includes('Light it') || t.includes('Write'))) break; await p.keyboard.press('Enter') }
    console.log(`after ${k + 1} wrong:`, (await keys()).join(' | '))
  }
  for (let k = 0; k < 7; k++) {
    const now = await keys(), label = now.some(t => t.includes('Show me one line')) ? 'Show me one line' : "N.'s scrap"
    if (!(await press(label))) { console.log('no help on the keys:', now.join(' | ')); break }
    await p.waitForTimeout(650)
    console.log(`${label}:`, (await p.evaluate(() => document.querySelector('.scrap')?.innerText ?? '')).replace(/\n+/g, ' / '))
    if (label.startsWith('Show')) await shot(`line-${k}`)
  }
  console.log(errors.length ? errors : 'no errors'); await p.context().close()
}
await b.close()
