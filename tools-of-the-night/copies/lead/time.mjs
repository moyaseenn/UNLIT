// When does the player see something, and when can they move? A dark screen for ten seconds is a broken game.
import { chromium } from 'playwright'
const [url, out] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
const t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1); p.on('console', m => { if (m.type() !== 'log') console.log(s(), m.type(), m.text().slice(0, 200)) }); p.on('pageerror', e => console.log(s(), 'ERROR', String(e).slice(0, 300)))
await p.goto(url); console.log(s(), 'page')
let game = false
for (let i = 0; i < 60; i++) { const x = await p.evaluate(() => [!!window.game, !!window.game?.world, window.game?.world?.frame ?? window.game?.world?.body?.x, document.body.innerText.slice(0, 60)]).catch(e => [String(e).slice(0, 80)]); if (i % 4 === 0) console.log(s(), JSON.stringify(x)); if (x[1] && !game) { game = true; console.log(s(), 'THE WORLD IS THERE'); break } await p.waitForTimeout(500) }
for (let i = 0; i < 4; i++) { await p.waitForTimeout(1500); await p.screenshot({ path: `${out}-${i}.png` }); console.log(s(), 'picture', i) }
await b.close()
