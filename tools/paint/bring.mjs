// The one command that brings new paint into the real game:
//   node tools/paint/bring.mjs            (--dry: only says what it would do.  --copy <folder>: another copy than ../unlit-try/engine)
// Painters work in a copy, so nobody paints into the running game by accident. When a strip is good they put their file into the copy's tools/paint, and then somebody runs this here. It
//   1. takes over whatever the copy changed in the renderer, the world and the painters' files, and gives the copy whatever changed here. If both changed the same file it merges them like git does,
//      and if that doesn't work it says so and writes nothing at all,
//   2. checks the types: not one error more than before, or everything goes back,
//   3. paints and packs the sheet anew when a painter's file or the table of the strips is new (about four seconds), into public/assets/paint/strips.webp, where the game reads it.
// What both sides had last time lies in .cache/bring.
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const here = resolve(new URL('../..', import.meta.url).pathname), flag = process.argv.indexOf('--copy'), copy = resolve(flag > 0 ? process.argv[flag + 1] : join(here, '../unlit-try/engine')), last = join(here, '.cache/bring'), dry = process.argv.includes('--dry')
const FOLDERS = ['src/render', 'src/world', 'tools/paint'], FILES = ['docs/PAINT.md', 'dev/world.ts'], SKIP = /\.DS_Store$|strips\.webp$|bring\.mjs$|paint-proof\.ts$/ // (the practice house stays out of the project)
const walk = (root, dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).flatMap(f => (statSync(join(root, dir, f)).isDirectory() ? walk(root, join(dir, f)) : [join(dir, f)])) : [])
const paintPages = root => readdirSync(join(root, 'dev')).filter(f => /^paint/.test(f)).map(f => join('dev', f))
const all = [...new Set([here, copy].flatMap(r => [...FOLDERS.flatMap(d => walk(r, d)), ...paintPages(r), ...FILES.filter(f => existsSync(join(r, f)))]))].filter(f => !SKIP.test(f)).sort()
const read = (root, f) => (existsSync(join(root, f)) ? readFileSync(join(root, f)) : null), same = (a, b) => !!a && !!b && a.equals(b)
const jobs = [], stuck = []
for (const f of all) {
  const a = read(copy, f), b = read(here, f), was = read(last, f); if (same(a, b)) { jobs.push({ f, what: 'same', text: a }); continue }
  if (!b) { if (was) { stuck.push(`${f}: gone here, still in the copy`); continue } jobs.push({ f, what: 'new here', text: a }); continue }
  if (!a) { if (was) { stuck.push(`${f}: gone in the copy, still here`); continue } jobs.push({ f, what: 'new in the copy', text: b }); continue }
  if (same(b, was)) { jobs.push({ f, what: 'from the copy', text: a }); continue }
  if (same(a, was)) { jobs.push({ f, what: 'into the copy', text: b }); continue }
  if (!was) { stuck.push(`${f}: different on both sides, and nobody knows what it was before`); continue }
  const t = mkdtempSync(join(tmpdir(), 'bring-')); writeFileSync(join(t, 'here'), b); writeFileSync(join(t, 'was'), was); writeFileSync(join(t, 'copy'), a)
  const m = spawnSync('git', ['merge-file', '-p', '-L', 'here', '-L', 'before', '-L', 'copy', join(t, 'here'), join(t, 'was'), join(t, 'copy')]); if (m.status !== 0) { stuck.push(`${f}: both sides changed the same lines (${m.status} places)`); continue }
  jobs.push({ f, what: 'merged', text: m.stdout })
}
const news = jobs.filter(j => j.what !== 'same'); for (const j of news) console.log(j.what.padEnd(16), j.f)
if (stuck.length) { console.error('\nNothing was written. Sort these out by hand first:\n  ' + stuck.join('\n  ')); process.exit(1) }
if (dry) process.exit(0)
const errors = () => { const r = spawnSync('node', ['node_modules/typescript/bin/tsc', '--noEmit'], { cwd: here, encoding: 'utf8' }); return (r.stdout + r.stderr).split('\n').filter(l => /error TS/.test(l)) }
const touched = news.filter(j => j.what !== 'into the copy' && j.what !== 'new in the copy'), before = touched.length ? errors() : [], old = new Map(touched.map(j => [j.f, read(here, j.f)]))
const put = (root, f, text) => { mkdirSync(dirname(join(root, f)), { recursive: true }); writeFileSync(join(root, f), text) }
for (const j of touched) put(here, j.f, j.text)
if (touched.length) {
  const strip = l => l.replace(/\(\d+,\d+\)/, ''), had = before.map(strip), now = errors(), more = now.filter(l => { const i = had.indexOf(strip(l)); if (i < 0) return true; had.splice(i, 1); return false })
  if (more.length) { for (const [f, text] of old) if (text) put(here, f, text); console.error(`\n${more.length} new type errors, so everything here is as it was before:\n  ` + more.slice(0, 12).join('\n  ')); process.exit(1) }
  console.log(`types: ${now.length} old errors, none new`)
}
for (const j of news) if (j.what !== 'from the copy' && j.what !== 'new here') put(copy, j.f, j.text)
for (const j of jobs) put(last, j.f, j.text)
const sheet = join(here, 'public/assets/paint/strips.webp'), fresh = !existsSync(sheet) || touched.some(j => /^tools\/paint\/|paint\/(names|leaves)\.ts$/.test(j.f))
if (fresh) {
  for (const t of ['tools/paint/run.ts', 'tools/paint/pack.ts']) process.stdout.write(execFileSync('node', [t], { cwd: here, encoding: 'utf8' })); mkdirSync(join(copy, 'src/render/paint'), { recursive: true }); copyFileSync(sheet, join(copy, 'src/render/paint/strips.webp'))
}
console.log(news.length ? 'done' : 'nothing new')
