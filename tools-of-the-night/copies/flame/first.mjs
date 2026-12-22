// node .cache/first.mjs <url> <folder> <pictures> <late ms>  The very first pictures of a page, while its painted sheets still aren't there (each one comes <late> ms later).
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { chromium } from 'playwright'
const [url, dir, many = '60', late = '4000'] = process.argv.slice(2)
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/paint/**', async r => { const f = 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/assets/paint/')[1]; await new Promise(go => setTimeout(go, +late)); return f.endsWith('.webp') && existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue() })
await p.clock.install()
await p.goto(url, { waitUntil: 'commit', timeout: 150000 })
let n = 0
const t0 = Date.now(); while (Date.now() - t0 < 90000 && !(await p.evaluate(() => !!window.game?.world?.glim?.fire).catch(() => false))) await p.waitForTimeout(30)
console.log('world there after', Date.now() - t0)
// from here on every single picture, 60 a second, as soon as the street is really drawn
await p.clock.pauseAt(await p.evaluate(() => Date.now() + 40)).catch(e => console.log(e.message.slice(0, 100)))
let seen = 0
for (let k = 0; k < 900 && n < +many; k++) {
  await p.clock.runFor(1000 / 60)
  const s = await p.evaluate(() => { const g = window.game, w = g.world, f = w.glim.fire, u = f.card.u, bad = Object.entries(u).filter(([, v]) => { const x = v?.value; const flat = x?.toArray ? x.toArray() : Array.isArray(x) ? x.flatMap(y => y?.toArray ? y.toArray() : [y]) : [x]; return flat.some(y => typeof y === 'number' && !Number.isFinite(y)) }).map(([k]) => k); return { ready: !!window.ready, is: w.glim.is, on: f.group.visible, box: f.box.map(x => +x.toFixed(2)), pane: w.glim.pane, bad, drew: w.ink?.renderer?.info?.render?.frame ?? -1 } }).catch(e => ({ e: e.message.slice(0, 90) }))
  if (!s.ready) { await p.waitForTimeout(15); continue }
  await p.screenshot({ path: `${dir}/${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88 }); if (n < 6 || n % 12 === 0 || s.bad?.length) console.log(n, k, JSON.stringify(s)); n++
}
await b.close()
