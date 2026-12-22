/** Moths on an empty stage, in the town's own light and ink: /dev/moth.html?who=wrong-hook,sleepwalker&state=open&dark */
import { Mesh, PerspectiveCamera, Scene, Vector4 } from 'three'
import { KINDS, type KindName } from '../src/moth/kinds'
import { Moth, bodyOf, type MothState } from '../src/moth/moth'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { PAT } from '../src/world/palette'
import { Pen, Sink } from '../src/world/pen'

const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d)
await Glyphs.ready()
const ink = new Ink(document.getElementById('view') as HTMLCanvasElement), scene = new Scene(), town = new Scene(), camera = new PerspectiveCamera(num('fov', 26), innerWidth / innerHeight, 0.3, 300)
ink.setLevel(num('q', 5)); ink.resize(innerWidth, innerHeight, 1)
const Z = 100, lit = !q.has('dark')
ink.zones[0]!.set(0, 1.4, Z, lit ? 1e4 : -1); ink.spans[0]!.set(-1e4, 1e4, 1e4, 0)
ink.lamps[0]!.set(num('lx', -3), num('ly', 3.4), Z + num('lz', 4), 14); ink.shared.uLampN!.value = 1; ink.shared.uShDir!.value.z = 0; ink.shadowOn = false
if (!lit) (ink.shared.uLantern!.value as Vector4).set(num('kx', 0), num('ky', 0), Z + num('kz', 1.6), q.has('lamp') ? num('lamp', 4) || 4 : 0.01)
const s = new Sink(), p = new Pen(s); p.free(0, 0, Z)
if (q.has('wall')) { p.ink('teal', PAT.brick, 'coral'); p.box(-30, -9, -3, 30, 12, num('wall', -0.35)) } else { p.ink(lit ? 'bone' : 'iron', PAT.flat); p.box(-60, -30, -9, 60, 30, -8) }
const stage = new Mesh(s.build(), ink.worldMaterial()); stage.frustumCulled = false; scene.add(stage); scene.add(town)

const who = (q.get('who') ?? 'all') === 'all' ? (Object.keys(KINDS) as KindName[]) : (q.get('who')!.split(',') as KindName[]), cols = num('cols', Math.ceil(Math.sqrt(who.length * 1.6))), gap = num('gap', 2.1)
const moths = who.map((name, i) => {
  const t0 = performance.now(), m = new Moth(name, ink.shared, ink.noise, num('size', 0.8), i + 1); console.log(name, (performance.now() - t0).toFixed(0), 'ms', bodyOf(name).body.triangles, 'triangles')
  const lines = Math.ceil(who.length / cols), x = (i % cols) - (Math.min(cols, who.length) - 1) / 2, y = (lines - 1) / 2 - Math.floor(i / cols)
  m.group.position.set(x * gap, y * gap * 0.92 + num('dy', 0), Z); m.group.rotation.set(num('pitch', 1.35), num('yaw', 0), num('roll', Math.PI), 'ZYX'); m.state = (q.get('state') ?? 'open') as MothState; m.spread = m.state === 'sit' || m.state === 'warm' ? 0 : 1; scene.add(m.group); return m
})
let time = 0
const eye = { x: num('cx', 0), y: num('cy', 0.3), z: num('cz', 9), ax: num('ax', 0), ay: num('ay', 0) }
const draw = (): void => { camera.position.set(eye.x, eye.y, Z + eye.z); camera.lookAt(eye.ax, eye.ay, Z); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); ink.render(scene, camera, town, 0, time) }
const live = (dt: number): void => moths.forEach(m => m.update(dt, time))
const step = (k: number): void => { for (let i = 0; i < k; i++) { time += 1 / 60; live(1 / 60) } draw() }
if (q.has('play')) { let last = performance.now(); const go = (now: number): void => { const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; live(dt); draw(); requestAnimationFrame(go) }; requestAnimationFrame(go) }
Object.assign(window, { ink, moths, eye, camera, draw, step, ready: true })
step(num('t', 30))
