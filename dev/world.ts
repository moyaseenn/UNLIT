import '../src/ui/fonts.css'
import { Glyphs } from '../src/render/glyphs'
import { Pace } from '../src/render/pace'
import { shapeOf } from '../src/world/shape'
import type { Climb } from '../src/world/lot'
import { World } from '../src/world/world'
import { loadFronts } from '../src/world/fronts'
import { islands } from '../src/world/islands'
import { places as cast } from '../src/content/town/all'
import type { Pose } from '../src/world/people'
import { useStrip, yawAt } from '../src/world/strip'

// The world on its own: /dev/world.html?s=80&lit=5:2&want=5:0:HELLO&stage=5:0   painted: &paint (or &paint=half, a quarter of the memory)
let paintMs = 0
const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)
const canvas = document.getElementById('view') as HTMLCanvasElement
await Glyphs.ready(); await loadFronts()
const t0 = performance.now(), world = new World(canvas), island = islands[(q.get('island') ?? 'saltwick') as keyof typeof islands]()
if (q.has('paint')) { const t = performance.now(); await world.usePaint((await import('./paint-sheet')).strips, q.get('paint') === 'half', '/assets/paint/sky.webp'); world.ink.gl.getContext().finish(); paintMs = performance.now() - t }
world.open(island)
const first = island.lots.findIndex(l => l.kind === 'house')
const at = (w: string) => (/^h/.test(w) ? island.lots.map((l, i) => [l, i] as const).filter(([l]) => l.kind === 'house')[Number(w.slice(1))]![1] : isNaN(Number(w)) ? island.lots.findIndex(l => l.id === w) : Number(w))
const home = q.has('at') ? at(q.get('at')!) : first
world.put(q.has('s') ? num('s', 0) : island.strip.lots[home]!.s + num('ds', 0))
const near = num('near', 4)
for (let i = home - near; i <= home + near; i++) world.raiseLot(i)
const built = performance.now() - t0
const size = () => { world.ink.resize(innerWidth, innerHeight, Math.min(2, devicePixelRatio)); world.camera.aspect = innerWidth / innerHeight; world.frame = { x0: innerWidth * 0.03, x1: innerWidth * 0.415, y0: innerHeight * 0.07, y1: innerHeight * 0.93, w: innerWidth, h: innerHeight } }
addEventListener('resize', size); world.ink.setLevel(num('q', devicePixelRatio > 1.4 ? 3 : 5)); size()
for (const w of (q.get('lit') ?? '').split(',').filter(Boolean)) { if (w === 'all') island.lots.forEach((_, i) => world.light(i, 5, false)); else { const [i, n] = w.split(':'); world.light(at(i!), Number(n ?? 5), false) } }
const set = (key: string, f: (i: number, c: Climb, text: string) => void) => { for (const w of (q.get(key) ?? '').split('~').filter(Boolean)) { const [i, c, ...rest] = w.split(':'); f(at(i!), Number(c) as Climb, rest.join(':').replace(/\\n/g, '\n')) } }
set('want', (i, c, t) => world.answer(i, c).want(shapeOf(/^=/.test(t) ? JSON.parse(t.slice(1)) : t, !/^=/.test(t))))
set('got', (i, c, t) => world.answer(i, c).got(shapeOf(/^=/.test(t) ? JSON.parse(t.slice(1)) : t, !/^=/.test(t))))
set('solid', (i, c, t) => { const a = world.answer(i, c); a.want(shapeOf(/^=/.test(t) ? JSON.parse(t.slice(1)) : t, !/^=/.test(t))); a.keep(shapeOf(/^=/.test(t) ? JSON.parse(t.slice(1)) : t, !/^=/.test(t))) })
world.settle()
if (q.has('stage')) { const [i, c] = q.get('stage')!.split(':'); world.go({ k: 'stage', lot: at(i!), climb: Number(c) as Climb }, 0.001) }
// a row of people: &cast=65-strings:talk,65-names:wave   or &cast=6-18 for a slice of the town
if (q.has('cast')) {
  const poses: Pose[] = ['idle', 'talk', 'wave', 'think', 'cheer', 'lean', 'point', 'work', 'cold', 'dance', 'startle', 'beckon'], s0 = world.body.x + num('cs', -5), all = [...cast.values()], c = q.get('cast')!
  const list = /^\d+-\d+$/.test(c) ? all.slice(Number(c.split('-')[0]), Number(c.split('-')[1])).map((p, i) => [p, poses[i % poses.length]!] as const) : c.split(',').map(w => [cast.get(w.split(':')[0]!)!, w.split(':')[1] as Pose] as const)
  useStrip(island.strip)
  list.forEach(([p, pose], i) => { const s = s0 + i * num('gap', 1.15), l = island.strip.lotAt(s), f = world.person(p.owner.look, i * 7 + 3); f.at.set(...world.out(l, s - l.s, 0, 2.2)); f.yaw = yawAt(s) + num('yaw', 0.35) * (i % 2 ? -1 : 1); f.zone = l.i; f.pose = pose; if (pose === 'talk') f.voice = 0.7; if (pose === 'walk') f.pace = 1.3 })
}
const keys = { left: false, right: false, up: false, down: false, jump: false }
const map: Record<string, keyof typeof keys> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Space: 'jump', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' }
addEventListener('keydown', e => { const k = map[e.code]; if (k) { keys[k] = true; e.preventDefault() } })
addEventListener('keyup', e => { const k = map[e.code]; if (k) keys[k] = false })
const mem = () => { const k = world.places.reduce((n, p) => n + (p?.parts ?? []).reduce((m, q) => m + Object.values(q.geometry.attributes).reduce((a, b) => a + (b.array as Uint8Array).byteLength, 0) + q.geometry.index!.array.byteLength, 0), 0); return Math.round(k / 1e4) / 100 }
const stats = () => ({ calls: world.ink.calls, tris: world.ink.tris, built: Math.round(built), paintMs: Math.round(paintMs), level: world.ink.level, lots: world.places.filter(Boolean).length, all: world.places.reduce((n, p) => n + (p?.parts ?? []).reduce((m, q) => m + q.geometry.index!.count / 3, 0), 0), meshMB: mem() })
/** One walk of n pictures, how long the graphics chip needs for each by its own clock, and how long the program (our code) needs. */
const clock = async (n = 20) => {
  const gl = world.ink.gl.getContext() as WebGL2RenderingContext, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number } | null, chip: number[] = [], code: number[] = [], px = new Uint8Array(4); keys.right = true
  for (let i = 0; i < n; i++) {
    const query = ext ? gl.createQuery() : null; if (ext) gl.beginQuery(ext.TIME_ELAPSED_EXT, query!); const t = performance.now(); world.update(1 / 60, keys); code.push(performance.now() - t)
    if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (!query) { chip.push(performance.now() - t); continue }
    while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) await new Promise(r => setTimeout(r, 0)); chip.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(query)
  }
  keys.right = false; return { chip, code }
}
Object.assign(window, { world, island, keys, stats, clock })
for (let i = 0; i < 40; i++) world.update(1 / 60, keys)
Object.assign(window, { ready: true })
if (!q.has('hold')) {
  const pace = q.has('q') ? null : new Pace(world.ink, devicePixelRatio > 1.4 ? 3 : 5)
  let last = performance.now()
  const loop = (now: number) => { const dt = Math.max(0, now - last) / 1000; last = now; pace?.tick(dt); world.update(Math.min(0.05, dt), keys); if (q.has('grow')) world.buildSome(world.body.x); requestAnimationFrame(loop) }
  requestAnimationFrame(loop)
}
