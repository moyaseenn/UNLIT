// The owners of these houses beside our girl, up close, in the real light of their house: dark (they call, then they stand), and lit.
//   node ten.mjs <out folder> [ids, comma]      env URL, AT (house to start at, everything before it is lit), WIDE (metres to the camera, 4.1), SHOTS (dark,stand,lit), SEEDS (people of the street instead: their numbers)
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const TEN = '65-strings,65-names,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types'
const [out, ids = TEN] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', far = +(process.env.WIDE || 4.1), shots = (process.env.SHOTS || 'dark,stand,lit').split(','); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1.5 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${process.env.AT || '65-types'}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name,.cap,.say,.key,.keys,#ui,.ui{display:none!important}' })
const run = n => page.evaluate(n => { for (let k = 0; k < n; k++) tick(1 / 30) }, n)
const lotOf = id => page.evaluate(id => game.world.island.lots.findIndex(l => l.id === id), id)
for (const id of ids.split(',')) {
  const i = await lotOf(id); if (i < 0) { console.log('no house', id); continue }
  const go = async (state) => {
    await page.evaluate(([i, state]) => { const w = game.world; w.go({ k: 'walk' }, 0.001); if (state === 'dark') w.douse(i); if (state === 'lit') { w.hush = -1; w.light(i, 5, false) } w.put(w.lot(i).s - 2.2) }, [i, state]); await run(state === 'lit' ? 90 : 24)
    const ok = await page.evaluate(i => { const w = game.world, o = w.places[i]?.owner; if (!o) return false; const flip = w.island.lots[i].flip; w.put(o.along + 1.12); w.body.face = -1; return true }, i); if (!ok) { console.log('nobody at', id); return false }
    await page.keyboard.down('ArrowLeft'); await run(3); await page.keyboard.up('ArrowLeft'); await run(4)
    for (let t = 0; t < 40 && !(await page.evaluate(i => { tick(1 / 30); return game.world.places[i].owner.self?.there ?? true }, i)); t++) await page.waitForTimeout(100)
    await page.waitForTimeout(500); return true
  }
  const cam = () => page.evaluate(([i, far]) => { const w = game.world, o = w.places[i].owner, k = w.kid.group.position, v = (x, y, z) => { const p = w.now.eye.clone(); p.set(x, y, z); return p }, m = [(o.at.x + k.x) / 2, o.at.y + 0.82, (o.at.z + k.z) / 2], d = Math.atan2(o.at.x - k.x, o.at.z - k.z) + Math.PI / 2, a = Math.cos(d - o.yaw) > 0 ? d : d + Math.PI; w.go({ k: 'still', pose: { eye: v(m[0] + Math.sin(a) * far, m[1] + 0.28, m[2] + Math.cos(a) * far), look: v(...m), fov: 30 } }, 0.001) }, [i, far])
  for (const s of shots) {
    if (s !== 'stand' && !(await go(s))) break
    await cam(); await run(s === 'dark' ? 26 : 100); await cam(); await run(2); await page.screenshot({ path: `${out}/${id}-${s}.png` })
    console.log(id, s, await page.evaluate(i => { const o = game.world.places[i].owner; return o.pose + ' ' + JSON.stringify(o.own?.hands?.map(h => h && h.at.map(x => +x.toFixed(2))) ?? null) }, i))
  }
}
await b.close(); console.log('done')
