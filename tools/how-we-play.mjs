// Lays the page for whoever gets the game into one small file: docs/how-we-play.html. tools/release.mjs puts it next to the game.
//   node tools/how-we-play.mjs                         after a change to the words (docs/how-we-play/page.html)
//   node tools/how-we-play.mjs file:///…/UNLIT.html    and with new pictures out of this game
//   … --to <folder>                                    the page and its pictures go there, and docs stays as it is
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url)), here = `${root}docs/how-we-play/`, args = process.argv.slice(2)
const game = args.find(a => a.includes('://')), to = args.includes('--to') ? `${args[args.indexOf('--to') + 1].replace(/\/$/, '')}/` : null, shots = to ?? here
const TYPES = { woff2: 'font/woff2', webp: 'image/webp' }

if (game) {
  const { chromium } = await import('playwright')
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } }), wait = ms => new Promise(go => setTimeout(go, ms))
    const shot = async (name, clip, wide) => { const png = `${root}.cache/${name}.png`; await page.screenshot({ path: png, clip }); execFileSync('cwebp', ['-quiet', '-q', '80', '-resize', String(wide), '0', png, '-o', `${shots}${name}.webp`]) }
    await page.goto(game); await page.waitForFunction(() => document.querySelectorAll('.note').length > 1 && (window.game.world.title?.on.every(k => k >= 1) ?? true), null, { timeout: 90_000 }); await wait(1500)
    // the top of the page is the first picture of the game, without the papers on their rope
    await page.evaluate(() => { document.querySelector('.rope').style.visibility = 'hidden' }); await shot('town', { x: 0, y: 40, width: 1366, height: 470 }, 1500)
    await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForSelector('.meet .who'); await page.keyboard.type('Mia'); await page.keyboard.press('Enter'); await wait(1500)
    // the same words in every picture, and none that somebody could be playing with right now
    await page.evaluate(() => { document.querySelector('.meet .words').textContent = 'amber otter 47' }); await wait(1500); const box = await page.locator('.meet .paper').boundingBox()
    await shot('meet', { x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 60), width: Math.min(1366, box.width + 48), height: Math.min(768 - Math.max(0, box.y - 60), box.height + 66) }, 760)
  } finally { await browser.close() }
}

let page = readFileSync(`${here}page.html`, 'utf8').replace('{{drive}}', readFileSync(`${here}drive.svg`, 'utf8').replace(/<!--.*?-->\n?/g, '').trim())
const newest = file => { const own = to && file.startsWith('docs/how-we-play/') ? to + file.split('/').pop() : ''; return own && existsSync(own) ? own : root + file }
page = page.replace(/\{\{([^}]+)\}\}/g, (_, file) => `data:${TYPES[file.split('.').pop()]};base64,${readFileSync(newest(file)).toString('base64')}`)
const out = to ? `${to}how-we-play.html` : `${root}docs/how-we-play.html`
writeFileSync(out, page)
console.log(`${out.replace(root, '')}, ${Math.round(Buffer.byteLength(page) / 1024)} KB`)
