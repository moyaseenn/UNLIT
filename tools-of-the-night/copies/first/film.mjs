// node .cache/film.mjs <youtube id> <out.jpg> <cols> <from> <to> <every> [rate]   lets a film run and looks at it every few seconds, on one sheet (only for our eyes, nothing of it goes into the game)
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
const [id, out, cols, from, to, every, rate = '2'] = process.argv.slice(2)
const dir = `/private/tmp/claude-501/s/257038339302/scratchpad/film-${id}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
try {
  const c = await b.newContext({ locale: 'en-US', viewport: { width: 1100, height: 700 } }), p = await c.newPage()
  await p.goto(`https://www.youtube.com/watch?v=${id}&t=${Math.floor(+from)}s`, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await p.waitForSelector('video', { timeout: 30000 })
  const no = await p.$('button[aria-label*="Reject"]'); if (no) await no.click().catch(() => {})
  for (let i = 0; i < 100 && await p.evaluate(() => !!document.querySelector('.ad-showing')); i++) { await p.evaluate(() => document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern')?.click()); await p.waitForTimeout(500) }
  await p.addStyleTag({ content: '.ytp-chrome-top,.ytp-chrome-bottom,.ytp-gradient-top,.ytp-gradient-bottom,.ytp-ce-element,.ytp-pause-overlay,.ytp-caption-window-container,.ytp-paid-content-overlay,.ytp-cards-teaser,.ytp-spinner,.iv-branding,.ytp-bezel,.ytp-overlays-container,.ytp-autonav-endscreen-countdown-overlay{display:none!important}' })
  await p.evaluate(([t, r]) => { const v = document.querySelector('video'); if (Math.abs(v.currentTime - t) > 3) v.currentTime = t; v.playbackRate = r; v.play() }, [+from, +rate])
  const files = [], t0 = Date.now()
  for (let t = +from; t <= +to + 1e-6; t += +every) {
    let now = 0; while ((now = await p.evaluate(() => document.querySelector('video').currentTime)) < t - .05 && Date.now() - t0 < 150000) await p.waitForTimeout(40)
    if (now < t - .05) { console.log('stuck at', now); break }
    const f = `${dir}/${now.toFixed(1).padStart(5, '0').replace('.', '_')}s.jpg`
    await (await p.$('video')).screenshot({ path: f, type: 'jpeg', quality: 80, timeout: 8000 }).then(() => files.push(f)).catch(e => console.log(t, e.message.slice(0, 60)))
  }
  console.log(await p.title(), files.length)
  if (files.length) execFileSync('python3', [new URL('./sheet.py', import.meta.url).pathname, out, cols, String(Math.floor(1980 / cols)), ...files])
} finally { await b.close() }
