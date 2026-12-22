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
    // every box a bubble keeps free, drawn over the picture: red is never covered, blue costs something
    const boxes = async (name, street) => { console.log('   ' + name + ' ' + JSON.stringify(await p.evaluate(street => {
      const say = street ? game.guide.talk.say : game.stage.glim, { keep, spare = [] } = say.o.clear(), all = []
      document.querySelectorAll('.box-of-mine').forEach(e => e.remove())
      const draw = (b, c, n) => { const e = document.createElement('div'); e.className = 'box-of-mine'; e.style.cssText = `position:fixed;z-index:99999;left:${b.x0}px;top:${b.y0}px;width:${b.x1 - b.x0}px;height:${b.y1 - b.y0}px;border:2px solid ${c};color:${c};font:12px monospace;pointer-events:none`; e.textContent = n; document.body.append(e); all.push([n, ...[b.x0, b.y0, b.x1, b.y1].map(Math.round)]) }
      keep.forEach((b, n) => draw(b, b.area ? 'orange' : 'red', 'k' + n)); spare.forEach((q, n) => draw(q.box, 'cyan', 's' + n + ':' + Math.round(q.price)))
      const q = document.querySelector('.says')?.showing?.(); return { q: q && [q.side, Math.round(q.x0), Math.round(q.y0), Math.round(q.x1), Math.round(q.y1), Math.round(q.tip.x), Math.round(q.tip.y)], free: say.place?.free, all }
    }, street))); await p.screenshot({ path: `${out}/${name}.png` }); await p.evaluate(() => document.querySelectorAll('.box-of-mine').forEach(e => e.remove())) }
    for (const [n, at] of [[0, -6], [1, 6]]) {
      await p.evaluate(([n, at]) => { const g = game, w = g.world, j = w.island.lots.findIndex(l => l.id === '65-variables'), l = w.lot(j); g.guide.stop(); w.put(l.s + at, l.y); w.settle(); g.guide.start(j, { say: ['Over here. I am at The Crane.', 'This way. Come to my lamp.'][n], again: 'Here I am.', key: true }) }, [n, at])
      await till(said, 9000); await wait(300); await boxes('street-' + n, true); await wait(1500)
    }
    await p.evaluate(() => { const g=game,w=g.world,i=w.island.lots.findIndex(l=>l.id==='65-strings'),l=w.lot(i),f=w.island.lots[i].flip?-1:1; g.guide.stop(); g.book.levels.set('65-strings',1); g.book.own.set('65-strings',1); w.light(i,1,false); w.put(l.s+3.75*f,l.y+3.6); w.settle(); void g.open(i,1) }); await wait(1200)
    let slips = 0, asked = 0
    const see = async name => { await wait(200); await boxes(name, false) }
    for (let n = 0; n < 16; n++) {
      await till('/Go on|Which line|This one|Light it|Next gap/.test(game.stage.el.querySelector(".keys")?.textContent ?? "") || !!document.querySelector(".answer textarea")', 30000); await till(said, 6000); await wait(600)
      const at = await p.evaluate(() => ({ keys: game.stage.el.querySelector('.keys')?.textContent ?? '', slip: !!document.querySelector('.answer textarea'), says: document.querySelector('.says')?.showing?.()?.text })); await say(JSON.stringify(at))
      if (at.slip && slips < 1) { slips++; await see('slip'); await p.keyboard.type('SPOON', { delay: 90 }); await wait(250); await key('Enter'); await wait(1500) }
      else if (/Which line|This one/.test(at.keys)) { if (!asked++) { for (const k of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp', 'ArrowDown']) { await key(k); await wait(330) } } else await key('ArrowDown'); await wait(300); await key('Enter'); await wait(900) }
      else if (/Light it|Next gap/.test(at.keys)) break
      else { if (/One print/.test(at.says ?? '')) await see('one'); await key('Enter'); await wait(700) }
    }
    await say('writing')
    const run = async code => { await p.evaluate(c => { const e = game.stage.editor; e.write(c); e.focus() }, code); await wait(300); await p.keyboard.press('Meta+Enter'); await wait(600); await till(`!/Faster/.test(game.stage.el.querySelector(".keys")?.textContent ?? "") && ${said}`, 60000); await wait(1100) }
    await run('print("ME")\nPrint("AND NURA")\nprint("AT THE RADIO TOWER")'); await say('Print'); await see('print')
    for (let i = 0; i < 4; i++) { const had = await p.evaluate(() => document.querySelector('.says')?.showing?.()?.text ?? ''); if (/calls it this/.test(had)) break; await key('Escape'); await wait(250); await key('w'); await wait(700); await till(said, 9000); await wait(500) } await say('In Python\'s words')
    await run('print("ME"\nprint("AND NURA")\nprint("AT THE RADIO TOWER")'); await say('no bracket'); await key('ArrowDown'); await wait(900)
  })
} finally { await b.close() }
