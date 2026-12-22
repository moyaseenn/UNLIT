/**
 * The game in one hand: a browser that stays open and does what it's told, one line at a time, so that
 * somebody can really play it, look, think, and go on. Its memory stays in a folder, like a real browser's,
 * so closing and opening again shows what the game saved.
 *
 *   node tools/watch/hand.mjs <address or file:///…/UNLIT.html> <profile folder>[,<second folder>] [--size 1440x860] [--port 4193]
 *   curl -s 127.0.0.1:4193 -d 'press Enter; hold ArrowRight 900; type HELLO; wait 500; shot /tmp/a.jpg; say'
 *
 * press KEY · hold KEY ms (KEY+KEY for two at once) · down KEY · up KEY · type words · wait ms · click x,y
 * shot file · say (what is on the screen, in words) · eval code · reload · close
 * With two folders there are two players in two browsers: window 2 (or window 1) picks who the next words are for.
 */
import { createServer } from 'node:http'
import { chromium } from 'playwright'

const [address, profile, ...rest] = process.argv.slice(2)
const flag = (n, or) => { const i = rest.indexOf(`--${n}`); return i < 0 ? or : rest[i + 1] }
const [width, height] = flag('size', '1440x860').split('x').map(Number), wait = ms => new Promise(r => setTimeout(r, ms))
const windows = []
for (const folder of profile.split(',')) {
  const errors = [], context = await chromium.launchPersistentContext(folder, { viewport: { width, height }, deviceScaleFactor: 1, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  const page = context.pages()[0] ?? await context.newPage()
  page.on('pageerror', e => errors.push(`error: ${e.message.slice(0, 300)}`))
  page.on('console', m => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`) })
  await page.goto(address, { waitUntil: 'load', timeout: 120000 })
  windows.push({ context, page, errors })
}
let { page, errors } = windows[0]

const say = () => page.evaluate(() => {
  const on = el => el && !el.hidden && getComputedStyle(el).visibility !== 'hidden' && el.getBoundingClientRect().width > 0
  const g = window.game, st = g?.stage, open = st && !st.el.classList.contains('away'), text = el => el.textContent.trim()
  const lot = g?.world?.island ? g.world.island.lots[g.world.island.strip.lotAt(g.world.body.x).i] : null
  return {
    papers: [...document.querySelectorAll('.rope .note, .sheet button, dialog button')].filter(on).map(text),
    hints: [...document.querySelectorAll('.hint.on')].map(text), open, keys: open ? [...st.el.querySelectorAll('.keys button')].map(text) : [],
    order: open ? [...st.el.querySelectorAll('.slip')].filter(on).map(text)[0] : '', says: open ? [...st.el.querySelectorAll('.say')].filter(on).map(text) : [], tickets: [...document.querySelectorAll('.ticket')].map(text),
    machine: open && on(st.el.querySelector('.machine')) ? text(st.el.querySelector('.machine')) : '', code: open ? st.editor.code : '',
    at: g ? { island: g.world?.island?.id, lot: lot?.id, x: +g.world?.body?.x?.toFixed(1), y: +g.world?.body?.y?.toFixed(1), level: lot && g.book.level(lot.id), scene: g.scene, busy: g.busy } : 'no game',
  }
})
const does = {
  window: n => { ({ page, errors } = windows[n - 1]) },
  press: k => page.keyboard.press(k), down: k => page.keyboard.down(k), up: k => page.keyboard.up(k), type: t => page.keyboard.type(t, { delay: 60 }), wait: t => wait(+t),
  hold: async a => { const [k, ms] = a.split(/\s+/), all = k.split('+'); for (const q of all) await page.keyboard.down(q); await wait(+ms); for (const q of all) await page.keyboard.up(q) },
  click: a => page.mouse.click(...a.split(',').map(Number)), shot: async f => { await page.screenshot({ path: f, type: f.endsWith('png') ? 'png' : 'jpeg', ...(f.endsWith('png') ? {} : { quality: 82 }) }); return f },
  say: async () => JSON.stringify(await say(), null, 1), eval: async c => JSON.stringify(await page.evaluate(c)), reload: () => page.reload({ waitUntil: 'load' }),
  errors: () => errors.join('\n') || 'none', close: async () => { setTimeout(async () => { for (const w of windows) await w.context.close(); process.exit(0) }, 100); return 'closed' },
}
createServer((q, r) => {
  let body = ''; q.on('data', d => (body += d)); q.on('end', async () => {
    const back = []
    try { for (const part of body.split(';').map(p => p.trim()).filter(Boolean)) { const [verb] = part.split(' '), a = part.slice(verb.length + 1); if (!does[verb]) throw new Error(`I don't know ${verb}`); const x = await does[verb](a); if (typeof x === 'string') back.push(x) } } catch (e) { back.push(`! ${e.message.split('\n')[0]}`) }
    r.end(back.join('\n') + '\n')
  })
}).listen(+flag('port', 4193), '127.0.0.1', () => console.log('ready'))
