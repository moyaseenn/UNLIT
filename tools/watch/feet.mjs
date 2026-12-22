// Does she stand on something you can see? Everything that holds her is gone over from end to end, a step at a time, and under her boots there has to be a drawn top: at her height
// and just as deep in the picture as she is. The second player's place, a step deeper, is looked at too. Then she runs along the street with real keys, there and back, once on the
// ground and once jumping all the way, and it's checked again in every single picture.
//   node tools/watch/feet.mjs <UNLIT.html or address> [--from pier-1] [--to 65-types] [--all] [--say]
// --all: the whole island instead of the first two streets. --say: every place that's fine as well. It ends with 1 if she stands in the air somewhere.
import { resolve } from 'node:path'
import { chromium } from 'playwright'
const [where = 'dist/UNLIT.html', ...rest] = process.argv.slice(2), flag = (name, or) => { const i = rest.indexOf('--' + name); return i < 0 ? or : rest[i + 1] }
const page0 = /^https?:/.test(where) ? where : `file://${resolve(where)}`, errors = []
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await browser.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', e => errors.push(e.message.slice(0, 200))); p.setDefaultTimeout(400_000)
await p.goto(`${page0}?at=65-types&film`, { waitUntil: 'commit', timeout: 240_000 }); await p.waitForFunction(() => window.tick && window.game?.world?.island, null, { polling: 200 }); await p.waitForTimeout(1500)

const lots = await p.evaluate(() => window.game.world.island.lots.map((l, i) => ({ i, id: l.id, kind: l.kind, fill: l.fill })))
const first = flag('from', '') ? lots.findIndex(l => l.id === flag('from', '')) : 0, last = rest.includes('--all') ? lots.length - 1 : lots.findIndex(l => l.id === flag('to', '65-types'))
for (let i = first; i <= Math.min(lots.length - 1, last + 1); i++) await p.evaluate(i => { const w = window.game.world; w.every = 1e9; w.raiseLot(i); if (w.island.lots[i].kind === 'house') w.light(i, 5, false) }, i) // one at a time, so the page can breathe
await p.evaluate(() => { for (let i = 0; i < 90; i++) window.tick(1 / 60) })

await p.evaluate(() => {
  const w = window.game.world, CELL = 0.4, key = (a, b) => a * 73856093 + b, sets = new Map()
  // every triangle that looks up, sorted by where on the ground it lies. A thing that moves (a lift, a gangway) keeps its own and says where it is when it's asked
  const sort = mesh => {
    const g = mesh.geometry; if (sets.has(g)) return sets.get(g)
    const P = g.attributes.position, at = g.index, cells = new Map(), tri = []; let n = 0
    for (let t = 0, end = at ? at.count : P.count; t + 2 < end; t += 3) {
      const [a, b, c] = [0, 1, 2].map(k => (at ? at.getX(t + k) : t + k)), ax = P.getX(a), az = P.getZ(a), bx = P.getX(b), bz = P.getZ(b), cx = P.getX(c), cz = P.getZ(c), ay = P.getY(a), by = P.getY(b), cy = P.getY(c)
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.hypot(nx, ny, nz)
      if (L < 1e-9 || Math.abs(ny) / L < 0.55) continue // steeper than about 55 degrees: nobody stands on that
      tri.push(ax, ay, az, bx, by, bz, cx, cy, cz)
      for (let i = Math.floor(Math.min(ax, bx, cx) / CELL); i <= Math.floor(Math.max(ax, bx, cx) / CELL); i++) for (let j = Math.floor(Math.min(az, bz, cz) / CELL); j <= Math.floor(Math.max(az, bz, cz) / CELL); j++) { const k = key(i, j); let q = cells.get(k); if (!q) cells.set(k, (q = [])); q.push(n) }
      n++
    }
    const s = { cells, tri: new Float32Array(tri), n }; sets.set(g, s); return s
  }
  const skip = new Set([w.kid.group, w.glim?.group, w.sky?.group, w.sea, w.spot, w.lampHalo, w.moths?.mesh, w.crumbs?.mesh, w.raid?.mesh, w.comets?.group].filter(Boolean)), flat = new Set([w.paint?.marks, w.paint?.words, w.paint?.veil, w.ink?.halo].filter(Boolean))
  let meshes = []
  const gather = () => { meshes = []; w.scene.updateMatrixWorld(true); const far = new Set(w.places.filter(Boolean).map(q => q.group)); /* what's far away is only switched off for now */ const go = o => { if ((!o.visible && !far.has(o)) || skip.has(o)) return; if (o.isMesh && o.geometry?.attributes?.position && !o.isInstancedMesh && !flat.has(o.material) && !o.geometry.attributes.aH && !o.geometry.attributes.aBone) meshes.push(o); for (const c of o.children) go(c) }; go(w.scene) }
  gather()
  const inv = new Map(), back = m => { const e = m.matrixWorld.elements; let q = inv.get(m); if (!q || q.e.some((v, i) => v !== e[i])) { q = { e: [...e], m: m.matrixWorld.clone().invert() }; inv.set(m, q) } return q.m.elements }
  /** how high everything drawn is at this spot of the ground, near a height */
  const tops = (x, y, z, near = 0.5) => {
    const out = []
    for (const m of meshes) {
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const e = back(m), X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14], b = g.boundingBox
      if (X < b.min.x || X > b.max.x || Z < b.min.z || Z > b.max.z || Y < b.min.y - near || Y > b.max.y + near) continue
      const s = sort(m), list = s.cells.get(key(Math.floor(X / CELL), Math.floor(Z / CELL))); if (!list) continue
      for (const n of list) {
        const T = s.tri, o = n * 9, ax = T[o], az = T[o + 2], bx = T[o + 3], bz = T[o + 5], cx = T[o + 6], cz = T[o + 8], D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue
        const u = ((bz - cz) * (X - cx) + (cx - bx) * (Z - cz)) / D, v = ((cz - az) * (X - cx) + (ax - cx) * (Z - cz)) / D; if (u < -0.01 || v < -0.01 || u + v > 1.01) continue
        const h = u * T[o + 1] + v * T[o + 4] + (1 - u - v) * T[o + 7] - Y; if (Math.abs(h) < near) out.push(h)
      }
    }
    return out
  }
  const strip = w.island.strip, spot = (s, r) => { const f = strip.frame(s); return [f.x + f.tz * r, f.z - f.tx * r] }, OK = 0.09
  // her boots stand 16 cm to the left and to the right of her middle. One of them on something is standing
  const holds = (s, y, r, stone) => { for (const [d, e] of [[0, 0], [-0.16, 0], [0.16, 0], [0, 0.08], [0, -0.08]]) { const [x, z] = spot(s + d, r + e); if (tops(x, y, z, stone ? 0.2 : OK).length) return true } return false }
  /** and if there's nothing: where is what she should stand on? */
  const where = (s, y, r) => { let best = null; for (let q = -2.6; q <= 5.4; q += 0.1) { const [x, z] = spot(s, q); for (const h of tops(x, y, z, 0.12)) if (!best || Math.abs(q - r) < Math.abs(best.r - r)) best = { r: q, h } } return best ? Math.round((best.r - r) * 10) / 10 : null }
  window.feet = { gather, holds, where, tops, spot }
})

// ---------------------------------------------------------------- everything that holds, from end to end
const found = await p.evaluate(({ first, last }) => {
  const w = window.game.world, F = window.feet, strip = w.island.strip, out = [], TOES = 0.12 /* so far beyond an edge she may rest (move/body.ts) */, topAt = (l, x) => (l.y1 === undefined ? l.y : l.y + (l.y1 - l.y) * Math.max(0, Math.min(1, (x - l.x0) / (l.x1 - l.x0))))
  let looked = 0; const seen = new Set()
  for (let i = first; i <= last; i++) for (const l of w.ground.ledges(w.lot(i).s, 1)) {
    if (seen.has(l) || (!l.lit && !l.stone) || l.bounce) continue; seen.add(l) // (cloth throws her up again, nobody rests on it)
    const from = l.stone ? l.x0 : l.x0 - TOES, to = l.stone ? l.x1 : l.x1 + TOES, bad = { one: [], two: [] }; let far = null
    for (let s = from; s <= to + 1e-6; s += 0.1) {
      const y = topAt(l, s), lane = w.between(s, y, l.clear) || l.stone ? 0.9 : l.r ?? 1.6; looked++
      for (const [who, r] of [['one', lane], ['two', l.stone ? 1.2 : (l.r ?? 1.6) + (l.beside ?? 0.3)]]) if (!F.holds(s, y, r, l.stone)) { bad[who].push(s); if (who === 'one' && far === null) far = F.where(s, y, r) ?? undefined }
    }
    const mid = strip.lotAt((l.x0 + l.x1) / 2).i, L = w.lot(mid), runs = list => { const r = []; for (const s of list) { const q = r[r.length - 1]; if (q && s - q[1] < 0.15) q[1] = s; else r.push([s, s]) } return r.map(([a, b]) => [Math.round((a - L.s) * 10) / 10, Math.round((b - L.s) * 10) / 10]) }
    out.push({ lot: w.island.lots[mid].id, id: l.id, y: Math.round((l.y - L.y) * 100) / 100, stone: !!l.stone, from: Math.round((l.x0 - L.s) * 10) / 10, to: Math.round((l.x1 - L.s) * 10) / 10, one: runs(bad.one), two: runs(bad.two), far })
  }
  return { out, looked }
}, { first, last })
const says = r => r.map(([a, b]) => (a === b ? `${a}` : `${a} to ${b}`)).join(', '), air = found.out.filter(q => q.one.length || q.two.length)
console.log(`${found.out.length} things hold her between ${lots[first].id} and ${lots[last].id}, looked at every 10 cm: ${found.looked} steps. In the air: ${air.length}`)
for (const q of rest.includes('--say') ? found.out : air) console.log(`  ${q.lot.padEnd(14)} ${q.id.padEnd(9)} ${String(q.y).padStart(5)} m up, holds from ${q.from} to ${q.to}${q.one.length ? ` | she stands in the air at ${says(q.one)}${q.far === null || q.far === undefined ? ', nothing drawn at that height' : q.far ? `, it's drawn ${Math.abs(q.far)} m further ${q.far > 0 ? 'back' : 'in front'}` : ''}` : ''}${q.two.length ? ` | the second one at ${says(q.two)}` : ''}`)

// ---------------------------------------------------------------- and the street with real keys
const walks = []
for (const [name, jumps] of [['on the ground', false], ['jumping all the way', true]]) for (const dir of ['ArrowRight', 'ArrowLeft']) {
  const a = await p.evaluate(({ first, last, dir }) => { const w = window.game.world, l = w.lot(first), n = w.lot(last); w.put(dir === 'ArrowRight' ? Math.max(l.s0 + 1, w.ground.min + 0.5) : n.s1 - 1); for (let i = 0; i < 30; i++) window.tick(1 / 60); return { x: w.body.x, end: dir === 'ArrowRight' ? n.s1 - 1 : l.s0 + 2 } }, { first, last, dir })
  let done = false, bad = [], stood = 0, was = a.x, stuck = 0
  while (!done && stuck < 4) {
    const r = await p.evaluate(async ({ dir, jumps, end }) => {
      const w = window.game.world, F = window.feet, fire = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c, key: c, bubbles: true })), out = []; let stood = 0; F.gather(); fire('keydown', dir)
      for (let i = 0; i < 240; i++) {
        if (jumps && i % 48 === 0) fire('keydown', 'Space'); if (jumps && i % 48 === 26) fire('keyup', 'Space')
        window.tick(1 / 60); F.t = (F.t ?? 0) + 1; const b = w.body; if (b.on && !b.rope && !b.line) { stood++; const s = b.drawn(), k = w.kid.group.position; if (Math.abs(s.y - b.y) < 0.05) { const lane = w.lane; if (!F.holds(s.x, s.y, lane, b.on.stone)) out.push({ t: F.t, s: s.x, y: s.y, lane, on: b.on.id, z: k.y }) } }
        if (dir === 'ArrowRight' ? b.x > end : b.x < end) return { done: true, out, stood, x: b.x }
      }
      return { done: false, out, stood, x: w.body.x }
    }, { dir, jumps, end: a.end })
    stood += r.stood; bad.push(...r.out); done = r.done; stuck = Math.abs(r.x - was) < 0.5 ? stuck + 1 : 0; was = r.x
  }
  await p.evaluate(dir => { for (const c of [dir, 'Space']) dispatchEvent(new KeyboardEvent('keyup', { code: c, key: c, bubbles: true })); for (let i = 0; i < 60; i++) window.tick(1 / 60) }, dir)
  { const rows = []; for (const q of bad) { const r = rows[rows.length - 1]; if (r && q.t === r[r.length - 1].t + 1) r.push(q); else rows.push([q]) } bad = rows.filter(r => r.length > 3).flat() } // (up to three pictures, a twentieth of a second, are the step itself: on to an edge, or over it)
  const at = new Map(); for (const q of bad) { const o = at.get(q.on) ?? { n: 0, a: 1e9, b: -1e9 }; o.n++; o.a = Math.min(o.a, q.s); o.b = Math.max(o.b, q.s); at.set(q.on, o) }
  walks.push(bad.length); console.log(`${dir === 'ArrowRight' ? 'there' : 'back'}, ${name}: ${stood} pictures with her feet on something${stuck && !done ? `, STUCK at ${was.toFixed(1)}` : ''}, in the air in ${bad.length}${at.size ? `: ${[...at].map(([id, o]) => `${id} (${o.n}, ${o.a.toFixed(1)} to ${o.b.toFixed(1)})`).join(', ')}` : ''}`)
}
if (errors.length) console.log(`errors: ${[...new Set(errors)].join(' | ')}`)
await browser.close(); process.exit(air.length || walks.some(Boolean) ? 1 : 0)
