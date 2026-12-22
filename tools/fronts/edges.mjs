/**
 * Whatever looks like something you can stand on has to hold. This walks over every house of an island, fully
 * lit, finds every edge that sticks out of a front like a ledge, and drops our girl on it. She has to land.
 *
 *   node tools/fronts/edges.mjs [saltwick] [--url http://127.0.0.1:4176] [--at 65-strings,65-names] [--all] [--every]
 *
 * An edge looks like a ledge when it is level (less than 15 degrees), at least 1.1 m long and 12 cm thick,
 * sticks out by 10 cm or more, and has room for a person above it. A rail or a wire is no ledge, and neither is
 * a shelf she would only drop off by less than 80 cm. It also names ledges that hold although nothing is there to see.
 * --all tells about the edges that are fine, too, --every looks at gates, squares and the pier as well.
 * It ends with 0 when every edge holds, else with 1.
 */
import { chromium } from 'playwright'

const argv = process.argv.slice(2), opt = (n, or) => { const i = argv.indexOf(`--${n}`); return i < 0 ? or : argv[i + 1] }
const island = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'saltwick', url = opt('url', 'http://127.0.0.1:4176').replace(/\/$/, ''), only = opt('at', ''), all = argv.includes('--all')
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 320, height: 200 } })
page.setDefaultTimeout(300000); page.setDefaultNavigationTimeout(300000) // a Mac with twelve helpers on it is slow, not broken
page.on('pageerror', e => console.log('page error:', e.message))
await page.goto(`${url}/dev/world.html?paint=half&island=${island}&near=0&hold&q=1`)
await page.waitForFunction(() => window.ready, null, { timeout: 240000 })

const look = async i => page.evaluate(async i => {
  const { build } = await import('/src/world/island.ts'), { FACADE } = await import('/src/world/strip.ts'), { Body, topAt } = await import('/src/move/body.ts')
  const w = window.world, isle = w.island, l = w.lot(i), q = isle.lots[i], CELL = 0.04, X0 = -5.6, Y0 = 0.6, COLS = 340, ROWS = 460 // the house and the gap to its right
  w.raiseLot(i); w.light(i, 5, false)
  const z = new Float32Array(COLS * ROWS).fill(-9)
  for (const sink of [build(isle, i, true).paint]) {
    const n = sink.count, P = new Float32Array(n * 3)
    for (let v = 0; v < n; v++) { const dx = sink.p[v * 3] - l.x, dz = sink.p[v * 3 + 2] - l.z; P[v * 3] = (dx * l.tx + dz * l.tz - X0) / CELL; P[v * 3 + 1] = (sink.p[v * 3 + 1] - l.y - Y0) / CELL; P[v * 3 + 2] = FACADE - (dx * l.tz - dz * l.tx) }
    for (let t = 0; t < sink.i.length; t += 3) {
      const [a, b, c] = [sink.i[t] * 3, sink.i[t + 1] * 3, sink.i[t + 2] * 3], ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[c], cy = P[c + 1], D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
      if (Math.abs(D) < 1e-6 || Math.max(P[a + 2], P[b + 2], P[c + 2]) > 2.2) continue
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(COLS - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(ROWS - 1, Math.floor(Math.max(ay, by, cy) - 0.5))
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const u = ((by - cy) * (x + 0.5 - cx) + (cx - bx) * (y + 0.5 - cy)) / D, v = ((cy - ay) * (x + 0.5 - cx) + (ax - cx) * (y + 0.5 - cy)) / D
        if (u < 0 || v < 0 || u + v > 1) continue
        const h = u * P[a + 2] + v * P[b + 2] + (1 - u - v) * P[c + 2]; if (h > z[y * COLS + x]) z[y * COLS + x] = h
      }
    }
  }
  // An edge: over 20 cm the front comes forward by 10 cm or more. The highest step wins, its neighbours are the same edge
  const at = (x, y) => (y >= ROWS ? -9 : z[y * COLS + x]), step = (x, y) => at(x, y - 3) - Math.max(at(x, y + 2), -0.6), edge = new Uint8Array(COLS * ROWS)
  for (let x = 0; x < COLS; x++) for (let y = 3; y < ROWS - 2; y++) {
    const s = step(x, y); if (s < 0.1 || at(x, y - 3) < -0.45) continue
    let best = true; for (let d = -4; d <= 4 && best; d++) if (d && y + d >= 3 && y + d < ROWS - 2) { const o = step(x, y + d); if (o > s + 1e-4 || (Math.abs(o - s) <= 1e-4 && d > 0)) best = false }
    if (best) edge[y * COLS + x] = 1
  }
  // follow each edge from left to right as long as it stays level
  const runs = [], seen = new Uint8Array(COLS * ROWS)
  for (let x = 0; x < COLS; x++) for (let y = 3; y < ROWS - 2; y++) {
    if (!edge[y * COLS + x] || seen[y * COLS + x]) continue
    const path = [[x, y]]; let cx = x, cy = y, miss = 0; seen[y * COLS + x] = 1
    while (cx + 1 < COLS && miss < 4) {
      cx++; let hit = 0; for (const d of [0, 1, -1, 2, -2]) if (edge[(cy + d) * COLS + cx]) { cy += d; hit = 1; break }
      if (!hit) { miss++; continue }
      miss = 0; seen[cy * COLS + cx] = 1; path.push([cx, cy])
    }
    // cut it where it climbs more than 15 degrees
    let part = []
    const done = () => { if (part.length && (part[part.length - 1][0] - part[0][0] + 1) * CELL >= 1.1) runs.push(part); part = [] }
    path.forEach((q, n) => { const o = path[Math.min(path.length - 1, n + 6)], u = path[Math.max(0, n - 6)]; if (o[0] > u[0] && Math.abs(o[1] - u[1]) / (o[0] - u[0]) > 0.27) done(); else part.push(q) })
    done()
  }
  const flip = q.flip || 1, name = q.name || q.id || q.kind, list = [], sorted = a => [...a].sort((m, n) => m - n)
  for (const r of runs) {
    // room for a person above it: nothing further out than the edge itself for 1.2 m
    const room = r.filter(([x, y]) => { const e = at(x, y - 3); for (let h = 4; h < 30; h++) if (at(x, y + h) > e + 0.02) return false; return true })
    if (room.length < r.length * 0.7) continue
    const y = sorted(r.map(q => q[1]))[r.length >> 1] * CELL + Y0, a = r[0][0] * CELL + X0, b = r[r.length - 1][0] * CELL + X0 + CELL, out = sorted(r.map(([x, y]) => step(x, y)))[r.length >> 1], front = sorted(r.map(([x, y]) => at(x, y - 3)))[r.length >> 1]
    const thick = sorted(r.map(([x, y]) => { const e = at(x, y - 3); let h = 3; while (h < 12 && y - h >= 0 && at(x, y - h) > e - 0.12) h++; return h }))[r.length >> 1]
    if (y < 1 || thick < 5) continue
    // drop her on it, every quarter of a metre
    const falls = []
    for (let x = a + 0.12; x <= b - 0.11; x += 0.25) {
      const body = new Body(); body.put(l.s + x, l.y + y + 0.45); body.safe = { x: l.s + x, y: l.y - 90 }
      let land = null; for (let t = 0; t < 90 && land === null; t++) { body.move(1 / 60, { left: false, right: false, up: false, down: false, jump: false }, w.ground); if (body.on) land = body.y; if (body.y < l.y - 3) break }
      const down = y - (land === null ? 0 : land - l.y); if (down > 0.8) falls.push([x, down])
    }
    list.push({ y, a, b, out, front, n: Math.floor((b - a - 0.23) / 0.25) + 1, falls })
  }
  // and the other way round: what holds has to be there to see
  const ghosts = [], shown = (x, y) => { const c = Math.round((x - X0) / CELL), r = Math.round((y - Y0) / CELL); if (c < 0 || c >= COLS) return true; for (let d = -6; d <= 6; d++) if (r + d >= 3 && r + d < ROWS - 2 && at(c, r + d - 3) - at(c, r + d + 2) > 0.08) return true; return false }
  for (const g of w.ground.ledges(l.s, 1)) {
    if (g.stone || !g.lit || Number(/^\D+(\d+)/.exec(g.id)?.[1]) !== i || g.id.startsWith('lift')) continue // only what this place itself holds up
    let no = 0, n = 0; for (let x = g.x0 + 0.1; x < g.x1; x += 0.1) { n++; if (topAt(g, x) - l.y > 0.8 && !shown(x - l.s, topAt(g, x) - l.y)) no++ }
    if (no > n * 0.3) ghosts.push({ id: g.id, a: g.x0 - l.s, b: g.x1 - l.s, y: g.y - l.y })
  }
  return { id: q.id, name, kind: q.kind, flip, list, ghosts }
}, i)

const lots = await page.evaluate(() => window.world.island.lots.map((l, i) => [i, l.id, l.kind])), f = n => n.toFixed(2)
let bad = 0, houses = 0, edges = 0
for (const [i, id, kind] of lots) {
  if ((kind !== 'house' && !argv.includes('--every')) || (only && !only.split(',').includes(id))) continue
  const r = await look(i); houses++; edges += r.list.length
  const lines = []
  for (const e of r.list) if (e.falls.length || all) lines.push(`   ${e.falls.length ? 'FALLS' : 'holds'}  y ${f(e.y)}  x ${f(e.a)} to ${f(e.b)}${r.flip < 0 ? ' (mirrored)' : ''}, ${f(e.out)} m out, front at z ${f(e.front)}${e.falls.length ? `: ${e.falls.length} of ${e.n} drops go through, ${f(Math.max(...e.falls.map(q => q[1])))} m down, at x ${e.falls.slice(0, 9).map(q => q[0].toFixed(1)).join(' ')}${e.falls.length > 9 ? ' …' : ''}` : ''}`)
  for (const g of r.ghosts) lines.push(`   GHOST  y ${f(g.y)}  x ${f(g.a)} to ${f(g.b)}: it holds, but nothing is there to see (${g.id})`)
  bad += r.list.filter(e => e.falls.length).length + r.ghosts.length
  if (lines.length) console.log(`${id} ${r.name}\n${lines.join('\n')}`)
}
console.log(`${houses} places, ${edges} edges that look like ledges, ${bad ? bad + ' of them wrong' : 'all of them hold'}`)
await b.close(); process.exit(bad ? 1 : 0)
