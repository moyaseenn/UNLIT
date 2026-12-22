// Every cards game of an island, in the real game: does the question lie free, are all cards on the screen, and is none of them on the code or on another one?
// node tools/watch/cards.mjs 66- [port] [1366x768] [66-debug,66-indices]   pictures and a line for each: .cache/cards/
import { chromium } from 'playwright'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const [like = '66-', port = '4192', size = '1366x768', only = ''] = process.argv.slice(2), [width, height] = size.split('x').map(Number)
const src = readFileSync('tools/watch/houses.mjs', 'utf8'), a = src.indexOf('const inPage = calm => {'), inPage = src.slice(a, src.indexOf('\n}\n', a) + 2).replace('const inPage = ', '')
const todo = []
mkdirSync('.cache/cards', { recursive: true })
for (const f of readdirSync('src/content/town/places').filter(f => f.startsWith(like))) {
  const { place } = await import(pathToFileURL(`src/content/town/places/${f}`).href)
  if (only && !only.split(',').includes(place.id)) continue
  place.floors.forEach((s, i) => { if (s.opener?.kind === 'leap') todo.push([place.id, i]) })
}
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
let bad = 0
for (const [id, i] of todo) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1 }), p = await c.newPage()
  await p.addInitScript(`(${inPage})(false)`)
  try {
    await p.goto(`http://127.0.0.1:${port}/?at=${id}&film`)
    await p.waitForFunction(() => window.look?.('')?.up && !window.game.scene, null, { timeout: 60000 })
    await p.evaluate(([h, n]) => { const g = window.game, w = g.world; for (let k = 0; k < n; k++) g.book.win(h, k, null, ''); const at = w.island.lots.findIndex(l => l.id === h), l = w.lot(at), f = w.island.lots[at].flip; w.put(l.s + [3.45, 3.75, -3.75, 1.9][n] * f, l.y + n * 3.6); w.light(at, n); void g.open(at, n) }, [id, i])
    await p.waitForFunction(() => window.game.stage.glim.up || document.querySelector('.ticket'), null, { timeout: 60000 }).catch(() => 0)
    for (let k = 0; k < 40 && !(await p.evaluate(() => !!document.querySelector('.ticket'))); k++) { await p.keyboard.press('Enter'); await p.waitForTimeout(420) }
    await p.waitForTimeout(500)
    const r = await p.evaluate(() => {
      const box = e => { const r = e.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } }, st = window.game.stage, glim = st.glim.up && box(st.glim.el), cards = [...document.querySelectorAll('.ticket')].map(box), code = [...document.querySelectorAll('.code .cm-line')].map(box)
      const hit = (a, b) => a && b && Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 3 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 3
      const out = []
      cards.forEach((c, i) => { if (hit(glim, c)) out.push(`card ${i + 1} on the question`); if (c.x1 > innerWidth || c.y1 > innerHeight - 4 || c.x0 < 0) out.push(`card ${i + 1} over the edge`); if (code.some(l => l.x1 - l.x0 > 4 && hit(l, c))) out.push(`card ${i + 1} on the code`); cards.forEach((d, k) => { if (k > i && hit(c, d)) out.push(`cards ${i + 1} and ${k + 1} on each other`) }) })
      return { n: cards.length, text: st.glim.el.textContent, out, low: cards.length ? Math.max(...cards.map(c => c.y1)) : 0 }
    })
    if (r.out.length || r.n < 2) bad++
    console.log(`${r.out.length || r.n < 2 ? 'NO ' : 'ok '} ${id} floor ${i + 1}: ${r.n} cards, "${r.text}", down to ${Math.round(r.low)} of ${height} ${r.out.join(', ')}`)
    await p.screenshot({ path: `.cache/cards/${id}-${i + 1}.jpg`, type: 'jpeg', quality: 78 })
  } catch (e) { bad++; console.log(`NO  ${id} floor ${i + 1}: ${String(e.message).split('\n')[0]}`) }
  await c.close()
}
await b.close()
console.log(`${todo.length} cards games, ${bad} with something wrong`)
