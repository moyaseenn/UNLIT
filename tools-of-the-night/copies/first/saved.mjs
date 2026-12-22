// node .cache/saved.mjs <out> <w> <h> <cases, commas>   somebody comes back tomorrow: a save with some lights on, "Play" with a real key, then only what the picture says
//   mid: on the second floor of the Ferry Office   street: the same, but she stopped down in the street   between: the first house is all lit   late: in the middle of house 5, in the street   title: no Play, only the first picture
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { eyes, follow, T } from './walker.mjs'
const [out, W, H, cases = 'mid,street,between,late'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const SAVES = { mid: { full: ['65-strings'], half: ['65-names', 2], at: ['65-names', 3.45, 7.2] }, street: { full: ['65-strings'], half: ['65-names', 2], at: ['65-names', -4.4, 0] }, between: { full: ['65-strings'], half: null, at: ['65-strings', 2.4, 0] }, late: { full: ['65-strings', '65-names', '65-variables', '65-first'], half: ['65-booleans', 1], at: ['65-booleans', 4.6, 0] }, roof: { full: ['65-strings', '65-names'], half: null, at: ['65-names', 1.9, 10.8] } }
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const name of cases.split(',')) {
  const x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage(), S = SAVES[name]
  p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
  try {
    await p.goto(`http://127.0.0.1:${port}/?full&film&go`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && window.game.book?.win', null, { timeout: 240000 })
    await p.evaluate(async S => {
      const g = game, { places } = await import('/src/content/town/all.ts'), { specOf } = await import('/src/stage/spec.ts'), { shapeOf } = await import('/src/world/shape.ts')
      const win = async (id, n) => { const s = await specOf(places.get(id), ['floor0', 'floor1', 'floor2', 'beacon'][n]), want = s.task.checks[0]?.want; g.book.win(id, n, shapeOf(typeof want === 'string' ? want : JSON.stringify(want ?? n + 1), true)) }
      for (const k of ['opening', 'name', 'door', 'climb']) g.book.see(k)
      for (const id of S.full) for (let n = 0; n < 4; n++) await win(id, n)
      if (S.half) for (let n = 0; n < S.half[1]; n++) await win(S.half[0], n)
      g.scene = false; g.sail('saltwick', S.at[0], S.at[1], S.at[2]); await g.keeper.flush?.()
    }, S); await p.waitForTimeout(700)
    await p.goto(`http://127.0.0.1:${port}/?full&film`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && window.game.titling', null, { timeout: 240000 })
    let k = 0, t = 0; const shot = async what => p.screenshot({ path: `${out}/${name}-${String(k++).padStart(3, '0')}-${what}-${t.toFixed(1)}.jpg`, quality: 84, type: 'jpeg' }), go = async n => { await T(p, n); t += n / 60 }
    for (let i = 0; i < 20 && !(await p.evaluate(() => document.querySelectorAll('.note').length > 1)); i++) await go(30); await go(150); await shot('title')
    if (name === 'title') continue
    await p.keyboard.press('Enter'); t = 0
    let key = '', says = '', first = 0
    for (let i = 0; i < 48; i++) { await go(10); const e = await eyes(p); if (i % 3 === 0 || e.key !== key || e.says !== says) await shot(e.key ? 'key' : e.says ? 'says' : 'on'); if (e.key !== key || e.says !== says) console.log(name, `${t.toFixed(1)} s`, JSON.stringify({ key: e.key, says: e.says, door: e.door, who: e.who, rx: e.rx, y: +e.y.toFixed(1), scene: e.scene })); key = e.key; says = e.says; if (!first && !e.scene) { first = t; console.log(name, 'hands free after', t.toFixed(1), 's') } }
    const e0 = await eyes(p); console.log(name, 'after', t.toFixed(1), 's', JSON.stringify(e0)); await shot('then')
    const r = await follow(p, { most: 40, until: e => !!e.door && e.on, every: async n => { t += 0.05; if (n % 45 === 0) await shot('walk') } }); await shot('there')
    console.log(name, r.ok ? 'GETS THERE' : 'NEVER THERE', r.seconds, 's,', r.none, 's without a key,', r.past.join('  '), JSON.stringify(r.e))
    if (r.ok) { await go(20); await p.keyboard.press('Enter'); await go(60); const e = await eyes(p); await go(60); await shot('opens'); console.log(name, e.busy ? 'OPENS' : 'DOES NOT OPEN', JSON.stringify(await p.evaluate(() => game.writing ?? null))) }
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)) }
  await x.close()
}
await b.close(); console.log('done')
