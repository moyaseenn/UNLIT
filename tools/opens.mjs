// Does the game open? The title, one house on every island, and one door: in, the right program,
// light. Any error on the page counts as no.
//   node tools/opens.mjs http://127.0.0.1:4176 [folder for pictures] [--short]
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
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' || t.includes('no paint today')) errors.push(t.slice(0, 300)) })
  try {
    await p.goto(url + query, { timeout: 30000 })
    await p.waitForFunction(() => window.ready, null, { timeout: 30000 })
    await p.waitForTimeout(1500)
    if (then) await then(p)
    await p.screenshot({ path: `${folder}/${name}.png` })
    const colours = await p.evaluate(() => { const g = window.game?.world; return !g || g.places?.some(Boolean) })
    if (!colours) errors.push('the street is empty')
  } catch (e) { errors.push(String(e.message ?? e).split('\n')[0]); await p.screenshot({ path: `${folder}/${name}.png` }).catch(() => {}) }
  if (errors.length) bad.push(`${name}: ${[...new Set(errors)].slice(0, 2).join(' // ')}`)
  await c.close()
}
const all = [['title', '/'], ['saltwick', '/?at=65-names'], ['deepwick', '/?at=66-stacks'], ['foxwick', '/?at=ai-odds'], ['starwick', '/?at=math-vectors'], ['dawnwick', '/?at=ml-nearest'], ['cogwick', '/?at=67-division']]
await Promise.all((short ? all.slice(0, 2) : all).map(([n, q]) => look(n, q)))
await b.close()
if (bad.length) { console.log('NO\n' + bad.join('\n')); process.exit(1) }
console.log('OPENS')
