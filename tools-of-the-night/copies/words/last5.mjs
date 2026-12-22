// Everything with the clock running, like somebody who plays: node .cache/real.mjs <base url> <out folder> [street,nura,code]
// Every picture the page draws is written down (where the paper lies, its words, its tip, where Glim is), and what one sees comes along as pictures.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const [base, out, parts = 'street,nura,code'] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const live = () => {
  const t0 = performance.now(); let last = t0; window.log = []; window.halt = false
  const f = t => {
    if (window.halt) return
    if (window.hold) { const b = window.game.world.body; b.x = window.hold.x; b.y = window.hold.y; b.vx = b.vy = 0 }
    window.tick(Math.min(0.05, Math.max(0, (t - last) / 1000))); last = t
    const q = document.querySelector('.says')?.showing?.(), g = window.game, w = g.world, k = w.kid.group.position, fl = g.stage?.flame, hint = [...document.querySelectorAll('.hint')].find(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden')?.getBoundingClientRect()
    const her = w.project([k.x, k.y + 1.1, k.z])
    window.log.push({ t: Math.round(t - t0), q: q && { v: q.voice, s: q.text, up: q.up, open: q.open, x0: Math.round(q.x0), y0: Math.round(q.y0), x1: Math.round(q.x1), y1: Math.round(q.y1), tx: Math.round(q.tip.x), ty: Math.round(q.tip.y), side: q.side }, her: [Math.round(her.x), Math.round(her.y)], glim: fl?.shown ? [Math.round(fl.x), Math.round(fl.y), fl.mood] : null, hint: hint && [Math.round(hint.left), Math.round(hint.top), Math.round(hint.right), Math.round(hint.bottom)], keys: g.stage?.el.querySelector('.keys')?.textContent ?? '' })
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
}
async function scene(name, at, setup, act) {
  const x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage(); p.setDefaultTimeout(900000)
  p.on('pageerror', e => console.log('ERROR', name, String(e.stack || e).slice(0, 400)))
  await p.goto(`${base}/?film&real&at=${at}`, { timeout: 900000 }); await p.waitForFunction('window.ready && window.tick', null, { timeout: 900000 })
  const calm = async n => { for (let i = 0; i < n; i += 20) await p.evaluate(() => { for (let k = 0; k < 20; k++) window.tick(1 / 60) }) }
  await calm(60); console.log(name, await p.evaluate(setup)); await calm(120)
  const c = await x.newCDPSession(p), t0 = Date.now(); let n = 0
  c.on('Page.screencastFrame', f => { void c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => 0); writeFileSync(`${out}/${name}-${String(Date.now() - t0).padStart(6, '0')}.jpg`, Buffer.from(f.data, 'base64')); n++ })
  await p.evaluate(live); await c.send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: 1366, maxHeight: 768, everyNthFrame: 2 })
  const wait = ms => p.waitForTimeout(ms), till = async (e, ms = 20000) => { try { await p.waitForFunction(e, null, { timeout: ms, polling: 60 }); return true } catch { console.log('  NEVER', e.slice(0, 90)); return false } }
  try { await act({ p, wait, till, key: k => p.keyboard.press(k), down: k => p.keyboard.down(k), up: k => p.keyboard.up(k), say: async s => console.log('  ', s, await p.evaluate(() => window.log.length)) }) } catch (e) { console.log('STOPPED', name, String(e).slice(0, 300)) }
  await c.send('Page.stopScreencast'); const log = await p.evaluate(() => { window.halt = true; return window.log }); writeFileSync(`${out}/${name}.json`, JSON.stringify(log)); console.log(name, log.length, 'pictures drawn in', ((log.at(-1)?.t ?? 0) / 1000).toFixed(1), 's,', n, 'kept'); await x.close()
}
const said = 'document.querySelector(".says")?.showing?.()?.open', quiet = '!document.querySelector(".says")?.showing?.()'
try {
  // the stairs in house 1: carried up and down, a wrong answer, then three programs with a mistake in them
  await scene('both', '65-strings', `(()=>{const g=game,w=g.world,j=w.island.lots.findIndex(l=>l.id==='65-variables'),l=w.lot(j);g.book.see('door');g.guide.stop();for(const id of ['65-strings','65-names']){g.book.levels.set(id,5);g.book.own.set(id,5);w.light(w.island.lots.findIndex(l=>l.id===id),5,false)}w.put(l.s+6,l.y);w.settle();return [j,l.s]})()`, async ({ p, wait, till, key, say }) => {
    const put = (id, n) => p.evaluate(async ([id, n, at]) => { const { spots } = await import(at + '/src/world/shot.ts'), g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), f = w.island.lots[i].flip ? -1 : 1; g.guide.stop(); for (let k = 0; k < n; k++) g.book.win(id, k, null, ''); g.book.levels.set(id, n); g.book.own.set(id, n); w.light(i, n, false); const at0 = spots(n, f).you; w.put(l.s + at0[0], l.y + at0[1] + 0.5); w.settle(); for (let q = 0; q < 90; q++) window.tick(1 / 60); window.hold = false && n ? { x: l.s + at0[0], y: l.y + at0[1] } : null; void g.open(i, n); return [at0, f] }, [id, n, base])
    for (const [id, n, most] of [['65-strings', 1, 6]]) {
      console.log(id, n, JSON.stringify(await put(id, n))); await wait(1500); let slips = 0, moved = 0
      for (let k = 0; k < most; k++) {
        await till('/Go on|Which line|This one|this one|Light it|Next gap|answer|turn|carry|step/.test(game.stage.el.querySelector(".keys")?.textContent ?? "") || !!document.querySelector(".answer textarea")', 25000); await till(said, 5000); await wait(500)
        const at = await p.evaluate(() => { const k = game.world.kid.group.position, q = document.querySelector('.says')?.showing?.(), a = game.world.project([k.x, k.y + 1.1, k.z]); return { keys: game.stage.el.querySelector('.keys')?.textContent ?? '', slip: !!document.querySelector('.answer textarea'), says: q?.text, box: q && [q.side, q.x0, q.y0, q.x1, q.y1, q.tip.x, q.tip.y].map(v => typeof v === 'number' ? Math.round(v) : v), her: [Math.round(a.x), Math.round(a.y)] } }); console.log('  ', JSON.stringify(at))
        await p.screenshot({ path: `${out}/${id}-${n}-${k}.png` })
        if (/Light it|Next gap/.test(at.keys)) break
        if (at.slip && slips < 1) { slips++; await p.keyboard.type('SPOON', { delay: 60 }); await wait(200); await key('Enter'); await wait(1300); await p.screenshot({ path: `${out}/${id}-${n}-answer.png` }) }
        else if (/Which line|This one/.test(at.keys)) { await key('ArrowDown'); await wait(250); await key('Enter'); await wait(700) }
        else { await key('Enter'); await wait(600) }
      }
      await p.evaluate(() => { window.hold = null })
      for (let k = 0; k < 4 && await p.evaluate(() => !!game.busy || !!game.scene); k++) { await key('Escape'); await wait(1100) } await till('!game.busy && !game.scene', 20000); await wait(400)
    }
  })
} finally { await b.close() }
