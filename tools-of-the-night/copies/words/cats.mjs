// Everything with the clock running, like somebody who plays: node .cache/real.mjs <base url> <out folder> [street,nura,code]
// Every picture the page draws is written down (where the paper lies, its words, its tip, where Glim is), and what one sees comes along as pictures.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const [base, out] = process.argv.slice(2); let root = base; mkdirSync(out, { recursive: true })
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
  const x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage(); p.setDefaultTimeout(240000)
  p.on('pageerror', e => console.log('ERROR', name, String(e.stack || e).slice(0, 400)))
  await p.goto(`${root}/?film&real&at=${at}`, { timeout: 240000 }); await p.waitForFunction('window.ready && window.tick', null, { timeout: 240000 })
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
  // house 2, light 2, on a laptop so busy that the wood of the sign is only painted 2.2 seconds after it was meant to come down
  for (const [name, where] of [['before', 'still3'], ['after', 'still2']]) { root = base.replace(/still\w*$/, where); await scene(name, '65-names', `(()=>{const g=game,w=g.world,i=w.island.lots.findIndex(l=>l.id==='65-names'),l=w.lot(i),f=w.island.lots[i].flip?-1:1;g.book.win('65-names',0,null,'');w.light(i,1,false);g.book.see('door');g.guide.stop();
    let from=-1e9;const hang=w.hang.bind(w),haul=w.haul.bind(w);w.haul=up=>{if(!up)from=performance.now();haul(up)};w.hang=(...a)=>{hang(...a);const s=w.sign;if(s&&!s.late){let real=s.built;s.late=1;Object.defineProperty(s,'built',{get:()=>real&&performance.now()-from>2200,set:v=>{real=v}})}};
    w.put(l.s+3.75*f,l.y+3.6);w.settle();void g.open(i,1);return [i,l.s]})()`, async ({ p, wait, till, key }) => {
    for (let n = 0; n < 4; n++) { await till(said, 20000); await wait(700); if (await p.evaluate(() => !!game.stage.flame.shown)) break; await key('Enter'); await wait(900) }
    await till('game.stage.flame.shown', 15000); await till(said, 9000); await wait(1200)
    for (let n = 0; n < 2; n++) { console.log(name, await p.evaluate(() => { const f = game.stage.flame, h = game.stage.home(); return { flame: [Math.round(f.x), Math.round(f.y)], beside: [Math.round(h.x), Math.round(h.y)], moving: game.world.moving } })); await p.screenshot({ path: `${out}/${name}-${n}.png` }); await key('ArrowUp'); await wait(1500) }
  }) }
} finally { await b.close() }
