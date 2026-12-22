// The bench for everything that lives, on a plain colour in the game's real renderer.
//   /dev/life.html?light=lit|dark &show=finished|paint|gray|black &eye=x,y,z&look=x,y,z&fov= &bg=colour &hold    window.sheet('cat') gives the freshly painted sheet as a PNG (tools/paint/life)
import { Color, PerspectiveCamera, Scene, Vector3, Group } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { Body } from '../src/render/paint/body'
import { chain, shift, type Bone } from '../src/world/life/flesh'
import { sleeping } from '../src/world/life/cat/acts'
import { AGAIN as CAT_AGAIN, catPaper } from '../src/world/life/cat/paper'
import { BONES as CAT_BONES, catShape } from '../src/world/life/cat/shape'
import { BLACK } from '../src/world/life/ink'
import { catSheet } from '../tools/paint/life/cat'
import { gullSheet } from '../tools/paint/life/gull'
import type { Easel } from '../tools/paint/life/easel'
import { strips } from './paint-sheet'
import { loadPaint } from '../src/render/paint/load'

const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d), list = (k: string, d: string) => (q.get(k) ?? d).split(',').map(Number) as [number, number, number]
await Glyphs.ready(); const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(num('q', 5)); ink.setPaint(await loadPaint(ink.gl, strips))
const scene = new Scene(), town = new Group(), u = ink.shared; scene.add(town); u.uTown!.value = 0.07; u.uDusk!.value = 1; u.uShow!.value = { finished: 0, paint: 1, gray: 2, black: 3 }[q.get('show') ?? 'finished'] ?? 0
{ const c = new Color('#' + (q.get('bg') ?? '435a67')).convertLinearToSRGB(); ink.brush.uPlain!.value.set(c.r, c.g, c.b, 1) }
ink.spans[1]!.set(-1e4, 1e4, 1e4, 0)
const sheets: Record<string, () => Easel> = { cat: catSheet, gull: gullSheet }
const cat = new Body(ink, catShape(catPaper).geometry(), { bones: CAT_BONES, number: 240, sheet: catSheet().texture(), again: CAT_AGAIN, black: BLACK }); scene.add(cat.mesh)
const camera = new PerspectiveCamera(num('fov', 20), 1, 0.1, 400), view = { eye: list('eye', '0.15,0.55,6'), look: list('look', '0.15,0.12,0') }, lamp = list('lamp', '0,1.4,1')
const size = () => { ink.resize(innerWidth, innerHeight, num('dpr', 1)); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }; addEventListener('resize', size); size()
const draw = (t: number, o: { lit?: boolean; words?: number[] } = {}): void => {
  const lit = o.lit ?? q.get('light') !== 'dark'; ink.zones[1]!.set(0, 0, 0, lit ? 90 : -1); u.uLampN!.value = 1; ink.lamps[0]!.set(...lamp, 3.2); camera.position.set(...view.eye); camera.lookAt(new Vector3(...view.look)); camera.updateMatrixWorld()
  const s = sleeping(t, o.words ?? []), place: Bone = shift([0, 0, 0]); cat.pick(0, s.face); cat.pose(s.bones.map(b => chain(place, b))); cat.light({ at: new Vector3(0.2, 0.3, 0), time: t, zone: 1, camera }); ink.render(scene, camera, town, 0, t)
}
const sheet = async (who: string): Promise<string> => { const { data, width: w, height: h } = sheets[who]!().texture().image as { data: Uint8Array; width: number; height: number }, d = new Uint8ClampedArray(w * h * 8), n = w * h * 4; for (let i = 0; i < n; i += 4) { for (let c = 0; c < 3; c++) { d[i + c] = data[i + c]!; d[n + i + c] = data[i + 3]! } d[i + 3] = d[n + i + 3] = 255 } const c = new OffscreenCanvas(w, h * 2); c.getContext('2d')!.putImageData(new ImageData(d, w, h * 2), 0, 0); const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }
Object.assign(window, { ink, view, camera, size, draw, sheet, tris: cat.mesh.geometry.index!.count / 3 }); draw(0); Object.assign(window, { ready: true })
if (!q.has('hold')) { const loop = (now: number) => { draw(now / 1000); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
