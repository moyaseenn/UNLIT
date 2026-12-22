// node .cache/real/rounds.mjs <out> [w h]   everything where the water of the quay is seen, in one go: the title in motion (A pictures, 15 a second), the flight after Play (B, 30 a second),
// then places in the street (AT metres, with commas) and the beginning of other islands (ISLES). Nothing asked in the page can stop the film.
import { sheets } from './sheets.mjs'
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
const [out, w = '1600', h = '900'] = process.argv.slice(2), A = +(process.env.A ?? 40), B = +(process.env.B ?? 40), port = process.env.PORT ?? '4192'
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }), said = t => console.log(new Date().toTimeString().slice(0, 8), t)
said('browser is there')
const page = async query => {
  const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.setDefaultTimeout(900000)
  p.on('pageerror', e => said(`error in the page: ${e.message}`)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Mismatch between texture/.test(m.text())) said(`${m.type()} ${m.text().slice(0, 700)}`) })
  await sheets(p); await p.goto(`http://127.0.0.1:${port}/?film${query}`, { timeout: 900000, waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.tick, null, { timeout: 900000 }); return p
}
const tick = async (p, n, dt = 1 / 30) => { for (let i = 0; i < n; i += 15) { await p.evaluate(([k, d]) => { for (let j = 0; j < k; j++) window.tick(d) }, [Math.min(15, n - i), dt]); await p.waitForTimeout(40) } }
const ask = async (p, body) => { try { return await p.evaluate(`(() => { ${body} })()`) } catch (e) { return 'NO: ' + e.message.slice(0, 200) } }
try {
  if (A || B) {
    const p = await page(''); said('title stands'); await tick(p, 90); if (process.env.LEVEL) said('level ' + await ask(p, `window.game.world.ink.setLevel(${+process.env.LEVEL}); return window.game.world.ink.level`))
    for (let k = 0; k < A; k++) { await tick(p, 2); await p.screenshot({ path: `${out}/a-${String(k).padStart(3, '0')}.png` }) } said('title filmed')
    if (process.env.MASK) { // only where the mirrored town begins, white on black, three pictures a second apart, once as it is and once without the push to the side
      const paint = (from, to) => ask(p, `const m = window.game.world.ink.paintSea; const was = m.fragmentShader; m.fragmentShader = was.replace(${JSON.stringify(from)}, ${JSON.stringify(to)}); m.needsUpdate = true; return m.fragmentShader !== was`)
      said('mask ' + await paint('o0 = vec4(c, 0.)', 'o0 = vec4(vec3(town), 0.)')); for (let k = 0; k < 3; k++) { await tick(p, 30); await p.screenshot({ path: `${out}/mask-${k}.png` }) }
      said('without the push ' + await paint('P + way * go + push * go', 'P + way * go')); for (let k = 0; k < 3; k++) { await tick(p, 30); await p.screenshot({ path: `${out}/maskold-${k}.png` }) }
      await paint('P + way * go', 'P + way * go + push * go'); await paint('o0 = vec4(vec3(town), 0.)', 'o0 = vec4(c, 0.)'); await tick(p, 2)
    }
    if (B) {
      await p.keyboard.press('Enter'); for (let i = 0; i < 240; i++) { await tick(p, 1); if (await ask(p, `return window.game.world.shot.k !== 'pose'`) === true) break }
      for (let k = 0; k < B; k++) { await tick(p, 1); await p.screenshot({ path: `${out}/b-${String(k).padStart(3, '0')}.png` }) } said('flight filmed')
    }
    await p.close()
  }
  const places = (process.env.AT ?? '-5,12,40,73.5,100').split(',').filter(Boolean), isles = (process.env.ISLES ?? 'cogwick,deepwick').split(',').filter(Boolean)
  if (places.length || isles.length) {
    const p = await page('&at=65-names'); said('street stands')
    for (const s of places) { said(await ask(p, `window.game.world.put(${+s}); return 'at ${+s}'`)); await tick(p, 70); await p.screenshot({ path: `${out}/s${s}.png` }) }
    for (const i of isles) { said(await ask(p, `window.game.sail('${i}'); return '${i}'`)); await tick(p, 75); await p.screenshot({ path: `${out}/${i}.png` }) }
    await p.close()
  }
} catch (e) { said(`stopped: ${e.message.slice(0, 400)}`) }
await b.close(); said('done')
