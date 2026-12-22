/**
 * Plays every house to the end, in the real game, the way a player does it: walks to the door, opens
 * it, plays the small game, types a right answer with real key presses, runs it, waits for the light,
 * and goes on until all four are lit. It writes a list of what went wrong, with a picture for each.
 *
 *   node tools/watch/houses.mjs <out folder> [--at 65-strings,65-loops] [--pages 7] [--limit 240]
 *        [--url http://127.0.0.1:4176] [--island saltwick] [--size 1280x720] [--calm] [--climb]
 *
 * --calm   nobody hurries the talking, so it takes as long as a person who reads everything
 * --climb  jumps up to the next light by itself instead of being put there
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const argv = process.argv.slice(2)
const out = argv[0] && !argv[0].startsWith('--') ? argv[0] : '/tmp/unlit-houses'
const opt = (name, or) => { const i = argv.indexOf(`--${name}`); return i < 0 ? or : argv[i + 1] }
const has = name => argv.includes(`--${name}`)
const BASE = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, '')
const PAGES = Number(opt('pages', 7))
const LIMIT = Number(opt('limit', 240)) * 1000
const [W, HT] = opt('size', '1280x720').split('x').map(Number)
const only = opt('at', '')
const wait = ms => new Promise(done => setTimeout(done, ms))
mkdirSync(`${out}/pictures`, { recursive: true })

const ARGS = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
const STEPS = ['floor0', 'floor1', 'floor2', 'beacon']
const LIGHT = ['light 1', 'light 2', 'light 3', 'the beacon']

// ------------------------------------------------------------------ in the page: what is on the screen right now

const inPage = () => {
  const show = el => !!el && !el.hidden && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none' && Number(getComputedStyle(el).opacity) > 0.3
  /** What lies over the code, as "who: how much of which line". */
  const covered = stage => {
    const e = stage.editor, list = []
    const scroller = e.view.scrollDOM.getBoundingClientRect()
    const lines = e.code.split('\n').map((text, i) => ({ text, i, b: text.trim() ? e.box(i + 1, text.length - text.trimStart().length) : null })).filter(l => l.b && l.b.y0 >= scroller.top - 2 && l.b.y1 <= scroller.bottom + 2)
    const over = []
    for (const el of stage.el.querySelectorAll('.slip, .say, .machine, .scrap, .answer, .ticket, .keys button, .nights > *, .wire > *')) {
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
  window.look = id => {
    const g = window.game; if (!g || !window.ready || !g.world?.island?.lots) return { up: false }
    const st = g.stage, w = g.world, i = w.island.lots.findIndex(l => l.id === id), l = i >= 0 ? w.lot(i) : null, flip = i >= 0 ? w.island.lots[i].flip : 1
    const prompts = [...st.el.querySelectorAll('.keys button')].map(b => b.textContent)
    const tickets = [...st.el.querySelectorAll('.tickets:not(.done) .ticket')].map(t => t.querySelector('span')?.textContent ?? '')
    const answer = st.el.querySelector('.answer textarea'), guess = st.el.querySelector('textarea.guess')
    return {
      up: true, busy: g.busy, scene: g.scene, open: !st.el.classList.contains('away'), i, flip, s: l?.s, y0: l?.y,
      x: w.body.x, y: w.body.y, on: !!w.body.on, level: g.book.level(id), island: w.island.id,
      prompts, tickets, answer: !!answer && !answer.readOnly, guess: !!guess && !guess.readOnly,
      code: st.editor.code, holes: st.editor.filled.length, fixed: st.editor.view.state.readOnly, focus: st.editor.view.hasFocus,
      glim: st.glim.up ? st.glim.el.textContent : '', owner: st.owner.up ? st.owner.el.textContent : '',
      machine: st.el.querySelector('.machine')?.hidden ? '' : st.el.querySelector('.machine')?.textContent ?? '',
      covered: st.el.classList.contains('away') ? [] : covered(st),
    }
  }
}

// ------------------------------------------------------------------ the book of answers, read out of the lessons once

const answersOf = async ids => {
  const { places } = await import('/src/content/town/all.ts')
  const { specOf } = await import('/src/stage/spec.ts')
  const { dialsOf, fill, settings } = await import('/src/stage/dials.ts')
  const { python } = await import('/src/engine/python/index.ts')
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
        if (spec.any && one.holes) one.fills = Array.from({ length: one.holes }, () => 'HELLO')
        if (o?.kind === 'leap') one.right = o.planks[o.right]
        if (o?.kind === 'argue') one.right = o.proofs[0]
        if (o?.kind === 'point') { const real = o.code.split('\n').map((t, i) => t.trim() ? i + 1 : 0).filter(Boolean); one.right = real.indexOf(o.line); one.lines = real.length }
        if (o?.kind === 'set') { const want = spec.task.checks[Math.min(2, n - 1)].want; one.right = spec.task.mode === 'stdout' || spec.task.mode === 'java-file' ? String(want) : literal(want) }
        if (o?.kind === 'toy') {
          const dials = dialsOf(o.code), from = dials.map(d => Math.max(0, d.options.indexOf(d.start)))
          one.from = from
          let tried = 0
          for (const values of settings(dials)) {
            if (++tried > 1500) break
            const run = await python.demo('stdout', fill(o.code, values))
            if (!run.error && run.out.replace(/\n$/, '') === o.goal) { one.to = values.map((v, i) => dials[i].options.indexOf(v)); break }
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

async function playHouse(browser, id, book) {
  const began = Date.now(), list = [], errors = [], times = []
  const context = await browser.newContext({ viewport: { width: W, height: HT }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  await page.addInitScript(inPage)
  let climb = 0, shots = 0
  page.on('pageerror', e => errors.push(`error: ${String(e.message).slice(0, 220)}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 220)}`) })
  const picture = async what => { const file = `pictures/${id}-${climb + 1}-${what}.jpg`; shots++; await page.screenshot({ path: `${out}/${file}`, type: 'jpeg', quality: 72, timeout: 15000 }).catch(() => undefined); return file }
  const wrong = async (what, more = '') => list.push({ house: id, light: LIGHT[climb], what, more, picture: await picture(`wrong${list.length}`) })
  const look = () => page.evaluate(h => window.look(h), id)
  const over = () => { if (Date.now() - began > LIMIT) throw new Trouble('too slow: the time was up') }
  /** Until something is so. Says what was on the screen when it never came. */
  const until = async (test, ms, what) => {
    const t = Date.now()
    for (;;) { const s = await look(); if (test(s)) return s; over(); if (Date.now() - t > ms) throw new Trouble(`${what} (after ${Math.round(ms / 1000)} s)`); await wait(60) }
  }
  const press = (key, times = 1) => (async () => { for (let i = 0; i < times; i++) await page.keyboard.press(key) })()
  const seen = new Set()
  const cover = async (s, when) => { for (const c of s.covered) { const key = `${climb} ${c.replace(/\d+ dots/, '')}`; if (seen.has(key)) continue; seen.add(key); await wrong(`code covered ${when}`, c) } }

  try {
    await page.goto(`${BASE}/?at=${id}`, { waitUntil: 'load', timeout: 60000 })
    let s = await until(q => q.up && !q.scene, 60000, 'the game never came up')
    if (s.i < 0) throw new Trouble(`this house doesn't stand on the island that opened (${s.island})`)

    for (climb = Math.min(3, s.level); climb < 4; climb++) {
      const t0 = Date.now(), step = book.steps[STEPS[climb]]
      if (step.wrong) await wrong('the lesson itself', step.wrong)
      const X = [3.45, 3.75, -3.75, 1.9][climb], H = 3.6

      // ---- to the door
      if (climb === 0) {
        const goal = s.s + X * s.flip, dir = goal > s.x ? 'ArrowRight' : 'ArrowLeft'
        await page.keyboard.down(dir)
        await until(q => q.open || q.busy || Math.abs(q.x - goal) < 0.9, 15000, 'could not walk to the door').finally(() => page.keyboard.up(dir))
      } else await page.evaluate(([x, y, h]) => { const g = window.game, i = g.world.island.lots.findIndex(l => l.id === h), l = g.world.lot(i), f = g.world.island.lots[i].flip; g.world.put(l.s + x * f, l.y + y) }, [X, climb * H, id])
      s = await until(q => q.open || q.busy || q.on, 4000, 'never stood on the ledge')
      for (let k = 0; k < 12 && !s.busy; k++) { await press('Enter'); await wait(180); s = await look() }
      if (!s.busy) throw new Trouble("the door didn't open")
      await until(q => q.open, 9000, 'the program never came up')

      // ---- the small game, the writing, the light
      let round = 0, ran = 0, wrote = false, still = Date.now(), last = '', quiet = Date.now(), typedAt = 0
      const before = s.level
      for (;;) {
        s = await look(); over()
        if (s.level > before && !s.busy) break
        if (!s.busy && s.level === before) throw new Trouble('the program closed and the light stayed out')
        const now = JSON.stringify([s.prompts, s.tickets, s.answer, s.guess, s.code, s.glim, s.owner])
        if (now !== last) { last = now; still = Date.now() }
        if (Date.now() - still > 45000) throw new Trouble(`nothing happens any more (on the screen: ${s.prompts.join(' / ') || 'no keys'})`)
        const can = label => s.prompts.some(p => p.includes(label))

        if (s.tickets.length) {
          await wait(260); await cover(await look(), 'by the tickets')
          const n = step.kind === 'leap' ? s.tickets.indexOf(step.right) : 0
          if (n < 0) await wrong('the small game', `none of the tickets says ${JSON.stringify(step.right)}: ${JSON.stringify(s.tickets)}`)
          await press(String(Math.max(0, n) + 1)); await wait(250)
        } else if (s.answer) {
          await wait(200); await cover(await look(), 'by the slip you write on')
          await page.keyboard.type('1', { delay: 15 }); await press('Enter'); await wait(250)
        } else if (s.guess) {
          await cover(s, 'while guessing')
          if (++round > 3) throw new Trouble(`the small game took none of my answers (${step.right})`)
          await press('Meta+a'); await press('Backspace')
          for (const [k, row] of String(step.right).split('\n').entries()) { if (k) await press('Enter'); await page.keyboard.type(row, { delay: 6 }) }
          await press('Enter'); await wait(300)
        } else if (can('Try that night')) {
          await cover(s, 'in the small game')
          if (++round > 4) throw new Trouble(`the small game took none of my answers (${step.right})`)
          await page.keyboard.type(String(step.right), { delay: 10 }); await press('Enter'); await wait(300)
        } else if (can('This one')) {
          await cover(s, 'in the small game')
          if (++round > 4) throw new Trouble('the small game never took the right line')
          await press('ArrowUp', step.lines); await press('ArrowDown', step.right); await wait(80); await press('Enter'); await wait(300)
        } else if (can('more') && can('less')) {
          await cover(s, 'in the small game')
          if (!step.to) throw new Trouble(step.wrong)
          if (++round > 2) throw new Trouble('the dials stood right and nothing happened')
          for (const [k, to] of step.to.entries()) { if (k) await press('ArrowRight'); const d = to - step.from[k]; for (let j = 0; j < Math.abs(d); j++) { await press(d > 0 ? 'ArrowUp' : 'ArrowDown'); await wait(40) } }
          await wait(900)
        } else if (can('Light it')) {
          if (wrote) {
            // it ran and came back: not accepted
            const said = [s.machine, s.glim].filter(Boolean).join(' | ')
            await wrong('answer not accepted', `${JSON.stringify(s.code)} -> ${said}`)
            await cover(s, 'after a run that failed')
            if (++ran >= step.answers.length || ran > 3) throw new Trouble('no right answer was accepted')
          }
          await cover(s, 'before writing')
          if (step.holes) {
            if (!step.fills) throw new Trouble(`none of the answers fits the gaps: ${JSON.stringify(step.starter)} / ${JSON.stringify(step.answers[0])}`)
            for (const [k, text] of step.fills.entries()) { if (k) await press('Tab'); await press('Meta+ArrowLeft', 0); await page.keyboard.type(text, { delay: 8 }) }
          } else await typeCode(page, step.answers[ran] ?? step.answers[0])
          await wait(120); s = await look()
          await cover(s, 'after writing')
          await picture('code')
          const want = step.holes ? null : step.answers[ran] ?? step.answers[0]
          if (want !== null && s.code.trimEnd() !== want.trimEnd()) await wrong('the code on the wall is not what was typed', `${JSON.stringify(s.code)} instead of ${JSON.stringify(want)}`)
          wrote = true; typedAt = Date.now()
          await press('Meta+Enter')
          await until(q => !q.prompts.some(p => p.includes('Light it')), 2500, 'running it did nothing')
        } else if (can('Climb it')) {
          await cover(s, 'when it is lit'); await picture('lit')
          if (has('calm')) await wait(300); else { await press('Enter'); await wait(150) }
        } else {
          if (!has('calm') && Date.now() - quiet > 260) { quiet = Date.now(); await press('Shift') }
          await wait(70)
        }
      }
      times.push(Math.round((Date.now() - t0) / 1000))
      if (climb === 3) await wait(1400)
      await picture('after')
      s = await look()
    }
  } catch (e) {
    const s = await look().catch(() => null)
    const screen = s?.up ? [s.prompts?.join(' / '), s.glim, s.machine].filter(Boolean).join(' | ').slice(0, 300) : 'the page is gone'
    await wrong(e instanceof Trouble ? e.message : `the script broke: ${String(e.message).split('\n')[0]}`, `on the screen: ${screen}`)
  }
  for (const e of new Set(errors)) list.push({ house: id, light: '', what: 'console', more: e, picture: '' })
  const level = await page.evaluate(h => window.game?.book.level(h) ?? 0, id).catch(() => 0)
  await context.close().catch(() => undefined)
  return { house: id, name: book.name, level, done: level >= 5, seconds: Math.round((Date.now() - began) / 1000), times, wrong: list }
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
const first = await (await browser.newContext({ viewport: { width: 900, height: 600 } })).newPage()
await first.goto(`${BASE}/?at=65-strings`, { waitUntil: 'load' })
for (let k = 0; !(await first.evaluate(() => !!window.ready && !!window.game?.world?.island?.lots && !window.game.scene).catch(() => false)); k++) { if (k > 200) throw new Error('the game never came up'); await wait(200) }
const standing = await first.evaluate(() => window.game.world.island.lots.filter(l => l.kind === 'house').map(l => l.id))
const ids = only ? only.split(',') : standing
console.log(`${ids.length} houses, ${PAGES} at once, answers first`)
const book = await first.evaluate(answersOf, ids)
await first.context().close()
writeFileSync(`${out}/answers.json`, JSON.stringify(book, null, 1))
console.log(`answers read after ${Math.round((Date.now() - t0) / 1000)} s`)

const queue = [...ids], results = []
const save = () => {
  const order = [...results].sort((a, b) => ids.indexOf(a.house) - ids.indexOf(b.house))
  const good = order.filter(r => r.done && !r.wrong.length).length, played = order.filter(r => r.done).length
  const lines = [`# Every house, played to the end`, ``, `${new Date().toLocaleTimeString('en-US')}: ${played} of ${ids.length} houses light all four lights, ${good} of them with nothing wrong at all. ${results.length} played so far. ${BASE}, ${W}x${HT}.`, ``, `| house | light | what went wrong | more | picture |`, `|---|---|---|---|---|`]
  const cell = t => String(t ?? '').replace(/\|/g, '/').replace(/\n/g, ' ⏎ ').slice(0, 420)
  for (const r of [...order].sort((a, b) => Number(a.done) - Number(b.done))) for (const w of r.wrong) lines.push(`| ${r.house} | ${w.light} | ${cell(w.what)} | ${cell(w.more)} | ${w.picture} |`)
  lines.push('', '| house | lights | seconds | each light |', '|---|---|---|---|')
  for (const r of order) lines.push(`| ${r.house} ${r.name ?? ''} | ${r.level >= 5 ? 'all four' : r.level} | ${r.seconds} | ${r.times.join(', ')} |`)
  writeFileSync(`${out}/list.md`, lines.join('\n') + '\n'); writeFileSync(`${out}/list.json`, JSON.stringify(order, null, 1))
}
await Promise.all(Array.from({ length: Math.min(PAGES, ids.length) }, async (_, k) => {
  await wait(k * 700)
  while (queue.length) {
    const id = queue.shift()
    if (book[id].none) { results.push({ house: id, level: 0, done: false, seconds: 0, times: [], wrong: [{ house: id, light: '', what: 'no lesson', more: '', picture: '' }] }); save(); continue }
    const r = await playHouse(browser, id, book[id]).catch(e => ({ house: id, level: 0, done: false, seconds: 0, times: [], wrong: [{ house: id, light: '', what: `the script broke: ${e.message}`, more: '', picture: '' }] }))
    results.push(r); save()
    console.log(`${r.done ? (r.wrong.length ? 'plays, but' : 'plays     ') : 'STUCK     '} ${id} ${r.seconds}s [${r.times.join(' ')}]${r.wrong.slice(0, 3).map(w => `\n      ${w.light}: ${w.what} ${w.more}`.slice(0, 260)).join('')}`)
  }
}))
save()
await browser.close()
const played = results.filter(r => r.done).length
console.log(`\n${played} of ${ids.length} play to the end, ${results.filter(r => r.done && !r.wrong.length).length} with nothing wrong. ${Math.round((Date.now() - t0) / 1000)} s. ${out}/list.md`)
process.exit(played === ids.length ? 0 : 1)
