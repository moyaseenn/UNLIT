/**
 * Plays the Great Moths from the first eye to the last, with real key presses: every round wrong once, then
 * right. It works the answers out by running the same programs in the game's own Python, so it holds the
 * moths' words to nothing it was told. The game's clock runs as fast as the machine can.
 *
 *   node tools/watch/moths.mjs <address> [gate ids …] [--pictures <folder>] [--size 1093x520]
 */
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const args = process.argv.slice(2), take = name => { const i = args.indexOf(name); return i < 0 ? '' : args.splice(i, 2)[1] }
const shots = take('--pictures'), [W, H] = (take('--size') || '1366x768').split('x').map(Number), [base, ...wanted] = args
if (shots) mkdirSync(shots, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: W, height: H } })
const bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 300)) })
await p.goto(`${base}?film&at=saltwick-1`); await p.waitForFunction(() => window.ready && window.tick, null, { timeout: 120000 })
await p.evaluate(() => {
  const ink = game.world.ink, draw = ink.render.bind(ink), pipe = new MessageChannel(); let skip = true
  ink.render = (...a) => { if (!skip) draw(...a) }
  window.look = () => { skip = false; tick(1 / 60); tick(1 / 60); skip = true }
  // the clock runs so fast that a line can be gone before anybody asks for it: the one that's waited for stops the clock
  window.want = null; window.seen = false; new MutationObserver(() => { if (window.want && new RegExp(window.want).test(`${document.querySelector('.w-ask')?.textContent} ${document.querySelector('.w-told')?.textContent}`)) { window.want = null; window.seen = true; window.pause = true } }).observe(document.body, { subtree: true, childList: true, characterData: true })
  window.pause = false; pipe.port1.onmessage = () => { if (!window.pause) try { for (let k = 0; k < 4 && !window.pause; k++) tick(1 / 40) } catch (e) { console.error(`the clock: ${e.stack}`); return } setTimeout(() => pipe.port2.postMessage(0), 0) }; pipe.port2.postMessage(0)
})
const shot = async name => { if (!shots) return; await p.evaluate(() => { window.pause = true; look() }); await p.screenshot({ path: `${shots}/${name}.png` }); await p.evaluate(() => { window.pause = false }) }
const keys = () => p.evaluate(() => document.querySelector('.w-keys')?.textContent ?? ''), told = () => p.evaluate(() => document.querySelector('.w-told')?.textContent ?? '')
const until = (words, ms = 45000) => p.waitForFunction(w => w.some(q => (document.querySelector('.w-keys')?.textContent ?? '').includes(q)), words, { timeout: ms, polling: 30 })
const line = async (words, act, name) => {
  await p.evaluate(w => { window.seen = false; window.want = w }, words); await act()
  await p.waitForFunction(() => window.seen, null, { timeout: 30000, polling: 20 }); await shot(name); await p.evaluate(() => { window.pause = false })
}
const all = await p.evaluate(async () => { const { moths } = await import('/src/content/town/all.ts'); return [...moths].map(([id, m]) => [id, m]) })
let failed = 0
for (const [id, m] of all) {
  if (wanted.length && !wanted.includes(id)) continue
  const from = Date.now(), said = []
  try {
    await p.evaluate(id => { game.book.unbeat?.(id); game.sail(id.split('-')[0], id, -3) }, id)
    await p.waitForFunction(() => document.querySelector('.hint') && /Enter/.test(document.body.innerText), null, { timeout: 20000 }).catch(() => undefined)
    await p.waitForTimeout(250); await shot(`${id}-0`)
    await p.keyboard.press('Enter'); await until(['Go on']); await shot(`${id}-hello`); await p.keyboard.press('Enter')
    for (const [e, eye] of m.eyes.entries()) {
      // ---- read: where it stays lit, worked out by Python
      const out = await p.evaluate(async code => (await (await import('/src/engine/python/index.ts')).python.demo('stdout', code, { setup: 'def dark(n):\n    print(n)' })).out, eye.read)
      const off = new Set(out.split(/\s+/).filter(Boolean).map(Number)), lit = [0, 1, 2, 3, 4, 5, 6].filter(n => !off.has(n)), out_ = [...off].filter(n => n >= 0 && n < 7)
      if (!lit.length || !out_.length) throw new Error(`eye ${e + 1}: ${lit.length} lamps stay lit`)
      await until(['Let it run']); await shot(`${id}-${e + 1}-read`)
      const over = await p.evaluate(() => { const q = document.querySelector('.w-prog'), w = document.querySelector('.wings'); return [q.scrollWidth > q.clientWidth + 1, w.scrollHeight > w.clientHeight + 1, parseFloat(getComputedStyle(q).fontSize)] })
      if (over[0] || over[1]) said.push(`eye ${e + 1}: the program doesn't fit`); if (over[2] < 17) said.push(`eye ${e + 1}: letters of ${over[2]} px`)
      const stand = async n => { await p.keyboard.press(String(n)); await p.waitForFunction(n => game.world.body.on?.id?.endsWith(`.${n}`) && Math.abs(game.world.body.vx) < 0.2, n, { timeout: 15000, polling: 20 }); await p.waitForTimeout(60) }
      await stand(out_[0]); await line('once more, slower', () => p.keyboard.press('Enter'), `${id}-${e + 1}-fell`)
      await until(['again']); await shot(`${id}-${e + 1}-slow`)
      await stand(lit.at(-1)); await p.keyboard.press('Enter')
      await until([eye.hit.kind === 'throw' ? 'Throw a stone' : 'Run it']); await shot(`${id}-${e + 1}-hit`)
      // ---- hit
      if (eye.hit.kind === 'throw') {
        const right = await p.evaluate(async ([h]) => {
          const { python } = await import('/src/engine/python/index.ts'), { free } = await import('/src/game/gate.ts'), name = free(`${h.code}\n${h.truth}`), got = []
          for (const v of h.values) { const [x, y] = [await python.demo('stdout', h.code, { setup: `${name} = ${v}` }), await python.demo('stdout', h.truth, { setup: `${name} = ${v}` })]; got.push(x.out !== y.out || !x.error !== !y.error) }
          return got
        }, [eye.hit])
        const no = right.indexOf(false), yes = right.indexOf(true); if (no < 0 || yes < 0) throw new Error(`eye ${e + 1}: stones ${right}`)
        await line('bounces', () => p.keyboard.press(String(no + 1)), `${id}-${e + 1}-bounce`)
        await until(['Throw a stone']); await p.keyboard.press(String(yes + 1))
      } else {
        const was = eye.hit.code.split('\n')[eye.hit.line - 1].trim()
        await p.keyboard.type(was); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('.w-told.no'), null, { timeout: 20000, polling: 20 }); await shot(`${id}-${e + 1}-wrong`)
        await until(['Run it']); 
        // like a person: what's selected gets written over, and only when the spaces have to change, they do
        const lead = s => /^ */.exec(s)[0].length, [has, needs] = [lead(eye.hit.code.split('\n')[eye.hit.line - 1]), lead(eye.hit.right)]
        await p.keyboard.press('Backspace'); for (let k = has; k > needs; k -= 4) await p.keyboard.press('Backspace'); for (let k = has; k < needs; k += 4) await p.keyboard.press('Tab')
        await p.keyboard.type(eye.hit.right.trim()); await p.keyboard.press('Enter')
      }
      await until(['Go on']); await shot(`${id}-${e + 1}-shut`)
      const yes = await p.evaluate(() => !!document.querySelector('.w-told.yes')); if (!yes) throw new Error(`eye ${e + 1} didn't shut: ${await told()}`)
      if (e < m.eyes.length - 1) await p.keyboard.press('Enter'); else await line('is shivering', () => p.keyboard.press('Enter'), `${id}-bye`)
    }
    await until(['Go on']); await shot(`${id}-gone`); await p.keyboard.press('Enter'); await p.waitForFunction(() => !game.scene, null, { timeout: 9000 })
    if (!(await p.evaluate(id => game.book.beaten(id), id))) throw new Error('not in the book')
    await p.waitForTimeout(600); await shot(`${id}-open`)
  } catch (e) { said.push(`STUCK ${e.message.split('\n')[0]} | keys: ${await keys()} | told: ${await told()}`); await shot(`${id}-stuck`); await p.keyboard.press('Escape'); await p.waitForTimeout(500) }
  const no = [...said, ...bad.map(x => `error: ${x}`)]; if (no.length) failed++
  bad.length = 0
  console.log(`${no.length ? 'NO ' : 'yes'} ${id} (${m.eyes.length} eyes, ${Math.round((Date.now() - from) / 1000)} s)${no.map(x => `\n    ${x}`).join('')}`)
}
await b.close(); console.log(failed ? `${failed} moths are not all right` : 'every one of them plays to the end'); process.exit(failed ? 1 : 0)
