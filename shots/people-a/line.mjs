// The owners of the town side by side in front of the net house, eight at a time.  node line.mjs <out folder> [dark] [pose] [from] [to]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
const [out, dark = '', pose = '', from = '0', to = '99'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', d = '/Users/yaseenmo/Developer/unlit-try/live/people-a/src/content/town/places/'
mkdirSync(out, { recursive: true })
const looks = {}; for (const f of readdirSync(d)) { const m = readFileSync(d + f, 'utf8').match(/look:\s*(\{[^}]*\})/); if (m) looks[m[1]] ??= f }
const all = Object.keys(looks).map(s => Function('return ' + s)()).slice(+from, +to), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1600, height: 560 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`); await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
await page.evaluate(dark => { const w = game.world; w.put(w.lot(2).s - 5.6); for (const [f] of w.places[2].extras) w.goodbye(f); w.places[2].extras.length = 0; if (dark) for (let i = 0; i < 9; i++) w.douse(i) }, dark === 'dark')
for (let k = 0; k * 8 < all.length; k++) {
  await page.evaluate(([eight, k, pose]) => {
    const w = game.world, l = w.lot(2), v = q => { const e = w.now.eye.clone(); e.set(...w.out(l, ...q)); return e }; for (const f of window.row ?? []) w.goodbye(f)
    window.row = eight.map((look, i) => { const f = w.person(look, 11 + (k * 8 + i) * 3); f.zone = 2; w.stand(f, l, -3.9 + i * 1.12, 0, 0.9); const a = v([0, 0, 1]), z = v([0, 0, 0]); f.yaw = Math.atan2(a.x - z.x, a.z - z.z) + (i % 2 ? -0.35 : 0.3); f.pose = pose || ['idle', 'talk', 'wave', 'think', 'beckon', 'lean', 'work', 'point'][i]; return f })
    w.go({ k: 'still', pose: { eye: v([0, 1.35, 8.2]), look: v([0, 1.0, 0.9]), fov: 24 } }, 0.001)
  }, [all.slice(k * 8, k * 8 + 8), k, pose])
  for (let i = 0; i < 24; i++) await page.evaluate(() => tick(1 / 20)); await page.screenshot({ path: `${out}/${k}.png` }); console.log(k)
}
await b.close()
