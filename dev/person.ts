// The bench for the bodies of everybody in town (src/world/life/person): a row of people who only differ in a few numbers, in the game's real renderer.
//   /dev/person.html?bg=colour    window.live(seconds, (t, i) => what person i does)   window.view = {eye, look, fov}
import { Color, DataTexture, Group, PerspectiveCamera, RGBAFormat, Scene, Vector3 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { Body } from '../src/render/paint/body'
import { loadPaint } from '../src/render/paint/load'
import { Flesh, type V3 } from '../src/world/life/flesh'
import { hand, HAND } from '../src/world/life/hand'
import { BLACK, INK, LINE } from '../src/world/life/ink'
import { BONE, Person, type Doing } from '../src/world/life/person/person'
import type { Build } from '../src/world/life/person/frame'
import { skin, type Part } from '../src/world/life/person/skin'
import { strips } from './paint-sheet'

const q = new URLSearchParams(location.search)
await Glyphs.ready(); const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(5); ink.setPaint(await loadPaint(ink.gl, strips))
const scene = new Scene(), town = new Group(), u = ink.shared; scene.add(town); u.uTown!.value = 0.07; u.uDusk!.value = 1
{ const c = new Color('#' + (q.get('bg') ?? '8a6a50')).convertLinearToSRGB(); ink.brush.uPlain!.value.set(c.r, c.g, c.b, 1) }
ink.spans[1]!.set(-1e4, 1e4, 1e4, 0)
const BUILDS: (Build & { top: string; low: string })[] = q.has('builds') ? JSON.parse(q.get('builds')!) : [
  { tall: 1.5, age: 74, weight: 0.55, stoop: 20, top: '7a4a44', low: '34465c' }, { tall: 1.72, age: 35, weight: 0.35, top: '2a7a80', low: '4c7082' }, { tall: 1.6, age: 45, weight: 0.95, top: 'c4872c', low: '575048' }, { tall: 1.86, age: 30, weight: 0.1, top: '3d7c90', low: '75482e' }, { tall: 1.78, age: 40, weight: 0.6, shoulders: 1.25, top: 'bf6a3c', low: '34465c' }, { tall: 1.02, heads: 3.2, age: 6, weight: 0.3, top: '5da48c', low: '4c7082' },
]
const skinCol = ['965c3c', 'e2a278', 'c4855a', '6c3f29', 'e2a278', 'c4855a']
/** a plain sheet: one colour for each part. skin, top, low, boots */
const flat = (l: string[]): DataTexture => { const w = 32, d = new Uint8Array(w * 8 * 4); for (let i = 0; i < w * 8; i++) { const c = parseInt(l[Math.floor((i % w) / 8)]!, 16); d.set([c >> 16, (c >> 8) & 255, c & 255, 0], i * 4) } const t = new DataTexture(d, w, 8, RGBAFormat); t.needsUpdate = true; return t }
const CELL: Record<Part | 'skin', number> = { skin: 0.12, torso: 0.37, sleeve: 0.37, leg: 0.62, boot: 0.87 }
const crowd = BUILDS.map((b, i) => {
  const p = new Person(b, i), f = new Flesh(), H = BONE.all; skin(f, p.frame, part => [CELL[part], 0.5]); const fr = p.frame, r = fr.size.head
  f.sheet([0, 0.35, 0.75, 1.2, 1.6, 2, 2.4, 2.8, 3.14].map(a => Array.from({ length: 15 }, (_, k) => { const o = (k / 14) * Math.PI * 2, n: V3 = [Math.cos(a), Math.sin(a) * Math.cos(o), Math.sin(a) * Math.sin(o)]; return { at: [fr.head[0] + n[0] * 0.165 * r, fr.head[1] + n[1] * 0.176 * r, n[2] * 0.165 * r] as V3, paper: [CELL.skin, 0.5], mark: { bone: BONE.head, thing: 1, line: LINE.fat, round: 0.16, ink: INK.head } } })))
  f.sheet([[0.15, 0.03], [0.19, 0.024], [0.205, 0.004]].map(([x, w]) => Array.from({ length: 8 }, (_, k) => { const a = (k / 7) * Math.PI * 2; return { at: [fr.head[0] + x! * r, fr.head[1] - 0.02 * r + Math.cos(a) * w!, Math.sin(a) * w!] as V3, paper: [CELL.skin, 0.5], mark: { bone: BONE.head, thing: 1, line: LINE.thin, round: 0.03, ink: INK.head } } })), { back: true })
  for (const s of [0, 1] as const) hand(f, { side: s ? -1 : 1, wrist: [0, fr.wrist, fr.shoulder[1] * (s ? -1 : 1)], size: fr.size.hand }, H + s * HAND, s ? 5.5 : 4.5, () => [CELL.skin, 0.5], 6)
  const body = new Body(ink, f.geometry(), { bones: H + HAND * 2, number: 200 + i * 8 > 247 ? 200 : 200 + i * 8, sheet: flat([skinCol[i % 6]!, b.top, b.low, '3a2a22']), black: BLACK, dial: 0.2 }); scene.add(body.mesh); return { p, body, tris: f.tris }
})
const camera = new PerspectiveCamera(24, 1, 0.1, 400), view = { eye: [0, 1.0, 9] as V3, look: [0, 0.85, 0] as V3, fov: 24 }
const size = (): void => { ink.resize(innerWidth, innerHeight, 1); camera.aspect = innerWidth / innerHeight }; addEventListener('resize', size); size()
let clock = 1
const live = (seconds: number, now: (t: number, i: number) => Doing, draw = true): void => {
  const n = Math.max(1, Math.round(seconds * 60)); for (let k = 0; k < n; k++) { clock += 1 / 60; crowd.forEach(({ p }, i) => p.move(1 / 60, now(clock, i))) }
  camera.fov = view.fov; camera.updateProjectionMatrix(); camera.position.set(...view.eye); camera.lookAt(new Vector3(...view.look)); camera.updateMatrixWorld(); ink.zones[1]!.set(0, 0, 0, 90); u.uLampN!.value = 2; ink.lamps[0]!.set(view.look[0] - 2, 2.6, 2.4, 5); ink.lamps[1]!.set(view.look[0] + 3, 2.6, 2.4, 5)
  for (const { p, body } of crowd) { const at = p.place; body.pose([...p.bones, ...[0, 1].flatMap(s => Array.from({ length: HAND }, () => p.bones[BONE.hand[s as 0 | 1]]!))]); body.light({ at: new Vector3(at[3], p.frame.hip[0] * 1.2, at[11]), time: clock, zone: 1, camera }) }
  if (draw) ink.render(scene, camera, town, 0, clock)
}
Object.assign(window, { live, view, crowd, BONE, tris: crowd.map(c => c.tris) }); live(0.2, (_, i) => ({ at: [(i - 2.5) * 1.1, 0, 0], yaw: 0.6 })); Object.assign(window, { ready: true })
