// The whole screen, one clock tick after the other: node .cache/film.mjs '<url>' <out prefix> <w>x<h> <<'PLAN'  (one step a line)
// tick n | shot name | down Key | up Key | key Key | type text | wait ms | eval expr | till max expr | each ticks count name [x0 y0 x1 y1]
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const [url, out, size = '1366x768'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), plan = readFileSync(0, 'utf8')
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(180000); p.setDefaultNavigationTimeout(180000)
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)) })
try {
  await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 120000 })
  const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(4) } }
  for (const line of plan.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) {
    const [what, ...rest] = line.split(' '), arg = rest.join(' ')
    if (what === 'down') await p.keyboard.down(arg)
    else if (what === 'up') await p.keyboard.up(arg)
    else if (what === 'key') await p.keyboard.press(arg)
    else if (what === 'type') await p.keyboard.type(arg.replaceAll('\\s', ' '))
    else if (what === 'wait') await p.waitForTimeout(Number(arg))
    else if (what === 'tick') await go(Number(arg))
    else if (what === 'eval') console.log(await p.evaluate(e => { const v = (0, eval)(e); return typeof v === 'string' ? v : JSON.stringify(v) }, arg))
    else if (what === 'shot') await p.screenshot({ path: `${out}-${arg}.png` })
    else if (what === 'till') { const max = Number(rest[0]), e = rest.slice(1).join(' '); let n = 0; while (n < max && !(await p.evaluate(x => !!(0, eval)(x), e))) { await go(6); n += 6 } console.log('till', e, n < max ? `after ${n} ticks` : 'NEVER') }
    else if (what === 'each') { const [t, c, name, x0, y0, x1, y1] = rest; for (let i = 0; i < Number(c); i++) { await go(Number(t)); await p.screenshot({ path: `${out}-${name}${String(i).padStart(2, '0')}.png`, ...(x0 ? { clip: { x: +x0, y: +y0, width: +x1 - +x0, height: +y1 - +y0 } } : {}) }) } }
    else console.log('?', line)
  }
} finally { await b.close() }
