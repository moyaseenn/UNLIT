// The first real saves: an older version of the game, running on its own server, writes them itself.
//   node .cache/make-old.mjs <tag> <when>      (the server of that version stands on 4189)
// Everything goes through the version's own book (src/game/kept.ts), with the programs and answers of its own lessons.
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
const [tag, when, only = ''] = process.argv.slice(2), root = new URL('..', import.meta.url).pathname
const URL0 = 'http://127.0.0.1:4189/?at=65-strings&save&calm'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const lessons = async page => page.evaluate(async () => {
  const { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts'), { road } = await import('/src/content/path.ts')
  const all = {}
  for (const id of road.flatMap(r => r.lessons)) {
    const place = places.get(id); if (!place) continue
    all[id] = []
    for (const step of ['floor0', 'floor1', 'floor2', 'beacon', 'return0']) {
      try {
        const s = await specOf(place, step), c = s.task.checks[0], printed = s.task.mode === 'stdout' || s.lang !== 'python'
        all[id].push({ step, code: s.answers[0] ?? '', starter: s.starter, shape: c && c.want !== undefined ? shapeOf(c.want, printed) : null })
      } catch (e) { all[id].push({ step, code: '', starter: '', shape: null, wrong: String(e?.message ?? e) }) }
    }
  }
  return { all, road }
})
/** What the version itself says is there, asked of its own book after everything is written and read again. */
const told = page => page.evaluate(async () => {
  const { road } = await import('/src/content/path.ts'), g = window.game.book, STEPS = ['floor0', 'floor1', 'floor2', 'beacon'], must = { houses: {}, mine: {}, answers: {}, drafts: {}, gates: [], seen: [], stand: g.stand() }
  for (const id of road.flatMap(r => r.lessons)) {
    const level = g.level(id); if (level) must.houses[id] = level
    if (g.mine) { const mine = g.mine(id); if (mine) must.mine[id] = mine }
    const a = g.answers(id); if (a.some(Boolean)) must.answers[id] = a
    for (const s of STEPS) { const d = g.draft(`${id}/${s}`); if (d !== null) must.drafts[`${id}/${s}`] = d }
  }
  const islands = {}; for (const r of road) (islands[r.island] ??= []).push(r)
  for (const [isle, list] of Object.entries(islands)) list.forEach((_, i) => { if (g.beaten(`${isle}-${i + 1}`)) must.gates.push(`${isle}-${i + 1}`) })
  const p = g.keeper.player(); must.seen = Object.keys(p.beats); must.name = p.name.v; must.id = p.id
  return must
})
/** Everything that lies on the disk of this page. */
const disk = page => page.evaluate(() => new Promise((done, no) => {
  const mirror = Object.fromEntries(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(k => k.startsWith('unlit')).map(k => [k, localStorage.getItem(k)]))
  const ask = indexedDB.open('unlit'); ask.onerror = () => no(ask.error)
  ask.onsuccess = () => { const db = ask.result, tx = db.transaction(['rows'], 'readonly'), s = tx.objectStore('rows'), k = s.getAllKeys(), v = s.getAll(); tx.oncomplete = () => { db.close(); done({ rows: Object.fromEntries(k.result.map((key, i) => [key, v.result[i]])), mirror }) } }
}))
const wants = [['new', 0], ['one house', 1], ['three houses', 3], ['ten houses', 10], ['all of Saltwick', 40], ['every house', 999]].filter(([n]) => !only || only.split(',').includes(n))
for (const [name, count] of wants) {
  const c = await b.newContext({ viewport: { width: 1000, height: 600 } }), p = await c.newPage()
  p.on('pageerror', e => console.log('pageerror', e.message))
  const open = async () => { await p.goto(URL0, { timeout: 90000 }); await p.waitForFunction(() => window.ready && window.game?.book?.keeper && window.game.world?.island, null, { timeout: 90000 }) }
  await open()
  const book = await lessons(p)
  await p.evaluate(async ({ book, count }) => {
    const g = window.game.book, ids = book.road.flatMap(r => r.lessons).slice(0, count), wait = ms => new Promise(ok => setTimeout(ok, ms)), next = book.road.flatMap(r => r.lessons)[count]
    g.see('opening')
    if (count) { g.see('name'); g.see('climb'); g.see('enter') }
    // the name is somewhere else in the early versions, so the save's own one is set the way the keeper offers it
    if (count >= 3 && g.keeper.player().name.v === '') { const { rename } = await import('/src/play/progress.ts'); g.keeper.change((q, at) => rename(q, count >= 10 ? 'Mia' : 'Nour', at)) }
    for (const [n, id] of ids.entries()) {
      const L = book.all[id]; if (!L) continue
      for (let climb = 0; climb < 4; climb++) {
        const it = L[climb]
        // typed letter by letter, like somebody does: half a program first, then all of it
        g.keep(`${id}/${it.step}`, it.code.slice(0, Math.ceil(it.code.length / 2))); g.keep(`${id}/${it.step}`, it.code)
        // every seventh light comes from the other one of the two
        if (count >= 10 && (n * 4 + climb) % 7 === 5 && climb < 3) g.share(id, climb, it.shape); else g.win(id, climb, it.shape, it.code)
      }
      if (n % 5 === 4) await wait(30)
    }
    // the gates of the streets that are all lit
    const isles = {}; for (const r of book.road) (isles[r.island] ??= []).push(r)
    for (const [isle, list] of Object.entries(isles)) list.forEach((r, i) => { if (r.lessons.every(h => ids.includes(h))) g.beat(`${isle}-${i + 1}`) })
    // and the house after that is half written, which is where somebody stops for the night
    if (next && count) { const it = book.all[next][0]; g.keep(`${next}/floor0`, it.code); g.win(next, 0, it.shape, it.code); g.keep(`${next}/floor1`, book.all[next][1].code.slice(0, 5)) }
    const lot = next && count ? next : ids.at(-1); if (lot) g.rest({ island: book.road.find(r => r.lessons.includes(lot)).island, lot, x: 1.5, y: 3.6 })
    await g.keeper.flush(); await wait(400); await g.keeper.flush()
  }, { book, count })
  await open(); const must = await told(p), d = await disk(p)
  const same = Object.entries(d.mirror).every(([k, v]) => { const m = /^unlit:\d+:(.+)$/.exec(k); return !m || d.rows[m[1]] === v })
  const file = `${root}tests/play/old/${tag.replace('opens-', '')} ${name}.json`
  writeFileSync(file, JSON.stringify({ from: tag, when, what: name, road: book.road, must, rows: d.rows }, null, 1))
  console.log(name, 'houses', Object.keys(must.houses).length, 'gates', must.gates.length, 'rows', Object.keys(d.rows).length, 'mirror the same', same, 'KB', Math.round(JSON.stringify(d.rows).length / 1000), Object.keys(d.mirror).filter(k => !/^unlit:\d+:/.test(k)))
  await c.close()
}
await b.close()
