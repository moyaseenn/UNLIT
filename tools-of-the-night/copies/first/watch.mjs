// node .cache/watch.mjs <url> <out dir> <w> <h> '<steps>'
// Like play.mjs, but takes a picture every `every` ms the whole time and writes down what was on the screen: where she is, which words are up, how fast it runs.
// steps, one per ";": wait ms | gwait SECONDS of the game | hold KEY SECONDS of the game | down KEY | up KEY | key KEY | type TEXT | until JS | shot NAME | eval JS | every MS | click x,y
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const [url, out, w = '1366', h = '768', steps = 'wait 5000'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
p.on('console', m => { if (m.type() === 'error') console.log('error', m.text().slice(0, 300)) })
await p.goto(url, { timeout: 180000, waitUntil: 'commit' })
await p.waitForFunction(() => window.ready, null, { timeout: 240000 }).catch(e => console.log('not ready', e.message))
await p.waitForFunction(() => window.game?.world?.island, null, { timeout: 240000 }).catch(e => console.log('no island', e.message))
await p.evaluate(() => { let n = 0; window.__fps = 0; const f = () => { n++; requestAnimationFrame(f) }; requestAnimationFrame(f); setInterval(() => { window.__fps = n; n = 0 }, 1000) })
const t0 = Date.now(); let every = 1000, stop = false, k = 0
const log = []
const look = () => p.evaluate(() => {
  const g = window.game, w = g.world, b = w.body, vis = e => { const s = getComputedStyle(e); return +s.opacity > 0.3 && s.visibility !== 'hidden' && s.display !== 'none' }
  const words = [...document.querySelectorAll('.hint.on, .news.on, .map-key.in, .rope .note, .say, .told, .beat, .keys, .foot')].filter(vis).map(e => (e.className.split(' ')[0] + ': ' + e.textContent.trim().replace(/\s+/g, ' ')).slice(0, 80))
  const i = w.island.strip.lotAt(b.x).i, l = w.island.strip.lots[i]
  return { c: +g.clock.toFixed(1), x: +b.x.toFixed(1), y: +b.y.toFixed(1), at: w.island.lots[i].id, lx: +(b.x - l.s).toFixed(1), on: b.on?.id ?? '-', scene: g.scene, busy: g.busy, push: !!g.push, fps: window.__fps, words }
}).catch(() => null)
const loop = (async () => { while (!stop) { const t = Date.now(), n = String(k++).padStart(3, '0'), s = ((t - t0) / 1000).toFixed(1); await p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 72 }).catch(() => {}); const q = await look(); if (q) { log.push(`${n} ${s}s c${q.c} ${q.at} x${q.lx} y${q.y} on ${q.on}${q.scene ? ' SCENE' : ''}${q.push ? ' push' : ''}${q.busy ? ' CODE' : ''} ${q.fps}fps | ${q.words.join(' | ')}`) } await new Promise(r => setTimeout(r, Math.max(0, every - (Date.now() - t)))) } })()
for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
  const [cmd, ...rest] = s.split(' '), arg = rest.join(' ')
  log.push(`--- ${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`)
  if (cmd === 'wait') await p.waitForTimeout(+arg)
  else if (cmd === 'gwait') await p.waitForFunction(t => (window.__g ??= {}, window.__g.t ??= window.game.clock + t, window.game.clock >= window.__g.t), +arg, { timeout: 120000, polling: 'raf' }).then(() => p.evaluate(() => { window.__g.t = undefined })).catch(() => log.push('gwait failed'))
  else if (cmd === 'hold') { const [k, t] = arg.split(' '); await p.evaluate(({ k, t }) => new Promise(done => { const ev = n => new KeyboardEvent(n, { code: k, key: k === 'Space' ? ' ' : k, bubbles: true, cancelable: true }), g = window.game, end = g.clock + t; (document.activeElement ?? document.body).dispatchEvent(ev('keydown')); const f = () => { if (g.clock >= end) { (document.activeElement ?? document.body).dispatchEvent(ev('keyup')); done() } else requestAnimationFrame(f) }; f() }), { k, t: +t }) }
  else if (cmd === 'down') await p.keyboard.down(arg)
  else if (cmd === 'up') await p.keyboard.up(arg)
  else if (cmd === 'key') await p.keyboard.press(arg)
  else if (cmd === 'type') await p.keyboard.type(arg, { delay: 60 })
  else if (cmd === 'click') { const [x, y] = arg.split(',').map(Number); await p.mouse.click(x, y) }
  else if (cmd === 'every') every = +arg
  else if (cmd === 'until') await p.waitForFunction(arg, null, { timeout: 180000 }).catch(() => log.push('until failed: ' + arg))
  else if (cmd === 'shot') await p.screenshot({ path: `${out}/${arg}.png` })
  else if (cmd === 'eval') log.push(JSON.stringify(await p.evaluate(arg)))
}
stop = true; await loop; await b.close()
writeFileSync(`${out}/log.txt`, log.join('\n')); console.log(log.join('\n'))
