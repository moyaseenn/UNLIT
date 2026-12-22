// One clock tick after the other: node shot.mjs '<?query>' <out prefix> <w> <h> 'tick:90|shot:a|down:ArrowRight|till:<js>:2000|each:<ticks>:<count>:<name>|eval:<js>'   DPR=2
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [query, out, w = '1366', h = '768', plan = ''] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) }), p = await c.newPage()
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
const file = 'file:///private/tmp/claude-501/s/257038339302/scratchpad/drive6/game.html'
await p.goto(file + query, { timeout: 200000, waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.ready' + (query.includes('film') ? ' && window.tick' : ''), null, { timeout: 200000 })
const go = async n => { for (let left = n; left > 0; left -= 15) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(15, left)); await p.waitForTimeout(12) } }
const js = s => s.replaceAll('¦', ':')
for (const step of plan.split('|').map(s => s.trim()).filter(Boolean)) {
  const [what, arg, more, name] = step.split(':')
  if (what === 'down') await p.keyboard.down(arg)
  else if (what === 'up') await p.keyboard.up(arg)
  else if (what === 'key') await p.keyboard.press(arg)
  else if (what === 'type') await p.keyboard.type(js(arg), { delay: 10 })
  else if (what === 'wait') await p.waitForTimeout(+arg)
  else if (what === 'tick') await go(+arg)
  else if (what === 'eval') console.log(JSON.stringify(await p.evaluate(js(step.slice(5)))))
  else if (what === 'shot') { await p.screenshot({ path: `${out}-${arg}.png`, omitBackground: false }); console.log('shot', arg) }
  else if (what === 'till') { let n = 0; while (n < +more && !(await p.evaluate(js(arg)))) { await go(6); n += 6 } console.log('till', arg.slice(0, 60), n < +more ? `after ${n}` : 'NEVER') }
  else if (what === 'each') for (let i = 0; i < +more; i++) { await go(+arg); await p.screenshot({ path: `${out}-${name}${String(i).padStart(3, "0")}.jpg`, type: "jpeg", quality: 96 }) }
}
await b.close()
