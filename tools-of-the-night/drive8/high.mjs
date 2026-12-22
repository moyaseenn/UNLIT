// Where is each line of the code for the page, and where is it painted? At the start game of The Crane, floor 1.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright-core/index.mjs'
const url = process.argv[2], out = process.argv[3], w = Number(process.argv[4] ?? 1366), h = Number(process.argv[5] ?? 768)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: w, height: h } })
p.on('pageerror', e => console.log('ERROR', e.message))
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 200000 })
await p.waitForFunction('window.ready && window.tick && window.game && game.stage', null, { timeout: 200000 })
const tick = async n => { for (let i = 0; i < n; i += 15) { await p.evaluate(() => { for (let k = 0; k < 15; k++) window.tick(1 / 60) }); await p.waitForTimeout(18) } }
const look = async label => { const r = await p.evaluate(() => {
  const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }
  const lines = [...document.querySelectorAll('.stage .cm-line')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.y) + ' ' + e.textContent })
  const st = window.game?.stage ?? null
  return { code: q('.stage .code'), content: q('.stage .cm-content'), scroller: q('.stage .cm-scroller'), lines, says: [...document.querySelectorAll('.say')].map(e => e.textContent.slice(0, 60)), pad: getComputedStyle(document.querySelector('.stage .cm-content') ?? document.body).paddingTop, codeStyle: document.querySelector('.stage .code')?.getAttribute('style') } }); console.log(label, JSON.stringify(r)) }
await tick(120)
// like somebody who comes from a house with a program of five lines
await p.evaluate(() => { game.stage.editor.write('a = 1\nb = 2\nc = 3\nd = 4\ne = 5'); game.stage.fit() })
const keys = () => p.evaluate(() => [...document.querySelectorAll('.keys button, button')].filter(e => e.offsetParent && e.querySelector('.cap')).map(e => e.innerText.replace(/\s+/g, ' ')).join(' | '))
let n = 0
for (let i = 0; i < 40 && n < 2; i++) {
  if (/my answer/.test(await keys())) {
    await tick(150)
    const r = await p.evaluate(() => { const st = game.stage, b = st.board(), ls = [...st.editor.view.contentDOM.querySelectorAll('.cm-line')].map(e => ({ y: Math.round(e.getBoundingClientRect().y), h: Math.round(e.getBoundingClientRect().height), t: e.textContent })); return { over: Math.round(parseFloat(getComputedStyle(st.el).getPropertyValue('--over'))), shouldBe: Math.round(b.top), rows: b.rows, row: Math.round(b.row), ls, say: [...document.querySelectorAll('.say')].map(e => e.textContent.trim().slice(0, 40)).filter(Boolean) } })
    await p.screenshot({ path: `${out}${n++}.png` }); console.log(JSON.stringify(r))
    await p.keyboard.type('6'); await tick(15); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await tick(240); continue
  }
  if (i < 4) { await p.keyboard.down('ArrowRight'); await tick(24); await p.keyboard.up('ArrowRight'); await tick(60) }
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await tick(120)
}
console.log('keys at the end:', await keys()); await b.close()
