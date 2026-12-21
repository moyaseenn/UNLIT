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

// The world on its own: /dev/world.html?s=80&lit=5:2&want=5:0:HELLO&stage=5:0
const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)
const canvas = document.getElementById('view') as HTMLCanvasElement
await Glyphs.ready(); await loadFronts()
const t0 = performance.now(), world = new World(canvas), island = islands[(q.get('island') ?? 'saltwick') as keyof typeof islands]()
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
const stats = () => ({ calls: world.ink.calls, tris: world.ink.tris, built: Math.round(built), level: world.ink.level })
Object.assign(window, { world, island, keys, stats })
for (let i = 0; i < 40; i++) world.update(1 / 60, keys)
Object.assign(window, { ready: true })
if (!q.has('hold')) {
  const pace = q.has('q') ? null : new Pace(world.ink, devicePixelRatio > 1.4 ? 3 : 5)
  let last = performance.now()
  const loop = (now: number) => { const dt = Math.max(0, now - last) / 1000; last = now; pace?.tick(dt); world.update(Math.min(0.05, dt), keys); if (q.has('grow')) world.buildSome(world.body.x); requestAnimationFrame(loop) }
  requestAnimationFrame(loop)
}
