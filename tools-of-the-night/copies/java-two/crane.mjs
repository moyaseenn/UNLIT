// node .cache/crane.mjs [--sizes=1366x768,1093x520,1920x1080] [--gaps="* 2|- 3"] [--film=40 --every=5 --skip=0] [--tag=x] [--clip=x,y,w,h] [--eval=js]
// Opens The Crane, first floor, in the real street like a player does (keys only), looks at the writing screen, writes into the gaps and films the run.
import { browser, done } from './one.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const arg = (n, or) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? or, has = n => process.argv.includes(`--${n}`)
const dir = new URL('./shots/crane/', import.meta.url).pathname; mkdirSync(dir, { recursive: true })
const id = arg('at', '65-variables'), many = +arg('film', 0), every = +arg('every', 5), skip = +arg('skip', 0), cols = +arg('cols', 4), tag = arg('tag', ''), gaps = arg('gaps', '').split('|').filter(Boolean)
const b = await browser(), t0 = Date.now(), since = () => Math.round((Date.now() - t0) / 1000) + ' s'
for (const size of arg('sizes', '1366x768').split(',')) {
  const [W, H] = size.split('x').map(Number), p = await b.newPage({ viewport: { width: W, height: H } }), shots = []
  p.on('pageerror', e => console.log(size, 'pageerror', e.message.slice(0, 300), (e.stack ?? '').split('\n').slice(1, 4).join(' | ').slice(0, 400)))
  p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /shader|webgl|program|GL_/i.test(m.text())) || m.text().startsWith('LOG')) console.log(size, m.type(), m.text().slice(0, 900)) })
  await p.addInitScript({ path: new URL('../tools/watch/clock.js', import.meta.url).pathname })
  await p.goto(`http://127.0.0.1:4186/?at=${id}&full`, { timeout: 240000 })
  await p.waitForFunction(() => window.ready && window.game?.world?.island && !window.game.scene, null, { timeout: 240000 }).catch(() => console.log(size, 'not ready'))
  console.log(size, 'in the street', since())
  await p.waitForTimeout(700)
  const shot = async (n, clip) => { const f = `${dir}${tag}${size}-${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 90, clip, timeout: 120000 }); shots.push(f) }
  if (has('street')) await shot('street')
  for (let k = 0; k < 14 && !(await p.evaluate(() => window.game.busy)); k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(220) }
  await p.waitForFunction(() => !window.game.stage.el.classList.contains('away'), null, { timeout: 90000 }).catch(() => console.log(size, 'the door never opened'))
  // through the small game: whatever is asked is answered from the run itself, so only Enter and what the question wants
  for (let k = 0; k < 90; k++) {
    const s = await p.evaluate(() => ({ keys: [...document.querySelectorAll('.stage .keys button')].map(x => x.textContent).join(' '), ask: !!document.querySelector('.stage input') }))
    if (/Light it|Next gap/.test(s.keys)) break
    if (s.ask) { const n = (globalThis.asked = (globalThis.asked ?? 0) + 1); await p.keyboard.type(n % 2 ? '8' : '-2'); await p.keyboard.press('Enter') } else await p.keyboard.press(s.keys.includes('Go on') ? 'Enter' : 'Shift')
    await p.waitForTimeout(450)
  }
  await p.waitForTimeout(2200); await shot('write')
  if (arg('eval')) console.log(size, JSON.stringify(await p.evaluate(arg('eval'))))
  if (gaps.length) {
    for (const [i, g] of gaps.entries()) { await p.keyboard.type(g); if (i < gaps.length - 1) await p.keyboard.press('Enter'); await p.waitForTimeout(250) }
    await p.waitForTimeout(500); await shot('filled')
  }
  const c = arg('clip'), clip = c ? (([x, y, w, h]) => ({ x: Math.round(x * W), y: Math.round(y * H), width: Math.round(w * W), height: Math.round(h * H) }))(c.split(',').map(Number)) : undefined, film = []
  if (many) {
    await p.evaluate(() => window.film.start()); await p.keyboard.press('Enter')
    if (skip) await p.evaluate(k => window.film.tick(k), skip)
    for (let i = 1; i <= many; i++) { await p.evaluate(k => window.film.tick(k), every); const n = shots.length; await shot('f' + String(i).padStart(3, '0'), clip); film.push(shots[n]) }
    const q = await b.newPage({ viewport: { width: Math.min(2000, cols * (clip?.width ?? W) + 20), height: 100 } })
    for (let s = 0; s < film.length; s += cols * 5) {
      const part = film.slice(s, s + cols * 5)
      await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;background:#fff">${part.map((f, i) => `<div style="position:relative;font:bold 15px sans-serif;color:#fff"><img src="data:image/jpeg;base64,${readFileSync(f).toString('base64')}" style="width:100%;display:block"><span style="position:absolute;right:6px;bottom:4px;background:#000a;padding:1px 5px">${skip + (s + i + 1) * every}</span></div>`).join('')}`)
      await q.waitForTimeout(500); await q.screenshot({ path: `${dir}${tag}${size}-sheet${Math.floor(s / (cols * 5)) + 1}.jpg`, type: 'jpeg', quality: 86, fullPage: true, timeout: 120000 })
    }
    await q.close()
  }
  console.log(size, shots.length, 'pictures', since()); await p.close()
}
await done()
