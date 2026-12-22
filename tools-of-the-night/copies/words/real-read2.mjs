// What the pictures of real.mjs say: does a paper move against its mouth, does it cover her head, do the same words open twice?
import { readFileSync, existsSync } from 'node:fs'
const dir = process.argv[2]
for (const name of ['street', 'nura', 'code', 'both']) {
  const f = `${dir}/${name}.json`; if (!existsSync(f)) continue
  const log = JSON.parse(readFileSync(f, 'utf8')), times = log.map((l, i) => (i ? l.t - log[i - 1].t : 0)).slice(1).sort((a, b) => a - b)
  console.log(`\n== ${name}: ${log.length} pictures, half of them within ${times[times.length >> 1]} ms, the worst ${times.at(-1)} ms`)
  const seen = []; let now = null
  for (const l of log) {
    const q = l.q; if (!q) { if (now) { now.end = l.t; now = null } continue }
    if (!now || now.s !== q.s || (q.up && now.shut)) { if (now) now.end = l.t; now = { s: q.s, v: q.v, from: l.t, list: [], shut: false }; seen.push(now) }
    if (!q.up) now.shut = true; now.list.push({ t: l.t, ...q, her: l.her, glim: l.glim, hint: l.hint }); now.end = l.t
  }
  for (const [i, n] of seen.entries()) {
    const open = n.list.filter(q => q.open), a = open[0], twice = seen.slice(0, i).some(o => o.s === n.s) ? '  SAME WORDS AGAIN' : ''
    let jump = 0, at = 0, page = 0, over = 0, far = 0, hint = 0
    for (const [k, q] of open.entries()) {
      const p = open[k - 1], rx = q.x0 - q.tx, ry = q.y0 - q.ty; if (p) { const d = Math.hypot(rx - (p.x0 - p.tx), ry - (p.y0 - p.ty)); if (d > jump) { jump = d; at = q.t } page = Math.max(page, Math.hypot(q.x0 - p.x0, q.y0 - p.y0)) }
      if (n.v !== 'glim' && q.her[0] > q.x0 - 12 && q.her[0] < q.x1 + 12 && q.her[1] > q.y0 - 12 && q.her[1] < q.y1 + 12) over++
      const h = q.hint; if (h && h[0] < q.x1 && h[2] > q.x0 && h[1] < q.y1 && h[3] > q.y0) hint++
      far = Math.max(far, Math.hypot(q.tx - Math.max(q.x0, Math.min(q.x1, q.tx)), q.ty - Math.max(q.y0, Math.min(q.y1, q.ty))))
    }
    const z = open.at(-1), moved = a && z ? Math.round(Math.hypot(z.x0 - z.tx - (a.x0 - a.tx), z.y0 - z.ty - (a.y0 - a.ty))) : 0
    console.log(`${String(n.from).padStart(6)}–${String(n.end).padEnd(6)} ${n.v.padEnd(6)} ${JSON.stringify(n.s.slice(0, 58)).padEnd(62)} open ${a ? `${((z.t - a.t) / 1000).toFixed(1)} s` : 'never'}, side ${[...new Set(n.list.map(q => q.side))].join('>')}, against the mouth: ${moved} dots in all, ${Math.round(jump)} in one picture${jump > 12 ? ` (at ${at})` : ''}, tail up to ${Math.round(far)}${over ? `, OVER HER HEAD in ${over} pictures` : ''}${hint ? `, KEY BOARD on it in ${hint}` : ''}${twice}`)
  }
  if (name === 'code') { let old = null, gone = 0; for (const l of log) { const q = l.q; if (q && q.v === 'glim') { if (old && q.s !== old.s && old.v === 'glim') console.log(`  "${old.s.slice(0, 40)}" → "${q.s.slice(0, 40)}": nothing for ${gone ? l.t - gone : 0} ms, keys then: ${l.keys.slice(0, 70)}`); old = q; gone = 0 } else if (!gone) gone = l.t }
    let keys = ''; for (const l of log) if (l.keys !== keys) { keys = l.keys; console.log(`  ${l.t} keys: ${keys.slice(0, 90)} | ${l.q ? `${l.q.open ? 'open' : 'half'} "${l.q.s.slice(0, 40)}"` : 'nothing hangs there'}`) }
  }
  if (name === 'code') { let was = ''; for (const l of log) if (l.glim) { const k = `${l.glim[0] >> 3},${l.glim[1] >> 3},${l.glim[2]}`; if (k !== was) { was = k; } } }
}
