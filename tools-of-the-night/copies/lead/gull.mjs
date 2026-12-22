// The gull nearest to where we stand, up close, some moments one after the other. node gull.mjs <url> <prefix> <zoom> <count> <ticks between>
import { chromium } from 'playwright'
const [url, out, zoom = '7', count = '6', each = '20'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1000, height: 1000 } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 })
const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(4) } }
if (process.argv[7]) await p.evaluate(process.argv[7])
await go(260)
const found = await p.evaluate(z => {
  const w = window.game.world, all = []; w.scene.traverse(o => { if (o.isMesh || o.isGroup) all.push(o) })
  const seenAll = new Set(), flocks = []; const dig = (v, d) => { if (!v || typeof v !== 'object' || seenAll.has(v) || d > 4 || seenAll.size > 60000) return; seenAll.add(v); if (Array.isArray(v.birds) && v.birds[0] && v.birds[0].at) flocks.push(v); if (v.isObject3D && d > 1) return; for (const k of Array.isArray(v) ? v.keys() : Object.keys(v)) { try { dig(v[k], d + 1) } catch {} } }; dig(w, 0); const list = flocks.flatMap(f => f.birds)
  window.birdsHere = list; const c = w.camera
  const seen = list.map((g, i) => { const v = g.at.clone(); v.y += 0.2; v.project(c); return { i, x: v.x, y: v.y, z: v.z, d: g.at.distanceTo(c.position) } }).filter(v => Math.abs(v.x) < 1.6 && Math.abs(v.y) < 1.2 && v.z < 1).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
  return { birds: list.length, seen: seen.slice(0, 6), keys: Object.keys(w).slice(0, 80).join(' ') }
}, Number(zoom))
console.log(JSON.stringify(found).slice(0, 1200))
if (found.seen.length) for (let i = 0; i < Number(count); i++) {
  await p.evaluate(([k, z]) => { const c = window.game.world.camera, g = window.birdsHere[k], W = 1000 * z, v = g.at.clone(); c.clearViewOffset(); c.updateMatrixWorld(); v.y += 0.18; v.project(c); c.setViewOffset(W, W, (v.x + 1) / 2 * W - 500, (1 - v.y) / 2 * W - 500, 1000, 1000) }, [found.seen[0].i, Number(zoom)])
  await go(Number(each)); await p.screenshot({ path: `${out}-${i}.png` })
}
await b.close()
