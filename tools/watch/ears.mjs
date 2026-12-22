/**
 * What is silent, late or early? Lays what was seen beside what was heard (tools/watch/ears.js wrote both down while
 * somebody played) and says for every kind of thing how often it had a sound, and how far apart the two were.
 *
 *   node tools/watch/houses.mjs <folder> --at 65-output --calm --with tools/watch/ears.js     play a house and write it down
 *   node tools/watch/ears.mjs <folder>/65-output-heard.json [ms]                               read it. ms: how close counts, 34 = two pictures
 */
import { readFileSync } from 'node:fs'
const { calls, seen, flows } = JSON.parse(readFileSync(process.argv[2], 'utf8')), close = Number(process.argv[3] ?? 34)
const plays = calls.filter(c => c.play), kinds = new Map()
for (const s of seen) {
  let best = null
  for (const c of plays) { const d = c.t - s.t; if (Math.abs(d) <= close && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, c } }
  const k = kinds.get(s.what) ?? { n: 0, heard: 0, gaps: [], names: new Map(), silent: [] }; kinds.set(s.what, k)
  k.n++; if (best) { k.heard++; k.gaps.push(best.d); k.names.set(best.c.play, (k.names.get(best.c.play) ?? 0) + 1) } else k.silent.push(s)
}
const rows = [...kinds].sort((a, b) => a[1].heard / a[1].n - b[1].heard / b[1].n || b[1].n - a[1].n)
console.log(`${seen.length} things seen, ${plays.length} sounds, ${flows.length} that go on\n\nseen${' '.repeat(52)}times  silent  ms apart (middle, worst)  with`)
for (const [what, k] of rows) {
  const g = k.gaps.map(Math.abs).sort((a, b) => a - b), names = [...k.names].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, c]) => `${n} ${c}`).join(', ')
  console.log(`${what.slice(0, 54).padEnd(56)}${String(k.n).padStart(5)}  ${String(k.n - k.heard).padStart(6)}  ${g.length ? `${g[g.length >> 1].toFixed(0)}, ${g[g.length - 1].toFixed(0)}`.padStart(12) : ' '.repeat(12)}${' '.repeat(14)}${names}`)
}
const count = new Map(); for (const c of plays) count.set(c.play, (count.get(c.play) ?? 0) + 1)
console.log(`\nsounds: ${[...count].sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(', ')}`)
console.log(`music: ${calls.filter(c => c.music).map(c => `${(c.t / 1000).toFixed(1)} s ${c.music} ${JSON.stringify(c.options)}`).join(' | ')}`)
if (flows.length) console.log(`going on: ${flows.map(f => `${f.flow} ${f.to - f.from + 1} pictures, up to ${f.top.toFixed(2)}`).join(' | ')}`)
