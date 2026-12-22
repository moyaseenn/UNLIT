// The bench for gull and cat, in the game's real renderer and on the real Radio Tower (copies in real/, see tools/people/real.sh).
//   /dev/animals.html?where=tower|plain &light=lit|dark|day &show=finished|paint|gray|black &eye=x,y,z&look=x,y,z&fov= &bg=colour &hold
import { Color, Group, Mesh, PerspectiveCamera, Scene, Vector3 } from 'three'
import { Glyphs } from '../../real/engine/src/render/glyphs'
import { Ink } from '../../real/engine/src/render/ink'
import { loadPaint, OwnSheets } from '../../real/engine/src/render/paint/load'
import strips from '../../real/engine/src/render/paint/strips.webp?url'
import { veilMaterial, veilMesh } from '../../real/engine/src/render/paint/veil'
import { Pen, Sink, wedges } from '../../real/engine/src/world/pen'
import { Make } from '../../real/engine/src/world/make'
import { tower } from '../../real/engine/dev/paint-tower'
import { pieces } from '../../real/tower/tower/src/kit'
import towerSheet from '../../real/tower/tower/sheet/tower-sheet.png?url'
import { animals } from './animals'
import { gullSheet } from './gull-paint'
import { act, asleep } from './gull-acts'
import { flying } from './gull-fly'
import { REST, walk } from './gull-pose'

const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d), pick = (k: string, d: string) => q.get(k) ?? d, list = (k: string, d: string) => pick(k, d).split(',').map(Number) as [number, number, number]
await Glyphs.ready(); const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(num('q', 5)); ink.setPaint(await loadPaint(ink.gl, strips))
const own = new OwnSheets(ink.gl, 6, 1); ink.setOwn(own); await own.want('tower', towerSheet)
// the old gull and cat go out
for (let i = pieces.length; i--;) if (/^(gull|cat)-/.test(pieces[i]!.name)) pieces.splice(i, 1)
const plain = pick('where', 'tower') === 'plain'; if (plain) { const keep = new Set(pick('only', 'band-front').split(',')); for (let i = pieces.length; i--;) if (!keep.has(pieces[i]!.name)) pieces.splice(i, 1); Make.prototype.ground = () => {} }
const sink = new Sink(true), over = new Sink(true), pen = new Pen(sink); pen.marks = over; pen.free(0, 0, 0); pen.casts = true; pen.zone = 1; if (plain) q.set('bare', '')
const { lamps, veils } = tower(pen, q), scene = new Scene(), town = new Group(), solid = ink.paintMaterial(), marks = ink.paintMaterial({ mark: true })
for (const g of wedges(sink)) { const m = new Mesh(g, solid); m.userData.s = 0; town.add(m) }
for (const g of over.count ? wedges(over) : []) { const m = new Mesh(g, marks); m.renderOrder = 3; m.userData.noShadow = true; scene.add(m) }
scene.add(town); if (veils.length && !plain) scene.add(veilMesh(veils, veilMaterial(ink.shared)))

const both = animals(ink); scene.add(both.group)
const u = ink.shared, light = pick('light', 'lit'); u.uShow!.value = { finished: 0, paint: 1, gray: 2, black: 3 }[pick('show', 'finished')] ?? 0; u.uDay!.value = light === 'day' ? 1 : 0
ink.ink.uSkyInk!.value = ['#57509a', '#393a82', '#262b66', '#191e50'].map(h => new Color(h).convertLinearToSRGB())
if (q.has('bg')) { const c = new Color('#' + (pick('bg', '') || '435a67')).convertLinearToSRGB(); ink.brush.uPlain!.value.set(c.r, c.g, c.b, 1) }
ink.spans[1]!.set(-1e4, 1e4, 1e4, 0)
const camera = new PerspectiveCamera(num('fov', 32), 1, 0.3, 400), view = { eye: list('eye', '-1.75,15.1,10'), look: list('look', '-1.75,15.1,0') }
const size = () => { ink.resize(innerWidth, innerHeight, num('dpr', 1)); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }; addEventListener('resize', size); size()
/** Draws the moment t. lit: is the light on; words: when loud words came and how loud they were */
const draw = (t: number, o: { lit?: boolean; words?: [number, number][]; since?: number } = {}): void => {
  const lit = o.lit ?? light !== 'dark'; ink.zones[1]!.set(-14, 1, 1, lit ? 90 : -1); u.uLampN!.value = Math.min(16, lamps.length); lamps.slice(0, 16).forEach((l, i) => ink.lamps[i]!.set(l[0], l[1], l[2], l[3]))
  camera.position.set(...view.eye); camera.lookAt(new Vector3(...view.look)); camera.updateMatrixWorld(); ink.brush.uFocus!.value = Math.hypot(...view.eye.map((x, i) => x - view.look[i]!))
  both.move(t, { awake: lit ? o.since ?? 99 : -1, words: o.words ?? [], zone: 1, camera }); ink.render(scene, camera, town, 0, t)
}
Object.assign(window, { gullSheet, flying, REST, walk, asleep, act, ink, draw, view, camera, size, both, pieces, info: () => ({ calls: ink.calls, tris: ink.tris, gull: both.gull.tris }) }); draw(num('t', 0)); Object.assign(window, { ready: true })
if (!q.has('hold')) { const loop = (now: number) => { draw(now / 1000); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
