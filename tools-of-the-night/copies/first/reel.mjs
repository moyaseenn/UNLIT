// node .cache/reel.mjs <url with ?film&full> <out dir> <w> <h> '<steps>'
// The game's clock stands still and only goes on when we say so, so every picture is sharp and in time, however busy the Mac is.
// steps, one per ";": tick SECONDS | until JS | eval JS | down KEY | up KEY | key KEY | type TEXT | shot NAME | reel NAME COUNT EVERY(s) [x,y,w,h] | log JS
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [url, out, w = '1366', h = '768', steps = 'tick 1'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) })
  p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
  p.on('console', m => { if (m.type() === 'error') console.log('error', m.text().slice(0, 300)) })
  if (process.env.INIT) await p.addInitScript({ path: process.env.INIT })
  await p.goto(url, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction(() => window.game?.world?.island && window.tick, null, { timeout: 240000 })
  const tick = s => p.evaluate(async s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) { window.tick(1 / 60); if (i % 6 === 5) await new Promise(r => setTimeout(r, 0)) } await new Promise(r => setTimeout(r, 0)) }, s)
  const until = (js, most = 90) => p.evaluate(async ([js, most]) => { const f = new Function('return (' + js + ')'); for (let i = 0; i < most * 60; i++) { if (f()) return i / 60; window.tick(1 / 60); if (i % 4 === 3) await new Promise(r => setTimeout(r, 0)) } return -1 }, [js, most])
  for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
    const [cmd, ...rest] = s.split(' '), arg = rest.join(' ')
    if (cmd === 'tick') await tick(+arg)
    else if (cmd === 'until') console.log(arg, '->', (await until(arg)).toFixed(2), 's')
    else if (cmd === 'eval') await p.evaluate(arg)
    else if (cmd === 'log') console.log(arg.slice(0, 60), '=', JSON.stringify(await p.evaluate(arg)))
    else if (cmd === 'down') await p.keyboard.down(arg)
    else if (cmd === 'up') await p.keyboard.up(arg)
    else if (cmd === 'key') await p.keyboard.press(arg)
    else if (cmd === 'type') await p.keyboard.type(arg, { delay: 20 })
    else if (cmd === 'shot') await p.screenshot({ path: `${out}/${arg}.png` })
    else if (cmd === 'reel') {
      const [name, n, every, box] = rest, clip = box ? Object.fromEntries(box.split(',').map((v, i) => [['x', 'y', 'width', 'height'][i], +v])) : undefined
      for (let i = 0; i < +n; i++) { await p.screenshot({ path: `${out}/${name}-${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88, clip }); await tick(+every) }
    }
  }
} finally { await b.close() }
