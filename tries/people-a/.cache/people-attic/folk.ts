import { Mesh, PerspectiveCamera, Scene, Vector4 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { Pen, Sink } from '../src/world/pen'
import { PAT } from '../src/world/palette'
import * as make from '../src/world/folk/make'
import type { Colours } from '../src/world/folk/parts'
import { Rig, Rows } from '../src/world/folk/rig'
import { Sheets } from '../src/world/folk/sheet'
import { Skirt } from '../src/world/folk/cloth'
import { Actor } from '../src/world/folk/moves'
import type { Pose } from '../src/world/folk/poses'
import type { V3 } from '../src/world/folk/skin'
import { pose, stand } from '../src/world/folk/stance'

// People on an empty stage, close by: /dev/folk.html?who=nura,dov&q=5
const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)
const canvas = document.getElementById('view') as HTMLCanvasElement
await Glyphs.ready()
const ink = new Ink(canvas), scene = new Scene(), town = new Scene(), camera = new PerspectiveCamera(num('fov', 30), innerWidth / innerHeight, 0.3, 200)
ink.setLevel(num('q', 5)); ink.resize(innerWidth, innerHeight, 1)
const Z = 100 // far from the middle, so "out of the wall" means towards the reader
const lit = !q.has('dark'), plain = q.has('plain')
ink.zones[0]!.set(0, 1.4, Z, lit ? 1e4 : -1); ink.spans[0]!.set(-1e4, 1e4, 1e4, 0)
ink.lamps[0]!.set(num('lx', -3), num('ly', 3.4), Z + num('lz', 4), 14); ink.shared.uLampN!.value = 1; ink.shared.uShDir!.value.z = 0; ink.shadowOn = false
if (!lit) (ink.shared.uLantern!.value as Vector4).set(num('kx', 0), num('ky', 1.0), Z + 1.2, q.has('lamp') ? 4 : 0.01)
const solid = ink.worldMaterial()
const s = new Sink(), p = new Pen(s); p.free(0, 0, Z)
if (!plain) { p.ink('stone'); p.box(-30, -0.4, -6, 30, 0, 6); p.ink('cream', PAT.brick, 'coral'); p.box(-30, 0, -3, 30, 7, -2) } else { p.ink('bone', PAT.flat); p.box(-30, -0.4, -6, 30, -0.02, 30); p.box(-30, -9, -3, 30, 12, -2.5) }
const stage = new Mesh(s.build(), solid); stage.frustumCulled = false; scene.add(stage); scene.add(town)

const rows = new Rows(), sheets = new Sheets(), mat = ink.worldMaterial(true, undefined, { rows: rows.tex, sheets: sheets.tex })
const fine = num('fine', 3)
const C = (skin: string, hair: string, top: string, low: string, trim: string, shoe: string, extra: string): Colours => ({ skin, hair, top, low, trim, shoe, extra })
const CAST: Record<string, { c: Colours; f: (c: Colours, s: Sheets, fine: number) => make.Made }> = {
  nura: { c: C('skinMid', 'cloth', 'coral', 'navy', 'mustard', 'brick', 'teal'), f: make.nura },
  dov: { c: C('skin', 'steel', 'plum', 'navy', 'wood', 'hair', 'mustard'), f: make.dov },
  wen: { c: C('skin', 'hair', 'mustard', 'navy', 'cream', 'red', 'teal'), f: make.wen },
  tomasz: { c: C('skinMid', 'wood', 'teal', 'navy', 'red', 'hair', 'gold'), f: make.tomasz },
  marisol: { c: C('skinDark', 'hair', 'cream', 'teal', 'coral', 'brick', 'red'), f: make.marisol },
  bo: { c: C('skinMid', 'bone', 'rose', 'navy', 'brick', 'wood', 'teal'), f: make.bo },
}
interface Doll { name: string; rig: Rig; d: make.Made; mesh: Mesh; x: number; z: number; yaw: number; pace: number; actor: Actor | null }
const dolls: Doll[] = [], list = (k: string): string[] => (q.get(k) ?? '').split(',').filter(Boolean)
const who = (q.get('who') ?? 'nura').split(','), poses = list('poses').length ? list('poses') : [q.get('pose') ?? 'idle'], n = q.has('n') ? num('n', 1) : Math.max(who.length, poses.length)
for (let i = 0; i < n; i++) {
  const name = who[i % who.length]!, t0 = performance.now(), k = CAST[name]!, d = k.f(k.c, sheets, fine), row = rows.take(), rig = new Rig(rows, row); d.at.forEach((a, j) => (rig.at[j] = a))
  console.log(name, (performance.now() - t0).toFixed(1), 'ms', d.tris, 'triangles')
  const mesh = new Mesh(d.geometry, mat); mesh.frustumCulled = false; mesh.position.x = row; mesh.updateMatrixWorld(); scene.add(mesh)
  const p = poses[i % poses.length]!, actor = p === 'bind' ? null : new Actor(rig, d.sizes, d.looks, d.ways, num('seed', 1) + i), per = Math.ceil(n / num('lines', 1)), c = i % per, l = Math.floor(i / per)
  if (actor) actor.pose = p as Pose
  dolls.push({ name, rig, d, mesh, x: (c - (per - 1) / 2) * num('gap', 1.3), z: -l * 0, yaw: num('yaw', 0.35) + i * num('dyaw', 0), pace: p === 'walk' ? num('pace', 1.1) : 0, actor })
}
const eye = { x: num('cx', 0), y: num('cy', 1.0), z: num('cz', 6), ay: num('ay', 0.8) }
/** Whoever walks here walks on the spot: they go along and are set back again. */
const live = (dt: number): void => {
  for (const w of dolls) {
    const at: V3 = [w.x, 0, Z + w.z]
    if (!w.actor) { pose(w.rig, w.d.sizes, stand(w.d.sizes)); new Skirt(w.rig, w.d.sizes).set(); w.rig.root(at, w.yaw, 1, 1, 0, 0.3); w.rig.send(); continue }
    const a = w.actor; if (w.pace) { w.x += Math.sin(w.yaw) * w.pace * dt; w.z += Math.cos(w.yaw) * w.pace * dt } if (dt) a.voice = a.pose === 'talk' ? 0.55 + 0.45 * Math.sin(a.t * 3.1) : 0
    if (dt || !w.rig.at) a.update(Math.max(dt, 1e-4), at, w.yaw, w.pace, q.has('away') ? null : [eye.x, eye.y - 0.1, Z + eye.z], [eye.x, eye.y, Z + eye.z])
    a.drawFace(); const [sx, sy] = a.squash; w.rig.root(at, w.yaw, sx, sy, 0, 0.3); w.rig.send()
  }
}
let time = 0
const draw = (): void => { camera.position.set(eye.x, eye.y, Z + eye.z); camera.lookAt(eye.x, eye.ay, Z); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); ink.render(scene, camera, town, 0, time) }
/** Let k sixtieths of a second go by, then draw. */
const step = (k: number): void => { for (let i = 0; i < k; i++) { time += 1 / 60; live(1 / 60) } draw() }
const cost = (k: number): number => { const t = performance.now(); for (let i = 0; i < k; i++) live(1 / 60); return (performance.now() - t) / k / dolls.length }
if (q.has('play')) { let last = performance.now(); const go = (now: number): void => { const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt; live(dt); draw(); requestAnimationFrame(go) }; requestAnimationFrame(go) }
Object.assign(window, { ink, dolls, eye, camera, draw, step, cost, setPose: (p: Pose) => dolls.forEach(w => { if (w.actor) { w.actor.pose = p; w.pace = p === 'walk' ? num('pace', 1.1) : 0 } }), ready: true })
live(1 / 60); step(num('t', 60))
