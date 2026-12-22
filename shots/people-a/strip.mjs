// One person for a while, picture by picture, the camera beside them.  node strip.mjs <out.png> <building to start at> <seed> <how many> <seconds between> [metres] [turn] [wait]   env LOT, URL, JS, SIZE
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
const [out, at, seed, n = '12', gap = '0.1', far = '3', turn = '0', wait = '1'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', [W, H] = (process.env.SIZE || '420x480').split('x').map(Number)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go${at === '-' ? '' : '&at=' + at}`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForFunction(() => window.tick, null, { timeout: 90000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
if (process.env.LOT) await page.evaluate(i => { const w = game.world; w.put(w.lot(i).s - 1.2); for (let k = 0; k < 40; k++) tick(1 / 30) }, +process.env.LOT)
await page.waitForTimeout(600); if (process.env.JS) await page.evaluate(([seed, js]) => { new Function('f', js)(game.world.folk.find(f => f.seed === +seed)) }, [seed, process.env.JS])
const look = () => page.evaluate(([seed, far, turn]) => { const w = game.world, f = w.folk.find(f => f.seed === +seed); if (!f) return 'nobody: ' + w.folk.map(f => f.seed).join(' '); window.yaw0 ??= f.yaw; const a = window.yaw0 + turn * Math.PI / 180, y = f.tall * 0.52, v = (x, y, z) => { const p = w.now.eye.clone(); p.set(x, y, z); return p }; w.go({ k: 'still', pose: { eye: v(f.at.x + Math.sin(a) * far, f.at.y + y + far * 0.06, f.at.z + Math.cos(a) * far), look: v(f.at.x, f.at.y + y, f.at.z), fov: 36 } }, 0.001); return f.pose + ' ' + f.pace.toFixed(2) }, [seed, +far, +turn])
for (let i = 0; i < +wait * 30; i++) await page.evaluate(() => tick(1 / 30))
const dir = out.replace(/\.png$/, ''); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); const said = []
for (let k = 0; k < +n; k++) { said.push(await look()); await page.evaluate(g => { const n = Math.max(1, Math.round(g * 60)); for (let i = 0; i < n; i++) tick(1 / 60) }, +gap); await page.screenshot({ path: `${dir}/${String(k).padStart(2, '0')}.png` }) }
await b.close(); console.log(said.join(', ')); execFileSync('python3', ['/Users/yaseenmo/Developer/unlit-try/shots/people-a/sheet2.py', out, '8', '240', ...Array.from({ length: +n }, (_, k) => `${dir}/${String(k).padStart(2, '0')}.png`)])
