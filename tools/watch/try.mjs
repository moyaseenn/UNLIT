/**
 * Does the watcher see? Every check is tried here on a mistake made on purpose, the same kind as one from the
 * list of December 21 (docs/pictures/alive/read-me-first.md), and on a piece of film where nothing is wrong.
 *   node tools/watch/try.mjs [url]
 */
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { jumps, pops, stiffHops, through } from './checks.mjs'

const base = process.argv[2] ?? 'http://127.0.0.1:4176/', here = new URL('.', import.meta.url).pathname
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })

/** 50 pictures of the street, with `spoil(world, n)` run before picture n is made. */
async function film(spoil, at = '65-strings') {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  await page.goto(`${base}?film&at=${at}`); await page.waitForFunction(() => window.tick, null, { timeout: 90000 })
  await page.addScriptTag({ content: readFileSync(here + 'eyes.js', 'utf8') })
  const looks = await page.evaluate(async code => {
    const spoil = eval(code), eye = await window.eyes(), out = [], w = window.game.world
    for (let n = 0; n < 40; n++) { window.tick(1 / 60); await 0 } // let everybody settle
    for (let n = 0; n < 50; n++) { spoil(w, n); window.tick(1 / 60); spoil(w, n + 0.5); await 0; out.push(eye.look()) }
    return out
  }, `(${spoil})`)
  await page.close(); return looks
}
const TRIES = [
  // like 02: a neighbour on the ground, one picture later on the roof
  ['jump', 'a neighbour is on the roof one picture later', jumps, f => /neighbour|owner/.test(f.who) && f.n === 20, (w, n) => { if (n === 20) for (const p of w.places) if (p?.owner && p.i === 5) w.light(5, 1) }],
  // like 05 and the strollers: they are put somewhere else
  ['jump', 'the camera is somewhere else at once', jumps, f => f.who === 'camera', (w, n) => { if (n === 20) { w.rig.up += 2 } }],
  ['jump', 'the runner is pulled up a ledge in one step', jumps, f => f.who === 'the runner' && Math.abs(f.n - 20) < 2, (w, n) => { if (n === 20) { w.body.y += 0.6; w.body.wasAt.y += 0.6 } }],
  // like 13 and 04: something is there all at once
  ['pop', 'letters are there all at once', pops, f => /something new/.test(f.who), (w, n) => { if (n === 20) { w.answer(5, 0).want({ kind: 'text', rows: [[...'HELLO'].map(text => ({ text }))] }) } }],
  // like 01: her body in the middle of a wooden walkway
  ['through', 'her body goes through a walkway', through, f => f.who === 'the runner', (w, n) => { if (n === 0) w.put(w.lot(2).s - 1.5); if (n === 5) { w.body.on = null; w.body.vy = 19 } }, 'pier-3'],
  // like 12: a gull in the middle of a roof
  ['through', 'a gull flies through a roof', through, f => /gull/.test(f.who), (w, n) => { const g = w.places[2].gulls; if (n === 2) for (const b of g.birds) { b.state = 'up'; b.v.set(0, 0, 0) } if (n > 2 && n % 1 === 0) { const b = g.birds[0], l = w.lot(2), p = w.out(l, 4.5, 9.4 + n * 0.03, -1.5); b.at.set(...p); b.v.set(0, 0, 0) } }, 'pier-3'],
  // like 06 and 17: a hop with one stiff pose
  ['stiff', 'a jump in one fixed pose', stiffHops, f => f.who === 'the runner', (w, n) => { if (n === 3) { w.body.vy = 11; w.body.on = null } }],
]
let missed = 0
for (const [check, name, find, hit, spoil, at] of TRIES) {
  const looks = await film(spoil, at), found = find(looks).filter(hit), f = found[0]
  if (!f) missed++
  console.log(`${f ? 'caught' : 'MISSED'}  ${check.padEnd(8)} ${name}${f ? `: ${f.who} ${f.what}` : ''}`)
}
// and nothing where nothing is wrong: the runner alone, standing on the stones
const calm = await film(() => {}), wrong = [...jumps(calm), ...pops(calm), ...through(calm)].filter(f => f.who === 'the runner' || f.who === 'camera')
console.log(wrong.length ? `FALSE ALARM: ${wrong.map(f => `${f.who} ${f.what}`).join(' · ')}` : 'quiet   where nothing is wrong')
await browser.close()
process.exit(missed || wrong.length ? 1 : 0)
