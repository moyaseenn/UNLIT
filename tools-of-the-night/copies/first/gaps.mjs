// How wide is the widest gap on the kindest way up, for every answer of every house? No browser: the houses are bundled by hand.
import { readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const root = process.cwd(), dir = root + '/src/content/town/places', files = readdirSync(dir).filter(f => f.endsWith('.ts'))
const entry = root + '/.cache/gaps-entry.ts'
writeFileSync(entry, files.map((f, i) => `import { place as p${i} } from '../src/content/town/places/${f.replace('.ts', '')}'`).join('\n') + `
import { climbable, hardest, layout, shapeOf } from '../src/world/shape'
import { farthest, highest } from '../src/move/reach'
import { boardOf } from '../src/world/lot'
export { climbable, hardest, layout, shapeOf, boardOf, farthest, highest }
export const all = { ${files.map((f, i) => `'${f.replace('.ts', '')}': p${i}`).join(', ')} }\n`)
let build
try { ({ build } = await import('rolldown')) } catch { ({ build } = await import('esbuild')) }
const out = root + '/.cache/gaps-out.mjs'
if (build.length === 1 && (await import('rolldown').catch(() => null))) await build({ input: entry, output: { file: out, format: 'esm' }, platform: 'node', logLevel: 'silent' })
else await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' })
const m = await import(pathToFileURL(out).href)
const { layout, hardest, shapeOf, boardOf, farthest, highest, all } = m, worst = hardest
console.log('highest', highest().toFixed(2), 'farthest at 0, .5, 1, 1.5, 1.8, 2, 2.2:', [0, .5, 1, 1.5, 1.8, 2, 2.2].map(u => farthest(u).toFixed(2)).join('  '))
export const rows = []
for (const [id, p] of Object.entries(all)) (p.floors ?? []).concat(p.beacon ? [p.beacon] : []).forEach((f, n) => { const t = f.task ?? f; if (typeof t !== 'object' || n > 3) return
  const wants = (t.checks ?? []).map(c => c.want).filter(w => w !== undefined).slice(0, 1)
  for (const w of wants) for (const flip of [1, -1]) { let s; try { s = shapeOf(w, t.kind !== 'function' && t.mode !== 'function') } catch { continue }
    const b = boardOf(n, flip), L = layout(s, b), v = worst(L, b); rows.push({ L, id, n, flip, v, lent: L.some(q => q.row < 0), x: Math.min(...L.map(q => q.x)), xs: Math.max(...L.map(q => q.x + q.w)), b, w: String(typeof w === 'object' ? JSON.stringify(w) : w).slice(0, 40).replaceAll('\n', '/') }) } })
rows.sort((a, b) => b.v - a.v)
console.log(rows.length, 'ways. the hardest jump on the kindest way, as a part of what the body can do at most:')
for (const r of rows.slice(0, 40)) console.log((r.v * 100).toFixed(0).padStart(4) + '%', r.id.padEnd(18), 'floor', r.n, r.flip > 0 ? ' ' : 'm', r.lent ? 'PLANK' : '', `x ${r.x.toFixed(1)}..${r.xs.toFixed(1)} of ${r.b.x0.toFixed(1)}..${r.b.x1.toFixed(1)}`, r.w)
// the jumps themselves in the first ten houses
if (process.argv.includes('ten')) {
  const ten = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions', '65-sequences', '65-loops', '65-functions', '65-types'], sums = []
  for (const id of ten) for (const r of rows.filter(q => q.id === id && q.flip === 1).sort((a, b) => a.n - b.n)) {
    const L = r.L.filter(b => !b.cell.off && b.cell.text !== ' ').flatMap(b => { const h = { x0: b.x, x1: b.x + b.w, y: b.y }; if (!b.ride) return [h]; h.c = { x0: b.x, x1: b.x + b.w, y: b.ride.y }; return [h, h.c] })
    L.push({ ...r.b.to, goal: true }); const s = { ...r.b.from }, best = new Map([[s, 0]]), from = new Map(), q = [s]; let end
    while (q.length) { q.sort((a, b) => best.get(a) - best.get(b)); const at = q.shift(); if (at.goal) { end = at; break }
      for (const n of L) { const up = n.y - at.y, away = Math.max(0, n.x0 - at.x1, at.x0 - n.x1); if (n === at || (at.c !== n && up > highest())) continue; const c = best.get(at) + 0.02 + (at.c === n ? 0 : (away / Math.max(.01, farthest(up))) ** 2); if (c < (best.get(n) ?? 1e9)) { best.set(n, c); from.set(n, at); if (!q.includes(n)) q.push(n) } } }
    const hops = []; for (let k = end; from.has(k); k = from.get(k)) { const a = from.get(k); hops.unshift(a.c === k ? 'ride' : `${(k.y - a.y).toFixed(2)} up ${Math.max(0, k.x0 - a.x1, a.x0 - k.x1).toFixed(1)} over`) }
    console.log(id.padEnd(15), 'floor', r.n, `${(r.v * 100).toFixed(0)}%`.padStart(4), hops.join(', '), ' ', r.w)
  }
}
