// Pictures of the people in the real game.  node look.mjs <out folder> <name=at|lot|x,y,z|lookx,looky,lookz|fov|seconds[|js]> ...
//   at: a building to start at (everything before it is lit) or - for the start of the game; lot: number of the lot the camera's metres belong to
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [out, ...jobs] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', [W, H] = (process.env.SIZE || '1280x720').split('x').map(Number)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
let last = null, page = null
for (const j of jobs) {
  const [name, rest] = [j.slice(0, j.indexOf('=')), j.slice(j.indexOf('=') + 1)], [at, lot, eye, look, fov, sec, js] = rest.split('|')
  if (at !== last) {
    if (page) await page.close(); page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); last = at
    page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300))); page.on('console', m => m.type() === 'error' && console.log('console:', m.text().slice(0, 300)))
    await page.goto(`${base}?film&go${at === '-' ? '' : '&at=' + at}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
    await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
  }
  if (js) await page.evaluate(js)
  if (eye) await page.evaluate(([lot, eye, look, fov]) => { const w = game.world, l = w.lot(+lot), e = w.out(l, ...eye.split(',').map(Number)), t = w.out(l, ...look.split(',').map(Number)); const v = x => { const p = w.now.eye.clone(); p.set(...x); return p }; w.go({ k: 'still', pose: { eye: v(e), look: v(t), fov: +fov } }, 0.001) }, [lot, eye, look, fov])
  else if (!eye) await page.evaluate(() => game.world.go({ k: 'walk' }, 0.001))
  for (let i = 0; i < Math.max(2, Math.round(+(sec || 1) * 30)); i++) await page.evaluate(() => tick(1 / 30))
  await page.screenshot({ path: `${out}/${name}.png` }); console.log(name)
}
await b.close()
