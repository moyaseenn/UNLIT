/**
 * Plays every house to the end, in the real game, the way a player does it: walks to the door, opens
 * it, plays the small game, types a right answer with real key presses, runs it, waits for the light,
 * tries whether the feet can jump up to the next one, and goes on until all four are lit. It writes a list of what went wrong, with a picture for each.
 *
 *   node tools/watch/houses.mjs <out folder> [--at 65-strings,65-loops | --island saltwick | --all | --quick]
 *        [--url http://127.0.0.1:4176 | --url file:///…/UNLIT.html --answers <answers.json>]
 *        [--pages 5] [--limit 240] [--size 1280x720] [--calm] [--with tools/watch/ears.js]
 *
 * --quick  one house on each island, from the door to the beacon, for after every new piece
 * --calm   nobody hurries the talking, so it takes as long as a person who reads everything
 * --every  a picture each time something new is said or shown, in the order a player sees them, as the game really draws them
 * --slip   first makes a mistake that the house knows by heart, on every floor, and asks Glim why until there's nothing left
 *          to ask. What Glim says is written into <out folder>/said.md
 * --say    a picture of every sentence, once the paper it's on lies there: <house>-<light>-say-<number>-<who>.jpg
 * --with   something that looks over the player's shoulder in the page. What it leaves in window.heard goes to <house>-heard.json
 * The answers come out of the lessons themselves. A packed file has no lessons to read from outside, so
 * it takes the answers.json that a run on the server left in its folder.
 * It ends with 0 when every house that has a lesson played to its beacon, else with 1.
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const argv = process.argv.slice(2)
const out = argv[0] && !argv[0].startsWith('--') ? argv[0] : '/tmp/unlit-houses'
const opt = (name, or) => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1] }
const has = name => argv.includes(`--${name}`)
const BASE = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, ''), PACKED = BASE.endsWith('.html')
const address = id => `${BASE}${PACKED ? '' : '/'}?at=${id}${has('calm') || has('every') ? '' : '&film'}`
const QUICK = has('quick')
const PAGES = Number(opt('pages', 5))
const LIMIT = Number(opt('limit', 240)) * 1000
const [W, HT] = opt('size', '1280x720').split('x').map(Number)
const only = opt('at', '')
const wait = ms => new Promise(done => setTimeout(done, ms))
mkdirSync(`${out}/pictures`, { recursive: true })

const ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
const STEPS = ['floor0', 'floor1', 'floor2', 'beacon']
const LIGHT = ['light 1', 'light 2', 'light 3', 'the beacon']

// ------------------------------------------------------------------ in the page: what is on the screen right now

const inPage = calm => {
  // Many games run side by side here, so the street stands still while a program is open and runs ahead of
  // the clock while somebody walks (?film hands the clock over). Small pictures too, but the letters stay sharp.
  if (!calm) {
    Object.defineProperty(window, 'devicePixelRatio', { get: () => 0.5 })
    let n = 0, drawn = false
    setInterval(() => {
      const g = window.game, ink = g?.world?.ink; if (!window.tick || !ink?.render || !g.world.island) return
      if (!drawn) { drawn = true; const draw = ink.render.bind(ink); ink.render = (...a) => (n % 6 ? undefined : draw(...a)) }
      const open = g.busy && !g.stage.el.classList.contains('away') && !g.world.moving
      if (++n % 30 && open) return
      window.tick(0.04); if (!open) window.tick(0.04)
    }, 33)
  }
  const show = el => !!el && !el.hidden && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' && Number(getComputedStyle(el).opacity) > 0.3
  /** What lies over the code, as "who: how much of which line". */
  const covered = stage => {
    const e = stage.editor, list = []
    const scroller = e.view.scrollDOM.getBoundingClientRect()
    const lines = e.code.split('\n').map((text, i) => ({ text, i, b: text.trim() ? e.box(i + 1, text.length - text.trimStart().length) : null })).filter(l => l.b && l.b.y0 >= scroller.top - 2 && l.b.y1 <= scroller.bottom + 2)
    const over = []
    for (const el of [...stage.el.querySelectorAll('.slip, .machine, .scrap, .answer, .ticket, .keys button, .nights > *, .wire > *'), ...document.querySelectorAll('.says .say')]) {
      if (!show(el) || el.closest('.away') !== null && el.classList.contains('slip')) continue
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue
      over.push([el.className?.baseVal ?? el.className ?? el.tagName, r])
    }
    for (const { text, i, b } of lines) {
      if (b.x1 > innerWidth - 2) list.push(`line ${i + 1} runs off the screen by ${Math.round(b.x1 - innerWidth)} dots`)
      for (const [who, r] of over) {
        const w = Math.min(b.x1, r.right) - Math.max(b.x0, r.left), h = Math.min(b.y1, r.bottom) - Math.max(b.y0, r.top)
        if (w > 7 && h > (b.y1 - b.y0) * 0.3) list.push(`${String(who).split(' ')[0] || 'something'} covers ${Math.round(w)} dots of line ${i + 1} (${text.trim().slice(0, 24)})`)
      }
    }
    return list
  }
  /** Can the feet get to a light by themselves? Tries jumps on a copy of the body, on the ledges as they are now. */
  window.reach = (id, climb) => {
    const w = window.game.world, i = w.island.lots.findIndex(l => l.id === id), l = w.lot(i), f = w.island.lots[i].flip
    const goal = { x: l.s + [3.45, 3.75, -3.75, 1.9][climb] * f, y: l.y + climb * 3.6 }
    // a single tile is a lift: whoever stands on it is carried up to the next ledge
    const rides = (w.answers.get(i) ?? []).flatMap(a => a?.rides ?? [])
    const lift = b => { const r = b.on && rides.find(r => r.ledge.id === b.on.id && b.on.y < r.y1 - 0.1); if (r) { b.on = { ...r.ledge, y: r.y1 }; b.y = r.y1; b.vy = 0 } return !!r }
    const none = { left: false, right: false, up: false, down: false, jump: false }
    const copy = b => Object.assign(Object.create(Object.getPrototypeOf(b)), b, { passed: new Set(b.passed), safe: { ...b.safe }, wasAt: { ...b.wasAt }, feel: { ...b.feel } })
    const hold = (b, keys, s) => { for (let t = 0; t < s; t += 1 / 60) b.move(1 / 60, { ...none, ...keys }, w.ground) }
    const fall = (b, keys = {}) => { for (let t = 0; t < 2.5 && !b.on && !b.rope; t += 1 / 60) b.move(1 / 60, { ...none, ...keys }, w.ground); hold(b, {}, 0.12) }
    const moves = [['jump up', b => { hold(b, { jump: true }, 0.4); fall(b) }]]
    for (const d of ['left', 'right']) moves.push(
      [`step ${d}`, b => { hold(b, { [d]: true }, 0.13); fall(b) }],
      [`run ${d}`, b => { hold(b, { [d]: true }, 0.4); fall(b) }],
      [`jump ${d}`, b => { hold(b, { jump: true, [d]: true }, 0.4); fall(b, { [d]: true }) }],
      [`jump ${d}, a little`, b => { hold(b, { jump: true, [d]: true }, 0.4); fall(b) }],
      [`run and jump ${d}`, b => { hold(b, { [d]: true }, 0.2); hold(b, { jump: true, [d]: true }, 0.4); fall(b, { [d]: true }) }],
      [`jump up, then ${d}`, b => { hold(b, { jump: true }, 0.26); hold(b, { jump: true, [d]: true }, 0.14); fall(b, { [d]: true }) }],
    )
    const at = b => !!b.on && Math.abs(b.x - goal.x) < 1.4 && Math.abs(b.y - goal.y) < 0.6
    const far = (b, n) => Math.abs(goal.y - b.y) * 1.2 + Math.abs(goal.x - b.x) * 0.35 + n * 0.25
    const first = copy(w.body); fall(first)
    const open = [{ b: first, way: [], cost: far(first, 0) }], seen = new Set()
    let tried = 0, high = first.y
    while (open.length && tried < 900) {
      let k = 0; for (let j = 1; j < open.length; j++) if (open[j].cost < open[k].cost) k = j
      const { b, way } = open.splice(k, 1)[0]
      if (at(b)) return { ok: true, jumps: way.filter(m => m.includes('jump')).length, lift: way.some(m => m.includes('lift')), way, tried }
      for (const [name, go] of moves) {
        const c = copy(b); go(c); tried++
        if (!c.on || Math.abs(c.x - l.s) > 14) continue
        const rode = lift(c)
        const key = `${Math.round(c.x * 3)} ${c.on.id} ${Math.round(c.y)}`; if (seen.has(key)) continue; seen.add(key)
        high = Math.max(high, c.y); open.push({ b: c, way: [...way, rode ? `${name}, ride the lift` : name], cost: far(c, way.length + 1) })
      }
    }
    return { ok: false, tried, from: [w.body.x - l.s, w.body.y - l.y], high: high - l.y, need: climb * 3.6 }
  }
  window.look = (id, cover) => {
    const g = window.game; if (!g || !window.ready || !g.world?.island?.lots) return { up: false }
    const st = g.stage, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = i >= 0 ? w.lot(i) : null, flip = i >= 0 ? w.island.lots[i].flip : 1
    const prompts = [...st.el.querySelectorAll('.keys button')].map(b => b.textContent)
    const tickets = [...st.el.querySelectorAll('.tickets:not(.done) .ticket')].map(t => t.querySelector('span')?.textContent ?? '')
    const answer = st.el.querySelector('.answer textarea:not(.guess)'), guess = st.el.querySelector('textarea.guess')
    return {
      up: true, busy: g.busy, scene: g.scene, open: !st.el.classList.contains('away'), i, flip, s: l?.s, y0: l?.y,
      x: w.body.x, y: w.body.y, on: !!w.body.on, level: g.book.level(id), island: w.island.id,
      prompts, tickets, answer: !!answer && !answer.readOnly, guess: !!guess && !guess.readOnly,
      code: st.editor.code, holes: st.editor.filled.length, fixed: st.editor.view.state.readOnly, focus: st.editor.view.hasFocus,
      glim: st.glim.up ? st.glim.text : '', owner: st.owner.up ? st.owner.text : '',
      machine: st.el.querySelector('.machine')?.hidden ? '' : st.el.querySelector('.machine')?.textContent ?? '',
      covered: !cover || st.el.classList.contains('away') || g.world.easel?.up > 0.02 ? [] : covered(st), // (a sign that is hauled up takes its code along)
    }
  }
}

// ------------------------------------------------------------------ the book of answers, read out of the lessons once

const answersOf = async ids => {
  const { places } = await import('/src/content/town/all.ts')
  const { specOf } = await import('/src/stage/spec.ts')
  const { dialsOf, fill, settings } = await import('/src/stage/dials.ts')
  const { inTheGaps } = await import('/src/content/mistakes.ts')
  const { engineFor } = await import('/src/game/door.ts'), { loose } = await import('/src/stage/tongue.ts'), { toMoments } = await import('/src/stage/script.ts'), { onWall } = await import('/src/stage/album.ts')
  const quote = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const literal = v => v === null ? 'None' : v === true ? 'True' : v === false ? 'False' : typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(literal).join(', ')}]` : typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${literal(x)}`).join(', ')}}` : String(v)
  /** What goes into the gaps so that the program becomes one of the answers. */
  const fills = spec => {
    if (!spec.holes) return null
    const rows = spec.starter.split('\n')
    const parts = rows.map((text, n) => {
      const mine = spec.holes.filter(h => h.line === n + 1).sort((a, b) => a.c0 - b.c0)
      let at = 0, re = ''
      for (const h of mine) { re += quote(text.slice(at, h.c0)) + '([^\\n]*?)'; at = h.c1 }
      return re + quote(text.slice(at))
    })
    const re = new RegExp(`^${parts.join('\\n')}\\s*$`)
    for (const a of spec.answers) { const m = re.exec(a.replace(/\s+$/, '')); if (m) return m.slice(1) }
    return false
  }
  const all = {}
  for (const id of ids) {
    const place = places.get(id); if (!place) { all[id] = { none: true }; continue }
    all[id] = { name: place.name, steps: {} }
    for (const step of ['floor0', 'floor1', 'floor2', 'beacon']) {
      try {
        const spec = await specOf(place, step), o = spec.opener, n = spec.task.checks.length
        const one = { kind: o?.kind ?? 'none', answers: spec.answers, starter: spec.starter, any: spec.any, mode: spec.task.mode, nights: n, holes: spec.holes?.length ?? 0, fills: fills(spec) }
        // one of the mistakes people make here: in the gaps when there are any, else a whole program
        const job = place[step === 'beacon' ? 'beacon' : 'floors'], own = step === 'beacon' ? job.task : job[Number(step.slice(5))].task
        if (typeof own !== 'string') one.slip = one.holes ? (own.fills?.[0] ? { gaps: inTheGaps(own) ? own.fills[0][0].map((f, i) => f || one.fills?.[i] || '') : [], says: own.fills[0][1] } : null) : own.wrong[0] ? { code: own.wrong[0].code, says: own.wrong[0].slip } : null
        if (spec.any && one.holes) one.fills = Array.from({ length: one.holes }, () => 'HELLO')
        if (o?.kind === 'leap') one.right = o.planks[o.right]
        if (o?.kind === 'argue') one.right = o.proofs[0]
        if (o?.kind === 'point') { const real = o.code.split('\n').map((t, i) => t.trim() ? i + 1 : 0).filter(Boolean); one.right = real.indexOf(o.line); one.lines = real.length }
        if (o?.kind === 'set') { const want = spec.task.checks[Math.min(2, n - 1)].want; one.right = spec.task.mode === 'stdout' || spec.task.mode === 'java-file' ? String(want) : literal(want) }
        if (o?.kind === 'toy') {
          const dials = dialsOf(o.code), from = dials.map(d => Math.max(0, d.options.indexOf(d.start)))
          one.from = from
          const engine = await engineFor(id)
          let tried = 0
          for (const values of settings(dials)) {
            if (++tried > 1500) break
            const it = loose(spec.lang, fill(o.code, values)), run = await engine.demo(it.mode, it.code, spec.folder ? { call: spec.folder } : undefined)
            const out = id.startsWith('git-') ? onWall(toMoments(run.trace).at(-1)?.screen ?? '') : run.out.trimEnd() // Git answers every line, the last one is what the dial changes
            if (!run.error && out === o.goal.trimEnd()) { one.to = values.map((v, i) => dials[i].options.indexOf(v)); break }
          }
          if (!one.to) one.wrong = `no setting of the dials gives ${JSON.stringify(o.goal)} (${tried} tried)`
        }
        all[id].steps[step] = one
      } catch (e) { all[id].steps[step] = { wrong: String(e?.message ?? e) } }
    }
  }
  return all
}

// ------------------------------------------------------------------ playing one house

class Trouble extends Error {}
class Untaught extends Error {}
const given = opt('answers', '') ? JSON.parse(readFileSync(opt('answers', ''), 'utf8')) : {}, answers = {}

async function playHouse(browser, id) {
  let book = given[id]
  const began = Date.now(), list = [], errors = [], times = [], climbs = []
  const context = await browser.newContext({ viewport: { width: W, height: HT }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.addInitScript(inPage, has('calm') || has('every'))
  if (opt('with', '')) await page.addInitScript({ path: opt('with') })
  let climb = 0, shots = 0, strip = 0, shown = ''
  page.on('pageerror', e => errors.push(`error: ${String(e.message).slice(0, 220)}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 220)}`) })
  const picture = async what => {
    if (QUICK && !what.startsWith('wrong')) return ''
    const file = `pictures/${id}-${climb + 1}-${what}.jpg`; shots++; await page.screenshot({ path: `${out}/${file}`, type: 'jpeg', quality: 72, timeout: 15000 }).catch(() => undefined); return file }
  const wrong = async (what, more = '') => list.push({ house: id, light: LIGHT[climb], what, more, picture: await picture(`wrong${list.length}`) })
  const look = cover => page.evaluate(([h, c]) => window.look(h, c), [id, !!cover])
  const over = () => { if (Date.now() - began > LIMIT) throw new Trouble('too slow: the time was up') }
  /** Until something is so. Says what was on the screen when it never came. */
  const until = async (test, ms, what) => {
    const t = Date.now()
    for (;;) { const s = await look(); if (test(s)) return s; over(); if (Date.now() - t > ms) throw new Trouble(`${what} (after ${Math.round(ms / 1000)} s)`); await wait(90) }
  }
  const press = (key, times = 1) => (async () => { for (let i = 0; i < times; i++) await page.keyboard.press(key) })()
  /** Writes into the gaps, from the first to the last. */
  // Enter goes on to the next gap that is still empty, as the corner says. When they're all full already, Tab goes round.
  const gaps = async (texts, key = 'Enter') => { for (const [k, text] of texts.entries()) { if (k) await press(key); await page.keyboard.type(text, { delay: 8 }) } }
  const said = new Set()
  /** Waits until the paper lies there and can be read, and takes its picture the first time */
  const sentence = async () => {
    if (!has('say')) return
    let q = null; for (const t = Date.now(); Date.now() - t < 3000; await wait(60)) { q = await page.evaluate(() => { const st = window.game.stage, by = [st.glim, st.owner, st.aside].find(b => b.up), s = by && document.querySelector('.says')?.showing?.(); return by && { text: by.text, who: by.voice, open: !!s && s.up && s.open && s.text === by.text } }); if (!q || q.open) break }
    if (!q?.text || said.has(`${climb} ${q.text}`)) return
    said.add(`${climb} ${q.text}`); await wait(150); await picture(`say-${String(said.size).padStart(2, '0')}-${q.who}`)
  }
  const seen = new Set()
  const cover = async when => { for (const c of (await look(true)).covered) { const key = `${climb} ${c.replace(/\d+ dots/, '')}`; if (seen.has(key)) continue; seen.add(key); await wrong(`code covered ${when}`, c) } }

  try {
    await page.goto(address(id), { waitUntil: 'load', timeout: 240000 })
    let s = await until(q => q.up && !q.scene, 60000, 'the game never came up')
    if (s.i < 0) throw new Trouble(`this house doesn't stand on the island that opened (${s.island})`)
    if (!book) { book = (await page.evaluate(answersOf, [id]))[id]; answers[id] = book }
    if (book.none) { list.push({ house: id, light: '', what: 'no lesson yet', more: '', picture: '' }); throw new Untaught('no lesson') }

    for (climb = Math.min(3, s.level); climb < 4; climb++) {
      const t0 = Date.now(), step = book.steps[STEPS[climb]]
      if (step.wrong) await wrong('the lesson itself', step.wrong)
      const X = [3.45, 3.75, -3.75, 1.9][climb], H = 3.6

      // ---- to the door
      if (climb === 0) {
        // On a busy Mac she runs past the door between two looks. So she never runs while nobody looks: every step ends before the next look, and close to the door they get short.
        const goal = s.s + X * s.flip, from = (await look()).x
        await until(q => q.up, 15000, 'the street went away')
        for (const t = Date.now(); ; await wait(30)) {
          const q = await look(), far = goal - q.x; if (q.open || q.busy || Math.abs(far) < 0.9) break
          over(); if (Date.now() - t > 40000) throw new Trouble(`could not walk to the door (after 40 s): she started ${Math.abs(goal - from).toFixed(1)} m away from it and has ${Math.abs(far).toFixed(1)} m to go`)
          const key = far > 0 ? 'ArrowRight' : 'ArrowLeft'; await page.keyboard.down(key); await wait(Math.min(900, Math.max(40, (Math.abs(far) - 1) * 100))); await page.keyboard.up(key)
        }
      } else {
        const way = QUICK ? { ok: true, jumps: 'not tried' } : await page.evaluate(([h, c]) => window.reach(h, c), [id, climb]); climbs.push(way.ok ? `${way.jumps}${way.lift ? ' and a lift' : ''}` : 'no way')
        if (!way.ok) await wrong('no way up', `from ${way.from.map(v => v.toFixed(1)).join(', ')} the feet get ${way.high.toFixed(1)} m high, the next light is at ${way.need.toFixed(1)} m (${way.tried} jumps tried)`)
        await page.evaluate(([x, y, h]) => { const g = window.game, i = g.world.island.lots.findIndex(l => l.id === h), l = g.world.lot(i), f = g.world.island.lots[i].flip; g.world.put(l.s + x * f, l.y + y) }, [X, climb * H, id])
        // whoever lives here climbs ahead of you. With --say they have to be there, or their words come from below
        if (has('say')) {
          const there = () => page.evaluate(([h, c]) => { const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === h), o = w.places[i]?.owner, l = w.lot(i); return !o || g.guide.going ? `${(o.along - l.s).toFixed(2)} along, ${(o.at.y - l.y).toFixed(2)} m up, ${g.guide.going?.state}, hop ${g.guide.going?.k} of ${g.guide.going?.hops.length}` : Math.abs(o.at.y - w.body.y) < 1 ? '' : `${(o.at.y - l.y).toFixed(2)} m up, nobody on the way, floor ${c + 1}` }, [id, climb])
          let still = 'x'; for (const t = Date.now(); Date.now() - t < 15000 && (still = await there()); ) await wait(350)
          if (still) await wrong('the owner never came up', still)
        }
      }
      s = await until(q => q.open || q.busy || q.on, 4000, 'never stood on the ledge')
      for (let k = 0; k < 12 && !s.busy; k++) { await press('Enter'); await wait(180); s = await look() }
      if (!s.busy) throw new Trouble("the door didn't open")
      await until(q => q.open, 9000, 'the program never came up')

      // ---- the small game, the writing, the light
      let round = 0, ran = 0, wrote = false, slipped = false, still = Date.now(), last = '', quiet = Date.now(), typedAt = 0
      const before = s.level
      for (;;) {
        s = await look(); over()
        if (s.level > before && !s.busy) break
        if (!s.busy && s.level === before) throw new Trouble('the program closed and the light stayed out')
        const now = JSON.stringify([s.prompts, s.tickets, s.answer, s.guess, s.code, s.glim, s.owner])
        if (now !== last) {
          last = now; still = Date.now()
          if (has('every')) { await wait(650); if (JSON.stringify([s.glim, s.owner, s.prompts, s.tickets]) !== shown) { shown = JSON.stringify([s.glim, s.owner, s.prompts, s.tickets]); await page.screenshot({ path: `${out}/pictures/${id}-${climb + 1}-${String(++strip).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }).catch(() => undefined) } }
        }
        if (Date.now() - still > 45000) throw new Trouble(`nothing happens any more (on the screen: ${s.prompts.join(' / ') || 'no keys'})`)
        const can = label => s.prompts.some(p => p.includes(label))
        if (process.env.TELL) console.log(((Date.now() - began) / 1000).toFixed(1), JSON.stringify([s.prompts, s.tickets, s.answer, s.guess, s.code, s.glim.slice(0, 40), s.owner.slice(0, 40)])) // TELL=1: every look, so one sees where it hangs

        if (s.tickets.length) {
          await wait(260); await sentence(); await cover('by the tickets')
          const n = step.kind === 'leap' ? s.tickets.indexOf(step.right) : 0
          if (n < 0) await wrong('the small game', `none of the tickets says ${JSON.stringify(step.right)}: ${JSON.stringify(s.tickets)}`)
          await press(String(Math.max(0, n) + 1)); await wait(250)
        } else if (s.answer) {
          await wait(200); await sentence(); await cover('by the slip you write on')
          await page.keyboard.type('1', { delay: 15 }); await press('Enter'); await wait(250)
        } else if (s.guess) {
          await sentence(); await cover('while guessing')
          if (++round > 3) throw new Trouble(`the small game took none of my answers (${step.right})`)
          await press('Meta+a'); await press('Backspace')
          for (const [k, row] of String(step.right).split('\n').entries()) { if (k) await press('Enter'); await page.keyboard.type(row, { delay: 6 }) }
          await press('Enter'); await wait(300)
        } else if (can('Try it')) {
          await sentence(); await cover('in the small game')
          if (++round > 4) throw new Trouble(`the small game took none of my answers (${step.right})`)
          await page.keyboard.type(String(step.right), { delay: 10 }); await press('Enter'); await wait(300)
        } else if (step.kind === 'carry' && can('Which line?')) {
          // Glim is carried to the next line. Nothing can be said before it has moved, and any line will do here: the program goes its own way afterwards.
          await sentence(); await cover('in the small game')
          await press('ArrowDown'); await wait(80); if (!(await look()).prompts.some(p => p.includes('This one'))) { await press('ArrowUp'); await wait(80) }
          await press('Enter'); await wait(300)
        } else if (can('This one')) {
          await sentence(); await cover('in the small game')
          if (++round > 4) throw new Trouble('the small game never took the right line')
          await press('ArrowUp', step.lines); await press('ArrowDown', step.right); await wait(80); await press('Enter'); await wait(300)
        } else if ((can('more') && can('less')) || can('turn back')) {
          await sentence(); await cover('in the small game')
          if (!step.to) throw new Trouble(step.wrong)
          for (const [k, to] of step.to.entries()) { if (k) await press('ArrowRight'); const d = to - step.from[k]; for (let j = 0; j < Math.abs(d); j++) { await press(d > 0 ? 'ArrowUp' : 'ArrowDown'); await wait(40) } }
          // the first answer has to wait until Python is there
          await until(q => !q.prompts.some(p => /more|turn back/.test(p)), 30000, 'the dials stood right and nothing happened')
        } else if (can('Light it') || can('Next gap')) {
          if (wrote) {
            // it ran and came back: not accepted
            const said = [s.machine, s.glim].filter(Boolean).join(' | ')
            await wrong('answer not accepted', `${JSON.stringify(s.code)} -> ${said}`)
            await cover('after a run that failed')
            if (++ran >= step.answers.length || ran > 3) throw new Trouble('no right answer was accepted')
          }
          await sentence(); await cover('before writing')
          if (has('slip') && step.slip && !slipped) {
            slipped = true
            if (step.holes) await gaps(step.slip.gaps); else await typeCode(page, step.slip.code)
            await wait(150); s = await look(); const typed = s.code
            await press('Meta+Enter')
            await until(q => !q.prompts.some(p => p.includes('Light it')), 2500, 'running it did nothing')
            for (const t = Date.now(); !(await look()).prompts.some(p => /Light it|Next gap/.test(p)); ) { if (Date.now() - t > 40000) throw new Trouble('a wrong program ran and never came back'); await press('Shift'); await wait(200) }
            await wait(500); s = await look()
            if (s.level > before) throw new Trouble(`a mistake was taken for right: ${JSON.stringify(typed)}`)
            const ladder = [s.glim]
            await sentence(); await cover('after a mistake'); await picture('slip-1')
            for (let k = 2; k < 6; k++) {
              const key = (await look()).prompts.find(p => /Why|What helps|What was|words/.test(p)); if (!key) break
              await page.evaluate(l => [...document.querySelectorAll('.keys button')].find(b => b.textContent === l)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })), key); await wait(700)
              ladder.push(`${key.replace(/^W(?=[A-Z])/, '')} ${(await look()).glim}`); await sentence(); await cover('while Glim explains a mistake'); await picture(`slip-${k}`)
            }
            appendFileSync(`${out}/said.md`, `\n**${id}, ${LIGHT[climb]}**, the house knows it as "${step.slip.says}"\n\n\`\`\`\n${typed}\n\`\`\`\n${ladder.map(l => `- ${l}`).join('\n')}\n`)
            if (step.holes > 1) { await press('Tab'); await press('Shift+Tab', step.holes); await wait(100) } else if (step.holes) { await press('End'); await press('Backspace', 60) }
          }
          if (step.holes) {
            if (!step.fills) throw new Trouble(`none of the answers fits the gaps: ${JSON.stringify(step.starter)} / ${JSON.stringify(step.answers[0])}`)
            await gaps(step.fills, slipped ? 'Tab' : 'Enter')
          } else await typeCode(page, step.answers[ran] ?? step.answers[0])
          await wait(120); s = await look()
          await cover('after writing')
          await picture('code')
          const want = step.holes ? null : step.answers[ran] ?? step.answers[0]
          if (want !== null && s.code.trimEnd() !== want.trimEnd()) await wrong('the code on the wall is not what was typed', `${JSON.stringify(s.code)} instead of ${JSON.stringify(want)}`)
          wrote = true; typedAt = Date.now()
          await press('Meta+Enter')
          await until(q => !q.prompts.some(p => p.includes('Light it')), 2500, 'running it did nothing')
        } else if (can('Climb it') || can('Light the big lamp') || can('Go on')) {
          await sentence(); await cover(can('Go on') ? 'while Glim explains' : 'when it is lit')
          await wait(400); await press('Enter'); await wait(150)
        } else {
          if (!has('calm') && Date.now() - quiet > (QUICK ? 140 : 260)) { quiet = Date.now(); await press('Shift') }
          await wait(100)
        }
      }
      times.push(Math.round((Date.now() - t0) / 1000))
      if (climb === 3) { await wait(900); await picture('after') }
      s = await look()
    }
  } catch (e) {
    if (!(e instanceof Untaught)) {
    const s = await look().catch(() => null)
    const screen = s?.up ? [s.prompts?.join(' / '), s.glim, s.machine].filter(Boolean).join(' | ').slice(0, 300) : 'the page is gone'
    await wrong(e instanceof Trouble ? e.message : `the script broke: ${String(e.message).split('\n')[0]}`, `on the screen: ${screen}`)
    }
  }
  for (const e of new Set(errors)) list.push({ house: id, light: '', what: 'console', more: e, picture: '' })
  const level = await page.evaluate(h => window.game?.book.level(h) ?? 0, id).catch(() => 0)
  if (opt('with', '')) writeFileSync(`${out}/${id}-heard.json`, JSON.stringify((await page.evaluate(() => window.earLog ?? window.heard).catch(() => null)) ?? null))
  await context.close().catch(() => undefined)
  return { house: id, name: book?.name ?? '', level, done: level >= 5, seconds: Math.round((Date.now() - began) / 1000), times, climbs, wrong: list }
}

/** Types a program like a person does, over whatever stood there. The editor indents by itself, so only the difference is typed. */
async function typeCode(page, code) {
  await page.keyboard.press('Meta+a'); await page.keyboard.press('Backspace')
  for (const [k, row] of code.replace(/\s+$/, '').split('\n').entries()) {
    if (k) {
      await page.keyboard.press('Enter')
      const got = await page.evaluate(() => { const v = window.game.stage.editor.view; const l = v.state.doc.lineAt(v.state.selection.main.head); return l.text })
      const want = row.length - row.trimStart().length
      if (got.length > want) await page.keyboard.press('Meta+Backspace')
      const have = got.length > want ? 0 : got.length
      if (want > have) await page.keyboard.type(' '.repeat(want - have))
    }
    await page.keyboard.type(row.trimStart(), { delay: 4 })
  }
}

// ------------------------------------------------------------------ all of them

const t0 = Date.now()
const browser = await chromium.launch({ args: ARGS })
/** One house on each island for the short version: no long programs, no dials. */
const SHORT = ['65-strings', '66-indices', '67-decisions', 'ai-agent', 'math-rates', 'ml-features']
async function whole() {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 600 } })).newPage()
  await page.goto(address('65-strings'), { waitUntil: 'load', timeout: 90000 })
  for (let k = 0; !(await page.evaluate(() => !!window.ready && !!window.game?.world?.island?.lots && !window.game.scene).catch(() => false)); k++) { if (k > 300) throw new Error('the game never came up'); await wait(200) }
  const walk = await page.evaluate(async () => { const [{ road }, { places }] = await Promise.all([import('/src/content/path.ts'), import('/src/content/town/all.ts')]); return road.flatMap(r => r.lessons.map(id => ({ id, island: r.island, taught: places.has(id) }))) })
  await page.context().close()
  const mine = walk.filter(q => has('all') || q.island === opt('island', 'saltwick')), not = mine.filter(q => !q.taught).map(q => q.id)
  if (not.length) console.log(`no lesson yet: ${not.join(' ')}`)
  return mine.filter(q => q.taught).map(q => q.id)
}
const ids = only ? only.split(',') : QUICK ? SHORT : PACKED ? Object.keys(given).filter(id => !given[id].none) : await whole()
console.log(`${ids.length} houses, ${PAGES} at once, ${new Date().toLocaleTimeString('en-US')}`)

const queue = [...ids], results = []
const save = () => {
  writeFileSync(`${out}/answers.json`, JSON.stringify({ ...given, ...answers }, null, 1))
  const order = [...results].sort((a, b) => ids.indexOf(a.house) - ids.indexOf(b.house))
  const good = order.filter(r => r.done && !r.wrong.length).length, played = order.filter(r => r.done).length
  const lines = [`# Every house, played to the end`, ``, `${new Date().toLocaleTimeString('en-US')}: ${played} of ${ids.length} houses light all four lights, ${good} of them with nothing wrong at all. ${results.length} played so far. ${BASE}, ${W}x${HT}.`, ``, `| house | light | what went wrong | more | picture |`, `|---|---|---|---|---|`]
  const cell = t => String(t ?? '').replace(/\|/g, '/').replace(/\n/g, ' ⏎ ').slice(0, 420)
  for (const r of [...order].sort((a, b) => Number(a.done) - Number(b.done))) for (const w of r.wrong) lines.push(`| ${r.house} | ${w.light} | ${cell(w.what)} | ${cell(w.more)} | ${w.picture} |`)
  lines.push('', '| house | lights | seconds | each light | jumps up to the next light |', '|---|---|---|---|---|')
  for (const r of order) lines.push(`| ${r.house} ${r.name ?? ''} | ${r.level >= 5 ? 'all four' : r.level} | ${r.seconds} | ${r.times.join(', ')} | ${(r.climbs ?? []).join(', ')} |`)
  writeFileSync(`${out}/list.md`, lines.join('\n') + '\n'); writeFileSync(`${out}/list.json`, JSON.stringify(order, null, 1))
}
await Promise.all(Array.from({ length: Math.min(PAGES, ids.length) }, async (_, k) => {
  await wait(k * (QUICK ? 150 : 700))
  while (queue.length) {
    const id = queue.shift()
    const r = await playHouse(browser, id).catch(e => ({ house: id, level: 0, done: false, seconds: 0, times: [], wrong: [{ house: id, light: '', what: `the script broke: ${e.message}`, more: '', picture: '' }] }))
    results.push(r); save()
    if (r.wrong.some(w => w.what === 'no lesson yet')) { console.log(`no lesson yet ${id}`); continue }
    console.log(`${r.done ? (r.wrong.length ? 'plays, but' : 'plays     ') : 'STUCK     '} ${id} ${r.seconds}s [${r.times.join(' ')}]${r.wrong.slice(0, 3).map(w => `\n      ${w.light}: ${w.what} ${w.more}`.slice(0, 260)).join('')}`)
  }
}))
save()
await browser.close()
const played = results.filter(r => r.done).length, taught = results.filter(r => !r.wrong.some(w => w.what === 'no lesson yet')).length
console.log(`\n${played} of ${taught} play to the end, ${results.filter(r => r.done && !r.wrong.length).length} with nothing wrong. ${Math.round((Date.now() - t0) / 1000)} s. ${out}/list.md`)
process.exit(played === taught ? 0 : 1)
