// Look at house fronts the way a player will, and have them checked.
//   node tools/fronts/look.mjs 65-strings                 one sheet of eight pictures, and the report
//   node tools/fronts/look.mjs 65-strings lit climb1      single pictures at full size (dark lit whole wholedark climb0..climb3)
//   node tools/fronts/look.mjs 65-strings film            the lit building six times, to see what moves
//   node tools/fronts/look.mjs 65-strings report          only the report, no pictures
// Needs the bench server: http://127.0.0.1:4176 (BENCH=... to use another one). Pictures go to .cache/fronts/.
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [id, ...what] = process.argv.slice(2), base = process.env.BENCH ?? 'http://127.0.0.1:4176', dir = '.cache/fronts'
mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const sheet = !what.length, big = what.filter(w => w !== 'film' && w !== 'report')
const p = await b.newPage({ viewport: sheet || what[0] === 'film' ? { width: 960, height: 540 } : { width: 1440, height: 810 } })
p.on('pageerror', e => console.log('ERROR in the page:', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 500)) })
await p.goto(`${base}/dev/front.html?id=${id}`)
const ok = await p.waitForFunction(() => window.ready, null, { timeout: 120000 }).then(() => true, () => false)
if (!ok) { console.log('The page never got ready. Is the bench server running, and does the file parse?'); await b.close(); process.exit(1) }
const r = await p.evaluate(() => window.report)
console.log(`${id}: ${r.tris} triangles, drawn in ${r.ms} ms, ${r.lamps} lamps, ${r.moves} moving parts, ${r.flip < 0 ? 'mirrored in the street' : 'not mirrored'}`)
for (const w of [...(r.broken ?? []), ...r.wrong]) console.log('WRONG  ' + w)
for (const w of r.warn ?? []) console.log('hint   ' + w)
if (!r.wrong.length) console.log('The contract holds.')
const shoot = async (name, file) => { await p.evaluate(n => window.picture(n), name); await p.screenshot({ path: file }) }
const join = (out, cols, width, files) => execFileSync('python3', ['tools/fronts/sheet.py', out, String(cols), String(width), ...files])
if (sheet) {
  const files = []
  for (const n of ['wholedark', 'whole', 'dark', 'lit', 'climb0', 'climb1', 'climb2', 'climb3']) { const f = `${dir}/${id}-s-${n}.png`; await shoot(n, f); files.push(f) }
  join(`${dir}/${id}.png`, 2, 780, files); console.log(`${process.cwd()}/${dir}/${id}.png`)
}
for (const n of big) { const f = `${dir}/${id}-${n}.png`; await shoot(n, f); console.log(`${process.cwd()}/${f}`) }
if (what.includes('film')) {
  const files = []; await p.evaluate(() => window.picture('whole'))
  for (let i = 0; i < 6; i++) { const f = `${dir}/${id}-f${i}.png`; await p.screenshot({ path: f }); files.push(f); await p.evaluate(() => window.step(34)) }
  join(`${dir}/${id}-film.png`, 3, 520, files); console.log(`${process.cwd()}/${dir}/${id}-film.png`)
}
await b.close()
