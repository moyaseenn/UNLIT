/**
 * A new version of the game over an old save, the way it happens on a real laptop: the save lies in the
 * browser, somebody puts the new file in the place of the old one and opens it.
 *
 *   node tools/watch/old-saves.mjs file:///…/UNLIT.html [--only "ten houses,new"] [--shots <folder>] [--keep]
 *
 * Every save in tests/play/old was written by an older version, with a list of what that version said was in
 * it. Each one is laid into an empty browser and this file is opened over it: once for the title and the town, then
 * something new gets lit, and then once more. It ends with an error as soon as one light, one program, one answer on
 * a wall, one gate or the place they stood in is missing, or one letter on the disk is.
 *
 * --keep   if nothing is missing, this version writes a save of its own for the versions after it: the last one, played on.
 *          It's called after the day and the time and belongs into git with the version. Never change or delete one of these.
 */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { road, walk } from '../../src/content/path.ts'
import { HOUSES, streetInSave, today } from '../../src/play/moved.ts'

const argv = process.argv.slice(2), url = argv.find(a => /^(file|https?):/.test(a)), opt = name => { const i = argv.indexOf(`--${name}`); return i < 0 ? '' : argv[i + 1] ?? '' }
if (!url) { console.log('Which file? node tools/watch/old-saves.mjs file:///…/UNLIT.html'); process.exit(2) }
const folder = new URL('../../tests/play/old/', import.meta.url).pathname, shots = opt('shots'), only = opt('only').split(',').filter(Boolean)
if (shots) mkdirSync(shots, { recursive: true })
const files = readdirSync(folder).filter(f => f.endsWith('.json') && (!only.length || only.some(o => f.includes(o)))).sort()
if (!files.length) { console.log(`There is no save in ${folder}`); process.exit(2) }

/** One line for each row and each thing that has to be there, so a person can read it and git can compare it. */
const lines = x => `{\n${Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}: ${isObject(v) ? `{\n${Object.entries(v).map(([a, b]) => ` ${JSON.stringify(a)}: ${JSON.stringify(b)}`).join(',\n')}\n}` : JSON.stringify(v)}`).join(',\n')}\n}\n`
const STEPS = ['floor0', 'floor1', 'floor2', 'beacon'], isObject = x => typeof x === 'object' && x !== null && !Array.isArray(x)
const body = row => JSON.parse(row.slice(row.indexOf('{')))
/** The same, whatever order the keys are in. */
const same = (a, b) => a === b || (Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : isObject(a) && isObject(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => same(a[k], b[k])))
/** Two rows as one, like the game does it: of two values with a time the later one counts, of two numbers the bigger one. */
const joined = (a, b) => {
  if (!isObject(a) || !isObject(b)) return typeof a === 'number' && typeof b === 'number' ? Math.max(a, b) : b
  if (typeof a.t === 'number' && typeof b.t === 'number') return a.t > b.t ? a : b
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, k in a && k in b ? joined(a[k], b[k]) : a[k] ?? b[k]]))
}
/** What was there and isn't any more. Things may only be added, and something with a date may be replaced by something later. */
const lost = (was, now, path = '') =>
  Array.isArray(was) ? (Array.isArray(now) && now.length >= was.length ? was.flatMap((x, i) => lost(x, now[i], `${path}[${i}]`)) : [path])
  : isObject(was) ? (isObject(now) ? (now.t > was.t ? [] : Object.entries(was).flatMap(([k, x]) => lost(x, now[k] ?? now[today(k)], `${path}/${k}`))) : [path])
  : was === now || (typeof was === 'string' && today(was) === now) ? [] : [path]

// A small page from the disk. All files on the disk share one drawer in Chrome and Edge, so what this one writes is what the game finds.
const desk = mkdtempSync(join(tmpdir(), 'unlit-old-')), drawer = pathToFileURL(join(desk, 'drawer.html')).href
writeFileSync(join(desk, 'drawer.html'), '<!doctype html><title>drawer</title>')
const SHAPE = { rows: {}, words: {}, copies: { keyPath: 'id', autoIncrement: true }, texts: {} }
const lay = (page, rows) => page.evaluate(([rows, SHAPE]) => new Promise((done, no) => {
  for (const [key, text] of Object.entries(rows)) localStorage.setItem(`unlit:0:${key}`, text)
  const ask = indexedDB.open('unlit', 1); ask.onerror = () => no(ask.error)
  ask.onupgradeneeded = () => { for (const [s, o] of Object.entries(SHAPE)) ask.result.createObjectStore(s, o) }
  ask.onsuccess = () => { const db = ask.result, tx = db.transaction('rows', 'readwrite'); for (const [key, text] of Object.entries(rows)) tx.objectStore('rows').put(text, key); tx.oncomplete = () => { db.close(); done() }; tx.onabort = () => no(tx.error) }
}), [rows, SHAPE])
const disk = page => page.evaluate(() => new Promise((done, no) => {
  const ask = indexedDB.open('unlit'); ask.onerror = () => no(ask.error)
  ask.onsuccess = () => { const db = ask.result, s = db.transaction('rows', 'readonly').objectStore('rows'), k = s.getAllKeys(), v = s.getAll(); s.transaction.oncomplete = () => { db.close(); done(Object.fromEntries(k.result.map((key, i) => [key, v.result[i]]))) } }
}))
/** What the game itself says is in the save, asked through the book it plays from. */
const ask = page => page.evaluate(({ walk, gates, STEPS }) => {
  const g = window.game.book, p = g.keeper.player(), some = f => Object.fromEntries(walk.map(id => [id, f(id)]).filter(([, x]) => x))
  const drafts = {}; for (const id of walk) for (const s of STEPS) { const d = g.draft(`${id}/${s}`); if (d !== null) drafts[`${id}/${s}`] = d }
  return { id: p.id, name: p.name.v, houses: some(id => g.level(id)), mine: some(id => g.mine(id)), answers: some(id => { const a = g.answers(id); return a.some(Boolean) && a }), drafts, gates: gates.filter(x => g.beaten(x)), seen: Object.keys(p.beats), stand: g.stand(), troubles: [...(g.keeper.troubles ?? [])] }
}, { walk, gates: gatesNow, STEPS })
const islands = [...new Set(road.map(r => r.island))], streets = isle => road.filter(r => r.island === isle)
const gatesNow = islands.flatMap(isle => streets(isle).map((_, i) => `${isle}-${i + 1}`))
/** 'saltwick-2' of a save from back then, as the world calls that gate today: a street is known by the houses in it. */
const gateToday = (old, gate) => {
  const [, isle, n] = /^(.+)-(\d+)$/.exec(gate), then = old.road.filter(r => r.island === isle)[n - 1].lessons.map(id => today(id)), shared = streets(isle).map(r => r.lessons.filter(id => then.includes(id)).length)
  return `${isle}-${shared.indexOf(Math.max(...shared)) + 1}`
}

/** Everything the older version said is in there and this one doesn't find. */
function missing(old, now) {
  const { must } = old, bad = [], gone = id => HOUSES[id.split('/')[0]] === null, few = (what, list) => { if (list.length) bad.push(`${what}: ${list.slice(0, 5).join(', ')}${list.length > 5 ? ` and ${list.length - 5} more` : ''}`) }
  few('lights are out', Object.entries(must.houses).filter(([id, n]) => !gone(id) && !(now.houses[today(id)] >= n)).map(([id, n]) => `${id} (${now.houses[today(id)] ?? 0} of ${n})`))
  few("lights aren't their own any more", Object.entries(must.mine).filter(([id, n]) => !gone(id) && !(now.mine[today(id)] >= n)).map(([id]) => id))
  few('answers are gone from the walls', Object.entries(must.answers).filter(([id, a]) => !gone(id) && a.some((sign, i) => sign && !same(sign, now.answers[today(id)]?.[i]))).map(([id]) => id))
  few('programs are gone or changed', Object.entries(must.drafts).filter(([id, code]) => !gone(id) && now.drafts[today(id)] !== code).map(([id]) => id))
  few('gates are shut again', must.gates.filter(x => !now.gates.includes(gateToday(old, x))))
  few('scenes play again', must.seen.filter(x => !now.seen.includes(today(x))))
  if (must.name && now.name !== must.name) bad.push(`the name is "${now.name}" and was "${must.name}"`)
  if (must.stand && !same(now.stand, { ...must.stand, lot: today(must.stand.lot) })) bad.push(`they stand somewhere else: ${JSON.stringify(now.stand)}, not ${JSON.stringify(must.stand)}`)
  if (now.troubles.length) bad.push(`the game says ${now.troubles.join(' and ')}`)
  return bad
}

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const open = async (page, query = '') => {
  await page.goto(url + query, { timeout: 90_000 })
  await page.waitForFunction(() => window.ready && window.game?.book?.keeper && window.game.world?.island, null, { timeout: 90_000 })
}
/** Lights the next thing that's dark, the way a door does it, and writes everything down. */
const playOn = (page, all) => page.evaluate(async ({ walk, all }) => {
  const g = window.game.book, sign = { kind: 'text', rows: [[...'LIGHT'].map(text => ({ text }))] }, dark = walk.filter(id => g.level(id) < 5)
  for (const id of all ? dark : dark.slice(0, 1)) for (let climb = Math.min(3, g.level(id)); climb < (all ? 4 : Math.min(3, g.level(id)) + 1); climb++) {
    const step = `${id}/${['floor0', 'floor1', 'floor2', 'beacon'][climb]}`; if (g.draft(step) === null) g.keep(step, 'print("LIGHT")'); g.win(id, climb, sign, g.draft(step))
  }
  await g.keeper.flush(); return dark[0] ?? null
}, { walk, all })

let failed = 0
for (const file of files) {
  const old = JSON.parse(readFileSync(join(folder, file), 'utf8')), context = await browser.newContext({ viewport: { width: 1366, height: 768 } }), page = await context.newPage(), bad = [], began = Date.now()
  page.on('pageerror', e => bad.push(`an error in the game: ${e.message}`))
  try {
    await page.goto(drawer); await lay(page, old.rows)
    await open(page); bad.push(...missing(old, await ask(page)))
    if (shots) await page.screenshot({ path: join(shots, `${file.replace('.json', '')} 1 title.png`) })
    // in, like somebody who goes on where they stopped, and the town has to show what the save says
    if (old.must.seen.includes('opening')) {
      await page.keyboard.press('Enter'); await page.waitForFunction(() => !window.game.titling && !window.game.scene && window.game.input.free, null, { timeout: 60_000 }); await page.waitForTimeout(1500)
      const dark = await page.evaluate(() => { const { world: w, book: g } = window.game; return w.island.lots.map((l, i) => [l.id, w.level(i), g.level(l.id)]).filter(([, shows, has]) => shows < has).map(([id, shows, has]) => `${id} shows ${shows} of ${has}`) })
      if (dark.length) bad.push(`the town is darker than the save: ${dark.slice(0, 5).join(', ')}`)
      const stood = await page.evaluate(() => ({ island: window.game.world.island.id, x: window.game.world.body.x })); if (old.must.stand && stood.island !== old.must.stand.island) bad.push(`they come back on ${stood.island}, not on ${old.must.stand.island}`)
      if (shots) await page.screenshot({ path: join(shots, `${file.replace('.json', '')} 2 town.png`) })
    }
    const lit = await playOn(page), before = await ask(page)
    // four seconds after the start the save is tidied up and a copy is made, so that has to be over as well
    await page.waitForTimeout(4500); await page.evaluate(() => window.game.book.keeper.flush())
    const rows = Object.values(await disk(page)).map(body).reduce(joined, {})
    for (const [key, row] of Object.entries(old.rows)) { const gone = lost(body(row), rows).filter(path => !/\/(last|stand|time|missed)\b/.test(path)); if (gone.length) bad.push(`the disk lost ${gone[0]} from the row ${key}`) }
    await open(page); const after = await ask(page); bad.push(...missing(old, { ...after, stand: old.must.stand && { ...old.must.stand, lot: today(old.must.stand.lot) } }))
    if (lit && !(after.houses[lit] >= before.houses[lit])) bad.push(`what was lit in the new version, ${lit}, is dark again`)
  } catch (e) { bad.push(String(e.message ?? e).split('\n')[0]) }
  const all = [...new Set(bad)]; if (all.length) failed++
  console.log(`${all.length ? 'LOST' : 'fine'}  ${file.replace('.json', '')}  ${Object.keys(old.must.houses).length} houses, ${old.must.gates.length} gates, ${Object.keys(old.must.drafts).length} programs  ${((Date.now() - began) / 1000).toFixed(0)} s${all.map(b => `\n      ${b}`).join('')}`)
  await context.close()
}

if (!failed && argv.includes('--keep')) {
  const last = files.filter(f => f.includes('every house')).at(-1) ?? files.at(-1), old = JSON.parse(readFileSync(join(folder, last), 'utf8')), context = await browser.newContext(), page = await context.newPage()
  await page.goto(drawer); await lay(page, old.rows); await open(page); await playOn(page, true); await page.waitForTimeout(500); await open(page)
  const must = await ask(page), rows = await disk(page), now = new Date(), two = n => String(n).padStart(2, '0'), when = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())} ${two(now.getHours())}${two(now.getMinutes())}`
  delete must.troubles
  const named = road.map((r, _, all) => ({ ...r, street: streetInSave(r.island, all.filter(q => q.island === r.island).indexOf(r)) }))
  writeFileSync(join(folder, `${when} every house.json`), lines({ from: when, when: now.toISOString(), what: 'every house', road: named, must, rows }))
  console.log(`kept  tests/play/old/${when} every house.json, for the versions after this one`)
}
await browser.close(); rmSync(desk, { recursive: true, force: true })
console.log(failed ? `\n${failed} of ${files.length} old saves would lose something. This file must not go out.` : `\nAll ${files.length} old saves open with everything in them.`)
process.exit(failed ? 1 : 0)
