import { Color, DoubleSide, GLSL3, Group, Mesh, PerspectiveCamera, PlaneGeometry, RawShaderMaterial, Scene, Vector3 } from 'three'
import { Glyphs } from '../src/render/glyphs'
import { Ink } from '../src/render/ink'
import { loadPaint, OwnSheets, stack } from '../src/render/paint/load'
import { LAYERS, PAINT, STRIPS } from '../src/render/paint/names'
import { strips } from './paint-sheet'
import { Pen, Sink, wedges } from '../src/world/pen'
import { veilMaterial, veilMesh } from '../src/render/paint/veil'
import { MAT } from '../src/world/palette'
import { Make } from '../src/world/make'

// The painted style in our own renderer.
//   /dev/paint.html?what=row|plank|tower|names(&names=strips|colours|marks) &light=lit|half|dark|day &show=finished|paint|gray &ink=pen|none &cam=near|game|close|write &at=metres &run &q=level &full &lan=metres &hold
//   &bg=plain (or any colour, &bg=465c69): nothing but the thing itself, on one even colour, with only its shadow under it. That's for judges
const q = new URLSearchParams(location.search), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d), pick = (k: string, d: string) => q.get(k) ?? d
const t0 = performance.now(); await Glyphs.ready()
const ink = new Ink(document.getElementById('view') as HTMLCanvasElement); ink.shadowOn = !q.has('noshadow'); ink.painted = pick('ink', 'pen') !== 'old'; ink.setLevel(num('q', 5))
const t1 = performance.now(), sheet = await loadPaint(ink.gl, strips, q.has('half') ? 2 : 1); ink.gl.getContext().finish(); const tPaint = performance.now() - t1
const full = q.has('full') ? stack(Uint8Array.from((await Promise.all(STRIPS.map(async s => [...new Uint8Array(await (await fetch(`/.cache/paint/${s.name}.rgba`)).arrayBuffer())]))).flat()), 1024, 256) : undefined
ink.setPaint(sheet, full)
const own = new OwnSheets(ink.gl, 6, q.has('half') ? 2 : 1); ink.setOwn(own); if (q.get('what') === 'tower') await own.want('tower', '/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/sheet/tower-sheet.png')
const plain = q.has('bg') ? new Color('#' + pick('bg', '').replace(/^(plain|)$/, '435a67')).convertLinearToSRGB() : undefined; if (plain) Make.prototype.ground = () => {} // her pictures 10, 11 and 14 measure 435a67
const what = pick('what', 'row'), proof = what === 'proof' ? await ((await import.meta.glob('./paint-proof.ts')['./paint-proof.ts']!()) as typeof import('./paint-proof')).proof(ink, q) : undefined, build = proof ? () => ({ lamps: [], veils: [] }) : what === 'names' ? (await import('./paint-names')).names : what === 'tower' ? (q.has('mine') ? (await import(/* @vite-ignore */ '/.cache/tower/' + q.get('mine') + '.ts')).tower : (await import('./paint-tower')).tower) : what === 'plants' ? (await import('./paint-plants')).plants : what === 'plank' ? (await import('./paint-row')).planks : (await import('./paint-row')).row
const t2 = performance.now(), sink = new Sink(true), over = new Sink(true), pen = new Pen(sink); pen.marks = over
pen.free(0, 0, 0); pen.casts = true; pen.zone = 1; const { lamps, veils } = build(pen, q); const tBuild = performance.now() - t2
const scene = new Scene(), town = new Group(), solid = ink.paintMaterial({ full: q.has('full') }), marks = ink.paintMaterial({ mark: true }), old = ink.worldMaterial(), solids: Mesh[] = [], tops: Mesh[] = []
for (const g of wedges(sink)) { const m = new Mesh(g, solid); m.userData.s = 0; solids.push(m); town.add(m) }
for (const g of over.count ? wedges(over, 1, false) : []) { const m = new Mesh(g, marks); m.renderOrder = 3; m.userData.noShadow = true; tops.push(m); if (!q.has('nomarks')) scene.add(m) }
scene.add(town); if (proof) town.add(proof.group); if (!q.has('noveil') && veils.length) scene.add(veilMesh(veils, veilMaterial(ink.shared)))
if (plain) ink.brush.uPlain!.value.set(plain.r, plain.g, plain.b, 1)
if (plain && !proof) { // an even floor in the colour of the background: all one sees of it is the shadow that falls on it
  const floor = new Mesh(new PlaneGeometry(60, 18).rotateX(-Math.PI / 2).translate(0, 0, -1), new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, uniforms: { ...ink.shared, uTone: { value: plain } },
    vertexShader: 'in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `precision highp float; precision highp sampler2DShadow; in vec3 vW; uniform vec3 uTone, uShDir; uniform vec4 uShWin; uniform sampler2DShadow tShadow; uniform sampler2D tNoise; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
      void main() { float k = 2.5 - vW.z, s = 0.; vec2 u = (vec2(vW.x + uShDir.x * k, vW.y - uShDir.y * k) - uShWin.xz) * uShWin.yw; for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = .16 + .045 * float(i); s += texture(tShadow, vec3(u + vec2(cos(a), sin(a)) * r * uShWin.yw, (vW.z + 12.) / 30. - .003)); }
        o0 = vec4(uTone * mix(.62, 1., uShDir.z < .5 ? 1. : s / 12.), 0.); o1 = vec4(.5, .5, 4. / 255., 16. / 255.); }` })); scene.add(floor) }
const live = q.has('body') ? await (await import('./paint-body')).bodies(ink, q) : undefined; if (live) scene.add(live.group)
const u = ink.shared, L = pick('light', 'lit'), S = pick('show', 'finished'), noLine = pick('ink', 'pen') === 'none'
u.uShow!.value = S === 'paint' ? 1 : S === 'gray' ? 2 : S === 'black' ? 3 : 0; u.uDay!.value = L === 'day' ? 1 : 0; ink.ink.uLine!.value = noLine ? 0 : num('pen', 1)
if (q.has('town')) u.uTown!.value = num('town', 0.62)
if (q.has('w')) ink.brush.uWide!.value = num('w', 0.045)
ink.ink.uSkyInk!.value = ['#57509a', '#393a82', '#262b66', '#191e50'].map(h => new Color(h).convertLinearToSRGB())
const zone = ink.zones[1]!; ink.spans[1]!.set(-1e4, 1e4, 1e4, 0); zone.set(-14, 1, 1, L === 'dark' ? -1 : L === 'half' ? num('reach', 14.6) : 90)
const cam = pick('cam', 'near'), camera = new PerspectiveCamera(num('fov', 35), 16 / 9, 0.5, 400), floor = num('floor', 0)
const rig = cam === 'game' ? { dist: 22.15, up: 5.4 + num('lift', 0), aim: 4.5 + num('lift', 0) } : cam === 'write' ? { dist: 1 + 6.6 / 2 / Math.tan((17.5 * Math.PI) / 180), up: floor * 3.6 + 3.1, aim: floor * 3.6 + 3.1 } : cam === 'close' ? { dist: num('dist', 4), up: num('up', 1.6), aim: num('aim', 1.2) } : { dist: 13.4, up: 3.4, aim: 2.05 }
const size = () => { const d = num('dpr', Math.min(2, devicePixelRatio)); ink.resize(innerWidth, innerHeight, d); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }; addEventListener('resize', size); size()
let at = num('at', 0), time = num('time', 0)
const aimed = q.has('eye') ? { eye: pick('eye', '').split(',').map(Number), look: pick('look', '0,0,0').split(',').map(Number) } : undefined
const draw = (dt: number) => {
  time += dt; if (live?.x) at = live.x(time); if (aimed) { camera.position.set(aimed.eye[0]!, aimed.eye[1]!, aimed.eye[2]!); camera.lookAt(new Vector3(aimed.look[0], aimed.look[1], aimed.look[2])) } else { camera.position.set(at + num('side', 0), rig.up, rig.dist); camera.lookAt(new Vector3(at, rig.aim, 0)) } camera.updateMatrixWorld(); proof?.look(camera)
  const near = lamps.map((l, i) => ({ l, i })).sort((a, b) => Math.abs(a.l[0] - at) - Math.abs(b.l[0] - at)).slice(0, 16); u.uLampN!.value = near.length; near.forEach(({ l, i }, k) => { ink.lamps[k]!.set(l[0], l[1], l[2], l[3] * Ink.breath(i + 1, time)); ink.only[k]!.set((l as number[])[4] ?? -1e5, (l as number[])[5] ?? 1e5) })
  live?.move(time, camera)
  const lan = q.has('lan') ? num('lan', 0) : q.has('run') ? at - 0.4 : -999; ink.carry(lan, num('lany', 1.75), num('lanz', 1.9), lan < -900 ? 0.01 : 4.1); if (live && live.lamp.y > -900) ink.carry(live.lamp.x, live.lamp.y, live.lamp.z, 4.1)
  ink.brush.uFocus!.value = proof ? 25 : aimed ? Math.hypot(...aimed.eye.map((x, i) => x - aimed.look[i]!)) : rig.dist; ink.render(scene, camera, town, 0, time)
}
let dir = 1; const run = (dt: number) => { at += dir * 4.2 * dt; if (at > 9) dir = -1; if (at < -9) dir = 1 }
const info = () => ({ calls: ink.calls, tris: ink.tris, corners: sink.count, marks: over.tris, paintMs: Math.round(tPaint), buildMs: Math.round(tBuild), allMs: Math.round(t2 - t0), layers: LAYERS, bodies: live?.tris })
/** How long the graphics chip needs for one picture, by its own clock, in ms: the middle of n. Several ways of drawing take turns, so that other programs disturb them all alike. */
const show = (m: Mesh[], on: boolean) => m.forEach(x => { x.visible = on }), ways: Record<string, () => void> = {
  new: () => { solids.forEach(m => { m.material = solid }); show(solids, true); show(tops, true); ink.painted = true },
  nomarks: () => { solids.forEach(m => { m.material = solid }); show(solids, true); show(tops, false); ink.painted = true },
  oldline: () => { solids.forEach(m => { m.material = solid }); show(solids, true); show(tops, true); ink.painted = false },
  old: () => { solids.forEach(m => { m.material = old }); show(solids, true); show(tops, false); ink.painted = false },
  empty: () => { show(solids, false); show(tops, false); ink.painted = true },
}
const clock = async (list = ['new'], n = 60) => {
  const gl = ink.gl.getContext() as WebGL2RenderingContext, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number } | null, out: Record<string, number[]> = {}, px = new Uint8Array(4)
  for (let i = 0; i < n + 5; i++) { at += 0.05; for (const w of list) {
    ways[w]!(); const t = performance.now(); let query: WebGLQuery | null = null; if (ext) { query = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, query!) }
    draw(0.016); if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let ms = performance.now() - t
    if (query) { while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) await new Promise(r => setTimeout(r, 0)); ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(query) }
    if (i > 4) (out[w] ??= []).push(ms) } }
  ways.new!(); return Object.fromEntries(Object.entries(out).map(([k, v]) => { v.sort((x, y) => x - y); return [k, [0.1, 0.5, 0.9].map(q => +v[Math.floor(v.length * q)]!.toFixed(2))] }))
}
Object.assign(window, { ink, draw, clock, info, go: (x: number) => { at = x }, step: (dt: number) => { run(dt); draw(dt) }, scene, camera, MAT, PAINT })
draw(0); Object.assign(window, { ready: true })
if (!q.has('hold')) { let last = performance.now(); const loop = (now: number) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (q.has('run')) run(dt); draw(dt); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
