// The whole screen, with every clock of the page held still between two pictures (tools/watch/clock.js), so pauses, letters and the flame are as fast as in the game.
//   node .cache/film2.mjs '<url>' <out prefix> <w>x<h> < plan      (one step a line)
// tick n | shot name | down Key | up Key | key Key | type text | eval expr | till max expr | each ticks count name
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
const [url, out, size = '1366x768'] = process.argv.slice(2), [w, h] = size.split('x').map(Number), plan = readFileSync(0, 'utf8')
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h } }); p.setDefaultTimeout(180000); p.setDefaultNavigationTimeout(180000)
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400)))
p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)) })
await p.addInitScript({ path: 'tools/watch/clock.js' })
try {
  await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 180000 }); await p.waitForTimeout(800)
  await p.evaluate(() => { game.world.every = 1e9; film.start() })
  // the last of every twenty moments is painted: the camera and whoever wants to talk only go on when there is a picture
  const go = async n => { for (let left = n; left > 0; left -= 20) await p.evaluate(k => { const w = game.world; w.every = k; w.drawn = 1; return film.tick(k) }, Math.min(20, left)) }
  const shot = async name => { await go(1); await p.screenshot({ path: `${out}-${name}.png` }) }
  for (const line of plan.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))) {
    const [what, ...rest] = line.split(' '), arg = rest.join(' ')
    if (what === 'down') await p.keyboard.down(arg)
    else if (what === 'up') await p.keyboard.up(arg)
    else if (what === 'key') { await p.keyboard.press(arg); await go(2) }
    else if (what === 'type') await p.keyboard.type(arg.replaceAll('\\s', ' '))
    else if (what === 'tick') await go(Number(arg))
    else if (what === 'eval') console.log(await p.evaluate(e => { const v = (0, eval)(e); return typeof v === 'string' ? v : JSON.stringify(v) }, arg))
    else if (what === 'shot') await shot(arg)
    else if (what === 'till') { const max = Number(rest[0]), e = rest.slice(1).join(' '); let n = 0; while (n < max && !(await p.evaluate(x => !!(0, eval)(x), e))) { await go(6); n += 6 } console.log('till', e.slice(0, 90), n < max ? 'after' : 'NEVER, gave up after', n, 'ticks') }
    else if (what === 'each') { const [t, c, name] = rest; for (let i = 0; i < Number(c); i++) { if (Number(t) > 1) await go(Number(t) - 1); await shot(`${name}${String(i).padStart(2, '0')}`) } }
    else console.log('?', line)
  }
} catch (e) { console.log('STOPPED', String(e).slice(0, 300)) } finally { await b.close() }
