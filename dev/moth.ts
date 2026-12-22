// The bench for moths, on a plain colour in the game's real renderer.
//   /dev/moth.html?show=finished|paint|gray|black &bg=colour &eye=x,y,z &look=x,y,z &fov= &lamp=x,y,z,reach|none &fine=near|far|big    window.sheet() gives the freshly painted sheet as a PNG, window.draw(moths, t) draws these
import { Color, Group, PerspectiveCamera, Quaternion, Scene, Vector3, Vector4 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { loadPaint } from '../src/render/paint/load'
import { Flock, type Moth } from '../src/world/life/moth/flock'
import { mothMaterial } from '../src/world/life/moth/look'
import { familyOf, GREATS } from '../src/world/life/moth/great'
import { greatSheet } from '../tools/paint/life/great'
import { mothSheet } from '../tools/paint/life/moth'
import { strips } from './paint-sheet'

const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d), list = (k: string, d: string) => (q.get(k) ?? d).split(',').map(Number)
await Glyphs.ready(); const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(num('q', 5)); ink.setPaint(await loadPaint(ink.gl, strips))
const scene = new Scene(), town = new Group(), u = ink.shared; scene.add(town); u.uTown!.value = 0.07; u.uDusk!.value = 1; u.uShow!.value = { finished: 0, paint: 1, gray: 2, black: 3 }[q.get('show') ?? 'finished'] ?? 0
{ const c = new Color('#' + (q.get('bg') ?? '435a67')).convertLinearToSRGB(); ink.brush.uPlain!.value.set(c.r, c.g, c.b, 1) }
// ?great=saltwick-1 shows one of the Great Moths: pose (front, hind wing, clock), lids and wake are to be set from outside
const great = q.get('great'), g = great ? GREATS[great]! : null, rgb = (h: string) => { const c = new Color(h).convertLinearToSRGB(); return new Vector3(c.r, c.g, c.b) }
const G = g ? { uPose: { value: new Vector4(g.pose?.[0] ?? 0, g.pose?.[1] ?? 0, 0, 0) }, uEye: { value: [new Vector4(...g.eyes.fore, 0), new Vector4(...g.eyes.hind, 0)] }, uLid: { value: [0, 0, 0, 0, 0] }, uLidCol: { value: rgb(g.lid) }, uIris: { value: rgb(g.iris) }, uFoot: { value: new Vector3(0, -0.62, 0.78).normalize() }, uSee: { value: new Vector3(0.3, -0.7, 0) }, uWake: { value: 1 } } : {}
const painted = great ? greatSheet(great) : mothSheet(), sheetTex = painted.texture(), flock = new Flock(mothMaterial(ink, sheetTex, G, g ? familyOf(g) : undefined), 600, (q.get('fine') ?? (great ? 'big' : 'near')) as 'near'); scene.add(flock.mesh)
const camera = new PerspectiveCamera(num('fov', 20), 1, 0.05, 400), view = { eye: list('eye', '0,0,3'), look: list('look', '0,0,0') }, lamp = { at: q.get('lamp') === 'none' ? [0, -99, 0, 0.1] : list('lamp', '1.2,1.2,1.4,3.2') }
const size = () => { ink.resize(innerWidth, innerHeight, num('dpr', 1)); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }; addEventListener('resize', size); size()
/** turned: nose level to the right at 0, then turned round up (yaw), nose up (pitch), rolled about its own length (roll), in degrees */
const turned = (yaw: number, pitch: number, roll: number): Moth['turn'] => { const r = Math.PI / 180, k = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw * r).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), pitch * r)).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), roll * r)); return [k.x, k.y, k.z, k.w] }
const moth = (o: Partial<Moth> & { yaw?: number; pitch?: number; roll?: number }): Moth => ({ x: 0, y: 0, z: 0, size: 1, turn: turned(o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0), beat: 0, open: 1.1, middle: 0.12, folded: 0, kind: 0, seed: 0.3, sits: 0, awake: 1, ...o })
const draw = (l: Moth[], t = 0): void => { u.uLampN!.value = 1; ink.lamps[0]!.set(lamp.at[0]!, lamp.at[1]!, lamp.at[2]!, lamp.at[3]!); camera.position.set(...(view.eye as [number, number, number])); camera.lookAt(new Vector3(...(view.look as [number, number, number]))); camera.updateMatrixWorld(); flock.show(l); ink.render(scene, camera, town, 0, t) }
const sheet = async (): Promise<string> => { const { data, width: w, height: h } = sheetTex.image as { data: Uint8Array; width: number; height: number }, d = new Uint8ClampedArray(w * h * 8), n = w * h * 4; for (let i = 0; i < n; i += 4) { for (let c = 0; c < 3; c++) { d[i + c] = data[i + c]!; d[n + i + c] = data[i + 3]! } d[i + 3] = d[n + i + 3] = 255 } const c = new OffscreenCanvas(w, h * 2); c.getContext('2d')!.putImageData(new ImageData(d, w, h * 2), 0, 0); const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
/** a Great Moth on its wall: nose up, back to us */
const onWall = (o: Partial<Moth> = {}): Moth => { const k = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2)); return moth({ size: g?.span ?? 10, turn: [k.x, k.y, k.z, k.w], open: 0, middle: 0.1, sits: 1, ...o }) }
Object.assign(window, { G, onWall, ink, view, lamp, camera, size, draw, moth, turned, sheet, flock }); draw([moth({})]); Object.assign(window, { ready: true })
