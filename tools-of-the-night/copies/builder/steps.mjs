// The steps of a browser test, one after the other: import { run } from './steps.mjs'
export async function run(p, out, steps) {
for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
  const [cmd, ...rest] = s.split(' ')
  const arg = rest.join(' ')
  if (cmd === 'wait') await p.waitForTimeout(+arg)
  else if (cmd === 'shot') await p.screenshot({ path: `${out}-${arg}.png` })
  else if (cmd === 'type') await p.keyboard.type(arg.replace(/\\n/g, '\n'), { delay: 18 })
  else if (cmd === 'key') await p.keyboard.press(arg)
  else if (cmd === 'down') await p.keyboard.down(arg)
  else if (cmd === 'up') await p.keyboard.up(arg)
  // a key held for so many milliseconds of the game's own time, however slowly the pictures come: tap ArrowRight 200
  else if (cmd === 'tap') { const [k, ms] = arg.split(' '); await p.evaluate(async ([key, ms]) => { const w = window.game.world, code = key === 'Space' ? ' ' : key, ev = t => dispatchEvent(new KeyboardEvent(t, { key: code, code: key, bubbles: true })), t0 = w.clock; ev('keydown'); while (w.clock - t0 < ms / 1000) await new Promise(r => requestAnimationFrame(r)); ev('keyup') }, [k, +ms]) }
  // several keys at once, each from..to in milliseconds of the game's own time: play ArrowRight 0 220,Space 40 200
  else if (cmd === 'play') await p.evaluate(async plan => { const w = window.game.world, t0 = w.clock, ev = (k, t) => dispatchEvent(new KeyboardEvent(t, { key: k === 'Space' ? ' ' : k, code: k, bubbles: true })), list = plan.split(',').map(q => { const [k, a, b] = q.trim().split(' '); return { k, a: +a / 1000, b: +b / 1000, s: 0 } }); while (list.some(q => q.s < 2)) { const t = w.clock - t0; for (const q of list) { if (q.s === 0 && t >= q.a) { q.s = 1; ev(q.k, 'keydown') } else if (q.s === 1 && t >= q.b) { q.s = 2; ev(q.k, 'keyup') } } await new Promise(r => requestAnimationFrame(r)) } }, arg)
  // so many milliseconds of the game's own time
  else if (cmd === 'pass') await p.evaluate(async ms => { const w = window.game.world, t0 = w.clock; while (w.clock - t0 < ms / 1000) await new Promise(r => requestAnimationFrame(r)) }, +arg)
  else if (cmd === 'eval') console.log(JSON.stringify(await p.evaluate(arg)))
  else if (cmd === 'until') await p.waitForFunction(arg, null, { timeout: 60000 }).catch(e => console.log('until failed:', arg))
  else if (cmd === 'paste') { const { readFileSync } = await import('node:fs'); await p.evaluate(t => { const d = new DataTransfer(); d.setData('text/plain', t); document.querySelector('.cm-content').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })) }, readFileSync(arg, 'utf8').trimEnd()) } // a whole program at once, like somebody who pastes it
  else if (cmd === 'film') { const [name, n, gap] = arg.split(','); const t0 = Date.now(); for (let i = 0; i < +n; i++) { await p.waitForTimeout(Math.max(0, t0 + i * +gap - Date.now())); await p.screenshot({ path: `${out}-${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }) } console.log(name, 'took', Date.now() - t0) }
  else if (cmd === 'goto') { await p.goto(arg, { timeout: 150000, waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.ready, null, { timeout: 150000 }).catch(e => console.log('not ready', e.message)) }
  else if (cmd === 'size') { const [x, y] = arg.split(',').map(Number); await p.setViewportSize({ width: x, height: y }) }
  else if (cmd === 'click') { const [x, y] = arg.split(',').map(Number); await p.mouse.click(x, y) }
}
}
