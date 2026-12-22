// node .cache/film.mjs <url> <folder> <w> <h> '<steps>'  Films the game picture by picture: after "roll" the page's own clock only moves when a picture is taken, so a busy laptop makes the film slower to shoot and never less smooth.
// steps: wait ms; open <lot>,<floor>; key K; type text; down K; up K; until <js>; eval <js>; click x,y; roll [fps]; cut; shot name
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [url, dir, w = '1366', h = '768', steps = ''] = process.argv.slice(2)
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.DPR ?? 1) })
p.on('console', m => { if (['error'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.clock.install()
await p.route('**/assets/paint/**', r => { const f = 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/assets/paint/')[1]; return f.endsWith('.webp') && existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue() }) // (the server only knows the files that were there when it started)
await p.goto(url, { timeout: 150000 })
await p.waitForFunction(() => window.ready && window.game?.world?.island?.lots, null, { timeout: 150000 }).catch(e => console.log('not ready', e.message))
const log = [], ruled = process.env.RULER ? readFileSync(new URL('./ruler.js', import.meta.url), 'utf8') : ''; if (ruled) await p.evaluate(ruled)
const rule = async () => { if (ruled) { const r = await p.evaluate(() => window.ruler()).catch(e => ({ error: e.message.slice(0, 200) })); r.n = n; log.push(r) } }
let rolling = 0, n = 0, late = 0
const frames = async ms => { late += ms; const gap = 1000 / rolling; while (late >= gap) { late -= gap; await p.clock.runFor(gap); await rule(); if (process.env.BLIND) n++; else await p.screenshot({ path: `${dir}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }) } }
const until = async test => { const t0 = Date.now(); for (;;) { if (await p.evaluate(test)) return; if (Date.now() - t0 > 60000) return console.log('until failed:', test); if (rolling) await frames(1000 / rolling); else await p.waitForTimeout(60) } }
for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
  const [cmd, ...rest] = s.split(' '), arg = rest.join(' ')
  if (cmd === 'wait') await (rolling ? frames(+arg) : p.waitForTimeout(+arg))
  else if (cmd === 'roll') { rolling = +(arg || 30); for (const more of [2500, 6000, 15000, 40000]) { try { await p.clock.pauseAt(await p.evaluate(n => Date.now() + n, more)); break } catch (e) { if (more === 40000) throw e } } }
  else if (cmd === 'cut') { rolling = 0; await p.clock.resume() }
  else if (cmd === 'type') for (const ch of arg.replace(/\\n/g, '\n')) { await p.keyboard.type(ch); await (rolling ? frames(110) : p.waitForTimeout(60)) }
  else if (cmd === 'key') await p.keyboard.press(arg)
  else if (cmd === 'down') await p.keyboard.down(arg)
  else if (cmd === 'up') await p.keyboard.up(arg)
  else if (cmd === 'shot') await p.screenshot({ path: `${dir}/${arg}.png` })
  else if (cmd === 'file') console.log(JSON.stringify(await p.evaluate(readFileSync(arg, 'utf8'))))
  else if (cmd === 'eval') console.log(JSON.stringify(await p.evaluate(arg)))
  else if (cmd === 'until') await until(arg)
  else if (cmd === 'open') { const [lot, f = '0'] = arg.split(','); await p.evaluate(([lot, f]) => { const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === lot); for (let k = 0; k < +f; k++) w.light(i, k + 1, false); w.put(w.lot(i).s - 1.2, w.lot(i).y + +f * 6.2); void import('/src/game/door.ts').then(m => m.enter(g, i, +f)) }, [lot, f]) }
  else if (cmd === 'click') { const [x, y] = arg.split(',').map(Number); await p.mouse.click(x, y) }
}
await b.close(); if (log.length) writeFileSync(`${dir}/log.json`, JSON.stringify(log))
if (n && !process.env.BLIND) { if (process.env.MP4) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', process.env.FPS ?? '30', '-i', `${dir}/%04d.jpg`, '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', `${dir}/film.mp4`]); console.log(n, 'pictures') }
