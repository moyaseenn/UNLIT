import '../src/ui/fonts.css'
import { check } from '../tools/fronts/contract'
import { Glyphs } from '../src/render/glyphs'
import { stretchOf } from '../src/content/path'
import { nameOf } from '../src/content/town/all'
import { shapeOf } from '../src/world/shape'
import { frontOf, loadFronts } from '../src/world/fronts'
import { islands } from '../src/world/islands'
import type { Climb } from '../src/world/lot'
import { useStrip, yawAt } from '../src/world/strip'
import { World } from '../src/world/world'
import { Vector3 } from 'three'

// One building between two stand-ins: /dev/front.html?id=65-strings   (tools/fronts/look.mjs drives it)
const id = new URLSearchParams(location.search).get('id')!
const canvas = document.getElementById('view') as HTMLCanvasElement
await Glyphs.ready()
const broken = await loadFronts([id])
const island = islands[stretchOf(id).island](), i = island.lots.findIndex(l => l.id === id), l = island.strip.lots[i]!
useStrip(island.strip)
let report: unknown
try { report = { ...check(frontOf(id), nameOf(id), l), flip: island.lots[i]!.flip, broken } } catch (e) { report = { wrong: [`drawing it fails: ${(e as Error).stack}`], broken } }
const world = new World(canvas); world.open(island)
for (const j of [i - 1, i, i + 1]) world.raiseLot(j)
const size = () => { world.ink.resize(innerWidth, innerHeight, 1); world.camera.aspect = innerWidth / innerHeight; world.frame = { x0: innerWidth * 0.03, x1: innerWidth * 0.415, y0: innerHeight * 0.07, y1: innerHeight * 0.93, w: innerWidth, h: innerHeight } }
world.ink.setLevel(5); size()
const keys = { left: false, right: false, up: false, down: false, jump: false }
const step = (n: number) => { for (let q = 0; q < n; q++) world.update(1 / 60, keys) }
const SAMPLES = ['HELLO', '=[3,7,2,9]', '=true', 'NORTH\nSTAR']
const say = (t: string) => shapeOf(t[0] === '=' ? JSON.parse(t.slice(1)) : t, t[0] !== '=')
const level = (n: number, around = 0) => { for (const j of [i - 1, i, i + 1]) world.light(j, j === i ? n : around, false) }
/** The whole building with some air round it, a little from below. */
const whole = () => { world.ink.shared.uFar!.value = 200; const a = yawAt(l.s), k = 40, x = Math.sin(a), z = Math.cos(a), c = new Vector3(l.x, l.y + 8.1, l.z); world.go({ k: 'pose', pose: { eye: new Vector3(l.x + x * k, l.y + 6.5, l.z + z * k), look: c, fov: 27 } }, 0.001) }
const pictures: Record<string, () => void> = {
  dark: () => { level(0); world.put(l.s - 1.2); world.go({ k: 'walk' }, 0.001) },
  lit: () => { level(5, 5); world.put(l.s - 1.2); world.go({ k: 'walk' }, 0.001) },
  wholedark: () => { level(0); world.put(l.s + 6); whole() },
  whole: () => { level(5); world.put(l.s + 6); whole() },
}
for (const c of [0, 1, 2, 3] as Climb[]) pictures[`climb${c}`] = () => { level(c); world.put(l.s + 6); world.answer(i, c).want(say(SAMPLES[c]!)); if (c) { const b = world.answer(i, (c - 1) as Climb), s = say(SAMPLES[c - 1]!); b.want(s); b.keep(s) } world.settle(); world.go({ k: 'stage', lot: i, climb: c }, 0.001) }
const hide = () => { for (const c of [0, 1, 2, 3] as Climb[]) world.answer(i, c).want(null) }
Object.assign(window, { world, report, step, picture: (name: string, wait = 40) => { hide(); world.ink.shared.uFar!.value = 44; pictures[name]!(); step(wait) }, ready: true })
