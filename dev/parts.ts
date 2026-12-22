// The bench for hands and faces, on a plain colour in the game's real renderer: /dev/parts.html?what=hands|faces &light=lit|dark &show=finished|paint|gray|black. window.picture(t) draws one picture.
import { Color, Group, PerspectiveCamera, Scene, Vector3 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { Body } from '../src/render/paint/body'
import { loadPaint } from '../src/render/paint/load'
import { chain, Flesh, shift, turn, type Bone, type V3 } from '../src/world/life/flesh'
import { gripAt, HAND, HAND_ROOM, hand, handPaper, pose, type Hand, type Hold } from '../src/world/life/hand'
import { BLACK, INK, LINE } from '../src/world/life/ink'
import { Easel, underLamp } from '../tools/paint/life/easel'
import { paintHand } from '../tools/paint/life/hand'
import { strips } from './paint-sheet'

const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d)
await Glyphs.ready(); const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.painted = true; ink.setLevel(num('q', 5)); ink.setPaint(await loadPaint(ink.gl, strips))
const scene = new Scene(), town = new Group(), u = ink.shared; scene.add(town); u.uTown!.value = 0.07; u.uDusk!.value = 1; u.uShow!.value = { finished: 0, paint: 1, gray: 2, black: 3 }[q.get('show') ?? 'finished'] ?? 0
{ const c = new Color('#' + (q.get('bg') ?? '435a67')).convertLinearToSRGB(); ink.brush.uPlain!.value.set(c.r, c.g, c.b, 1) }
ink.spans[1]!.set(-1e4, 1e4, 1e4, 0)
const lit = q.get('light') !== 'dark', camera = new PerspectiveCamera(num('fov', 11), innerWidth / innerHeight, 0.1, 400); ink.resize(innerWidth, innerHeight, num('dpr', 1)); camera.position.set(num('x', 0), num('y', 0), num('far', 5)); camera.lookAt(num('x', 0), num('y', 0), 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld()
ink.zones[1]!.set(0, 0, 0, lit ? 90 : -1); u.uLampN!.value = 1; ink.lamps[0]!.set(num('lx', -1.2), num('ly', 1.4), num('lz', 1.6), 6)

const SHEET: [number, number] = [HAND_ROOM[0], HAND_ROOM[1] + 24], c = Object.fromEntries(Object.entries({ skin: '#f3ba8c', skinPale: '#fcd2a4', skinRed: '#e2866a', skinDeep: '#c4775c', wood: '#a8683a', woodDeep: '#6d3d28' }).map(([k, v]) => [k, underLamp(v)])) as Record<string, string>
const easel = new Easel(...SHEET); paintHand(easel, [0, 0], c as never); easel.on({ at: [0, HAND_ROOM[1]], from: [0, 0], k: 24, size: [HAND_ROOM[0] / 24, 1] }, c.wood!, () => { easel.stroke([[0, -0.2], [6, -0.25], [12, -0.2]], c.woodDeep!, { wide: [0.15, 0.2] }); easel.stroke([[0, -0.72], [6, -0.7], [12, -0.75]], c.woodDeep!, { wide: [0.1, 0.16] }) }); const sheet = easel.texture()

/** one hand in the air: what it does, how thick the thing is, how we see it */
interface Show { side: 1 | -1; o: Hold; thing?: number; long?: number; seen: Bone[]; at: [number, number] }
const bodies: { body: Body; s: Show; h: Hand }[] = [], add1 = (s: Show): void => {
  const h: Hand = { side: s.side, wrist: [0, 0, 0] }, f = new Flesh(), joints = hand(f, h, 0, 1, handPaper([0, 0], SHEET)); joints.push([0, 0, 0])
  if (s.thing) { const m = gripAt(h, s.thing), l = s.long ?? 0.3; f.sheet([-l, -l / 2, 0, l / 2, l].map(x => Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return { at: [m[0] + x, m[1] + Math.cos(a) * s.thing!, m[2] + Math.sin(a) * s.thing!] as V3, paper: [(x / l + 1) / 2, (HAND_ROOM[1] + 2 + (k / 12) * 20) / SHEET[1]] as [number, number], mark: { bone: HAND, thing: 3, line: LINE.full, round: s.thing!, ink: INK.small } } }))) }
  const body = new Body(ink, f.geometry(), { bones: HAND + 1, number: 200, sheet, black: BLACK, joints, dial: 0.2 }); scene.add(body.mesh); bodies.push({ body, s, h })
}
const R = 0.0175, y = (d: number) => turn('y', d), x = (d: number) => turn('x', d), z = (d: number) => turn('z', d), views: [string, Bone[]][] = [['palm', [y(0)]], ['back', [y(180)]], ['thumb side', [y(-90)]], ['three quarters', [x(20), y(-40)]], ['stick upright', [z(90), y(-20)]], ['from the outside', [z(75), y(150)]]]
views.forEach(([, seen], i) => add1({ side: 1, o: { closed: 1, r: R }, thing: R, long: 0.12, seen, at: [-0.55 + i * 0.22, 0.24] }))
;([[{ closed: 1, r: 0.011 }, 0.011, [x(20), y(-40)]], [{ closed: 1, r: 0.036 }, 0.036, [z(90), y(-30)]], [{ closed: 1, r: 0.036 }, 0.036, [z(80), y(150)]], [{ closed: 0.5, r: R }, R, [x(20), y(-40)]], [{ closed: 1, r: 0.004 }, 0, [x(20), y(-40)]], [{ closed: 1, r: 0.004 }, 0, [z(180), y(0)]]] as [Hold, number, Bone[]][]).forEach(([o, thing, seen], i) => add1({ side: i % 2 ? -1 : 1, o, thing: thing || undefined, long: thing > 0.03 ? 0.05 : 0.12, seen, at: [-0.55 + i * 0.22, 0] }))
;([[{ closed: 0 }, [y(0)]], [{ closed: 0 }, [y(180)]], [{ closed: 0 }, [y(-70)]], [{ closed: 0, flat: 1 }, [z(180), y(0)]], [{ closed: 1, r: 0.008, point: 1 }, [z(100), y(30)]], [{ closed: 0, flat: 0.4 }, [z(170), y(180)]]] as [Hold, Bone[]][]).forEach(([o, seen], i) => add1({ side: 1, o, seen, at: [-0.55 + i * 0.22, -0.24] }))
const picture = (t: number): void => { for (const { body, s, h } of bodies) { const place = chain(shift([s.at[0], s.at[1], 0]), ...s.seen, shift([0, 0.065, 0])); body.pose([...pose(h, s.o), shift([0, 0, 0])].map(b => chain(place, b))); body.light({ at: new Vector3(s.at[0], s.at[1], 0), time: t, zone: 1, camera }) } ink.render(scene, camera, town, 0, t) }
picture(0); picture(1); Object.assign(window, { picture, bodies, ink, easel, ready: true })
