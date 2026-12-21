/**
 * A smooth clip of the game, frame by frame, however slow this machine is.
 *   node tools/film.mjs <url> <out.mp4> <w> <h> <fps> '<steps>'
 * Steps, separated by ';':  2.5 right   (seconds, keys held: left right up down jump)
 *                           do <javascript>      run something, `game` is there
 *                           to game.world.lot(4).s 26   run right to there, hopping every 26 pictures
 *                           skip 4 right         the same as above, but not in the clip
 * The page is opened with ?film, which stops its own clock (src/game/game.ts).
 */
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const [url, out, w = '1280', h = '720', fps = '30', steps = '3'] = process.argv.slice(2)
const dir = out.replace(/\.\w+$/, '') + '-frames'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(url + (url.includes('?') ? '&' : '?') + 'film')
await p.waitForFunction(() => window.tick, null, { timeout: 60000 })
const KEY = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', jump: 'Space' }
let n = 0
for (const s of steps.split(';').map(x => x.trim()).filter(Boolean)) {
  if (s.startsWith('do ')) { const r = await p.evaluate(s.slice(3)); if (r !== undefined && typeof r !== 'object') console.log(r); continue }
  if (s.startsWith('to ')) {
    // run right until a place on the street, hopping on the way when asked to
    const [, where, hop] = s.split(/\s+/), goal = await p.evaluate(where)
    await p.keyboard.down('ArrowRight')
    for (let i = 0; i < 1200 && (await p.evaluate(() => window.game.world.body.x)) < goal; i++) {
      if (hop && i % +hop === 0) await p.keyboard.down('Space'); if (hop && i % +hop === 9) await p.keyboard.up('Space')
      for (let q = 0; q < 2; q++) await p.evaluate(dt => window.tick(dt), 0.5 / +fps)
      await p.screenshot({ path: `${dir}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 })
    }
    await p.keyboard.up('Space'); await p.keyboard.up('ArrowRight'); continue
  }
  const skip = s.startsWith('skip '), [sec, ...keys] = s.replace('skip ', '').split(/\s+/)
  for (const k of keys) await p.keyboard.down(KEY[k])
  for (let i = 0; i < Math.round(+sec * +fps); i++) {
    // two small steps for each picture, like a 60 Hz screen; the pause lets promises run
    for (let q = 0; q < 2; q++) { await p.evaluate(dt => window.tick(dt), 0.5 / +fps) }
    if (!skip) await p.screenshot({ path: `${dir}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 })
  }
  for (const k of keys) await p.keyboard.up(KEY[k])
}
await b.close()
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', fps, '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', out], { stdio: 'inherit' })
if (r.status === 0) rmSync(dir, { recursive: true })
console.log(n, 'pictures', r.status === 0 ? out : dir)
