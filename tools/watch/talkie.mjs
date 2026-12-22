/**
 * A film of the real game with its sound on. Every clock in the page stands still between two pictures (clock.js), every
 * sound the game asks for is written down with its picture (ears.js), the same engine plays the list into a file
 * (tests/audio/bench.ts), and ffmpeg puts both together.
 *
 *   node tools/watch/talkie.mjs <plan.mjs> <out.mp4> [--url file:///…/UNLIT.html] [--fps 30] [--only take,take] [--dry]
 *
 * --dry plays it without pictures and says what one would see and hear when, to get the plan right first.
 * The plan exports a list of takes: { name, at: 'at=65-names&go', wait: seconds of real time before it begins, play: async hand => … }.
 * hand.go() begins the film; hand.run(2.5) films so many seconds; hand.down('ArrowRight'), hand.up(…), hand.press('Enter');
 * hand.cut() stops filming and hand.go('name') goes on in the same game, so what's dull in between is only played. --shots: only the pictures and the lists.
 * hand.type('print', 0.14) one key every so many seconds; hand.until('game.busy', 10); hand.do('javascript').
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const args = process.argv.slice(2), opt = (name, or) => { const i = args.indexOf('--' + name); return i < 0 ? or : args[i + 1] }
const [plan, out] = args, here = dirname(fileURLToPath(import.meta.url)), url = opt('url', `file://${process.env.HOME}/Developer/unlit/dist/UNLIT.html`), fps = Number(opt('fps', 30)), each = 60 / fps, only = opt('only', ''), dry = args.includes('--dry')
const work = out.replace(/\.\w+$/, '') + '-work'; mkdirSync(work, { recursive: true })
const takes = (await import(pathToFileURL(resolve(plan)).href)).default.filter(t => !only || only.split(',').includes(t.name))

const parts = []
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const take of takes) {
  const t0 = Date.now(); let dir = '', part = take.name
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('error in the page:', e.message))
  await page.addInitScript({ path: join(here, 'clock.js') }); await page.addInitScript({ path: join(here, 'ears.js') })
  await page.goto(`${url}?film${take.at ? '&' + take.at : ''}`, { timeout: 180000 }); await page.waitForFunction(() => window.tick && window.sound, null, { timeout: 180000 })
  const cdp = await page.context().newCDPSession(page); let pictures = []
  if (take.wait) await page.waitForTimeout(take.wait * 1000)
  let n = 0, rolls = false, from = 0
  const one = async () => {
    await page.evaluate(k => window.film.tick(k), each)
    if (!rolls) return
    if (dry) { n++; return }
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, optimizeForSpeed: true }); writeFileSync(join(dir, String(n++).padStart(5, '0') + '.jpg'), Buffer.from(data, 'base64'))
  }
  const hand = {
    page,
    run: async s => { const k = Math.round(s * fps); if (dry) { await page.evaluate(k => window.film.tick(k), k * each); if (rolls) n += k; return } for (let i = 0; i < k; i++) await one() },
    go: async (name = take.name) => { part = name; n = 0; pictures = []; dir = join(work, part); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); rolls = true; from = await page.evaluate(() => window.film.n / 60) },
    cut: async () => { if (rolls) { rolls = false; await write() } },
    down: k => page.keyboard.down(k), up: k => page.keyboard.up(k), press: k => page.keyboard.press(k),
    type: async (text, gap = 0.14) => { let i = 0; for (const c of text) { if (c === '\n') await page.keyboard.press('Enter'); else await page.keyboard.type(c); await hand.run(gap * (0.75 + 0.5 * ((i++ * 0.618) % 1)) * (c === ' ' ? 1.25 : 1)) } },
    until: async (test, most = 15) => {
      if (dry) { const k = await page.evaluate(async ([t, most, each]) => { const f = new Function(`return ${t}`); for (let i = 0; i < most; i++) { if (f()) return i; await window.film.tick(each) } return -1 }, [test, Math.round(most * fps), each]); n += k < 0 ? Math.round(most * fps) : k; if (k < 0) console.log(`${take.name}: never came: ${test}`); return k >= 0 }
      for (let i = 0; i < most * fps; i++) { if (await page.evaluate(test)) return true; await one() } console.log(`${take.name}: never came: ${test}`); return false },
    do: js => page.evaluate(js), picture: () => n, say: text => pictures.push({ n, text }),
  }
  /** What was filmed since hand.go(), with everything one saw and heard in it. */
  const write = async () => {
    const heard = JSON.parse(await page.evaluate(() => JSON.stringify(window.earLog))), seconds = n / fps, at = c => c.at - from
    const last = kind => heard.cues.filter(c => kind in c && at(c) < 0).slice(-1).map(c => ({ ...c, at: 0 }))
    const cues = [...last('music'), ...last('weather'), ...heard.cues.filter(c => at(c) >= 0 && at(c) < seconds).map(c => ({ ...c, at: at(c) }))]
    writeFileSync(join(work, part + '.json'), JSON.stringify({ seconds, pictures: n, marks: pictures, cues, seen: heard.seen.map(s => ({ ...s, at: s.t / 1000 - from })).filter(s => s.at >= 0) }))
    if (dry) for (const e of [...cues.filter(c => c.play).map(c => [c.at, `   ${c.play} ${c.options?.ground ?? ''}`]), ...cues.filter(c => c.music).map(c => [c.at, `   music ${c.music} ${JSON.stringify(c.options)}`]), ...heard.seen.map(s => [s.t / 1000 - from, `${s.what} ${s.more}`]), ...pictures.map(p => [p.n / fps, `---- ${p.text}`])].filter(e => e[0] >= 0).sort((a, b) => a[0] - b[0])) console.log(e[0].toFixed(2).padStart(7), e[1])
    parts.push(part); console.log(`${part}: ${seconds.toFixed(1)} s, ${n} pictures, ${cues.length} sounds`)
  }
  // the town is painted once for every picture, in the last of its moments, and never while nobody films
  await page.evaluate(k => { const w = window.game.world; w.every = k; w.drawn = 1; window.film.start() }, dry ? 1e9 : each)
  await take.play(hand); await hand.cut()
  await page.close(); console.log(`${take.name}: ${((Date.now() - t0) / 1000).toFixed(0)} s of work`)
}
await browser.close(); if (dry || args.includes('--shots')) process.exit(0)
const r = spawnSync('node', [join(here, 'talkie-sound.mjs'), work, out, String(fps), parts.join(',')], { stdio: 'inherit', cwd: join(here, '../..') }); process.exit(r.status ?? 1)
