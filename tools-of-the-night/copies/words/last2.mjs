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
    // who calls somebody who comes from the left, the way one gets there
    for (const [id, say] of [['65-variables', 'This way. Come to my lamp.'], ['65-names', 'You there. Come over here to my light, please.']]) {
      await p.evaluate(([id, say]) => { const g = game, w = g.world, j = w.island.lots.findIndex(l => l.id === id), l = w.lot(j); g.guide.stop(); w.put(l.s - 12, l.y); w.settle(); g.guide.start(j, { say, again: 'Here I am.', key: true }) }, [id, say])
      await till(said, 9000); await wait(350); await p.screenshot({ path: `${out}/${id}-far.png` }); await p.keyboard.down('ArrowRight'); await wait(450); await p.screenshot({ path: `${out}/${id}-runs.png` }); await till(`game.world.body.x > game.world.lot(game.world.island.lots.findIndex(l => l.id === '${id}')).s - 5`, 9000); await p.keyboard.up('ArrowRight')
      for (let n = 0; n < 4; n++) { await wait(900); await p.screenshot({ path: `${out}/${id}-${n}.png` }) } await wait(2500)
    }
    const put = (id, n, x) => p.evaluate(([id, n, x]) => { const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), f = w.island.lots[i].flip ? -1 : 1; g.guide.stop(); for (let k = 0; k < n; k++) g.book.win(id, k, null, ''); g.book.levels.set(id, n); g.book.own.set(id, n); w.light(i, n, false); w.put(l.s + x * f, l.y + 3.6 * n); w.settle(); void g.open(i, n) }, [id, n, x])
    // house 2, light 3: which one will be on the sign?
    await put('65-names', 2, -3.75); await wait(1200); let took = 0
    for (let n = 0; n < 9; n++) {
      await till('/Go on|Light it|Next gap/.test(game.stage.el.querySelector(".keys")?.textContent ?? "") || !!document.querySelector(".tickets .ticket")', 40000); await wait(900)
      const at = await p.evaluate(() => ({ keys: game.stage.el.querySelector('.keys')?.textContent ?? '', cards: [...document.querySelectorAll('.tickets .ticket span')].map(e => e.textContent), says: document.querySelector('.says')?.showing?.()?.text })); await say(JSON.stringify(at))
      if (at.cards.length > 1 && !took) { took++; await p.screenshot({ path: `${out}/cards-0.png` }); await key(String(at.cards.findIndex(c => !/Error/.test(c)) + 1)); for (let k = 1; k < 13; k++) { await wait(600); await p.screenshot({ path: `${out}/cards-${k}.png` }) } }
      else if (/Light it|Next gap/.test(at.keys)) break
      else { await key('Enter'); await wait(700) }
    }
  })
} finally { await b.close() }
