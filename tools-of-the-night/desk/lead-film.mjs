// The whole screen, one clock tick after the other, so a slow Mac changes nothing: node film.mjs '<url with film>' <out prefix> <w> <h> 'tick:90,shot:a,down:ArrowRight,till:game.scene===true:2000,each:30:20:x'
import { chromium } from 'playwright'
const [url, out, w = '1366', h = '768', plan = ''] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: Number(w), height: Number(h) } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 })
const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(4) } } // short breaths, so timers and lessons can run too
for (const step of plan.split(',').filter(Boolean)) {
  const [what, arg, more, name] = step.split(':')
  if (what === 'down') await p.keyboard.down(arg)
  else if (what === 'up') await p.keyboard.up(arg)
  else if (what === 'key') await p.keyboard.press(arg)
  else if (what === 'type') await p.keyboard.type(arg)
  else if (what === 'wait') await p.waitForTimeout(Number(arg))
  else if (what === 'tick') await go(Number(arg))
  else if (what === 'eval') console.log(JSON.stringify(await p.evaluate(arg)))
  else if (what === 'shot') await p.screenshot({ path: `${out}-${arg}.png` })
  else if (what === 'till') { let n = 0; while (n < Number(more) && !(await p.evaluate(arg))) { await go(6); n += 6 } console.log('till', arg, n < Number(more) ? `after ${n} ticks` : 'NEVER') }
  else if (what === 'each') for (let i = 0; i < Number(more); i++) { await go(Number(arg)); await p.screenshot({ path: `${out}-${name}${String(i).padStart(2, '0')}.png` }) }
}
await b.close()
