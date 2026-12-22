// node .cache/play.mjs <url> <out prefix> <w> <h> '<steps>'  steps: "wait 500; shot a; type print(stop); key Enter; key Control+Enter"
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
const [url, out, w = '1440', h = '810', steps = 'shot a'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) })
p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.route('**/assets/paint/**', r => { const f = 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/assets/paint/')[1]; return f.endsWith('.webp') && existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue() }) // (the server only knows the files that were there when it started)
await p.goto(url, { timeout: 150000 })
await p.waitForFunction(() => window.ready, null, { timeout: 150000 }).catch(e => console.log('not ready', e.message))
for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
  const [cmd, ...rest] = s.split(' ')
  const arg = rest.join(' ')
  if (cmd === 'wait') await p.waitForTimeout(+arg)
  else if (cmd === 'shot') await p.screenshot({ path: `${out}-${arg}.png` })
  else if (cmd === 'type') await p.keyboard.type(arg.replace(/\\n/g, '\n'), { delay: 18 })
  else if (cmd === 'key') await p.keyboard.press(arg)
  else if (cmd === 'down') await p.keyboard.down(arg)
  else if (cmd === 'up') await p.keyboard.up(arg)
  else if (cmd === 'eval') console.log(JSON.stringify(await p.evaluate(arg)))
  else if (cmd === 'until') await p.waitForFunction(arg, null, { timeout: 20000 }).catch(e => console.log('until failed:', arg))
  else if (cmd === 'film') { const [name, n, gap] = arg.split(','); const t0 = Date.now(); for (let i = 0; i < +n; i++) { await p.waitForTimeout(Math.max(0, t0 + i * +gap - Date.now())); await p.screenshot({ path: `${out}-${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }) } console.log(name, 'took', Date.now() - t0) }
  else if (cmd === 'click') { const [x, y] = arg.split(',').map(Number); await p.mouse.click(x, y) }
}
await b.close()
