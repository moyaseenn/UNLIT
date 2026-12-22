// she runs up and down the street and turns, stands beside people, writes at the board: is a moth ever in front of a face, a word or the flame? wings-run.mjs [port] [house] [--no-rule]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const port = process.argv[2] ?? 4194, id = process.argv[3] ?? '65-strings', W = '/private/tmp/claude-501/s/257038339302/scratchpad/frozen/tools/watch/', b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 })
p.setDefaultNavigationTimeout(180000)
await p.addInitScript({ path: '/Users/yaseenmo/Developer/unlit/tools/watch/clock.js' }); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 500)))
const tick = (k, every = 6) => p.evaluate(async ([k, every]) => { const w = window.game.world; for (let n = 0; n < k; n += every) { w.every = every; w.drawn = 1; await window.film.tick(every) } }, [k, every])
const told = async what => { const h = await p.evaluate(() => { const h = window.heard, out = { looked: h.looked, moths: h.moths, covered: { ...h.covered }, worst: h.worst.slice(0, 6) }; h.looked = h.moths = 0; h.covered = {}; h.worst = []; return out }); console.log(what, JSON.stringify(h)) }
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=${id}&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 120000 }); await p.waitForTimeout(500)
  await p.evaluate(() => { for (let i = 0; i < 60; i++) window.tick(1 / 60); window.film.start() }); await p.addScriptTag({ content: readFileSync(W + 'wings.js', 'utf8') })
  if (process.argv.includes('--no-rule')) await p.evaluate(() => { const w = window.game.world, was = w.moths.near.show.bind(w.moths.near), far = w.moths.far.show.bind(w.moths.far); const flat = l => { for (const m of l) m.deep = 0; return l }; w.moths.near.show = l => was(flat(l)); w.moths.far.show = l => far(flat(l)) })
  let n = 0; const pic = async () => p.screenshot({ path: `s/wr-${String(n++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80, clip: { x: 340, y: 330, width: 700, height: 400 } })
  for (let turn = 0; turn < 12; turn++) {
    const key = turn % 2 ? 'ArrowLeft' : 'ArrowRight'; await p.keyboard.down(key)
    if (turn === 4 || turn === 5) for (let i = 0; i < 12; i++) { await tick(2, 2); await pic() } else await tick(24)
    await tick(turn % 4 < 2 ? 78 : 126); await p.keyboard.up(key)
  }
  await told('running'); await tick(1200); await told('standing 20 s')
  await p.evaluate(id => { const w = window.game.world, i = w.island.lots.findIndex(q => q.id === id), l = w.lot(i); w.put(l.s + 3.45 * w.island.lots[i].flip) }, id); await tick(60); await p.keyboard.press('Enter'); await tick(900); await told('at the board 15 s'); await p.screenshot({ path: 's/wr-board.jpg', type: 'jpeg', quality: 80 })
} finally { await b.close() }
