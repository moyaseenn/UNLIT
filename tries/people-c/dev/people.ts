// People on their own, on an empty floor: /dev/people.html, driven by tools/people/c.mjs
import { Mesh, Object3D, PerspectiveCamera, Scene, Vector3, Color, DataTexture, RGBAFormat } from 'three'
import { places as cast } from '../src/content/town/all'
import type { OwnerLook } from '../src/content/town'
import { Ink } from '../src/render/ink'
import { Bones } from '../src/world/bones'
import { MAT_COUNT } from '../src/world/palette'
import { Pen, Sink } from '../src/world/pen'
import type { MoodName } from '../src/world/folk/face'
import { Folk, type Pose } from '../src/world/people'

const canvas = document.getElementById('view') as HTMLCanvasElement
const ink = new Ink(canvas), scene = new Scene(), cam = new PerspectiveCamera(26, 1, 0.3, 400), bones = new Bones(), mat = ink.worldMaterial(true, bones.tex), wall = ink.worldMaterial(), Z = 100
const size = (): void => { ink.resize(innerWidth, innerHeight, 1); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }
ink.setLevel(5); size()
const floor = ((): Mesh => { const k = new Sink(), p = new Pen(k); p.free(0, 0, Z); p.ink('cream'); p.quad([-60, 0, 30], [60, 0, 30], [60, 0, -14], [-60, 0, -14]); p.quad([-60, 0, -14], [60, 0, -14], [60, 40, -14], [-60, 40, -14]); const m = new Mesh(k.build(), wall); m.frustumCulled = false; return m })()
scene.add(floor)
let folk: Folk[] = [], time = 0
interface One { who: string | OwnerLook; pose?: Pose; yaw?: number; x?: number; z?: number; y?: number; seed?: number; close?: boolean; bind?: boolean; pace?: number; voice?: number; mood?: MoodName; clock?: number }
const eye = new Vector3(0, 1.2, Z + 9), aim = new Vector3(0, 0.9, Z)
const draw = (): void => { Folk.reader = eye; cam.position.copy(eye); cam.lookAt(aim); cam.updateMatrixWorld(); ink.render(scene, cam, new Object3D(), 0, time) }
const step = (n: number, dt = 1 / 60): void => { for (let i = 0; i < n; i++) { time += dt; for (const f of folk) f.update(dt) } draw() }
const light = (on: boolean, dark = false): void => {
  ink.zones[0]!.set(0, 0, Z, on ? 400 : -1); ink.spans[0]!.set(-1e4, 1e4, 1e4, 0); ink.lamps[0]!.set(-4, 5, Z + 7, 14); ink.shared.uLampN!.value = on ? 1 : 0; ink.shadowOn = false; floor.visible = !dark; draw()
}
const pal = ink.shared.tPal!.value as DataTexture, sky = (ink.ink.uSkyInk!.value as Color[]).map(c => (c as Color).clone())
const flat = (v: number): DataTexture => { const d = new Uint8Array((pal.image as { data: Uint8Array }).data); for (let i = 0; i < MAT_COUNT * 6; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v } const t = new DataTexture(d, MAT_COUNT, 8, RGBAFormat); t.needsUpdate = true; return t }
const black = flat(0)
/** black shapes on white paper */
const sil = (on: boolean): void => { floor.visible = !on; ink.shared.tPal!.value = on ? black : pal; for (const m of [mat, wall]) m.uniforms.tPal!.value = on ? black : pal; (ink.ink.uSkyInk!.value as Color[]).forEach((c, i) => { if (on) c.setRGB(1, 1, 1); else c.copy(sky[i]!) }); draw() }
const set = (list: One[]): { tris: number[]; ms: number[] } => {
  for (const f of folk) { f.dispose(); scene.remove(f.mesh) }
  const ms: number[] = []
  folk = list.map((o, i) => { const t = performance.now(), f = new Folk(bones, mat, typeof o.who === 'string' ? cast.get(o.who)!.owner.look : o.who, o.seed ?? i * 7 + 3, {}, undefined, o.close ?? true); ms.push(performance.now() - t); f.at.set(o.x ?? 0, o.y ?? 0, Z + (o.z ?? 0)); f.yaw = o.yaw ?? 0; f.pose = o.pose ?? 'idle'; f.bind = !!o.bind; f.pace = o.pace ?? 0; f.voice = o.voice ?? 0; f.mood = o.mood ?? null; if (o.clock !== undefined) (f as unknown as { T: number }).T = o.clock; scene.add(f.mesh); return f })
  step(1); return { tris: folk.map(f => f.model.m.skin.tris), ms: ms.map(x => Math.round(x * 10) / 10) }
}
/** Looks at (x, y) from so far away; `up` is how much higher the eye is. */
const look = (x: number, y: number, dist: number, up = 0.35, fov = 26, side = 0): void => { cam.fov = fov; cam.updateProjectionMatrix(); aim.set(x, y, Z); eye.set(x + side, y + up, Z + dist); draw() }
Object.assign(window, { set, step, look, light, sil, folk: () => folk, wire: (on: boolean) => { mat.wireframe = on; draw() }, size: () => { size(); draw() }, ink, ready: true, mat })
light(true)
