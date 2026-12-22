// the same camera twice: the rehearsal (engine's and tower's road, only the commands from the notes) and my own bench
import { chromium } from 'playwright'
const X = 'without=^port-(pot|leaf)', b = await chromium.launch({ args: ['--use-angle=metal'] })
for (const [n, dir, q] of [['r-lit', 'rehearsal', 'light=lit&cam=game&' + X], ['r-dark', 'rehearsal', 'light=dark&cam=game&' + X], ['r-none', 'rehearsal', 'light=lit&cam=game&noplants'], ['r-kit', 'rehearsal', 'KIT'], ['m-lit', 'game', 'light=lit&cam=game&' + X], ['m-dark', 'game', 'light=dark&cam=game&' + X], ['m-none', 'game', 'light=lit&cam=game&noplants'], ['m-kit', 'game', 'KIT']]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 810 } }); p.on('pageerror', e => console.log(n, 'ERROR', String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') console.log(n, 'console', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:4186/${dir}/dev/paint.html?hold&` + (q === 'KIT' ? 'what=plants&light=lit&eye=-0.2,2.7,13&look=-0.2,1.75,0' : 'what=tower&' + q)); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.evaluate(() => window.draw?.(0))
  await p.screenshot({ path: `.cache/pl/${n}.png` }); await p.close(); console.log(n, 'ok')
}
await b.close()
