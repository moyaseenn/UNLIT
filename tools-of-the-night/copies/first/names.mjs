// node .cache/names.mjs <out> <w> <h> <65-strings:0,65-strings:1>   who are Glim and N.? Goes through a floor with real keys: Enter until something can be typed, lights it empty (Glim talks), then asks for a hint (the first paper of N.)
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, list = '65-strings:0'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const item of list.split(',')) {
  const [id, c] = item.split(':'), climb = +c, name = `${id.slice(3)}-${climb}`, x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage()
  p.on('pageerror', e => console.log(name, 'ERROR', String(e.stack || e).slice(0, 400)))
  try {
    await p.goto(`http://127.0.0.1:${port}/?full&film&at=${id}`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && !window.game.scene', null, { timeout: 240000 }); await p.waitForTimeout(600)
    await p.evaluate(async ([id, climb]) => {
      const g = game, w = g.world, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { spots } = await import('/src/world/shot.ts')
      const i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip, sign = async n => { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][n]), want = s.task.checks[0]?.want; return shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? ''), typeof want === 'string') }
      for (const k of ['opening', 'name', 'door']) g.book.see(k)
      for (let n = 0; n < climb; n++) { const a = w.answer(i, n), q = await sign(n); a.keep(q); g.book.win(id, n, q) } if (climb) w.light(i, climb); w.settle()
      const ink = w.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
      const { you } = spots(climb, flip); w.put(l.s + you[0] - (climb ? 0.8 : 1.4), l.y + you[1]); w.settle()
    }, [id, climb])
    let t = 0, k = 0; const T = async n => { for (let left = n; left > 0; left -= 6) { const m = Math.min(6, left); await p.evaluate(m => { for (let i = 0; i < m; i++) { window.__draw = i === m - 1; window.tick(1 / 60) } }, m); await p.waitForTimeout(3) } t += n / 60 }, shot = async what => p.screenshot({ path: `${out}/${name}-${String(k++).padStart(2, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 88, type: 'jpeg' })
    const seen = () => p.evaluate(() => ({ busy: game.busy, glim: game.book.seen('glim'), n: game.book.seen('n'), says: [...document.querySelectorAll('.bubble, .scrap, .say, [class*=bubble]')].filter(e => e.offsetWidth && getComputedStyle(e).opacity > 0.4).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 160)), keys: [...document.querySelectorAll('button, .prompt, kbd')].filter(e => e.offsetWidth).map(e => e.innerText.replace(/\s+/g, ' ')).join(' | ').slice(0, 200), types: document.activeElement?.tagName }))
    await T(60); await shot('street'); let was = '', typed = false
    for (let i = 0; i < 46; i++) {
      const s = await seen(), now = JSON.stringify([s.says, s.keys]); if (now !== was) { was = now; console.log(name, t.toFixed(1), JSON.stringify(s)); await shot(s.glim ? 'glim' : 'step') }
      if (/Light it|Next gap/.test(s.keys)) { typed = true; break }
      await p.keyboard.press('Enter'); await T(40)
    }
      if (typed) for (let q = 0; q < 7; q++) { await T(q ? 90 : 60); await shot('moths') }
  if (typed) { await p.keyboard.press('Enter'); await T(20); await p.keyboard.press('Meta+Enter'); await T(80); console.log(name, 'empty', JSON.stringify(await seen())); await shot('empty'); await T(60); await p.keyboard.press('Escape'); await T(20); await p.keyboard.press('h'); await T(70); console.log(name, 'hint', JSON.stringify(await seen())); await shot('hint') }
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)) }
  await x.close()
}
await b.close(); console.log('done')
