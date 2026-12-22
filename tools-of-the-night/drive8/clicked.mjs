// While Glim talks: a click into the code, and every letter lands there, also h and w
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [file, out, house = '65-variables'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 200)))
const tick = async n => { for (let i = 0; i < n; i += 12) { await p.evaluate(() => { for (let k = 0; k < 12; k++) window.tick(1 / 60) }); await p.waitForTimeout(40) } }
const code = () => p.evaluate(() => document.querySelector('.cm-content')?.innerText)
const keys = () => p.evaluate(() => [...document.querySelectorAll('.keys button, button')].filter(e => e.offsetParent && e.querySelector('.cap')).map(e => e.innerText.replace(/\s+/g, ' ')).join(' | '))
const until = async (what, f, max = 240) => { for (let i = 0; i < max; i++) { if (await p.evaluate(f)) return true; await tick(12) } console.log('waited too long for', what); return false }
await p.goto(`file://${file}?go&film&full&at=${house}`); await p.waitForFunction('window.ready && window.tick && window.game && game.world', null, { timeout: 120000 }); await tick(200)
for (let i = 0; i < 60; i++) {
  const k = await keys()
  if (/Light it|Next gap/.test(k)) break
  if (/my answer/.test(k)) { await p.keyboard.type('4'); await tick(12); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await tick(240); continue }
  if (i < 4) { await p.keyboard.down('ArrowRight'); await tick(24); await p.keyboard.up('ArrowRight'); await tick(60) }
  await p.keyboard.press('Enter'); await p.waitForTimeout(400); await tick(150)
}
console.log('writing:', JSON.stringify(await code())); console.log('keys:', await keys()); await p.screenshot({ path: `${out}0.png` })
for (let i = 0; i < 4 && /Next gap/.test(await keys()); i++) { await p.keyboard.type('1'); await tick(12); await p.keyboard.press('Enter'); await tick(36) }
await p.keyboard.type('1'); await tick(24); console.log('wrote:', JSON.stringify(await code()), await keys()); await p.keyboard.press('Enter'); await p.waitForTimeout(1500)
for (let i = 0; i < 80; i++) { await tick(36); if (/Light it|Next gap|Keep writing/.test(await keys())) break } await tick(200)
console.log('after the run:', JSON.stringify(await code())); console.log('keys:', await keys())
await p.keyboard.press('Escape'); await tick(60); console.log('hands off, keys:', await keys()); await p.keyboard.press('w'); await tick(200); await p.screenshot({ path: `${out}1.png` })
const box = await p.evaluate(() => { const g = [...document.querySelectorAll('.cm-content .cm-line')].at(-1).getBoundingClientRect(); return [g.right - 4, g.y + g.height / 2] })
const spots = await p.evaluate(() => [...document.querySelectorAll('.cm-content [class*=hole], .cm-content [class*=gap]')].map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, e.className] }))
console.log('gaps', JSON.stringify(spots).slice(0, 200)); const at = spots[0] ?? box
await p.mouse.click(at[0], at[1]); await tick(24); console.log('clicked, keys:', await keys())
await p.keyboard.type('hwhook'); await tick(24); console.log('typed hwhook:', JSON.stringify(await code())); await p.screenshot({ path: `${out}2.png` })
await p.keyboard.press('Escape'); await tick(24); await p.mouse.click(300, 700); await tick(24); console.log('hands off and a click beside it, keys:', await keys())
await p.keyboard.press('h'); await tick(200); console.log('h with the hands off:', JSON.stringify(await code())); await p.screenshot({ path: `${out}3.png` })
await b.close()
