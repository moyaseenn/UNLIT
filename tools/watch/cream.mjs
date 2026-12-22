/**
 * Can one read what people say? Opens a house, lets somebody talk in the street and Glim on every light, and measures how much lighter the
 * paper is than its letters, in the picture itself. Dark ink on cream paper is 15 to 1. Red under 12.
 *
 *   node tools/watch/cream.mjs [--at 65-strings] [--floors 0,1,2,3] [--url http://127.0.0.1:4176 | --url file:///…/UNLIT.html] [--shots .cache/cream]
 *
 * (4:01 AM on December 22: a lamp got a soft edge, the one that shines on the paper went out with it, and for ten minutes every sentence was dark gray on dark gray.)
 */
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const arg = (name, or) => { const i = process.argv.indexOf('--' + name); return i < 0 ? or : process.argv[i + 1] }
const url = arg('url', 'http://127.0.0.1:4176'), out = arg('shots', '.cache/cream'), floors = arg('floors', '0,1,2,3').split(',').map(Number), LEAST = 12; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), rows = []
/** the paper that lies there now: how much lighter than its letters */
const measure = async (p, name) => {
  let box = null; for (const t = Date.now(); !box && Date.now() - t < 20000; await p.waitForTimeout(80)) box = await p.evaluate(() => { const s = document.querySelector('.says')?.showing?.(); return s && s.up && s.open ? { x: s.x0, y: s.y0, width: s.x1 - s.x0, height: s.y1 - s.y0, text: s.text } : null })
  if (!box) { rows.push({ name, ratio: 0, text: 'nobody said anything' }); return }
  await p.waitForTimeout(350); const { text, ...clip } = box; await p.screenshot({ path: `${out}/${name}.png` })
  const ratio = await p.evaluate(async png => {
    const m = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), c = new OffscreenCanvas(m.width, m.height).getContext('2d'); c.drawImage(m, 0, 0)
    const d = c.getImageData(0, 0, m.width, m.height).data, lin = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), l = []
    for (let i = 0; i < d.length; i += 4) l.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]))
    l.sort((a, b) => a - b); return (l[Math.floor(l.length * 0.7)] + 0.05) / (l[Math.floor(l.length * 0.03)] + 0.05) // most of the box is paper, a tenth of it letters
  }, (await p.screenshot({ type: 'png', clip })).toString('base64'))
  rows.push({ name, ratio: +ratio.toFixed(1), text })
}
for (const id of arg('at', '65-strings').split(',')) for (const floor of ['street', ...floors]) {
  const x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage()
  try {
    await p.goto(`${url}${url.endsWith('.html') ? '' : '/'}?at=${id}&go&full`, { timeout: 120000 }); await p.waitForFunction(() => window.game?.world?.places?.some(q => q) && !window.game.scene, null, { timeout: 120000 }); await p.waitForTimeout(1500)
    await p.evaluate(([id, floor]) => {
      const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), flip = w.island.lots[i].flip
      if (floor === 'street') { g.book.see('door'); w.put(l.s + 1.4 * flip, l.y); g.guide.talk.show(w.places[i].owner, 'You there, with the lamp. Over here. Over.', 20); return }
      g.book.see('door'); if (floor) w.light(i, floor); w.settle(); w.put(l.s + [3.45, 3.75, -3.75, 1.9][floor] * flip, l.y + floor * 3.6); void g.open(i, floor)
    }, [id, floor])
    if (floor !== 'street') await p.waitForFunction(() => !!window.game.writing || window.game.busy, null, { timeout: 20000 }) // from here on it's Glim who talks, at the board
    await measure(p, `${id}-${floor === 'street' ? floor : 'light' + (floor + 1)}`)
  } catch (e) { rows.push({ name: `${id}-${floor}`, ratio: 0, text: String(e).slice(0, 160) }) }
  await x.close()
}
await b.close()
const red = rows.filter(r => r.ratio < LEAST); for (const r of rows) console.log(r.ratio < LEAST ? 'RED ' : 'fine', `${r.ratio} to 1`.padEnd(11), r.name.padEnd(20), r.text.slice(0, 70))
console.log(red.length ? `RED: ${red.length} of ${rows.length} papers can hardly be read` : `All ${rows.length} papers are as light as paper (the darkest ${Math.min(...rows.map(r => r.ratio))} to 1)`); process.exit(red.length ? 1 : 0)
