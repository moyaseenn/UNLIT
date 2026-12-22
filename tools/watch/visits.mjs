/**
 * Plays the three visits that come days after a house is all alight, in the real game with real key presses:
 * the house gets its four lights, the days go by (?later=3, 9 and 22), somebody stands at the door, and their
 * problem is solved the way a player does it, from the empty wall to the light.
 *
 *   node tools/watch/visits.mjs <out folder> --at 66-indices,66-cost [--url http://127.0.0.1:4176] [--size 1366x768]
 *
 * It writes one line for each house and a picture of every program, and ends with 0 when all of them play.
 * What it needs to know about the houses themselves is in tools/watch/houses.mjs.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const argv = process.argv.slice(2)
const out = argv[0] && !argv[0].startsWith('--') ? argv[0] : '/tmp/unlit-visits'
const opt = (name, or) => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1] }
const BASE = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, '')
const [W, H] = opt('size', '1366x768').split('x').map(Number)
/** Two days after the beacon, five after the first visit and twelve after the second (GAPS in src/play/progress.ts). */
const VISITS = [[3, 'return0', 'copper'], [9, 'return1', 'silver'], [22, 'return2', 'gold']]
const wait = ms => new Promise(done => setTimeout(done, ms))
mkdirSync(`${out}/pictures`, { recursive: true })

/** The street stands still while a program is open and runs ahead while somebody walks, so that this takes seconds. */
const inPage = () => {
  Object.defineProperty(window, 'devicePixelRatio', { get: () => 0.5 })
  let n = 0, drawn = false
  setInterval(() => {
    const g = window.game, ink = g?.world?.ink; if (!window.tick || !ink?.render || !g.world.island) return
    if (!drawn) { drawn = true; const draw = ink.render.bind(ink); ink.render = (...a) => (n % 6 ? undefined : draw(...a)) }
    const open = g.busy && !g.stage.el.classList.contains('away')
    if (++n % 30 && open) return
    window.tick(0.04); if (!open) window.tick(0.04)
  }, 33)
  window.look = id => {
    const g = window.game; if (!g || !window.ready || !g.world?.island?.lots) return { up: false }
    const st = g.stage, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = i >= 0 ? w.lot(i) : null
    return { up: true, busy: g.busy, scene: g.scene, open: !st.el.classList.contains('away'), i, s: l?.s, x: w.body.x, on: !!w.body.on, level: g.book.level(id),
      here: g.book.visitors(w.island.id), spot: g.at() ? 'a door' : [...g.spots.values()].find(q => q.near())?.id ?? '', prompts: [...st.el.querySelectorAll('.keys button')].map(b => b.textContent), code: st.editor.code,
      machine: st.el.querySelector('.machine')?.hidden ? '' : st.el.querySelector('.machine')?.textContent ?? '', glim: st.glim.up ? st.glim.text : '',
      wide: st.editor.code.split('\n').map((t, k) => t.trim() ? Math.round((st.editor.box(k + 1, t.length - 1)?.x1 ?? 0) - innerWidth) : -1).reduce((a, b) => Math.max(a, b), -1) }
  }
}

async function typeCode(page, code) {
  await page.keyboard.press('Meta+a'); await page.keyboard.press('Backspace')
  for (const [k, row] of code.replace(/\s+$/, '').split('\n').entries()) {
    if (k) {
      await page.keyboard.press('Enter')
      const got = await page.evaluate(() => { const v = window.game.stage.editor.view; return v.state.doc.lineAt(v.state.selection.main.head).text })
      const want = row.length - row.trimStart().length
      if (got.length > want) await page.keyboard.press('Meta+Backspace')
      const have = got.length > want ? 0 : got.length
      if (want > have) await page.keyboard.type(' '.repeat(want - have))
    }
    await page.keyboard.type(row.trimStart(), { delay: 4 })
  }
}

async function play(browser, id) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), page = await context.newPage()
  const wrong = [], times = []
  await page.addInitScript(inPage)
  page.on('pageerror', e => wrong.push(`error: ${String(e.message).slice(0, 200)}`))
  const look = () => page.evaluate(h => window.look(h), id)
  const until = async (test, ms, what) => { const t = Date.now(); for (;;) { const s = await look().catch(() => ({ up: false })); if (test(s)) return s; if (Date.now() - t > ms) throw new Error(what); await wait(90) } }
  /** What is said stays until Enter, and an Enter in the first half second counts for nothing. */
  const on = async s => { if (s.prompts.some(p => /Climb it|Light the big lamp|Go on/.test(p))) { await wait(500); await page.keyboard.press('Enter') } else await page.keyboard.press('Shift') }
  let at = ''
  try {
    await page.goto(`${BASE}/?at=${id}&save&film`, { timeout: 90000 })
    await until(s => s.up && !s.scene, 90000, 'the game never came up')
    await page.evaluate(h => { for (const k of [0, 1, 2, 3]) window.game.book.win(h, k, null, '') }, id)
    await wait(900)
    for (const [days, step, vane] of VISITS) {
      at = `${days} days later`
      const t0 = Date.now()
      await page.goto(`${BASE}/?at=${id}&save&film&later=${days}`, { timeout: 90000 })
      let s = await until(q => q.up && !q.scene, 90000, 'the game never came up')
      if (!s.here.some(v => v.building === id && v.step === step)) throw new Error(`nobody came for ${step} (${JSON.stringify(s.here)}, level ${s.level})`)
      const answers = await page.evaluate(async ([h, st]) => {
        const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts')
        return (await specOf(places.get(h), st)).answers
      }, [id, step])
      // walking is what houses.mjs tries, here only the door matters
      await page.evaluate(h => { const w = window.game.world, i = w.island.lots.findIndex(l => l.id === h), l = w.lot(i); w.put(l.s, l.y) }, id)
      await until(q => q.on && q.spot === `visit ${id}`, 20000, 'nobody stands at the door to talk to')
      for (let k = 0; k < 14 && !(await look()).busy; k++) { await page.keyboard.press('Enter'); await wait(250) }
      for (const t = Date.now(); ;) {
        s = await look()
        if (s.open && s.prompts.some(p => p.includes('Light it'))) break
        if (Date.now() - t > 60000) throw new Error('the visitor said nothing, or there was nowhere to write')
        if (s.open) await on(s)
        await wait(200)
      }
      let lit = false
      for (const [k, answer] of answers.entries()) {
        await typeCode(page, answer); await wait(150)
        s = await look()
        if (s.code.trimEnd() !== answer.trimEnd()) wrong.push(`${at}: the wall says ${JSON.stringify(s.code)} instead of ${JSON.stringify(answer)}`)
        if (s.wide > 0) wrong.push(`${at}: the code runs off the screen by ${s.wide} dots`)
        if (!k) await page.screenshot({ path: `${out}/pictures/${id}-${step}.jpg`, type: 'jpeg', quality: 72 })
        await page.keyboard.press('Meta+Enter')
        await until(q => !q.prompts.some(p => p.includes('Light it')), 4000, 'running it did nothing')
        const t = Date.now()
        for (;;) {
          s = await look()
          if (!s.busy) { lit = true; break }
          if (s.prompts.some(p => p.includes('Light it'))) break
          if (Date.now() - t > 60000) throw new Error('it ran and never ended')
          await on(s); await wait(200)
        }
        if (lit) break
        wrong.push(`${at}: answer ${k + 1} not accepted: ${s.machine} | ${s.glim}`)
      }
      if (!lit) throw new Error('no right answer was accepted')
      await wait(600)
      if ((await look()).here.some(v => v.building === id && v.step === step)) throw new Error(`${vane} did not go into the book`)
      times.push(Math.round((Date.now() - t0) / 1000))
    }
  } catch (e) {
    wrong.push(`${at}: ${String(e.message).split('\n')[0]}`)
    await page.screenshot({ path: `${out}/pictures/${id}-wrong.jpg`, type: 'jpeg', quality: 72 }).catch(() => undefined)
  }
  await context.close().catch(() => undefined)
  return { id, played: times.length, times, wrong: [...new Set(wrong)] }
}

const ids = opt('at', '').split(',').filter(Boolean), all = []
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const id of ids) {
  const r = await play(browser, id); all.push(r)
  console.log(`${r.played === 3 ? (r.wrong.length ? 'plays, but' : 'plays     ') : 'STUCK     '} ${id} ${r.played} of 3 visits [${r.times.join(' ')}]${r.wrong.map(w => `\n      ${w.slice(0, 300)}`).join('')}`)
  writeFileSync(`${out}/visits.json`, JSON.stringify(all, null, 1))
}
await browser.close()
const good = all.filter(r => r.played === 3).length
console.log(`${good} of ${ids.length} houses play all three visits`)
process.exit(good === ids.length ? 0 : 1)
