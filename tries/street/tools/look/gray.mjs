/**
 * Does the whole screen work? Look at it small, blurred and without colour.
 *
 *   node tools/look/gray.mjs <port> <out folder>              plays the opening by itself, a picture every half second
 *   node tools/look/gray.mjs <port> <out folder> low          the same run along the ground instead of over the roofs
 *   node tools/look/gray.mjs <port> <out folder> code talk    other screens (the list is SCREENS below)
 *   node tools/look/gray.mjs <port> <out folder> 'name=/dev/world.html?at=h3&lit=all&hold'   any page at all
 *   … --film                                                  the run as a film too, 30 pictures a second
 *
 * You get gray.jpg (what the eye sees first), colour-1.jpg and so on, every
 * single picture, and a list of the moments when something stood in front of
 * our character, or when something else was brighter than the lantern. The two
 * red ticks on the frame of each gray picture say where our character is. Look
 * at the picture first, then check the ticks.
 */
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { SCREENS } from './screens.mjs'

const args = process.argv.slice(2), film = args.includes('--film'), [port, out, ...what] = args.filter(a => a !== '--film')
if (!port || !out) { console.error('node tools/look/gray.mjs <port> <out folder> [low | a screen | name=/a/page] [--film]'); process.exit(1) }
const here = new URL('.', import.meta.url).pathname, W = 1280, H = 720
rmSync(`${out}/pictures`, { recursive: true, force: true }); mkdirSync(`${out}/pictures`, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const seen = []

async function open(path) {
  const p = await browser.newPage({ viewport: { width: W, height: H } })
  p.on('pageerror', e => console.log('error in the page:', e.message))
  await p.goto(`http://127.0.0.1:${port}${path}`)
  await p.waitForFunction(() => window.tick || window.ready, null, { timeout: 90000 })
  await p.addScriptTag({ content: readFileSync(`${here}where.js`, 'utf8') })
  return p
}
async function shoot(p, name) {
  const file = `pictures/${name}.jpg`
  await p.screenshot({ path: `${out}/${file}`, type: 'jpeg', quality: 93 })
  seen.push({ name, file, ...(await p.evaluate(() => window.where?.() ?? {})) })
}

/** The opening from the first frame until the letters of the tower are lit, and a little longer. */
async function opening(road) {
  const p = await open('/?film'), frames = `${out}/film-frames`
  await p.addScriptTag({ content: readFileSync(`${here}feet.js`, 'utf8') })
  await p.evaluate(road => { window.me = window.feet(road) }, road)
  if (film) { rmSync(frames, { recursive: true, force: true }); mkdirSync(frames, { recursive: true }) }
  let typed = false, lit = 0
  for (let n = 0; n < 90 * 30; n++) {
    const now = await p.evaluate(() => { for (let i = 0; i < 2; i++) { window.me.step(1 / 60); window.tick(1 / 60) } return { part: window.me.part, level: window.game.book.level('65-strings'), ready: !document.querySelector('.stage')?.classList.contains('away') } })
    if (film) await p.screenshot({ path: `${frames}/${String(n).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 })
    if (n % 15 === 0) await shoot(p, (n / 30).toFixed(1).padStart(4, '0'))
    // the code screen runs on the real clock, so there the pictures wait for it
    if (now.part === 'write') await p.waitForTimeout(25)
    if (now.part === 'write' && now.ready && !typed) { typed = true; setTimeout(async () => { await p.keyboard.type('HELLO', { delay: 220 }); await p.waitForTimeout(700); await p.keyboard.press('Enter') }, 2200) }
    if (now.level > 0 && !lit) lit = n
    if (lit && n > lit + 5 * 30) break
  }
  await p.close()
  if (!film) return
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', `${frames}/%05d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', `${out}/run.mp4`])
  rmSync(frames, { recursive: true })
}

const screens = what.filter(x => x !== 'low')
if (!screens.length) await opening(what.includes('low') ? 'low' : 'high')
for (const s of screens) {
  const [name, path] = s.includes('=') ? [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)] : [s, SCREENS[s]?.page]
  if (!path) { console.log(`no screen called ${s}, there are: ${Object.keys(SCREENS).join(' ')}`); continue }
  const p = await open(path); await SCREENS[name]?.go?.(p); await shoot(p, name); await p.close()
}
await browser.close()
writeFileSync(`${out}/pictures/list.json`, JSON.stringify(seen))
console.log(execFileSync('python3', [`${here}sheet.py`, out], { encoding: 'utf8' }).trim())
