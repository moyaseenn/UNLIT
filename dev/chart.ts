import '../src/ui/fonts.css'
import { road } from '../src/content/path'
import type { IslandId } from '../src/content/town'
import { Ink } from '../src/render/ink'
import { loadPaint } from '../src/render/paint/load'
import { Vector3 } from 'three'
import { ChartTable, NAMES } from '../src/world/chart'
import { PLACES } from '../src/world/chart-isles'
import { strips } from './paint-sheet'

// The captain's table by itself. /dev/chart.html?pick=cogwick&row=1&here=saltwick&lit=.4 (part of all houses, or lit=half,all,none) &q=level &hold &dpr=2 &zoom=x,y,k (a part of the picture, k times as big)
const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)
await Promise.all(['16px "Unlit Hand"', '16px "Unlit Sign"', '700 16px "Unlit Voice"'].map(f => document.fonts.load(f, 'Aa0')))
const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(num('q', 5)); ink.sharpen(1); ink.setPaint(await loadPaint(ink.gl, strips, 1))
const here = (q.get('here') ?? 'saltwick') as IslandId, t0 = performance.now(), table = new ChartTable(ink).finish(), built = performance.now() - t0
const all = road.flatMap(r => r.lessons), part = num('lit', 0.35), level = (id: string) => (all.indexOf(id) < all.length * part ? 1 : all.indexOf(id) % 11 === 3 && part > 0 ? 0.4 : 0); table.lit(level); table.put(here)
let id = (q.get('pick') ?? here) as IslandId, row = num('row', 0)
const show = () => { const n = NAMES.find(x => x[0] === id)!, rs = road.filter(r => r.island === id).map(r => ({ name: r.name, lit: r.lessons.filter(h => level(h) >= 1).length, all: r.lessons.length })); table.pick(id, row); table.write({ name: n[1], here: id === here, lit: rs.reduce((s, r) => s + r.lit, 0), all: rs.reduce((s, r) => s + r.all, 0), rows: rs, row }) }; show()
const size = () => ink.resize(innerWidth, innerHeight, num('dpr', Math.min(2, devicePixelRatio))); addEventListener('resize', size); size()
const zoom = q.get('zoom')?.split(',').map(Number); if (zoom) { const c = document.getElementById('view')!; c.style.transformOrigin = `${zoom[0]! * 100}% ${zoom[1]! * 100}%`; c.style.transform = `scale(${zoom[2]})` }
// &near=cogwick&far=9: one island up close
const near = q.get('near') as IslandId | null; if (near) { const at = PLACES[near], t = table as unknown as { frame(): void; stand(at: Vector3, d: number): void; back: number }; t.back = num('far', 8); t.frame = () => t.stand(new Vector3(at.x + num('dx', 0), num('dy', 0.7), at.z + num('dz', 0)), t.back) }
const draw = (dt: number) => table.draw(dt, innerWidth, innerHeight)
Object.assign(window, { ink, table, draw, built, go: (a: IslandId, b = 0) => { id = a; row = b; show() }, info: () => ({ calls: ink.calls, tris: ink.tris, built: Math.round(built) }) })
for (let i = 0; i < 90; i++) draw(0.016); Object.assign(window, { ready: true })
if (!q.has('hold')) { let last = performance.now(); const loop = (now: number) => { draw(Math.min(0.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
