// A few seconds of somebody in the real game, close.  node reel.mjs <out.mp4> <at> <lot> <who (number in the place's people, or owner)> <seconds> <distance> [js before]
// Next to it lies a sheet with every sixth picture.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { mkdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const [out, at, lot, who, sec, far, js = ''] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/', dir = out.replace(/\.mp4$/, '-frames')
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 720, height: 720 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=${at}`); await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
if (js) await page.evaluate(js)
await page.evaluate(([lot, who, far]) => {
  const w = game.world, p = w.places[+lot], f = who === 'owner' ? p.owner : p.extras[+who][0], fixed = process => process
  window.aim = () => { const l = w.lot(+lot), x = f.along - l.s, y = f.at.y - l.y, v = q => { const e = w.now.eye.clone(); e.set(...w.out(l, ...q)); return e }; w.go({ k: 'still', pose: { eye: v([x + far * .12, y + f.tall * .62, f.out + +far]), look: v([x, y + f.tall * .5, f.out]), fov: 35 } }, 0.001) }
}, [lot, who, +far])
const n = Math.round(+sec * +(process.env.FPS || 12)), fps = +(process.env.FPS || 12)
for (let i = 0; i < 20; i++) await page.evaluate(() => { aim(); tick(1 / 30) })
for (let i = 0; i < n; i++) { await page.evaluate(() => { aim(); for (let k = 0; k < 5; k++) tick(1 / 60) }); await page.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }) }
await b.close()
spawnSync('ffmpeg', ['-y', '-loglevel', 'error', "-framerate", "12", '-i', `${dir}/%04d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out], { stdio: 'inherit' })
const step = process.env.STEP || 1; spawnSync('ffmpeg', ['-y', '-loglevel', 'error', "-framerate", "12", '-i', `${dir}/%04d.jpg`, '-vf', `select='not(mod(n,${step}))',scale=300:300,tile=6x${Math.ceil(n / step / 6)}`, '-frames:v', '1', out.replace(/\.mp4$/, '.png')], { stdio: 'inherit' })
console.log(out)
