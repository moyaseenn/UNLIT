// node .cache/street.mjs 66-recursion:floor0 66-sort:floor1 …   opens a door in the real street and looks at the picture beside the sign.
//   --film=40 --every=5   after Meta+Enter: so many pictures, one every so many sixtieths of a second (the page's own time, however slow the Mac is)
//   --skip=0  ticks before the first one   --clip  only the picture's corner   --open  the small game instead of the writing   --size=1366x768
import { browser, done } from './one.mjs'
import { readFileSync, rmSync } from 'node:fs'
const arg = (n, or) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? or, has = n => process.argv.includes(`--${n}`)
const jobs = process.argv.slice(2).filter(a => !a.startsWith('-')).map(a => a.split(':')), [W, H] = arg('size', '1366x768').split('x').map(Number)
const dir = new URL('./shots/street/', import.meta.url).pathname, many = +arg('film', 0), every = +arg('every', 5), skip = +arg('skip', 0), cols = +arg('cols', 3), tag = arg('tag', '')
const b = await browser()
const t0 = Date.now(), since = () => Math.round((Date.now() - t0) / 1000) + ' s'
for (const [id, step = 'floor0'] of jobs) {
  const p = await b.newPage({ viewport: { width: W, height: H } }), shots = []
  p.on('pageerror', e => console.log(id, step, 'pageerror', e.message.slice(0, 300), (e.stack ?? '').split('\n').slice(1, 4).join(' | ').slice(0, 300)))
  p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /shader|webgl|program/i.test(m.text()))) console.log(id, step, m.type(), m.text().slice(0, 900)) })
  await p.addInitScript({ path: new URL('../tools/watch/clock.js', import.meta.url).pathname })
  await p.goto(`http://127.0.0.1:4186/?at=${id}&full`, { timeout: 180000 })
  await p.waitForFunction(() => window.ready && window.game?.world?.island && !window.game.scene, null, { timeout: 180000 }).catch(e => console.log(id, 'not ready'))
  await p.evaluate(async ([id, step, open]) => {
    const { places } = await import('/src/content/town/all.ts'), pl = places.get(id), k = step.startsWith('floor') ? pl.floors[+step.slice(5)] : step.startsWith('return') ? pl.returns[+step.slice(6)] : pl.beacon
    const one = { ...k }; if (!open) { one.opener = { kind: 'none' }; one.tell = ['Look at the picture.']; if (typeof one.task === 'object') { one.task = { ...one.task, starter: one.task.answers[0] }; delete one.task.frame } }
    pl.floors[0] = one; pl.arrive = 'Come in.'
    const g = window.game, i = g.world.island.lots.findIndex(l => l.id === id), l = g.world.lot(i), f = g.world.island.lots[i].flip; g.world.put(l.s + 3.45 * f, l.y)
  }, [id, step, has('open')])
  if (has('cost')) await p.evaluate(async () => {
    const { Shelf } = await import('/src/world/shelf.ts'), was = Shelf.prototype.piece; window.cost = { made: 0, ms: 0, worst: [], frames: [] }
    Shelf.prototype.piece = function (k, ...r) { if (this.made.has(k)) return was.call(this, k, ...r); const t = performance.now(), g = was.call(this, k, ...r), d = performance.now() - t; window.cost.made++; window.cost.ms += d; window.cost.worst.push([Math.round(d * 10) / 10, k.slice(0, 30)]); return g }
  })
  await p.waitForTimeout(700)
  for (let k = 0; k < 14 && !(await p.evaluate(() => window.game.busy)); k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(220) }
  await p.waitForFunction(() => !window.game.stage.el.classList.contains('away'), null, { timeout: 60000 }).catch(() => console.log(id, 'the door never opened'))
  for (let k = 0; k < 40; k++) { const s = await p.evaluate(() => ({ keys: [...document.querySelectorAll('.stage .keys button')].map(x => x.textContent).join(' '), up: window.game.stage.picture.up })); if (has('open') ? /more|night|This one|less/.test(s.keys) : s.keys.includes('Light it')) break; await p.keyboard.press(s.keys.includes('Go on') ? 'Enter' : 'Shift'); await p.waitForTimeout(400) }
  if (!has('open')) await p.evaluate(async id => { const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'); window.game.stage.editor.write((await specOf(places.get(id), 'floor0', true)).answers[0]) }, id)
  await p.waitForTimeout(1800)
  const over = await p.evaluate(() => window.game.stage.plan.over), clip = has('top') ? { x: 0, y: 0, width: W, height: Math.min(H, Math.round(over.y1 + 70)) } : has('clip') ? { x: 0, y: 0, width: Math.min(W, Math.round(over.x1 + 26)), height: Math.round(over.y1 + 60) } : undefined
  const shot = async n => { const f = `${dir}${id}-${step}${tag}-${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 88, clip, timeout: 120000 }); shots.push(f) }
  await shot('00'); console.log(id, step, 'open', since())
  if (has('log')) await p.evaluate(() => { const pic = window.game.stage.picture, by = pic.by; for (const f of ['board', 'aim']) { const was = by[f].bind(by); let last = ''; by[f] = (...a) => { const now = JSON.stringify(a); if (now !== last) console.info('LOG', f, now.slice(0, 160), 'tick', window.film.n); last = now; return was(...a) } } })
  p.on('console', m => { if (m.text().startsWith('LOG')) console.log(m.text()) })
  if (many) {
    const n = await p.evaluate(() => window.film.n); await p.evaluate(() => window.film.start())
    if (has('open')) await p.keyboard.press(arg('key', 'ArrowUp')); else await p.keyboard.press('Meta+Enter')
    if (skip) await p.evaluate(k => window.film.tick(k), skip)
    let was = false, gone = 0; for (let i = 1; i <= many && gone < 4; i++) { await p.evaluate(k => window.film.tick(k), every); await shot(String(i).padStart(3, '0')); if (has('end')) { const up = await p.evaluate(() => !!window.game.stage.picture.up); if (up) { was = true; gone = 0 } else if (was) gone++ } }
  }
  console.log(id, step, shots.length, 'pictures', since())
  await p.screenshot({ path: `${dir}${id}-${step}${tag}-last.jpg`, type: 'jpeg', quality: 80, timeout: 120000 })
  console.log(id, step, 'AT THE END', await p.evaluate(() => { const s = window.game.stage, q = s.picture, d = window.game.world.ink; return JSON.stringify({ up: !!q.up, has: q.has, by: !!q.by, i: q.i, moments: q.moments?.length, def: q.def, size: q.size, rect: q.rect, bodies: q.bodies?.size, level: d.level, keys: [...document.querySelectorAll('.stage .keys button')].map(x => x.textContent).join(' ') }) }))
  if (has('cost')) console.log(id, step, 'COST', await p.evaluate(() => { const c = window.cost, i = window.game.world.ink?.gl?.info?.render, by = window.game.stage.picture.by; let meshes = 0, tris = 0; by.group?.traverse(o => { if (o.isMesh && o.visible) { meshes++; tris += (o.geometry.index?.count ?? o.geometry.getAttribute('position').count) / 3 } }); return JSON.stringify({ made: c.made, ms: Math.round(c.ms), worst: c.worst.sort((a, b) => b[0] - a[0]).slice(0, 6), meshes, tris: Math.round(tris), calls: i?.calls }) }))
  const per = +arg('per', 30); for (let n = 0; n * per < shots.length; n++) { const part = shots.slice(n * per, (n + 1) * per), q = await b.newPage({ viewport: { width: 1900, height: 100 } })
  await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px;background:#fff">${part.map((s, i) => `<div style="position:relative;font:bold 15px sans-serif;color:#fff"><img src="data:image/jpeg;base64,${readFileSync(s).toString('base64')}" style="width:100%;display:block"><span style="position:absolute;right:6px;bottom:4px;background:#000a;padding:0 4px">${n * per + i}</span></div>`).join('')}</body>`)
  await q.waitForTimeout(700); await q.screenshot({ path: `${dir}sheet-${id}-${step}${tag}-${n + 1}.jpg`, type: 'jpeg', quality: 82, fullPage: true, timeout: 120000 }); await q.close() }
  await p.close()
}
await done()
