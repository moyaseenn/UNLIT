/**
 * Is every board and every paper whole in the picture, with 16 dots of air (EDGE in src/stage/plan.ts), at every size of the window? It goes through the first evenings the way somebody
 * plays them: the title, Play together, the first run, the way back to the lift, the dark, then the houses 1 to 10 from the street to the roof, the first gate and the map.
 * It only reads where things lie and draws nothing (but for the title, whose papers are hung up while it draws), so it's quick and leaves the laptop alone. It's here because somebody who played for the first time never found Enter: its board hung
 * beside the picture.
 *
 *   node tools/watch/whole.mjs [address] [--only=title,65-names] [--pictures=.cache/whole]
 *
 * address: a server of your own or a packed file (file:///…/UNLIT.html). It ends with 1 when something isn't whole. What lies on somebody's face, words or name is said too, but only as a hint.
 */
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const args = process.argv.slice(2), opt = n => args.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3), BASE = args.find(a => !a.startsWith('--')) ?? 'http://127.0.0.1:4183/', only = opt('only')?.split(','), pictures = opt('pictures')
const EDGE = 16, SIZES = [[1366, 768], [1280, 720], [1024, 600], [1920, 1080], [800, 600], [640, 900]]
const HOUSES = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions', 'saltwick-1', '65-sequences', '65-loops', '65-functions', '65-types']
if (pictures) mkdirSync(pictures, { recursive: true })

/** in the page: where everything lies right now, in dots */
function inPage(EDGE) {
  const THINGS = '.hint.on, .map-key.in, .news.on, .words-slip.on, .flag.on, .meet .paper, .say, .scrap, .slip, .ticket, .answer, .keys, .question, .paper, .sorry, .chart-keys, .chart-streets, .w-paper, .w-sign, .w-slip, .cap'
  const name = el => `${(el.className?.baseVal ?? el.className ?? '').toString().split(' ').filter(Boolean).slice(0, 2).join('.')} "${(el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 44)}"`
  const round = r => ({ x0: Math.round(r.x0 * 10) / 10, y0: Math.round(r.y0 * 10) / 10, x1: Math.round(r.x1 * 10) / 10, y1: Math.round(r.y1 * 10) / 10 })
  window.whole = () => {
    const w = window.game.world, W = innerWidth, H = innerHeight, boxes = [], bad = [], on = []
    for (const el of document.querySelectorAll(THINGS)) {
      let o = 1; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none') o = 0; o *= Number(s.opacity); if (e === el && s.visibility === 'hidden') o = 0 }
      const r = el.getBoundingClientRect(); if (o < 0.5 || r.width < 2 || r.height < 2) continue
      boxes.push({ what: name(el), el, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom })
    }
    // what's painted into the picture itself: the papers of the title and its letters, the sign with the code
    if (window.game.titling) {
      for (const [i, b] of (w.hung?.boxes ?? []).entries()) if (b) boxes.push({ what: `paper ${i + 1} on the rope`, ...b })
      const all = (w.title?.lamps ?? []).map(q => w.project([q.p[0], q.p[1], q.p[2]])); if (all.length) boxes.push({ what: 'the letters over the roofs', x0: Math.min(...all.map(p => p.x)), y0: Math.min(...all.map(p => p.y)), x1: Math.max(...all.map(p => p.x)), y1: Math.max(...all.map(p => p.y)) })
    }
    if (w.sign && window.game.busy) { const c = w.sign.corners; boxes.push({ what: 'the sign with the code', x0: Math.min(...c.map(p => p.x)), y0: Math.min(...c.map(p => p.y)), x1: Math.max(...c.map(p => p.x)), y1: Math.max(...c.map(p => p.y)) }) }
    for (const b of boxes) if (b.x0 < EDGE - 0.6 || b.y0 < EDGE - 0.6 || b.x1 > W - EDGE + 0.6 || b.y1 > H - EDGE + 0.6) bad.push({ what: b.what, ...round(b) })
    for (const b of boxes) if (b.el?.matches('.hint')) for (const r of window.game.overhead()) if (b.x0 < r.x1 - 3 && b.x1 > r.x0 + 3 && b.y0 < r.y1 - 3 && b.y1 > r.y0 + 3) { on.push({ what: b.what, ...round(b), over: round(r) }); break }
    return { bad, on, all: boxes.map(b => b.what) }
  }
  window.steps = n => { for (let i = 0; i < n; i++) window.tick(1 / 30) }
}

const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), t0 = Date.now()
let looks = 0, wrong = 0, taken = 0; const boards = new Set(), hints = new Set()
try {
  const open = async query => {
    const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); p.setDefaultTimeout(240000); p.on('pageerror', e => { wrong++; console.log('broke:', e.message) })
    await p.addInitScript(inPage, EDGE); await p.goto(`${BASE}${query}`, { timeout: 240000 }); await p.waitForFunction(() => window.ready && window.tick, null, { timeout: 240000 })
    await p.evaluate(() => { window.steps(3); if (!window.game.titling) window.game.world.every = 1e9 }); return p // from here on it only counts and draws nothing
  }
  /** what lies where at this place, in every size */
  const look = async (p, where) => {
    await p.evaluate(() => { window.steps(30); return new Promise(r => setTimeout(r, 700)) }) // (M Map comes up at the page's own pace)
    for (const [w, h] of SIZES) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [w, h])
      const { bad, on, all } = await p.evaluate(async () => { window.steps(8); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); window.steps(34); return window.whole() }); looks++; for (const q of all) boards.add(q)
      for (const q of bad) { wrong++; console.log(`NOT WHOLE  ${where}, ${w}x${h}: ${q.what} goes from ${q.x0},${q.y0} to ${q.x1},${q.y1}`) }
      for (const q of on) { const line = `lies on something  ${where}: ${q.what}`; if (!hints.has(line)) { hints.add(line); console.log(`${line}, ${w}x${h}: ${q.x0},${q.y0} to ${q.x1},${q.y1} over ${Object.values(q.over).join()}`) } }
      if (pictures && (bad.length || on.length) && taken++ < 24) { await p.evaluate(() => { const g = window.game.world, was = g.every; g.every = 1; window.tick(0.001); g.every = was }); await p.screenshot({ path: `${pictures}/${where.replace(/[^a-z0-9]+/gi, '-')}-${w}x${h}.jpg`, quality: 80, type: 'jpeg', timeout: 240000 }) }
    }
    await p.setViewportSize({ width: 1366, height: 768 })
  }
  const wants = n => !only || only.includes(n)

  if (['title', 'together', 'opening', 'lift', 'dark'].some(wants)) {
    const p = await open('?film'), run = n => p.evaluate(n => window.steps(n), n), key = async (k, n = 4) => { await p.keyboard.press(k); await run(n) }
    await run(90); if (wants('title')) await look(p, 'title')
    if (wants('together')) { await key('ArrowRight'); await key('Enter', 90); await look(p, 'Play together'); await key('Escape', 90) }
    await key('ArrowLeft', 20); await key('Enter', 60); await p.evaluate(() => { window.game.world.every = 1e9; window.steps(90) })
    for (let i = 0; i < 40 && !(await p.evaluate(() => !!window.game.hints.box('run'))); i++) await run(15)
    if (wants('opening')) await look(p, 'the first run')
    await p.keyboard.down('ArrowRight'); await run(4); await p.keyboard.up('ArrowRight')
    const end = await p.evaluate(() => { const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === 'pier-5'), l = w.places[i]?.lift?.ledge ?? (w.raiseLot(i), window.steps(60), w.places[i].lift.ledge); w.put(l.x1 + 1.2); window.steps(80); return [l.x0, l.x1] })
    if (wants('lift')) await look(p, 'past the lift')
    await p.evaluate(([a, b]) => { const w = window.game.world; w.put((a + b) / 2); for (let i = 0; i < 90 && !window.game.guide.i && window.game.scene; i++) window.steps(30); window.steps(150) }, end)
    if (wants('dark')) await look(p, 'in the dark after the fall')
    await p.context().close()
  }
  const homes = HOUSES.filter(wants)
  if (homes.length) {
    const p = await open(`?film&go&at=${homes[0] === 'saltwick-1' ? '65-conditions' : homes[0]}`)
    await p.evaluate(() => { ['opening', 'name'].forEach(q => window.game.book.see(q)); window.steps(20) })
    for (const id of homes) {
      const n = HOUSES.indexOf(id) + 1 - (HOUSES.indexOf(id) > 6), gate = id === 'saltwick-1'
      for (let climb = 0; climb < (gate ? 1 : 4); climb++) {
        // up there where the next word is written: Enter
        const at = await p.evaluate(([id, climb, gate]) => {
          const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), f = w.island.lots[i].flip ?? 1; for (let k = i - 1; k < i + 3; k++) w.raiseLot(k); g.hang(i)
          w.put(l.s + (gate ? -2 : [3.45, 3.75, -3.75, 1.9][climb] * f), l.y + climb * 3.6); window.steps(gate ? 60 : 45); return g.hints.box(gate ? 'spot gate saltwick-1' : 'door') !== null
        }, [id, climb, gate])
        await look(p, gate ? 'the first gate' : `house ${n} (${id}), floor ${climb + 1}`); if (!at && !gate) { wrong++; console.log(`NO BOARD   house ${n} (${id}), floor ${climb + 1}: nothing says Enter there`) }
        if (gate) break
        // and down in the street when that floor is alight: the way up, over her head as soon as she has stood for a while
        await p.evaluate(([id, climb]) => {
          const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), f = w.island.lots[i].flip ?? 1
          g.book.win(id, climb, null, ''); w.light(i, climb === 3 ? 5 : climb + 1, false); g.hang(i); w.settle(); w.put(l.s + 1.2 * f, l.y); if (climb < 3) g.doorstep.up(i, climb + 1); window.steps(170)
        }, [id, climb])
        await look(p, `house ${n} (${id}), the way to floor ${climb + 2}`)
      }
    }
    if (wants('map')) { await p.keyboard.press('KeyM'); await p.evaluate(() => window.steps(120)); await look(p, 'the map') }
    await p.context().close()
  }
} finally { await b.close() }
console.log(`${looks} looks in ${Math.round((Date.now() - t0) / 1000)} s at ${SIZES.map(s => s.join('x')).join(', ')}: ${wrong ? `${wrong} NOT WHOLE` : 'every board and every paper is whole'}. ${hints.size ? `${hints.size} lie on something. ` : ''}Seen: ${[...boards].filter(q => /hint|map-key|rope|letters|sign|news|flag/.test(q)).slice(0, 60).join(' | ')}`)
process.exitCode = wrong ? 1 : 0
