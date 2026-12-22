// Does the game open? The title, one house on every island, and one door: in, the right program,
// light. Any error on the page counts as no.
//   node tools/opens.mjs http://127.0.0.1:4176 [folder for pictures] [--short | --all]
//   node tools/opens.mjs file:///Users/…/dist/UNLIT.html      the one file, the way a player opens it
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const [url, folder = '.cache/opens', short] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const bad = []
/** Opens a page in a browser of its own, with nothing saved. */
async function look(name, query, then) {
  const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(), errors = []
  p.on('pageerror', e => errors.push(`${e.message} ${(e.stack ?? '').split('\n').slice(1, 3).join(' | ').trim()}`))
  // (GL_INVALID… and WebGL: INVALID…: the card has thrown a draw call away, so something is missing in the picture)
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' || /no paint today|GL_(INVALID|OUT_OF)_|WebGL: (INVALID|OUT_OF|CONTEXT_LOST|too many)/.test(t)) errors.push(t.replace(/^\[\.WebGL-0x\w+\] ?/, '').slice(0, 300)) })
  try {
    await p.goto(url + (url.endsWith('.html') ? query.slice(1) : query), { timeout: 30000 })
    await p.waitForFunction(() => window.ready, null, { timeout: 30000 })
    await p.waitForFunction(() => window.game?.world?.places?.filter(Boolean).length > 1, null, { timeout: 30000 }).catch(() => errors.push('the street stays empty'))
    await p.waitForTimeout(1200)
    if (then) await then(p)
    await p.screenshot({ path: `${folder}/${name}.png` })
  } catch (e) { errors.push(String(e.message ?? e).split('\n')[0]); await p.screenshot({ path: `${folder}/${name}.png` }).catch(() => {}) }
  if (errors.length) bad.push(`${name}: ${[...new Set(errors)].slice(0, 2).join(' // ')}`)
  await c.close()
}
const all = [['title', url.endsWith('.html') ? '' : '/'], ['saltwick', '/?at=65-names'], ['deepwick', '/?at=66-stacks'], ['foxwick', '/?at=ai-odds'], ['starwick', '/?at=math-vectors'], ['dawnwick', '/?at=ml-nearest'], ['cogwick', '/?at=67-division']]
// three at a time, and a page that fails gets a second and a third chance alone: this Mac is busy
const some = all.slice(2, 6)[Math.floor(Date.now() / 60000) % 4], line = short ? all.slice(0, 1) : process.argv.includes('--all') ? [...all] : [all[0], all[1], some]
await Promise.all([0, 1, 2].map(async () => { for (let q; (q = line.shift());) await look(...q) }))
for (let again = 0; again < 2 && bad.length; again++) { const names = bad.splice(0).map(b => b.split(':')[0]); for (const q of all) if (names.includes(q[0])) await look(...q) }
await b.close()
if (bad.length) { console.log('NO\n' + bad.join('\n')); process.exit(1) }
console.log('OPENS')
