// The end of a program, picture by picture: what happens after the last key, with everything both lamps do written beside it.
//   node ends.mjs <out folder> <house:floor>[,…]     floor 3 is the roof. env: URL, STEP (60ths of a second between two pictures, 12), SIZE, FROM=call (starts when they begin to call, else when the program runs), MORE (seconds after it's over, 6)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const T = '/Users/yaseenmo/Developer/unlit-try/live/people-a/tools/watch/', [out, jobs] = process.argv.slice(2), url = process.env.URL || 'http://127.0.0.1:4174', step = +(process.env.STEP || 12), more = +(process.env.MORE || 6), [W, H] = (process.env.SIZE || '960x600').split('x').map(Number); mkdirSync(out, { recursive: true })
for (const job of jobs.split(',')) {
  const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const [id, f] = job.split(':'), floor = +f, p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), t0 = Date.now(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
  await p.addInitScript({ path: T + 'clock.js' }); await p.addInitScript({ path: T + 'lantern.js' })
  await p.goto(`${url}/?film&at=${id}`, { waitUntil: 'commit', timeout: 420000 }); await p.waitForFunction(() => window.tick && window.game && !window.game.scene, null, { timeout: 420000 }); await p.waitForTimeout(1200)
  const told = await p.evaluate(async ([id, floor]) => {
    const g = game, i = g.world.island.lots.findIndex(l => l.id === id), l = g.world.lot(i), flip = g.world.island.lots[i].flip
    const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { spots } = await import('/src/world/shot.ts')
    for (let n = 0; n < floor; n++) { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2'][n]), want = s.task.checks[0]?.want, a = g.world.answer(i, n); a.keep(shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true)); g.book.win(id, n, a.shown, s.answers[0]) }
    if (floor) g.world.light(i, floor); g.world.settle()
    const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][floor]); g.book.keep(s.id, s.starter)
    const z = spots(floor, flip), o = g.world.places[i].owner; g.world.stand(o, l, ...z.owner); g.world.put(l.s + z.you[0] + 3 * Math.sign(z.you[0] - z.owner[0]) * (floor ? 0 : 1), l.y + floor * 3.6); window.end = { i, s: l.s, y: l.y }
    let parts = null
    if (s.holes) { if (s.any) parts = s.holes.map(() => null); else { const q = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), rows = s.starter.split('\n').map((t, n) => { let at = 0, re = ''; for (const h of s.holes.filter(h => h.line === n + 1)) { re += q(t.slice(at, h.c0)) + '([^\\n]*?)'; at = h.c1 } return re + q(t.slice(at)) }); parts = s.answers.map(a => new RegExp(`^${rows.join('\\n')}\\s*$`).exec(a.trimEnd())).find(Boolean)?.slice(1) ?? null } }
    return { answer: s.answers[0], parts }
  }, [id, floor])
  await p.evaluate(() => { game.world.every = 1e9; film.start() })
  const look = k => p.evaluate(k => {
    const w = game.world; w.every = k; w.drawn = 1; film.tick(k)
    const g = game.guide, e = window.end, o = w.places[e.i].owner, l = g.lamp ?? g.old?.find(q => q.who === o)?.lamp, h = g.holds ?? g.old?.find(q => q.who === o)?.holds, kid = w.kid, r = n => (n === undefined || n === null ? null : +n.toFixed(2)), says = document.querySelector('.says')?.showing?.()
    return { busy: game.busy, keys: game.stage.el.querySelector('.keys')?.textContent ?? '', row: { shot: w.shot.k + (w.shot.view ? ' ' + w.shot.view : ''), raise: r(w.raise), stick: kid.upright ? 'up' : kid.aside ? 'back' : 'front', glim: w.glim?.where ?? '', she: [r(w.body.x - e.s), r(w.body.y - e.y)], light: [r(kid.light.x - kid.group.position.x), r(kid.light.y - kid.group.position.y)], he: [r(o.along - e.s), r(o.at.y - e.y), o.pose], his: l ? [r(l.lamp.r), r(h?.down), l.group.visible, r(l.group.position.y - e.y)] : null, level: r(w.level(e.i)), says: says?.up ? says.voice + ': ' + says.text.slice(0, 50) : '' } }
  }, k)
  const rows = []; let n = 0, films = process.env.FROM === 'call', wrote = false, over = 0, waits = 0
  const film = async s => { const name = `${id}-${floor}-${String(n).padStart(3, '0')}`; await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 82 }); rows.push(`${String(n++).padStart(3)} ${JSON.stringify(s.row)}`) }
  for (let k = 0; k < 1500 && over * step < more * 60 && Date.now() - t0 < 560000; k++) {
    const s = await look(step); if (films) await film(s)
    if (wrote && !s.busy) { over++; continue }
    if (!s.busy && k * step > 90 && !wrote) { if (k % 5 === 0) await p.keyboard.press('Enter'); continue }
    if (/Light it|Next gap/.test(s.keys) && !wrote) {
      wrote = true; if (told.parts) for (const [q, w] of told.parts.entries()) { if (q) { await p.keyboard.press('Tab'); await look(3) } await p.keyboard.type(w ?? 'HELLO'); await look(3) } else await p.evaluate(a => { const e = game.stage.editor; e.write(a); e.focus() }, told.answer)
      const q = await look(20); await p.keyboard.press(/⌘/.test(q.keys) ? 'Meta+Enter' : 'Enter'); films = true; continue
    }
    if (/Climb it|Go on|Try that|Light the big lamp/.test(s.keys)) { if (++waits * step > 100) { waits = 0; await p.keyboard.press('Enter') } } else waits = 0
  }
  const heard = (await p.evaluate(() => window.heard))?.lanterns ?? []; for (const [i, h] of heard.entries()) if (h.picture) { writeFileSync(`${out}/${id}-${floor}-covers-${i}.jpg`, Buffer.from(h.picture.split(',')[1], 'base64')); delete h.picture }
  writeFileSync(`${out}/${id}-${floor}.txt`, rows.join('\n') + '\n'); console.log(job, wrote ? '' : 'NEVER WROTE', over ? 'over' : 'NOT OVER', `${n} pictures, ${Math.round((Date.now() - t0) / 1000)} s`); for (const h of heard) console.log('   ', JSON.stringify(h)); if (!heard.length) console.log('    no lantern on a face or a letter')
  await b.close()
}
