// node .cache/e/film.mjs <out.mp4> "<query>" [w h dpr seconds fps]   steps the page picture by picture, so nothing is dropped
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [out, query, w = 1280, h = 720, dpr = 1, sec = 6, fps = 60] = process.argv.slice(2), dir = `.cache/e/film-${process.pid}`
mkdirSync(dir, { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
p.on('pageerror', e => console.log(e.message)); await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&${query}`); await p.waitForFunction(() => window.ready, null, { timeout: 30000 })
for (let i = 0; i < sec * fps; i++) { await p.evaluate(dt => step(dt), 1 / fps); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 96 }) }
await b.close(); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%04d.jpg`, '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-preset', 'medium', out])
if (!process.env.KEEP) rmSync(dir, { recursive: true }); else console.log(dir); console.log(out)
