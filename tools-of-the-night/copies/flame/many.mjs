// node .cache/many.mjs <jobs.mjs> [name …]  Several films with one browser, so they take one place in the line. A job: { name, lot, climb, code, steps, w, h, dpr, ruler, blind, walk (steps on the street, no screen) , url }
// steps: wait ms; open <lot>,<floor>; key K; type text; down K; up K; until <js>; eval <js>; click x,y; roll [fps]; cut; shot name
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
// (which films: read now that the browser is there. The name `basket` stands for whatever .cache/basket.txt says by then, so a film can still be added while we wait in line)
const [list, ...names] = process.argv.slice(2), only = names.flatMap(n => n === 'basket' ? readFileSync('.cache/basket.txt', 'utf8').split(/\s+/).filter(Boolean) : [n]), all = (await import(pathToFileURL(list).href + '?' + Date.now())).default, jobs = only.length ? only.map(n => all.find(j => j.name === n)).filter(Boolean) : all
const limit = Date.now() + 9 * 60000
async function film(url, dir, w, h, steps, env) {
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(env.DPR ?? 1) })
p.on('console', m => { if (['error'].includes(m.type())) console.log(m.type(), m.text().slice(0, 600)) })
p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
await p.clock.install()
await p.route('**/assets/paint/**', r => { const f = 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/assets/paint/')[1]; return f.endsWith('.webp') && existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue() }) // (the server only knows the files that were there when it started)
await p.goto(url, { timeout: 150000 })
await p.waitForFunction(() => window.ready && window.game?.world?.island?.lots, null, { timeout: 150000 }).catch(e => console.log('not ready', e.message))
const log = [], ruled = env.RULER ? readFileSync(new URL('./ruler.js', import.meta.url), 'utf8') : ''; if (ruled) await p.evaluate(ruled)
const rule = async () => { if (ruled) { const r = await p.evaluate(() => window.ruler()).catch(e => ({ error: e.message.slice(0, 200) })); r.n = n; log.push(r) } }
let rolling = 0, n = 0, late = 0
const frames = async ms => { late += ms; const gap = 1000 / rolling; while (late >= gap) { late -= gap; await p.clock.runFor(gap); await rule(); if (env.BLIND) n++; else await p.screenshot({ path: `${dir}/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }) } }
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
  else if (cmd === 'through') { const t1 = Date.now(); for (let k = 0; !(await p.evaluate(arg)); k++) { if (Date.now() - t1 > 60000) { console.log('through failed:', arg); break } if (k % 3 === 2) await p.keyboard.press('Enter'); if (rolling) await frames(320); else await p.waitForTimeout(320) } }
  else if (cmd === 'open') { const [lot, f = '0'] = arg.split(','); await p.evaluate(([lot, f]) => { const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === lot); for (let k = 0; k < +f; k++) w.light(i, k + 1, false); w.put(w.lot(i).s - 1.2, w.lot(i).y + +f * 6.2); void import('/src/game/door.ts').then(m => m.enter(g, i, +f)) }, [lot, f]) }
  else if (cmd === 'click') { const [x, y] = arg.split(',').map(Number); await p.mouse.click(x, y) }
}
await p.close(); if (log.length) writeFileSync(`${dir}/log.json`, JSON.stringify(log))
console.log(dir, n, 'pictures')
}
for (const j of jobs) {
  if (Date.now() > limit) { console.log('no time left for', j.name); continue }
  const t0 = Date.now(), dir = `.cache/s/${j.name}`, keep = j.code ? `eval (window.game.book.keep(${JSON.stringify(j.lot + '/floor' + j.climb)}, ${JSON.stringify(j.code).replaceAll(';', '\\x3b')}), 1); ` : ''
  const steps = j.walk ? j.walk : `wait 700; ${keep}open ${j.lot},${j.climb}; until !window.game.stage.el.classList.contains('away'); ${j.steps}`
  try { await film(j.url ?? `http://127.0.0.1:4182/?at=${j.lot}&go&full`, dir, j.w ?? 1366, j.h ?? 768, steps, { DPR: j.dpr ?? 1, RULER: j.ruler === false ? '' : '1', BLIND: j.blind ? '1' : '' }) } catch (e) { console.log(j.name, 'broke:', e.message.slice(0, 300)) }
  console.log(`${j.name}: ${((Date.now() - t0) / 1000).toFixed(0)} s`)
}
await b.close()
