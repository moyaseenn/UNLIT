/**
 * Two people on two laptops, in the real game: two browsers with saves of their own, the packed file opened from the disk,
 * the internet in between, and only keys and the mouse.
 *
 *   node tests/net/two-players.mjs [file:///…/UNLIT.html] [meet swap lights again fall roof island lid wifi same saves offline apart files empty stranger twice postcard]
 *
 * It says what it saw, line by line, puts pictures into /tmp/unlit-two and ends with an error when something didn't work.
 * The names are Sam and Mia and the words are random, so nothing about anybody goes out.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const FILE = args.find(a => a.includes('://')) ?? pathToFileURL(new URL('../../dist/UNLIT.html', import.meta.url).pathname).href
const wanted = args.filter(a => !a.includes('://'))
const OUT = join(tmpdir(), 'unlit-two'); mkdirSync(OUT, { recursive: true })
const GPU = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
/** SLOW=3 waits three times as long, for a computer that has other things to do */
const SLOW = Number(process.env.SLOW) || 1
const wait = ms => new Promise(done => setTimeout(done, ms))
/** The rope is up: both papers hang inside the picture, so the mouse can reach them. */
const HANGS = () => { const n = document.querySelectorAll('.note'); return n.length > 1 && [...n].every(b => b.getBoundingClientRect().bottom < innerHeight && b.getBoundingClientRect().width > 0) }
const bad = []
const say = (what, ok = true) => { if (!ok) bad.push(what); console.log(`${ok ? '  ' : 'NO'} ${what}`) }

/** A process and everything it started. */
const tree = pid => { let kids = []; try { kids = execFileSync('pgrep', ['-P', String(pid)]).toString().trim().split('\n').map(Number) } catch { /* none */ } return [pid, ...kids.flatMap(tree)] }
const open = new Set()
/** The last window of the scene before. It closes when the next scene has one, because a script without any goes to the end of the line (tools/turnstile.cjs). */
let holds = null

/** Somebody with a laptop. home: the folder their save lives in, to come back to. */
async function person(name, { flags = [], home = mkdtempSync(join(tmpdir(), 'unlit-two-')), before, file = FILE, plain = false } = {}) {
  const ctx = await chromium.launchPersistentContext(home, { headless: true, timeout: 900_000, channel: 'chromium', args: [...GPU, ...flags], viewport: { width: 1180, height: 700 } })
  const errors = [], dress = async page => {
    page.setDefaultTimeout(30_000 * SLOW); page.setDefaultNavigationTimeout(60_000 * SLOW)
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && !/WebSocket|ERR_/.test(m.text()) && !/favicon/.test(m.location().url) && errors.push(`${m.text()} ${m.location().url}`))
    page.on('filechooser', () => undefined) // from the beginning, or the first one opens before anybody listens
    if (before) await page.addInitScript(before)
    return page
  }
  let page = await dress(ctx.pages()[0] ?? await ctx.newPage())
  const pids = () => execFileSync('pgrep', ['-f', '--', `--user-data-dir=${home}`]).toString().trim().split('\n').map(Number)
  const me = {
    name, errors, home,
    get page() { return page },
    /** Closes the window of the game. The browser stays, or the script would lose its place in the line. */
    leave: async () => { const next = await dress(await ctx.newPage()); await page.close(); page = next },
    /** A double click on the file, until there's something to press. */
    enter: async (f = file) => { await page.goto(f, { waitUntil: 'commit', timeout: 60_000 * SLOW }); if (!plain) { await me.until(HANGS, 60_000); await wait(300) } },
    ask: (f, a) => page.evaluate(f, a),
    until: (f, ms = 30_000, a) => page.waitForFunction(f, a, { timeout: ms * SLOW, polling: 50 }).then(() => true, () => false),
    shot: what => page.screenshot({ path: join(OUT, `${what}-${name}.png`) }).catch(() => undefined),
    signal: s => { for (const pid of new Set(pids().flatMap(tree))) try { process.kill(pid, s) } catch { /* gone */ } },
    /** The laptop says itself that it has no internet, as it does with the Wi-Fi switched off. (Stopping the wire alone looks like a Wi-Fi that's there and doesn't work.) */
    online: on => ctx.setOffline(!on),
    /** Chromium talks to the network from a process of its own: stop that one and the Wi-Fi is gone, while the game runs on. */
    wifi: on => { const wire = [...new Set(pids().flatMap(tree))].find(pid => { try { return execFileSync('ps', ['-o', 'command=', '-p', String(pid)]).toString().includes('network.mojom.NetworkService') } catch { return false } }); process.kill(wire, on ? 'SIGCONT' : 'SIGSTOP') },
    close: () => { open.delete(me); return ctx.close().catch(() => undefined) },
    how: () => page.evaluate(() => document.querySelector('.meet .how')?.textContent ?? ''),
    news: () => page.evaluate(() => document.querySelector('.news')?.textContent ?? ''),
    /** what hangs there at this moment */
    hears: () => page.evaluate(() => document.querySelector('.news.on')?.textContent ?? ''),
    /** the news come one after the other, so wait for the line */
    reads: async (what, ms = 14_000) => { const ok = await me.until(w => new RegExp(w).test(document.querySelector('.news')?.textContent ?? ''), ms, what); return [await me.news(), ok] },
    level: id => page.evaluate(i => game.book.level(i), id),
    /** Reads what stays on the screen and presses Enter for it, until something is true. */
    through: async (f, ms = 40_000, a) => {
      for (const end = Date.now() + ms * SLOW; Date.now() < end; await wait(250)) {
        if (await page.evaluate(f, a)) return true
        if (await page.evaluate(() => [...document.querySelectorAll('.keys button')].some(b => /Go on|Climb it|Light the big lamp/.test(b.textContent)))) { await wait(700); await page.keyboard.press('Enter') }
      }
      return false
    },
    /** What hangs on a floor: every line, and whose it is. */
    wall: (id, n = 0) => page.evaluate(([i, c]) => { const w = game.world, k = w.island.lots.findIndex(l => l.id === i), s = w.answer(k, c).shown; return (s?.rows ?? []).map(r => `${r[0]?.coat ?? ''}:${r.map(x => x.text).join('')}`).join(' / ') }, [id, n]),
  }
  open.add(me); if (holds) { const h = holds; holds = null; await h.close() } await me.enter()
  return me
}
/** Past the opening already, as on any later evening. */
const old = async p => { await p.ask(() => { for (const b of ['opening', 'name', 'door']) game.book.see(b) }); await wait(500); await p.page.reload({ waitUntil: 'commit', timeout: 60_000 * SLOW }); await p.until(HANGS, 60_000); await wait(300) }
/** From the first picture to the paper, by mouse or by keys. */
const paper = async (p, mouse) => { if (mouse) { const b = await p.page.locator('.note').nth(1).boundingBox(); await p.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) } else { await p.page.keyboard.press('ArrowRight'); await p.page.keyboard.press('Enter') } await p.until(() => !!document.querySelector('.meet')); await wait(350) }
const call = async (p, name) => { await p.page.fill('.meet .who', ''); await p.page.click('.meet .who'); await p.page.keyboard.type(name); await p.page.keyboard.press('Enter') }
const words = p => p.ask(() => document.querySelector('.meet .words').textContent)
const type = async (p, text) => { await p.page.click('.meet .typed'); await p.page.keyboard.type(text); await p.page.keyboard.press('Enter') }
const street = p => p.until(() => !game.scene && !game.titling, 30_000)
const sees = p => p.until(() => game.together.friend?.here && game.together.friend.drawn, 30_000)
/** To a house, and its next light written by hand. */
const door = (p, id) => p.ask(async i => { const w = game.world, k = w.island.lots.findIndex(l => l.id === i), n = game.book.mine(i), at = [3.6, 0, 0][n]; w.put(w.lot(k).s + (at || 0), w.lot(k).y); await game.wait(0.6) }, id)
const editing = () => document.activeElement?.closest('.cm-editor') && [...document.querySelectorAll('.keys button')].some(b => /Light it|Next gap/.test(b.textContent))
const HELLO = async (p, text = 'HELLO') => { await door(p, '65-strings'); await p.page.keyboard.press('Enter'); await p.through(editing); await wait(700); await p.page.keyboard.type(text); await wait(150); await p.page.keyboard.press('Enter') }
/** The light is on, so back into the street. */
const back = p => p.through(() => !game.busy && !game.scene)

/** What somebody has done themselves, to compare it later: every light and every program. */
const town = p => p.ask(() => { const me = game.book.keeper.player(), all = Object.entries(me.buildings); return { id: me.id, name: me.name.v, lights: all.flatMap(([id, b]) => Object.keys(b.lights).map(l => `${id} ${l}`)), programs: all.flatMap(([id, b]) => Object.entries(b.work).flatMap(([l, w]) => (w.draft ? [`${id} ${l} ${w.draft.v.code}`] : []))), opening: !!me.beats.opening } })
/** Three houses and a half, with programs, as after an evening. */
const evening = p => p.ask(async () => { for (const [id, n] of [['65-strings', 4], ['65-names', 4], ['65-variables', 4], ['65-first', 2]]) for (let c = 0; c < n; c++) { game.book.keep(`${id}/${['floor0', 'floor1', 'floor2', 'beacon'][c]}`, `print("${id} ${c}")`); game.book.win(id, c, { kind: 'text', rows: [[{ text: String(c) }]] }) } await game.book.keeper.flush() })
/** What lies in the drawer for the other one: whose town, and how many houses are lit in it. */
const drawer = p => p.ask(() => new Promise(done => { const asked = indexedDB.open('unlit-friends'); asked.onerror = () => done([]); asked.onsuccess = () => { const db = asked.result; if (!db.objectStoreNames.contains('towns')) { db.close(); return done([]) } const all = db.transaction('towns').objectStore('towns').getAll(); all.onsuccess = () => { db.close(); done(all.result.map(t => `${t.name} ${t.lit}`)) } } }))
/** The paper with a question on it. */
const asks = p => p.ask(() => (document.querySelector('.asks b')?.textContent ?? '').replaceAll('\u00a0', ' '))
const more = (a, b) => b.filter(x => !a.includes(x))
const until = async (f, ms = 20_000) => { for (const end = Date.now() + ms * SLOW; Date.now() < end; await wait(250)) if (await f()) return true; return false }
const kept = (p, what) => until(async () => (await drawer(p)).includes(what))
/** The lights of a town that lies in the drawer. */
const lit = (p, id) => p.ask(who => new Promise(done => { const asked = indexedDB.open('unlit-friends'); asked.onsuccess = () => { const db = asked.result, all = db.transaction('rows').objectStore('rows').getAll(IDBKeyRange.bound([who], [who, []])); all.onsuccess = () => { db.close(); done(all.result.flatMap(text => { const o = JSON.parse(text.slice(text.indexOf('{'))), b = Object.values(o.players ?? {})[0]?.buildings ?? {}; return Object.entries(b).flatMap(([h, x]) => Object.keys(x.lights ?? {}).map(l => `${h} ${l}`)) })) } } }), id)

async function pair(o = {}) {
  const [sam, mia] = await Promise.all([person('Sam', o.sam), person('Mia', o.mia)])
  await Promise.all([old(sam), old(mia)]); if (o.first) await o.first(sam, mia)
  await Promise.all([paper(sam), paper(mia, true)]); await Promise.all([call(sam, 'Sam'), call(mia, 'Mia')])
  await type(mia, await words(sam)); const met = await Promise.all([street(sam), street(mia)]); if (met.includes(false)) say('they come into the street together', false)
  await Promise.all([sees(sam), sees(mia)])
  return { sam, mia, close: () => Promise.all([sam.close(), mia.close()]) }
}

const scenes = {
  /** Two strangers with new laptops: the title, the words, a slip of the finger, the opening, and there they are. */
  async meet() {
    const [sam, mia] = await Promise.all([person('Sam'), person('Mia')])
    await Promise.all([paper(sam), paper(mia, true)]); await Promise.all([call(sam, 'Sam'), call(mia, 'Mia')])
    const w = await words(sam), [a, b, n] = w.split(' '); console.log(`     the words: ${w}`)
    await sam.shot('meet-1'); await type(mia, `${a} ${b}`); await wait(300); say(`the number forgotten: "${await mia.how()}"`, /number is missing/.test(await mia.how()))
    await mia.page.fill('.meet .typed', ''); await type(mia, `${a} ${b} 13`); await wait(300); say(`a number no paper has: "${await mia.how()}"`, /13/.test(await mia.how()))
    await mia.page.fill('.meet .typed', ''); await type(mia, `${a} qwrtz ${n}`); await wait(300); say(`a word that isn’t one: "${await mia.how()}"`, /qwrtz/.test(await mia.how()))
    await mia.page.fill('.meet .typed', ''); await type(mia, await words(mia)); await wait(300); say(`her own words: "${await mia.how()}"`, /your own words/.test(await mia.how()))
    await mia.page.fill('.meet .typed', ''); const slip = `  ${a.toUpperCase()}   ${b}${b.at(-1)} ${n} `, from = Date.now()
    await type(mia, slip); for (const p of [sam, mia]) await p.ask(() => { const t = setInterval(() => { const h = document.querySelector('.meet .how')?.textContent ?? ''; if (/is here/.test(h)) { window.met = h; clearInterval(t) } }, 30) })
    const ok = await Promise.all([sam, mia].map(p => p.until(() => !!window.met))), met = await Promise.all([sam, mia].map(p => p.ask(() => window.met ?? '')))
    say(`typed "${slip}": together after ${Date.now() - from} ms`, !ok.includes(false)); await Promise.all([sam.shot('meet-2'), mia.shot('meet-2')]); say(`Sam reads "${met[0]}", Mia reads "${met[1]}"`, /Mia is here/.test(met[0]) && /Sam is here/.test(met[1]))
    for (const p of [sam, mia]) { say(`${p.name}: the paper goes away and the opening starts`, await p.until(() => !document.querySelector('.meet') && !game.titling, 15_000)); }
    // the opening: both stand in the market from the first second
    const start = Date.now(); say(`they see each other in the market, ${Date.now() - start} ms after it opens`, !(await Promise.all([sees(sam), sees(mia)])).includes(false)); await wait(2700); await Promise.all([sam.shot('meet-3'), mia.shot('meet-3')])
    // Sam is at the lift first. It waits for her
    const lift = () => { const g = game.world, e = g.places[g.island.lots.findIndex(l => l.id === 'pier-5')]; return !!e?.lift && g.body.x > e.lift.ledge.x0 + 0.7 }, high = p => p.ask(() => { const g = game.world; return g.places[g.island.lots.findIndex(l => l.id === 'pier-5')]?.lift?.high ?? -1 })
    const hint = p => p.ask(() => [...document.querySelectorAll('.hint.on, .flag.on')].map(h => h.textContent).join(' | '))
    // to the middle of the platform. Whoever runs past it goes back a few steps, as people do
    const aboard = async p => { await p.page.keyboard.down('ArrowRight'); const ok = await p.until(lift, 40_000); await p.page.keyboard.up('ArrowRight')
      for (let i = 0; i < 12; i++) { await wait(500); const off = await p.ask(() => { const g = game.world, l = g.places[g.island.lots.findIndex(k => k.id === 'pier-5')].lift.ledge; return g.body.on === l ? 0 : Math.sign((l.x0 + l.x1) / 2 - g.body.x) }); if (!off) return ok; await p.page.keyboard.press(off > 0 ? 'ArrowRight' : 'ArrowLeft', { delay: 160 }) }
      return false }
    await mia.page.keyboard.press('ArrowRight', { delay: 120 }); say('Sam runs to the lift', await aboard(sam)); await wait(1600)
    const waits = [await hint(sam), await hint(mia), await high(sam)]; await Promise.all([sam.shot('meet-4'), mia.shot('meet-4')]); say(`it stands and waits (${waits[2]}): Sam reads "${waits[0]}", Mia reads "${waits[1]}"`, waits[2] < 0.05 && /Mia/.test(waits[0]) && /Sam/.test(waits[1]))
    for (const p of [sam, mia]) await p.ask(() => { window.rise = 0; window.dark = 0; const g = game.world, e = g.places[g.island.lots.findIndex(l => l.id === 'pier-5')], t = setInterval(() => { if (!window.rise && e.lift.high > 0.05) window.rise = Date.now(); if (!window.dark && e.lift.order === 'down') { window.dark = Date.now(); clearInterval(t) } }, 20) })
    say('Mia runs to him', await aboard(mia))
    say('it goes up with both', !(await Promise.all([sam, mia].map(p => p.until(() => window.rise > 0, 15_000)))).includes(false)); await wait(2500); await Promise.all([sam.shot('meet-5'), mia.shot('meet-5')])
    say('up, the moths, down again, both', !(await Promise.all([sam, mia].map(p => p.until(() => game.book.seen('opening'), 60_000)))).includes(false)); const when = await Promise.all([sam, mia].map(p => p.ask(() => [window.rise, window.dark]))); say(`the lift leaves ${Math.abs(when[0][0] - when[1][0])} ms and the lights go out ${Math.abs(when[0][1] - when[1][1])} ms apart`, Math.abs(when[0][1] - when[1][1]) < 2500)
    say('and there they still see each other', !(await Promise.all([sees(sam), sees(mia)])).includes(false)); await wait(1600); await Promise.all([sam.shot('meet-6'), mia.shot('meet-6')])
    await mia.page.keyboard.down('ArrowRight'); await wait(2200); await mia.page.keyboard.up('ArrowRight'); await wait(900)
    let at = [0, 9]; for (let i = 0; i < 20 && !(Math.abs(at[0] - at[1]) < 0.3); i++) { await wait(200); at = [await mia.ask(() => game.world.body.x), await sam.ask(() => game.together.friend.last?.[0])] }
    say(`Mia runs to ${at[0].toFixed(1)} m, Sam sees her at ${at[1]?.toFixed(1)} m`, Math.abs(at[0] - at[1]) < 0.3)
    await Promise.all([sam.shot('meet-7'), mia.shot('meet-7')]); return [sam, mia]
  },
  /** Both read, both type, at the same time. */
  async swap() {
    const [sam, mia] = await Promise.all([person('Sam'), person('Mia')]); await Promise.all([old(sam), old(mia)])
    await Promise.all([paper(sam), paper(mia)]); await Promise.all([call(sam, 'Sam'), call(mia, 'Mia')])
    const [s, m] = [await words(sam), await words(mia)]; await Promise.all([type(sam, m), type(mia, s)])
    await Promise.all([street(sam), street(mia)]); say('both typed the other one’s words, and they meet all the same', !(await Promise.all([sees(sam), sees(mia)])).includes(false))
    const rooms = await Promise.all([sam, mia].map(p => p.ask(() => [game.together.link.code, game.together.coat]))); say(`one room, two coats: ${rooms.join(' and ')}`, rooms[0][0] === rooms[1][0] && rooms[0][1] !== rooms[1][1]); return [sam, mia]
  },
  /** One lights a floor by hand, it goes on for both, and it's still there tomorrow, when each plays alone. */
  async lights() {
    const { sam, mia } = await pair(); await HELLO(sam); const from = Date.now(); say('Sam writes HELLO and it lights', await sam.until(() => game.book.level('65-strings') === 1, 60_000)); say(`it goes on for Mia ${Date.now() - from} ms later`, await mia.until(() => game.book.level('65-strings') === 1 && game.world.level(5) >= 1, 15_000)); const [line, ok] = await mia.reads('Sam lit a light')
    say(`Mia reads "${line}"`, ok); say('Sam reads what stays there and is back in the street', await back(sam)); await door(mia, '65-names'); await door(mia, '65-strings'); await wait(900); await Promise.all([sam.shot('lights'), mia.shot('lights')])
    const label = await mia.ask(() => [...document.querySelectorAll('.hint.on')].map(h => h.textContent).join(' | ')); say(`at its door Mia reads "${label}"`, /Write yours too/.test(label))
    await HELLO(mia, 'MIA'); say('and she writes the same floor herself', await mia.until(() => game.book.mine('65-strings') === 1, 60_000) && await back(mia)); await wait(2000)
    await door(sam, '65-names'); await door(sam, '65-strings'); await wait(1200); const walls = [await sam.wall('65-strings'), await mia.wall('65-strings')]; say(`now both words hang on both screens: Sam sees ${walls[0]}, Mia sees ${walls[1]}`, walls[0] === walls[1] && /HELLO/.test(walls[0]) && /MIA/.test(walls[0]) && /red:/.test(walls[0]) && /blue:/.test(walls[0])); await Promise.all([sam.shot('lights-own'), mia.shot('lights-own')])
    const { home } = mia; await wait(600); await mia.close(); const [gone, heard] = await sam.reads('Mia’s lantern', 20_000); say(`Mia closes the page for tonight. Sam reads "${gone}"`, heard); await sam.shot('gone')
    const again = await person('Mia', { home }); await again.page.keyboard.press('Enter'); await street(again); const kept = await again.ask(() => [game.book.level('65-strings'), JSON.stringify(game.book.answers('65-strings')[0] ?? '')]); say(`tomorrow, alone, the tower still has ${kept[0]} light and says ${(kept[1].match(/"text":"(.)"/g) ?? []).map(x => x[8]).join('')}`, kept[0] === 1 && kept[1].includes('"M"')); return [sam, again]
  },
  /**
   * Somebody closes the window in the middle of a word and opens it again, while the other one goes on writing. Nobody types any words for that, and they stand beside each
   * other again. Then the same after a crash and with a newer file, and the next evening, when both of them start anew.
   */
  async again() {
    const ID = '65-strings', { sam, mia } = await pair(), room = await sam.ask(() => game.together.link.code), coats = await Promise.all([sam, mia].map(p => p.ask(() => game.together.coat))), plain = room.replaceAll('-', ' ')
    const small = () => document.querySelector('.news.small.on')?.textContent ?? '', note = async (p, what, ms = 40_000) => { const from = Date.now(), ok = await p.until(w => new RegExp(w).test(document.querySelector('.news.small.on')?.textContent ?? ''), ms, what); return [ok && Date.now() - from, await p.ask(small)] }
    /** what the small paper lies on, of everything somebody reads or looks at while they write */
    const under = p => p.ask(async () => { await game.wait(0.5); const n = document.querySelector('.news').getBoundingClientRect(), hits = r => r.left < n.right && r.right > n.left && r.top < n.bottom && r.bottom > n.top, all = [...document.querySelectorAll('.cm-editor, .slip:not(.away), .keys button, .scrap:not([hidden]), .say:not([hidden]), .night')].filter(e => e.getClientRects().length && hits(e.getBoundingClientRect())).map(e => e.className); return { paper: [n.left, n.top, n.right, n.bottom].map(Math.round), all } })
    /** a double click on the file, and Continue as soon as it hangs there. How long until each of them sees the other one */
    const comes = async (p, other, there = false) => {
      const from = Date.now(); if (!there) await p.enter(); const first = Date.now(); await p.page.keyboard.press('Enter'); const at = async q => (await sees(q)) && Date.now() - first, [mine, theirs] = await Promise.all([at(p), at(other)])
      say(`${p.name} opens UNLIT again and presses Continue${there ? '' : ` after ${((first - from) / 1000).toFixed(1)} s`}. ${(mine / 1000).toFixed(1)} s later ${p.name} sees ${other.name}, and ${other.name} sees ${p.name} after ${(theirs / 1000).toFixed(1)} s`, !!mine && !!theirs)
    }
    const start = async (p, text) => { await door(p, ID); await p.page.keyboard.press('Enter'); await p.through(editing); await wait(700); await p.page.keyboard.type(text) }
    const play = async p => { await p.page.keyboard.press('ArrowRight'); await p.page.keyboard.press('Enter'); await until(async () => /Your words|right now/.test(await asks(p))); await wait(700) }
    await start(mia, 'MI'); await start(sam, 'HEL'); await wait(1500); await mia.shot('again-1')
    const [[ms, line]] = await Promise.all([note(mia, 'lantern went out'), sam.leave()]), lies = await under(mia); await mia.shot('again-2'); say(`Sam closes the window. ${(ms / 1000).toFixed(1)} s later Mia reads "${line}" while she writes`, !!ms); say(`the paper hangs at ${lies.paper} and covers ${lies.all.join(', ') || 'nothing'}`, !lies.all.length)
    await mia.page.keyboard.type('A'); say('she can go on writing', await mia.ask(() => game.busy && game.stage.editor.code.includes('"MIA"')))
    const [[soon, back2]] = await Promise.all([note(mia, 'is back', 180_000), comes(sam, mia)]); await Promise.all([sam.shot('again-3'), mia.shot('again-3')]); say(`Mia reads "${back2}"`, soon !== false); say('they are in the same room as before', await sam.ask(() => game.together.link.code) === room)
    say('and Sam’s half word is still there', await sam.ask(id => JSON.stringify(game.book.keeper.player().buildings[id] ?? {}).includes('HEL'), ID))
    // her laptop just goes off, and she comes back with a newer file
    const newer = join(OUT, 'a newer UNLIT.html'), now = readFileSync(fileURLToPath(FILE), 'utf8'), made = now.match(/<meta name="made" content="(\d+)"/)?.[1]; writeFileSync(newer, now.replace(`content="${made}"`, 'content="203001010900"')); mia.signal('SIGKILL'); await mia.close()
    const [gone, told] = await sam.reads('Mia’s lantern', 40_000); await sam.shot('again-4'); say(`Mia’s laptop goes off. Sam reads "${gone}"`, told)
    const third = await person('Mia', { home: mia.home, file: pathToFileURL(newer).href }), [[is, was]] = await Promise.all([sam.reads('^Mia (is back|has a newer)', 60_000), comes(third, sam, true)]); say(`Sam reads "${is}"`, was); const [[a, oka], [b, okb]] = await Promise.all([sam.reads('newer|older', 20_000), third.reads('newer|older', 20_000)]); await Promise.all([sam.shot('again-5'), third.shot('again-5')])
    say(`Sam has the older file and reads "${a}"`, oka && /Mia has a newer/.test(a)); say(`Mia has the newer one and reads "${b}"`, okb && /Sam has an older/.test(b))
    // the next evening: both have closed it, she's first, and nobody types anything
    await sam.leave(); await third.leave(); await wait(3000); await third.enter(FILE); await third.page.keyboard.press('Enter'); await street(third); await wait(4000); await third.shot('again-6')
    say(`alone on the next evening nothing is in her way: the slip with the words is ${await third.ask(() => document.querySelector('.words-slip.on') ? 'there' : 'away')} and she reads "${await third.hears()}"`, !(await third.ask(() => !!document.querySelector('.words-slip.on') || !!document.querySelector('.news.on')))); await comes(sam, third)
    const now2 = await Promise.all([sam, third].map(p => p.ask(() => game.together.coat))); say(`the coats are the same as yesterday: ${now2.join(' and ')}`, now2.join() === coats.join())
    // "Play together" goes to the same one, whether they're there or not
    await sam.leave(); await sam.enter(); await sam.until(() => game.together.state === 'together', 30_000); await play(sam); await sam.shot('again-7'); say(`"Play together" while Mia plays: "${await asks(sam)}"`, /Mia is playing right now/.test(await asks(sam)))
    await sam.page.keyboard.press('Enter'); const went = Date.now(), both = await Promise.all([sees(sam), sees(third)]); say(`he goes straight there, and they see each other after ${((Date.now() - went) / 1000).toFixed(1)} s`, both.every(Boolean))
    await sam.leave(); await third.leave(); await wait(3000); await third.enter(FILE); await play(third); await third.shot('again-8'); say(`and when nobody is there: "${await asks(third)}"`, /last time you played with Sam/.test(await asks(third)) && (await asks(third)).includes(plain))
    await third.page.keyboard.press('Enter'); await third.until(() => !!document.querySelector('.meet .words')); await wait(1200); await third.shot('again-9'); say(`she goes back to Sam, with the words "${await words(third)}", and reads "${await third.how()}"`, await words(third) === plain); await comes(sam, third); say('and he only had to open UNLIT', await street(third))
    await sam.leave(); await third.leave(); await wait(3000); await third.enter(FILE); await play(third); await third.page.keyboard.press('KeyN'); await third.until(() => !!document.querySelector('.meet .words')); await wait(500); say(`N gives her new words: "${await words(third)}"`, await words(third) !== plain); return [sam, third]
  },
  /** Alone: the window closes in the middle of a fall, and the laptop goes off while she stands somewhere. Continue puts her where she stood on something, never in the air. */
  async fall() {
    const sam = await person('Sam'); await old(sam); await sam.page.keyboard.press('Enter'); await street(sam); await wait(800)
    const at = () => sam.ask(() => { const w = game.world, b = w.body, l = w.island.strip.lotAt(b.x); return { lot: w.island.lots[l.i].id, x: +(b.x - l.s).toFixed(2), y: +(b.y - l.y).toFixed(2), on: !!b.on } })
    const back = async () => { await sam.enter(); await sam.page.keyboard.press('Enter'); await street(sam); await wait(500); return at() }, close = (a, b) => a.lot === b.lot && Math.abs(a.x - b.x) < 0.6 && Math.abs(a.y - b.y) < 0.4
    for (const [id, x, y] of [['65-strings', 2.4, 7.2], ['65-names', 2.4, 10.8]]) {
      await sam.ask(([id, x, y]) => { for (const c of [0, 1, 2]) game.book.win(id, c, null, 'x'); game.catchUp(); const w = game.world, l = w.lot(w.island.lots.findIndex(q => q.id === id)); w.put(l.s + x, l.y + y) }, [id, x, y]); await wait(1500); const stood = await at()
      await sam.page.keyboard.down('ArrowRight'); const falls = await sam.until(() => !game.world.body.on && game.world.body.vy < -3, 15_000)
      // (a busy Mac takes a second to close a window, and by then she has landed: so the place that counts is the one of this moment)
      const air = await sam.ask(() => { dispatchEvent(new Event('pagehide')); game.book.rest = () => undefined; const w = game.world, b = w.body, l = w.island.strip.lotAt(b.x); return { y: +(b.y - l.y).toFixed(2), on: !!b.on } }); await sam.page.keyboard.up('ArrowRight'); await sam.leave(); const now = await back()
      say(`${id}: she stood at ${stood.y} m, the window closed in the fall at ${air.y} m, and she comes back at ${now.y} m, ${now.x} m along (${now.on ? 'standing' : 'in the air'})`, falls && !air.on && now.on && now.lot === stood.lot && Math.abs(now.y - stood.y) < 0.4)
    }
    await sam.ask(() => { const w = game.world, l = w.lot(w.island.lots.findIndex(q => q.id === '65-variables')); w.put(l.s + 1.5, l.y) }); await wait(2500); const stood = await at(); sam.signal('SIGKILL'); await sam.close(); const again = await person('Sam', { home: sam.home }); await again.page.keyboard.press('Enter'); await street(again); await wait(500)
    const now = await again.ask(() => { const w = game.world, b = w.body, l = w.island.strip.lotAt(b.x); return { lot: w.island.lots[l.i].id, x: +(b.x - l.s).toFixed(2), y: +(b.y - l.y).toFixed(2), on: !!b.on } }); say(`the laptop goes off while she stands at ${stood.lot}, ${stood.x} m. She comes back at ${now.lot}, ${now.x} m`, close(stood, now)); return [again]
  },
  /**
   * The two on the Radio Tower. She jumps up past the words and the shelves, and on his laptop she's in front of them too. He writes on the roof, and her lamp waits
   * until he has really lit his. The paper that says so hangs beside the lamp. Then she writes her own secret, and each of them has rows of their own.
   */
  async roof() {
    const ID = '65-strings', says = secret => `NURA CALLING\n\n"${secret}"\nNURA CALLING`, code = secret => `print("NURA CALLING")\nprint()\nprint("\\"${secret}\\"")\nprint("NURA CALLING")`
    const floors = p => p.ask(async id => { for (const [c, text] of ['HELLO', 'I AM UP HERE\nLOOK', 'A GULL\n"I AM HUNGRY"'].entries()) { game.book.keep(`${id}/floor${c}`, `print("${c}")`); game.book.win(id, c, { kind: 'text', rows: text.split('\n').map(l => [...l].map(t => ({ text: t }))) }) } await game.book.keeper.flush() }, ID)
    const { sam, mia } = await pair({ first: (a, b) => Promise.all([floors(a), floors(b)]) })
    const put = (p, x, y) => p.ask(async ([id, x, y]) => { const w = game.world, l = w.lot(w.island.lots.findIndex(q => q.id === id)); w.put(l.s + x, l.y + y); await game.wait(0.5) }, [ID, x, y])
    const height = p => p.ask(id => game.world.level(game.world.island.lots.findIndex(l => l.id === id)), ID)
    say(`three floors are alight in both streets (${await height(sam)} and ${await height(mia)})`, await height(sam) === 3 && await height(mia) === 3)
    await Promise.all([put(sam, -8, 0), put(mia, 2.6, 3.6)]); await wait(1500)
    // every picture on both laptops: where she is over there, and where she's drawn here
    for (const [p, whose] of [[mia, 'own'], [sam, 'friend']]) await p.ask(whose => { window.seen = []; const t = game.together; game.each(() => { const k = whose === 'own' ? game.world.kid : t.friend.kid, g = k.group.position; if (window.seen.length < 6000) window.seen.push([t.link.clock(), g.x, g.y, g.z, whose === 'own' ? game.world.deep : t.friend.lane + 0.3 * (t.friend.behind ?? 0)]) }) }, whose)
    // off a shelf, past the words, down to the street and up again, five times. He stands far away, so nobody has to make room for anybody
    for (const [x, y, way] of [[2.6, 3.6, 'ArrowLeft'], [-2.4, 7.2, 'ArrowRight'], [1.2, 10.8, 'ArrowRight'], [-2.6, 10.8, 'ArrowLeft'], [2.4, 3.6, 'ArrowLeft']]) { await put(mia, x, y); await wait(400); await mia.page.keyboard.down(way); await wait(900); for (let k = 0; k < 3; k++) { await mia.page.keyboard.press('Space', { delay: 240 }); await wait(420) } await mia.page.keyboard.up(way); await wait(500) }
    const [own, here] = await Promise.all([mia.ask(() => window.seen), sam.ask(() => window.seen)]), late = 180, off = here.flatMap(q => { const n = own.findIndex(o => o[0] >= q[0] - late); if (n < 1) return []; const a = own[n - 1], b = own[n], k = (q[0] - late - a[0]) / (b[0] - a[0]); return [[1, 2, 3, 4].map(j => Math.abs(a[j] + (b[j] - a[j]) * k - q[j]))] })
    const worst = j => Math.max(...off.map(q => q[j])), most = j => off.map(q => q[j]).sort((a, b) => a - b)[Math.floor(off.length * 0.95)], cm = m => Math.round(m * 100); const deep = own.map(q => q[4])
    say(`she jumps for ${((own.at(-1)[0] - own[0][0]) / 1000).toFixed(1)} s, ${cm(Math.min(...deep))} to ${cm(Math.max(...deep))} cm deep in the street. In ${off.length} pictures on his laptop she's off by at most ${cm(most(3))} cm in depth for 95 of 100 (worst ${cm(worst(3))}), ${cm(most(0))} cm along the street and ${cm(most(1))} cm in height`, off.length > 60 && Math.max(...deep) - Math.min(...deep) > 0.5 && most(3) < 0.12 && worst(3) < 0.35)
    // standing still with a row of words before her chest: in front of it on both
    for (const [i, [x, y]] of [[-1.6, 3.6], [0.2, 7.2]].entries()) { await put(mia, x, y); await put(sam, x < 0 ? 2.6 : -2.6, y); await wait(1200); await mia.page.keyboard.press('Space', { delay: 300 }); await wait(1300); await Promise.all([sam.shot(`roof-${i + 1}`), mia.shot(`roof-${i + 1}`)])
      const [a, b] = await Promise.all([mia.ask(() => [game.world.body.x, game.world.body.y, game.world.deep]), sam.ask(() => [game.together.friend.at.x, game.together.friend.at.y, game.together.friend.lane])]); say(`she stands ${a.map(q => q.toFixed(2)).join(', ')} and he sees her at ${b.map(q => q.toFixed(2)).join(', ')} (along, up, deep)`, a.every((q, j) => Math.abs(q - b[j]) < 0.05)) }
    // Nura waits on the roof. Mia stops right where she stands, so she makes a step of room, and that has to be the same step on his laptop
    const nura = p => p.ask(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id); return w.places[i].owner.along - w.lot(i).s }, ID), home = await nura(sam); await put(mia, home, 10.8); await wait(2600)
    const [there, over] = [await nura(mia), await nura(sam)], stands = await mia.ask(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id); return w.body.x - w.lot(i).s }, ID); await Promise.all([sam.shot('roof-room'), mia.shot('roof-room')])
    say(`Nura waits at ${home.toFixed(2)} m. Mia stops there, and Nura steps to ${there.toFixed(2)} on her laptop and to ${over.toFixed(2)} on his`, Math.abs(there - over) < 0.06 && Math.abs(over - stands) > 0.88)
    // the roof
    const write = async (p, secret) => {
      await p.ask(async id => { const w = game.world, k = w.island.lots.findIndex(q => q.id === id), l = w.lot(k); for (let x = 2.8; x > -3; x -= 0.4) { w.put(l.s + x, l.y + 10.8); await game.wait(0.3); if (game.at()?.climb === 3) return } }, ID)
      await p.page.keyboard.press('Enter'); const there = await p.through(editing); await wait(700)
      await p.ask(c => { const v = game.stage.editor.view; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: c } }); v.focus() }, code(secret)); await wait(400); await p.page.locator('.keys button', { hasText: 'Light it' }).first().click(); return there
    }
    const lamp = () => document.querySelector('.keys') && [...document.querySelectorAll('.keys button')].some(b => /Light the big lamp/.test(b.textContent)), burns = p => p.ask(id => game.world.level(game.world.island.lots.findIndex(l => l.id === id)), ID)
    await put(mia, -2.2, 10.8); say('Sam writes on the roof', await write(sam, 'YOU HID MY SHOES'))
    say('and is asked to light the big lamp', await sam.until(lamp, 90_000)); await wait(4000); const early = await burns(mia); await Promise.all([sam.shot('roof-3'), mia.shot('roof-3')]); say(`four seconds later Mia’s lamp still waits (${early} lights there), and she reads "${await mia.news()}"`, early < 4 && !/lamp/.test(await mia.ask(() => (document.querySelector('.news.on')?.textContent ?? ''))))
    await sam.page.keyboard.press('Enter'); const from = Date.now(), at = p => p.until(id => game.world.level(game.world.island.lots.findIndex(l => l.id === id)) >= 5, 15_000, ID).then(ok => ok && Date.now() - from), [his, hers] = await Promise.all([at(sam), at(mia)]); say(`he presses the key: his lamp burns after ${his} ms and hers after ${hers} ms`, !!his && !!hers && Math.abs(his - hers) < 1200)
    const [line, read] = await mia.reads('lamp on top'); await wait(700); await mia.shot('roof-4'); await sam.shot('roof-4')
    const boxes = await mia.ask(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), n = document.querySelector('.news').getBoundingClientRect(), mid = w.project(w.out(l, 0, 15.9, -0.4)), side = w.project(w.out(l, 1, 15.9, -0.4)); return { paper: [n.left, n.right, n.top, n.bottom].map(Math.round), lamp: [mid.x, mid.y, Math.abs(side.x - mid.x)].map(Math.round) } }, ID)
    say(`she reads "${line}" on a paper from ${boxes.paper[0]} to ${boxes.paper[1]} px, and the lamp is at ${boxes.lamp[0]} px (${boxes.lamp[2]} px to a side)`, read && (boxes.paper[1] < boxes.lamp[0] - boxes.lamp[2] || boxes.paper[0] > boxes.lamp[0] + boxes.lamp[2] || boxes.lamp[1] > boxes.paper[3] + boxes.lamp[2] * 1.5))
    await back(sam); say('Mia writes her own secret', await write(mia, 'YOU SNORE')); await mia.until(lamp, 90_000); await mia.page.keyboard.press('Enter'); await back(mia); await put(sam, 2.2, 0); await put(mia, 3, 0); await wait(1500); await put(sam, 2.4, 10.8); await put(mia, 1.6, 10.8); await wait(2500)
    const walls = await Promise.all([sam.wall(ID, 3), mia.wall(ID, 3)]), rows = await sam.ask(id => { const w = game.world, i = w.island.lots.findIndex(l => l.id === id), all = w.answer(i, 3).blocks().filter(b => b.cell.text !== ' '), ys = [...new Set(all.map(b => +b.y.toFixed(2)))]; return { ys, mixed: ys.filter(y => new Set(all.filter(b => +b.y.toFixed(2) === y).map(b => b.cell.coat)).size > 1).length } }, ID)
    say(`the roof says ${walls[0]}, the same on both`, walls[0] === walls[1] && says('YOU SNORE').split('\n').every(l => walls[0].includes(`blue:${l || ' '}`)) && says('YOU HID MY SHOES').split('\n').every(l => walls[0].includes(`red:${l || ' '}`))); say(`its rows hang at ${rows.ys.join(', ')} m, none has both coats, and the first one is under the headphones`, !rows.mixed && Math.max(...rows.ys) <= 13.69)
    await Promise.all([sam.shot('roof-5'), mia.shot('roof-5')]); return [sam, mia]
  },
  /** One is on another island while the other one wins something. */
  async island() {
    const { sam, mia } = await pair(); await mia.ask(() => game.sail('deepwick')); const [off, seen] = await sam.reads('Mia sailed to Deepwick'); say(`Mia sails off. Sam reads "${off}"`, seen); say('and doesn’t see her any more', !(await sam.ask(() => game.together.friend.here)))
    await HELLO(sam); await sam.until(() => game.book.level('65-strings') === 1, 60_000); say('Sam’s light gets to her there', await mia.until(() => game.book.level('65-strings') === 1, 15_000)); const [far, told] = await mia.reads('Sam lit'); say(`she reads "${far}"`, told)
    await mia.ask(() => game.sail('saltwick', '65-strings', 0, 0)); say('she comes back, sees him and the light', await sees(mia) && await mia.ask(() => game.world.level(5)) === 1); await wait(800); await mia.shot('island'); return [sam, mia]
  },
  /** The lid is shut for a while: once for a moment, when she only stands still with a low flame, and once for longer than a minute, when he reads that she's gone. */
  async lid() {
    const { sam, mia } = await pair()
    for (const [seconds, id] of [[14, '65-variables'], [80, '65-names']]) {
      const shut = Date.now(); mia.signal('SIGSTOP'); say(`lid shut for ${seconds} s: Sam notices`, await sam.until(() => game.together.state !== 'together', 15_000)); await wait(1200)
      const f = await sam.ask(() => { const f = game.together.friend; return { drawn: f.drawn, low: f.low } }); await sam.shot(`lid-${seconds}`); say(`after ${((Date.now() - shut) / 1000).toFixed(0)} s she still stands there with a low flame, and he reads "${await sam.hears()}"`, f.drawn && f.low && !(await sam.hears()))
      await sam.ask(i => { game.book.win(i, 0, { kind: 'text', rows: [[{ text: 'O' }, { text: 'K' }]] }, 'x'); game.catchUp() }, id); // (a light is told when it burns in the street, and this one is won without a door)
      if (seconds > 30) { const [lost, said] = await sam.reads('Mia’s lantern', 40_000); say(`after ${((Date.now() - shut) / 1000).toFixed(0)} s Sam reads "${lost}", and she isn't drawn any more`, said && !(await sam.ask(() => game.together.friend.drawn))) }
      await wait(Math.max(0, seconds * 1000 - (Date.now() - shut))); mia.signal('SIGCONT'); const from = Date.now()
      say('opened again: together', !(await Promise.all([sam, mia].map(p => p.until(() => game.together.state === 'together', 60_000)))).includes(false)); say(`they see each other again after ${Date.now() - from} ms`, !(await Promise.all([sees(sam), sees(mia)])).includes(false))
      say('and the light Sam won meanwhile is there', await mia.until(i => game.book.level(i) === 1, 15_000, id))
    }
    return [sam, mia]
  },
  /** No Wi-Fi for ten seconds, while both win something. That's too short for a sentence. Then for longer: whoever has none reads why, and that nobody has to do anything. */
  async wifi() {
    const { sam, mia } = await pair(); mia.wifi(false); say('no Wi-Fi: Mia notices', await mia.until(() => game.together.friend.low, 12_000)); await wait(800); say(`and reads "${await mia.hears()}" so far`, !(await mia.hears())); await mia.shot('wifi-1')
    await sam.ask(() => { game.book.win('65-variables', 0, null, 'x'); game.catchUp() }); await mia.ask(() => { game.book.win('65-names', 0, null, 'x'); game.catchUp() }); await wait(5000); mia.wifi(true); const from = Date.now()
    say('Wi-Fi back: together', !(await Promise.all([sam, mia].map(p => p.until(() => game.together.state === 'together', 60_000)))).includes(false)); say(`after ${Date.now() - from} ms, and nobody lost a light`, !(await Promise.all([sam, mia].map(p => p.until(() => game.book.level('65-variables') === 1 && game.book.level('65-names') === 1, 20_000)))).includes(false))
    await mia.online(false); mia.wifi(false); const [[quiet, knew], [over, told]] = await Promise.all([mia.reads('Wi-Fi is gone', 40_000), sam.reads('lantern went out', 40_000)]); await Promise.all([mia.shot('wifi-2'), sam.shot('wifi-2')]); say(`no Wi-Fi for longer: Mia reads "${quiet}"`, knew); say(`and Sam reads "${over}"`, told); mia.wifi(true); await mia.online(true); const again = Date.now()
    say('back: together', !(await Promise.all([sam, mia].map(p => p.until(() => game.together.state === 'together', 60_000)))).includes(false)); say(`they see each other after ${Date.now() - again} ms`, !(await Promise.all([sees(sam), sees(mia)])).includes(false)); const [here, glad] = await sam.reads('^Mia is back'); say(`Sam reads "${here}"`, glad); return [sam, mia]
  },
  /** Both write the same light of the same house at the same time. */
  async same() {
    const { sam, mia } = await pair(); await Promise.all([HELLO(sam, 'SAM'), (async () => { await door(mia, '65-strings'); await mia.page.keyboard.press('Enter'); await mia.through(editing); await wait(700); await mia.page.keyboard.type('MI') })()])
    say('Sam is first', await sam.until(() => game.book.level('65-strings') === 1, 60_000)); await wait(2500); await mia.shot('same-1'); say('Mia can go on writing', await mia.ask(() => game.busy && game.stage.editor.code === 'print("MI")')); await mia.page.keyboard.type('A'); await mia.page.keyboard.press('Enter')
    say('hers runs as well and she’s back in the street', await mia.until(() => game.book.mine('65-strings') === 1, 40_000) && await back(mia)); await back(sam); await wait(1200); say(`no old news: "${await mia.news()}"`, !(await mia.ask(() => /Sam lit/.test(document.querySelector('.news.on')?.textContent ?? '')))); await wait(1500); await Promise.all([sam.shot('same-2'), mia.shot('same-2')]); const n = await Promise.all([sam, mia].map(p => p.level('65-strings'))); say(`the tower has ${n.join(' and ')} light`, n[0] === 1 && n[1] === 1)
    // the next one up is open for both
    say('and the next socket waits for both', !(await Promise.all([sam, mia].map(p => p.ask(() => game.world.level(5) === 1)))).includes(false)); return [sam, mia]
  },
  /** Both have played alone before. */
  async saves() {
    const win = (p, list) => p.ask(l => { for (const [id, n] of l) for (let c = 0; c < n; c++) game.book.win(id, c, { kind: 'text', rows: [[{ text: String(c) }]] }, 'x') }, list)
    const { sam, mia } = await pair({ first: async (s, m) => { await win(s, [['65-strings', 4], ['65-names', 1], ['66-indices', 2]]); await win(m, [['65-strings', 2], ['65-variables', 3], ['67-types', 1]]); await s.ask(() => game.book.beat('saltwick-1')); await wait(700) } })
    const all = { '65-strings': 5, '65-names': 1, '66-indices': 2, '65-variables': 3, '67-types': 1 }
    for (const p of [sam, mia]) say(`${p.name} has what both had`, await p.until(a => Object.entries(a).every(([id, n]) => game.book.level(id) === n) && game.book.beaten('saltwick-1'), 15_000, all) && await p.ask(() => game.book.mine('65-names') + game.book.mine('65-variables')) === (p === sam ? 1 : 3) || void console.log(await p.ask(a => Object.keys(a).map(id => [id, game.book.level(id)]), all)))
    const all2 = await Promise.all([sam, mia].map(p => p.ask(() => document.querySelector('.news.on')?.textContent ?? ''))); say(`nobody reads a night’s worth of old news: "${all2.join('" and "')}"`, !all2.some(l => /lit/.test(l))); await wait(500); await mia.shot('saves'); return [sam, mia]
  },
  /** A network that lets nobody out. */
  async offline() {
    const sam = await person('Sam', { flags: ['--host-resolver-rules=MAP * ~NOTFOUND'] }); await old(sam); await paper(sam); const from = Date.now(); await call(sam, 'Sam')
    say('it says so', await sam.until(() => /can’t get out/.test(document.querySelector('.how').textContent), 25_000)); say(`after ${Date.now() - from} ms: "${await sam.how()}"`); await sam.shot('offline-1'); await sam.page.keyboard.press('Enter'); say('and he can go in alone', await street(sam)); await wait(900); await sam.shot('offline-2'); return [sam]
  },
  /** Two networks that find each other and let nothing through. */
  async apart() {
    const before = () => { const nowhere = t => t.replace(/^((?:a=)?candidate:\S+ \d+ \S+ \d+) \S+ \d+/gm, '$1 192.0.2.1 9'), { setRemoteDescription: a, addIceCandidate: b } = RTCPeerConnection.prototype
      RTCPeerConnection.prototype.setRemoteDescription = function ({ type, sdp }) { return a.call(this, { type, sdp: nowhere(sdp) }) }; RTCPeerConnection.prototype.addIceCandidate = function (o) { return b.call(this, o?.candidate ? { candidate: nowhere(o.candidate), sdpMid: o.sdpMid, sdpMLineIndex: o.sdpMLineIndex } : o) } }
    const [sam, mia] = await Promise.all([person('Sam', { before }), person('Mia', { before })]); await Promise.all([old(sam), old(mia)]); await Promise.all([paper(sam), paper(mia)]); await Promise.all([call(sam, 'Sam'), call(mia, 'Mia')]); const from = Date.now(); await type(mia, await words(sam))
    say('they find each other but can’t connect', await mia.until(() => /keeps you two apart/.test(document.querySelector('.how').textContent), 60_000)); say(`after ${Date.now() - from} ms: "${await mia.how()}"`); await mia.shot('apart'); return [sam, mia]
  },
  /** One of them forgot to copy the new file. */
  async files() {
    const older = join(OUT, 'an older UNLIT.html'), now = readFileSync(fileURLToPath(FILE), 'utf8'), made = now.match(/<meta name="made" content="(\d+)"/)?.[1]; if (!made) { say('the file knows when it was made', false); return [] }
    writeFileSync(older, now.replace(`content="${made}"`, 'content="202612210900"'))
    const { sam, mia } = await pair({ mia: { file: pathToFileURL(older).href }, first: async (s, m) => { await evening(m); await s.ask(() => game.book.win('65-loops', 0, null, 'x')) } })
    const [[reads, told], [hers, knows]] = await Promise.all([sam, mia].map(async p => { const read = await p.reads('older|newer', 30_000); await p.shot('files'); return read }))
    say(`Sam has the newer file and reads "${reads}"`, told && /Mia has an older/.test(reads)); say(`Mia has the older one and reads "${hers}"`, knows && /Sam has a newer/.test(hers))
    say('and still nobody lost a light', !(await Promise.all([sam, mia].map(p => p.until(() => game.book.level('65-names') === 5 && game.book.level('65-loops') === 1, 20_000)))).includes(false))
    // the next evening she opens the new one, over the same save, and after that the old one once more by mistake
    const was = await town(mia), { home } = mia; await mia.close(); const next = await person('Mia', { home }); say('the newer file opens her town with everything in it', more((await town(next)).lights, was.lights).length === 0 && !(await next.news())); await next.close()
    const back = await person('Mia', { home, file: pathToFileURL(older).href }); await back.page.keyboard.press('Enter'); await street(back); const [line, ok] = await back.reads('older', 20_000); say(`the older one says so: "${line}"`, ok); await back.shot('files-old'); say('and has everything in it as well', more((await town(back)).lights, was.lights).length === 0); return [sam, back]
  },
  /** Her laptop lost everything, or it's a new one. Sam's laptop has kept her town. */
  async empty() {
    const { sam, mia } = await pair({ first: async (s, m) => { await evening(m); await s.ask(() => game.book.win('65-loops', 0, null, 'x')) } })
    say('each laptop keeps the other one’s town', await kept(sam, 'Mia 3') && await kept(mia, 'Sam 3')); const was = await town(mia)
    await mia.ask(() => game.book.win('65-loops', 0, null, 'print("mine")')); say('and hears of a new light a few seconds later', await until(async () => { const t = await town(mia); return t.lights.includes('65-loops 0') && (await lit(sam, t.id)).includes('65-loops 0') }))
    const all = await town(mia); await mia.close(); await sam.reads('Mia’s lantern', 20_000)
    const again = await person('Mia'); say('a laptop with nothing on it', (await town(again)).lights.length === 0); await paper(again); await call(again, 'Mia'); await type(again, (await sam.ask(() => game.together.link.code)).replaceAll('-', ' ')); const from = Date.now()
    say('she’s in the street, without a question and without the opening', await again.until(() => !game.scene && !game.titling && !document.querySelector('.asks'), 30_000)); console.log(`     after ${Date.now() - from} ms`); await again.shot('empty-1')
    const [line, ok] = await again.reads('kept a copy', 20_000); say(`Mia reads "${line}"`, ok); await again.shot('empty-2'); const now = await town(again)
    say(`every light is back (${now.lights.length} of ${all.lights.length})`, more(now.lights, all.lights).length === 0); say(`and every program (${now.programs.length} of ${all.programs.length})`, all.programs.length > 0 && more(now.programs, all.programs).length === 0); say('the opening isn’t played again', now.opening)
    say('the town is lit in front of her', await again.until(() => game.book.level('65-strings') === 5 && game.world.level(game.world.island.lots.findIndex(l => l.id === '65-strings')) === 5, 10_000)); await again.close()
    // and it stays there: the next day, alone
    const next = await person('Mia', { home: again.home }); say('the next day, alone, it’s all still there', more((await town(next)).lights, all.lights).length === 0 && was.lights.length > 0); return [sam, next]
  },
  /** Somebody comes whose name Sam's laptop doesn't know: first it isn't her, then it is. */
  async stranger() {
    const { sam, mia } = await pair({ first: async (s, m) => { await evening(m) } }); say('Sam’s laptop keeps Mia’s town', await kept(sam, 'Mia 3')); const all = await town(mia); await mia.close(); await sam.reads('Mia’s lantern', 20_000)
    const code = (await sam.ask(() => game.together.link.code)).replaceAll('-', ' '), leo = await person('Leo'); await paper(leo); await call(leo, 'Leo'); await type(leo, code)
    say(`Leo is asked: "${await until(async () => /Is that you/.test(await asks(leo))) && await asks(leo)}"`, /Mia’s town/.test(await asks(leo))); await wait(500); await leo.shot('stranger-1'); await leo.page.keyboard.press('Escape'); say('no, and the opening begins', await leo.until(() => !game.titling && !document.querySelector('.asks'), 30_000)); say('with nothing of hers', (await town(leo)).lights.every(l => !l.startsWith('65-names')) || (await leo.ask(() => game.book.mine('65-names'))) === 0); await leo.close(); await sam.reads('went home|hear Leo', 20_000)
    const again = await person('Mimi'); await paper(again); await call(again, 'Mimi'); await type(again, code); const since = Date.now(); say('Mimi is asked too, and about Mia first, although Leo has three houses lit as well', await until(async () => /Is that you/.test(await asks(again)), 90_000) && /Mia’s town/.test(await asks(again))); console.log(`     after ${Date.now() - since} ms`)
    await again.page.keyboard.press('Enter'); await wait(1500); say('and only once', !(await asks(again))); say('she says yes and is in the street', await street(again))
    const now = await town(again); say(`with every light (${now.lights.length} of ${all.lights.length})`, more(now.lights, all.lights).length === 0); await again.reads('kept a copy', 15_000); await again.shot('stranger-2'); return [sam, again]
  },
  /** Alone: a postcard lands in the downloads, then everything in the browser is gone, and the card brings it back. By its own board, dropped onto the window, and picked on the map. */
  async postcard() {
    const mia = await person('Mia'), last = '65-conditions'; await old(mia); await mia.page.keyboard.press('Enter'); await street(mia)
    await mia.ask(async () => { game.together.sign('Mia'); for (const id of ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions']) for (let c = 0; c < 4; c++) { game.book.keep(`${id}/${['floor0', 'floor1', 'floor2', 'beacon'][c]}`, `print("${id} ${c}")`); game.book.win(id, c, { kind: 'text', rows: [[{ text: String(c) }]] }) } await game.book.keeper.flush(); game.catchUp() })
    await door(mia, last); await mia.ask(id => { void game.doorstep.thanks(game.world.island.lots.findIndex(l => l.id === id)) }, last)
    say(`in front of the last house of her first street she's asked: "${await until(async () => !!(await asks(mia)), 60_000) && await asks(mia)}"`, /postcard/.test(await asks(mia))); await wait(600); await mia.shot('postcard-1')
    const lands = async key => { const t = Date.now(), [d] = await Promise.all([mia.page.waitForEvent('download', { timeout: 60_000 * SLOW }), mia.page.keyboard.press(key)]), to = join(OUT, d.suggestedFilename()); await d.saveAs(to); console.log(`     "${d.suggestedFilename()}", ${Math.round(readFileSync(to).length / 1024)} KB, after ${Date.now() - t} ms`); return to }
    const first = await lands('Enter'); say(`it's there, and she reads "${(await mia.reads('Downloads', 20_000))[0]}"`)
    await mia.page.keyboard.press('KeyM'); await mia.until(() => !!document.querySelector('.table')); await wait(1500); await mia.page.keyboard.press('KeyP'); say(`P on the map: "${await until(async () => !!(await asks(mia))) && await asks(mia)}"`); await wait(400); const card = await lands('Enter')
    const all = await town(mia); await mia.close(); say(`she has ${all.lights.length} lights and ${all.programs.length} programs, and then the laptop is gone`)
    const whole = async (p, how) => { const now = await town(p); say(`${how}: ${now.lights.filter(l => all.lights.includes(l)).length} of ${all.lights.length} lights, ${now.programs.filter(l => all.programs.includes(l)).length} of ${all.programs.length} programs`, more(now.lights, all.lights).length === 0 && more(now.programs, all.programs).length === 0); return now }
    // the board on the card
    const one = await person('Mia'); await one.page.goto(pathToFileURL(first).href); await wait(700); await one.shot('postcard-2'); await one.page.click('button'); say(`the board on the card: "${await one.page.textContent('#says')}"`); await one.page.goto(FILE); await one.until(HANGS, 60_000)
    await one.page.keyboard.press('Enter'); await street(one); const told = await one.reads('postcard brought', 25_000); say(`she opens UNLIT, goes in and reads "${told[0]}"`, told[1]); const back = await whole(one, 'the board on the card brings back'); say('the opening isn’t played again', back.opening); await one.shot('postcard-3'); await one.close()
    // dropped onto the first picture of somebody new
    const two = await person('Mia'), letters = readFileSync(card).toString('base64'); const drop = p => p.ask(t => { const b = Uint8Array.from(atob(t), c => c.charCodeAt(0)), d = new DataTransfer(); d.items.add(new File([b], 'UNLIT postcard.html', { type: 'text/html' })); dispatchEvent(new DragEvent('drop', { dataTransfer: d, bubbles: true, cancelable: true })) }, letters).catch(() => undefined)
    await drop(two); await wait(1500); await two.until(HANGS, 60_000); await two.page.keyboard.press('Enter'); await street(two); const heard = await two.reads('postcard brought', 25_000); say(`dropped onto the window, and she reads "${heard[0]}"`, heard[1]); await whole(two, 'and it brings back'); say('the first house stands there lit', await two.until(() => game.world.level(game.world.island.lots.findIndex(l => l.id === '65-strings')) === 5, 10_000)); await two.close()
    // picked on the map by somebody else, who has lit more
    const leo = await person('Leo'); await old(leo); await leo.page.keyboard.press('Enter'); await street(leo); await leo.ask(async () => { game.together.sign('Leo'); for (const id of ['65-sequences', '65-loops', '65-functions', '65-types', '65-arithmetic', '65-history', '65-packing']) for (let c = 0; c < 4; c++) { game.book.keep(`${id}/${['floor0', 'floor1', 'floor2', 'beacon'][c]}`, `print("mine ${c}")`); game.book.win(id, c, null) } await game.book.keeper.flush() })
    const own = await town(leo), pick = async file => { await leo.page.keyboard.press('KeyM'); await leo.until(() => !!document.querySelector('.table')); await wait(1500); await leo.page.keyboard.press('KeyP'); await until(async () => /whole town/.test(await asks(leo))); await wait(300); const [c] = await Promise.all([leo.page.waitForEvent('filechooser'), leo.page.keyboard.press('KeyB')]); await c.setFiles(file) }
    await pick(new URL('../../package.json', import.meta.url).pathname); say(`a file that isn't one: "${(await leo.reads('not a postcard'))[0]}"`, /not a postcard/.test(await leo.news()))
    await pick(card); say(`Leo picks hers: "${await until(async () => /Is that you/.test(await asks(leo))) && await asks(leo)}"`, /Mia’s town, with 6 houses/.test(await asks(leo))); await wait(400); await leo.shot('postcard-4'); await leo.page.keyboard.press('Escape'); await wait(800); const no = await town(leo); say('no, and nothing has changed', no.lights.length === own.lights.length && no.id === own.id)
    await pick(card); await until(async () => /Is that you/.test(await asks(leo))); await leo.page.keyboard.press('Enter'); await leo.reads('brought everything back'); const both = await whole(leo, 'yes, and it brings back'); say(`and what was lit here stays lit (${both.lights.length} lights)`, more(both.lights, own.lights).length === 0); return [leo]
  },
  /** One person with two laptops: what she does on one is on the other as soon as they meet. */
  async twice() {
    const { sam, mia } = await pair({ first: async (s, m) => { await evening(m) } }); await kept(sam, 'Mia 3'); await mia.close(); await sam.reads('Mia’s lantern', 20_000)
    const second = await person('Mia'); await paper(second); await call(second, 'Mia'); await type(second, (await sam.ask(() => game.together.link.code)).replaceAll('-', ' ')); await street(second); await second.reads('kept a copy', 15_000); await sam.close(); await second.ask(() => game.book.win('65-loops', 0, null, 'print("second")')); await second.reads('Sam’s lantern', 20_000)
    const first = await person('Mia', { home: mia.home }); await first.ask(() => game.book.win('65-booleans', 0, null, 'print("first")')); await first.page.keyboard.press('Enter'); await street(first); say('her first laptop finds the second one by itself', await sees(first))
    say('both of her laptops have both', !(await Promise.all([first, second].map(p => p.until(() => game.book.mine('65-loops') === 1 && game.book.mine('65-booleans') === 1 && game.book.mine('65-strings') === 5, 20_000)))).includes(false)); await first.shot('twice'); const [a, b] = [await town(first), await town(second)]; say(`and she's one person (${a.id} and ${b.id})`, a.id === b.id); return [first, second]
  },
  /** Alone, and the laptop does what laptops do: its clock is a year behind, both places in the browser are damaged at once, and a save has been written by a newer version. */
  async hurt() {
    const blank = join(OUT, 'nothing.html'); writeFileSync(blank, '<!doctype html><title>nothing</title>')
    /** A page of the same drawer that isn't the game: what it does to the save, the game finds when it opens. */
    const onDisk = async (home, what, x) => { const p = await person('Nobody', { home, file: pathToFileURL(blank).href, plain: true }); const got = await p.page.evaluate(what, x); await wait(1200); await p.close(); return got }
    const rows = () => new Promise(done => { const a = indexedDB.open('unlit'); a.onsuccess = () => { const s = a.result.transaction('rows').objectStore('rows'), k = s.getAllKeys(), v = s.getAll(); v.onsuccess = () => { a.result.close(); done(Object.fromEntries(k.result.map((key, i) => [key, v.result[i]]))) } } })
    const put = all => new Promise(done => { const a = indexedDB.open('unlit'); a.onsuccess = () => { const t = a.result.transaction('rows', 'readwrite'); for (const [k, v] of Object.entries(all)) t.objectStore('rows').put(v, k); t.oncomplete = () => { a.result.close(); done() } } })
    const start = async (p, enter = true) => { await p.until(HANGS, 60_000); if (enter) { await p.page.keyboard.press('Enter'); await street(p) } }
    const one = await person('Mia'), { home } = one; await old(one); await evening(one); const first = await town(one); await one.close()

    const behind = () => { const D = Date, back = 365 * 864e5; globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() - back) } static now() { return D.now() - back } } }
    const two = await person('Mia', { home, before: behind }); await start(two); await two.ask(async () => { game.book.keep('65-strings/floor0', 'print("a year ago")'); game.book.keep('65-first/floor2', 'print("late")'); game.book.win('65-first', 2, null); await game.book.keeper.flush() }); await two.close()
    const three = await person('Mia', { home }); await start(three); const then = await town(three)
    say(`a clock that's a year behind takes nothing away (${first.lights.length} lights, now ${then.lights.length})`, more(then.lights, first.lights).length === 0 && then.lights.includes('65-first 2')); say('and what was written with it is the newest', then.programs.some(t => /a year ago/.test(t)) && then.programs.some(t => /late/.test(t))); await three.close()

    // one house is damaged in both places at once, and then every single row
    for (const [what, hit] of [['one house', '65-names'], ['everything', '']]) {
      const hurt = await onDisk(home, async hit => { let n = 0; const bad = t => t.slice(0, 40) + '#' + t.slice(41), a = await new Promise(r => { const q = indexedDB.open('unlit'); q.onsuccess = () => r(q.result) }), t = a.transaction('rows', 'readwrite'), s = t.objectStore('rows'), k = s.getAllKeys(), v = s.getAll(); await new Promise(r => { v.onsuccess = r }); k.result.forEach((key, i) => { if (String(key).includes(hit)) { s.put(bad(v.result[i]), key); n++ } }); await new Promise(r => { t.oncomplete = r }); a.close(); for (const key of Object.keys(localStorage)) if (key.startsWith('unlit:') && key.includes(hit)) { localStorage.setItem(key, bad(localStorage.getItem(key))); n++ } return n }, hit)
      const p = await person('Mia', { home }); await start(p); const now = await town(p), told = await p.reads('damaged', 20_000), lost = more(now.lights, then.lights), gone = more(now.programs, then.programs)
      say(`${what} damaged in both places (${hurt} rows): ${now.lights.length} of ${then.lights.length} lights and ${now.programs.length} of ${then.programs.length} programs are there${lost.length + gone.length ? `, missing: ${[...lost, ...gone].slice(0, 4)}` : ''}`, lost.length + gone.length === 0); say(`and she reads "${told[0]}"`, told[1] || lost.length + gone.length === 0); await p.shot(`hurt-${what.slice(0, 3)}`); await p.close()
    }

    // a save out of a newer version: this one says so, plays, and leaves every letter of it alone
    const sum = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0') }
    const was = await onDisk(home, rows), line = Object.values(was)[0], body = line.slice(line.indexOf('{')); say('I count a row like the game does', sum(body) === line.split(' ')[1])
    const next = Object.fromEntries(Object.entries(was).map(([k, v]) => { const j = JSON.parse(v.slice(v.indexOf('{'))); for (const q of Object.values(j.players ?? {})) { q.pets = { cat: { v: 'Miso', t: 1 } }; for (const h of Object.values(q.buildings ?? {})) h.roof = { v: 'garden', t: 1 } } const t = JSON.stringify(j); return [k, `UNLIT ${sum(t)} ${t}`] }))
    await onDisk(home, put, next); const four = await person('Mia', { home }); await start(four); const same = await town(four); await four.ask(async () => { game.book.keep('65-booleans/floor0', 'print("older game")'); game.book.win('65-booleans', 0, null); await game.book.keeper.flush() }); await four.close()
    const after = Object.values(await onDisk(home, rows)).join(' '); say('a save from a newer version opens with everything', more(same.lights, then.lights).length === 0 && more(same.programs, then.programs).length === 0); say(`and what this version doesn't know is still in it (${(after.match(/Miso/g) ?? []).length} cat, ${(after.match(/garden/g) ?? []).length} roof gardens of ${(Object.values(next).join(' ').match(/garden/g) ?? []).length})`, /Miso/.test(after) && (after.match(/garden/g) ?? []).length >= (Object.values(next).join(' ').match(/garden/g) ?? []).length)
    const five = await person('Mia', { home }); await start(five); say('and the new light of the older game too', (await town(five)).lights.includes('65-booleans 0')); return [five]
  },
}

for (const [name, scene] of Object.entries(scenes)) {
  if (wanted.length && !wanted.includes(name)) continue
  console.log(`\n${name}`)
  try { for (const p of await scene()) if (p.errors.length) say(`${p.name}’s console: ${[...new Set(p.errors)].slice(0, 3).join(' | ')}`, false) } catch (e) { say(`the script broke: ${String(e).split('\n')[0]}`, false) }
  const [last, ...others] = [...open]; await Promise.all(others.map(p => p.close())); holds = last ?? null
}
await holds?.close()
console.log(bad.length ? `\n${bad.length} things went wrong.` : '\nEverything worked.')
process.exit(bad.length ? 1 : 0)
