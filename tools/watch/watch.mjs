/**
 * Watches the real game being played and writes down what is weird, sixty
 * pictures for every second, however slow this machine is.
 *
 *   node tools/watch/watch.mjs <out folder> [--road high|low|<number>] [--seconds 45] [--at <building>]
 *                              [--url http://127.0.0.1:4176/] [--size 1280x720] [--fast] [--keep]
 *
 * out/list.md      what was found, worst first: the second, who, what, how much, a picture
 * out/*.jpg        the picture before, the one where it happens, the one after
 * out/looks.json   where everything was, for looking things up later (--keep, with every single picture)
 * --fast           no pictures at all, only the list (four times as quick)
 *
 * eyes.js sees, hands.js plays, checks.mjs decides. A list is no proof that all is well: it only knows
 * the mistakes it was taught, so somebody still has to watch.
 */
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { all } from './checks.mjs'

const args = process.argv.slice(2), flag = (name, or) => { const i = args.indexOf('--' + name); return i < 0 ? or : args[i + 1] }, on = name => args.includes('--' + name)
const out = args[0], road = flag('road', 'high'), seconds = +flag('seconds', 45), at = flag('at', ''), base = flag('url', 'http://127.0.0.1:4176/'), [W, H] = flag('size', '1280x720').split('x').map(Number)
if (!out || out.startsWith('--')) { console.error('node tools/watch/watch.mjs <out folder> [--road high|low|7] [--seconds 45] [--at 65-strings] [--fast] [--keep]'); process.exit(1) }
const here = new URL('.', import.meta.url).pathname, shots = `${out}/every`, file = n => `${shots}/${String(n).padStart(5, '0')}.jpg`
rmSync(shots, { recursive: true, force: true }); mkdirSync(shots, { recursive: true })

const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message))
await page.goto(`${base}?film${at ? '&at=' + at : '&go'}`)
await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
for (const f of ['eyes.js', 'hands.js']) await page.addScriptTag({ content: readFileSync(here + f, 'utf8') })
await page.evaluate(async road => { window.watcher = await window.eyes(); window.player = window.hands(road) }, road)

const looks = [], t0 = Date.now()
for (let n = 0; n < seconds * 60; n++) {
  looks.push(await page.evaluate(() => { window.player.step(1 / 60); window.tick(1 / 60); return window.watcher.look() }))
  if (!on('fast')) await page.screenshot({ path: file(n), type: 'jpeg', quality: 90 })
}
await browser.close()
const found = all(looks)

/** Before, during, after: cut round the thing, big enough to see it. */
function picture(f, i) {
  const s = Math.round(Math.max(110, Math.min(H, f.size * 1.6))), clamp = (v, lo, hi) => Math.round(Math.max(lo, Math.min(hi, v))), x = clamp(f.x - s / 2, 0, W - s), y = clamp(f.y - s * 0.55, 0, H - s)
  const name = `${String(i + 1).padStart(3, '0')}-${f.check}-${(f.n / 60).toFixed(2)}s.jpg`, cut = n => ['(', file(Math.max(0, Math.min(looks.length - 1, n))), '-crop', `${s}x${s}+${x}+${y}`, '+repage', '-resize', '480x480', ')']
  const gap = f.check === 'through' || f.check === 'stiff' ? 5 : 1
  spawnSync('magick', [...cut(f.n - gap), ...cut(f.n), ...cut(f.n + gap), '-background', '#111', '-splice', '6x0', '+append', '-quality', '88', `${out}/${name}`]); return name
}
found.sort((a, b) => b.much - a.much)
const most = +flag('pictures', 60)
found.forEach((f, i) => { f.second = +(f.n / 60).toFixed(2); if (!on('fast') && i < most) f.picture = picture(f, i) })
const kinds = [...new Set(found.map(f => f.check))].map(k => `${found.filter(f => f.check === k).length} ${k}`).join(', ')
writeFileSync(`${out}/list.json`, JSON.stringify(found.map(({ hit, ...f }) => ({ ...f, where: hit?.where })), null, 1))
writeFileSync(`${out}/list.md`, [`# ${found.length} things in ${seconds} seconds (road ${road}${at ? ', from ' + at : ''}): ${kinds}`, '', '| second | who | what | how much | picture |', '|---|---|---|---|---|', ...found.map(f => `| ${f.second} | ${f.who} | ${f.what} | ${f.much.toFixed(1)} | ${f.picture ?? ''} |`)].join('\n'))
if (on('keep')) writeFileSync(`${out}/looks.json`, JSON.stringify(looks)); else rmSync(shots, { recursive: true, force: true })
console.log(`${looks.length} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${found.length} things: ${kinds}\n${out}/list.md`)
