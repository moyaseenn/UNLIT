// The bench for hands and faces, on a plain colour in the game's real renderer: /dev/parts.html?what=hands|faces &light=lit|dark &show=finished|paint|gray|black. window.picture(t) draws one picture.
import { Color, Group, PerspectiveCamera, Scene, Vector3 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { Body } from '../src/render/paint/body'
import { loadPaint } from '../src/render/paint/load'
import { grow, chain, Flesh, shift, turn, type Bone, type V3 } from '../src/world/life/flesh'
import { gripAt, HAND, HAND_ROOM, hand, handPaper, pose, type Hand, type Hold } from '../src/world/life/hand'
import { BLACK, INK, LINE } from '../src/world/life/ink'
import { Easel, underLamp } from '../tools/paint/life/easel'
import { paintHand } from '../tools/paint/life/hand'
import { herFace, paintFace, type FaceDrawing } from '../tools/paint/life/face'
import { faceAgain, faceAt, facePaper, faceRoom, show, type Look } from '../src/world/life/face'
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

const what = q.get('what') ?? 'hands'
/** one hand in the air: what it does, how thick the thing is, how we see it */
interface Show { side: 1 | -1; o: Hold; thing?: number; long?: number; seen: Bone[]; at: [number, number] }
const bodies: { body: Body; s: Show; h: Hand }[] = [], add1 = (s: Show): void => {
  const h: Hand = { side: s.side, wrist: [0, 0, 0] }, f = new Flesh(), joints = hand(f, h, 0, 1, handPaper([0, 0], SHEET)); joints.push([0, 0, 0])
  if (s.thing) { const m = gripAt(h, s.thing), l = s.long ?? 0.3; f.sheet([-l, -l / 2, 0, l / 2, l].map(x => Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return { at: [m[0] + x, m[1] + Math.cos(a) * s.thing!, m[2] + Math.sin(a) * s.thing!] as V3, paper: [(x / l + 1) / 2, (HAND_ROOM[1] + 2 + (k / 12) * 20) / SHEET[1]] as [number, number], mark: { bone: HAND, thing: 3, line: LINE.full, round: s.thing!, ink: INK.small } } }))) }
  const body = new Body(ink, f.geometry(), { bones: HAND + 1, number: 200, sheet, black: BLACK, joints, dial: 0.2 }); scene.add(body.mesh); bodies.push({ body, s, h })
}
const R = 0.0175, y = (d: number) => turn('y', d), x = (d: number) => turn('x', d), z = (d: number) => turn('z', d), views: [string, Bone[]][] = [['palm', [y(0)]], ['back', [y(180)]], ['thumb side', [y(-90)]], ['three quarters', [x(20), y(-40)]], ['stick upright', [z(90), y(-20)]], ['from the outside', [z(75), y(150)]]]
if (what === 'hands') {
views.forEach(([, seen], i) => add1({ side: 1, o: { closed: 1, r: R }, thing: R, long: 0.12, seen, at: [-0.55 + i * 0.22, 0.24] }))
;([[{ closed: 1, r: 0.011 }, 0.011, [x(20), y(-40)]], [{ closed: 1, r: 0.036 }, 0.036, [z(90), y(-30)]], [{ closed: 1, r: 0.036 }, 0.036, [z(80), y(150)]], [{ closed: 0.5, r: R }, R, [x(20), y(-40)]], [{ closed: 1, r: 0.004 }, 0, [x(20), y(-40)]], [{ closed: 1, r: 0.004 }, 0, [z(180), y(0)]]] as [Hold, number, Bone[]][]).forEach(([o, thing, seen], i) => add1({ side: i % 2 ? -1 : 1, o, thing: thing || undefined, long: thing > 0.03 ? 0.05 : 0.12, seen, at: [-0.55 + i * 0.22, 0] }))
;([[{ closed: 0 }, [y(0)]], [{ closed: 0 }, [y(180)]], [{ closed: 0 }, [y(-70)]], [{ closed: 0, flat: 1 }, [z(180), y(0)]], [{ closed: 1, r: 0.008, point: 1 }, [z(100), y(30)]], [{ closed: 0, flat: 0.4 }, [z(170), y(180)]]] as [Hold, Bone[]][]).forEach(([o, seen], i) => add1({ side: 1, o, seen, at: [-0.55 + i * 0.22, -0.24] }))
}

// ---- faces: a plain head with a nose that wears a painted face, once for every look, or turning
const FACES: Record<string, () => { base: string; draw: FaceDrawing; middle: number }> = { her: () => { const c = Object.fromEntries(Object.entries({ skin: '#f3ba8c', skinPale: '#fcd2a4', skinRed: '#e2866a', skinDeep: '#c4775c', hair: '#4b2f34', hairPale: '#74463c', white: '#fff4de', mouth: '#7a2230', tongue: '#e0705f', tooth: '#fff2da' }).map(([k, v]) => [k, underLamp(v)])) as never; return { base: (c as Record<string, string>).skin!, draw: herFace(c), middle: 1.072 } } }
const towners: { body: Body; at: [number, number]; turned: number; size: number; seed: number }[] = []
const heads: { body: Body; at: [number, number]; turned: number; look: (t: number) => Look }[] = []
if (what === 'faces' || what === 'turn') {
  const face = FACES[q.get('who') ?? 'her']!(), fine = num('fine', 1), room = faceRoom(fine), on = { at: [0, 0] as [number, number], sheet: room.size, fine }, e = new Easel(...room.size); paintFace(e, [0, 0], face.base, face.draw, { middle: face.middle, fine }); const sheet = e.texture(), paper = facePaper(on); Object.assign(window, { easel: e })
  const head = (at: [number, number], turned: number, look: (t: number) => Look): void => {
    const f = new Flesh(), tau = Math.PI * 2, mark = { bone: 0, thing: 1, line: LINE.soft, round: 0.16, ink: INK.never }, skin = (a: number, b: number): V3 => { const y = Math.sin(a) * Math.cos(b), zz = Math.sin(a) * Math.sin(b), chin = y < 0 ? 1 - 0.16 * y * y : 1; return [Math.cos(a) * 0.158 * chin + (y < -0.4 ? 0.006 : 0), y * 0.176, zz * (0.166 + (y < 0 ? 0.012 * Math.sin(-y * Math.PI) : 0))] }
    f.sheet([0, 0.18, 0.38, 0.6, 0.84, 1.1, 1.38, 1.7, 2.2, 2.8, 3.14].map(a => Array.from({ length: 21 }, (_, k) => { const p = skin(a, (k / 20) * tau); return { at: p, paper: paper(p[2], p[1]), mark } })))
    f.sheet(([[0.13, -0.02, 0.03], [0.163, -0.016, 0.026], [0.187, -0.006, 0.018], [0.196, -0.002, 0.004]] as const).map(([px, py, r]) => Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * tau; return { at: [px, py + Math.cos(a) * r * 0.9, Math.sin(a) * r] as V3, paper: paper(Math.sin(a) * r, py + Math.cos(a) * r * 0.9), mark: { ...mark, line: LINE.thin, round: 0.03 } } })), { back: true })
    const body = new Body(ink, f.geometry(), { bones: 1, number: 200, sheet, black: BLACK, dial: 0.2, again: faceAgain(on) }); scene.add(body.mesh); heads.push({ body, at, turned, look })
  }
  if (what === 'faces') { const rest: Look = { brows: 'rest', eyes: 'rest', mouth: 'rest' }, all: Look[] = [rest, ...room.drawn.map(d => ({ ...rest, [d.part]: d.name }) as Look)]; all.forEach((l, i) => head([-1.4 + (i % 8) * 0.4, 0.42 - Math.floor(i / 8) * 0.42], -90 + num('turn', 0), () => l)) }
  else { const says = 'hello, my lamp is out. can you help me?'; void says; [0, -28, -55, -90, 30].forEach((d, i) => head([-0.8 + i * 0.4, 0], -90 + d, t => faceAt(t, { mood: (q.get('mood') ?? 'calm') as never }))) }
}
// ---- the town: the heads of people in a row, by their names (who=65-first,s201), beside our girl's face. turned: each of them from several sides
if (what === 'town') {
  const { CAST } = await import('./cast'), { SHEET, HEAD, head: headOf } = await import('../src/world/life/town/head'), { paintTown, townPaint } = await import('../tools/paint/life/town'), { featuresOf, OWN } = await import('../src/world/life/town/looks')
  const wanted = q.get('who'), list = CAST.filter(p => !wanted || wanted.split(',').some(w => p.name === w || (w.endsWith('*') && p.name.startsWith(w.slice(0, -1))))).slice(num('from', 0), num('from', 0) + num('count', 99)), sides = (q.get('sides') ?? '-25').split(',').map(Number), cols = num('cols', 8); let n = 0
  for (const p of list) { const f = new Flesh(), looks = { ...featuresOf(p.look, p.seed), ...OWN[p.name] }; headOf(f, looks, 0); void HEAD; const e = paintTown(looks, townPaint(looks, p.colours, p.hat, p.trim)), sheet = e.texture(), geometry = f.geometry(); if (q.has('log')) console.warn(p.name, looks.top, f.tris)
    for (const d of sides) { const body = new Body(ink, geometry, { bones: 2, number: 200 + (n % 6) * 8, sheet, black: BLACK, dial: 0.2, faces: [0], again: faceAgain({ at: [0, 0], sheet: SHEET, fine: 0.75 }) }), c = n % cols, r = Math.floor(n / cols), k = looks.size; scene.add(body.mesh); n++; towners.push({ body, at: [(c - (cols - 1) / 2) * 0.5, -r * 0.56], turned: -90 + d, size: k, seed: p.seed }) } }
}
// ---- every sheet of the town as a picture, for tools/paint/town.mjs: colour above, ink below
if (what === 'sheets') {
  const { CAST } = await import('./cast'), { paintTown, townPaint } = await import('../tools/paint/life/town'), { featuresOf, OWN } = await import('../src/world/life/town/looks')
  const { paintClothes } = await import('../tools/paint/life/clothes'), { wearOf, OWN_WEAR } = await import('../src/world/life/town/wear')
  Object.assign(window, { names: CAST.map(p => p.name), list: CAST.map(p => [p.name, p.look.build, p.look.head, p.look.extra ?? '', p.seed, p.colours.skin]), sheet: async (name: string, clothes = false): Promise<string> => {
    const p = CAST.find(x => x.name === name)!, looks = { ...featuresOf(p.look, p.seed), ...OWN[name] }, paint = townPaint(looks, p.colours, p.hat, p.trim), e = clothes ? paintClothes({ ...wearOf(p.look, p.seed, looks, p.colours), ...OWN_WEAR[name] }, paint.face, p.seed) : paintTown(looks, paint), { data, width, height } = e.texture().image as unknown as { data: Uint8Array; width: number; height: number }, n = width * height * 4, all = new ImageData(width, height * 2)
    for (let i = 0; i < n; i += 4) { all.data[i] = data[i]!; all.data[i + 1] = data[i + 1]!; all.data[i + 2] = data[i + 2]!; all.data[n + i] = all.data[n + i + 1] = all.data[n + i + 2] = data[i + 3]!; all.data[i + 3] = all.data[n + i + 3] = 255 }
    const c = new OffscreenCanvas(width, height * 2); c.getContext('2d')!.putImageData(all, 0, 0); const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(t)
  } })
}
// ---- people from head to boots, painted just now: what=dressed&who=65-first,65-strings&turn=-25 (or several sides=..)
const folks: { self: import('../src/world/life/town/somebody').Somebody; at: [number, number]; turned: number; seed: number }[] = []
if (what === 'dressed') {
  const { CAST } = await import('./cast'), { paintTown, townPaint } = await import('../tools/paint/life/town'), { paintClothes } = await import('../tools/paint/life/clothes'), { featuresOf, OWN } = await import('../src/world/life/town/looks'), { wearOf, OWN_WEAR } = await import('../src/world/life/town/wear'), { Somebody } = await import('../src/world/life/town/somebody')
  const wanted = q.get('who') ?? '65-first,65-strings', list = CAST.filter(p => wanted.split(',').some(w => p.name === w || (w.endsWith('*') && p.name.startsWith(w.slice(0, -1))))).slice(num('from', 0), num('from', 0) + num('count', 99)), sides = (q.get('sides') ?? '-25').split(',').map(Number); let n = 0; const all = list.length * sides.length, gap = num('gap', 0.85)
  for (const p of list) { const looks = { ...featuresOf(p.look, p.seed), ...OWN[p.name] }, paint = townPaint(looks, p.colours, p.hat, p.trim), wear = { ...wearOf(p.look, p.seed, looks, p.colours), ...OWN_WEAR[p.name] }, sheets = { head: paintTown(looks, paint).texture(), wear: paintClothes(wear, paint.face, p.seed).texture() }; console.warn(p.name, wear.cut, wear.neck, wear.sleeve, wear.weave)
    for (const d of sides) { const self = new Somebody(ink, { name: p.name, look: p.look, seed: p.seed, skin: p.colours.skin }, p.seed, 216 + (n % 3) * 8, [null, null], sheets); scene.add(self.mesh); folks.push({ self, at: [(n++ - (all - 1) / 2) * gap, 0], turned: d, seed: p.seed }) } }
}
const moods = q.get('mood') ?? 'calm'
const picture = (t: number): void => { for (const f of folks) { const w = Number(q.get('walk') ?? 0); f.self.move(1 / 60, { at: [f.at[0] + (w ? ((t * w) % 1.2) - 0.6 : 0), 0, 0], yaw: Math.PI / 2 + (f.turned * Math.PI) / 180, reach: [null, null], grips: [{ closed: 0.32 }, { closed: 0.32 }], sway: 0, turn: num('head', 0), nod: 0 }); f.self.face(t, { mood: 'calm' }); f.self.light(new Vector3(f.at[0], 0, 0), { time: t, zone: 1, camera, s: -999, z: 0 }) } for (const { body, s, h } of bodies) { const place = chain(shift([s.at[0], s.at[1], 0]), ...s.seen, shift([0, 0.065, 0])); body.pose([...pose(h, s.o), shift([0, 0, 0])].map(b => chain(place, b))); body.light({ at: new Vector3(s.at[0], s.at[1], 0), time: t, zone: 1, camera }) } for (const h of heads) { show(h.body, h.look(t)); h.body.pose([chain(shift([h.at[0], h.at[1], 0]), turn('y', h.turned))]); h.body.light({ at: new Vector3(h.at[0], h.at[1], 0), time: t, zone: 1, camera }) } for (const h of towners) { show(h.body, faceAt(t, { mood: moods as never, seed: h.seed })); const m = chain(shift([h.at[0], h.at[1], 0]), turn('y', h.turned), grow(h.size)); h.body.pose([m, m]); h.body.light({ at: new Vector3(h.at[0], h.at[1], 0), time: t, zone: 1, camera }) } ink.render(scene, camera, town, 0, t) }
picture(0); picture(1); Object.assign(window, { picture, bodies, ink, easel, ready: true })
