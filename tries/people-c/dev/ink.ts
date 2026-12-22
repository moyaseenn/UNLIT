// The ink test: plain bodies, a lamp that walks round them, the same moment painted in several ways side by side.
// Driven by tools/people/ink.mjs (pictures, films) and ink-measure.mjs (numbers). Nothing here is used by the game.
import { BackSide, Color, DepthTexture, DoubleSide, FrontSide, GLSL3, Matrix3, Matrix4, Mesh, NearestFilter, PerspectiveCamera, PlaneGeometry, RawShaderMaterial, Scene, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type IUniform } from 'three'
import { brush, drawings, drawn, VARIANTS } from './ink-drawn'
import { BONES, FOOT_FRAG, FRAG, LAMP_FRAG, PARTS, ROOM_FRAG, ROOM_VERT, VERT } from './ink-paint'
import { arm, ball, coat, mannequin, type Body } from './ink-shapes'

const canvas = document.getElementById('view') as HTMLCanvasElement
const gl = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); gl.autoClear = false; gl.outputColorSpace = 'srgb-linear'
const makers = { ball, arm, coat, man: () => mannequin(), light: () => mannequin(0.03), far: () => mannequin(0.045, 0.42) }, bodies = new Map<string, Body>()
type Shape = keyof typeof makers
const bodyOf = (name: Shape): Body => { let b = bodies.get(name); if (!b) bodies.set(name, b = makers[name]()); return b }
const hex = (h: string): Vector3 => { const c = new Color(); c.setStyle(h, 'srgb-linear'); return new Vector3(c.r, c.g, c.b) }
/** what is left of every colour on a street gone dark, in shade and under the moon (picked from a picture of the game) */
const dark = ['#181b4e', '#2b3079'].map(hex)
// light, shade, moon for each colour: the shade keeps two thirds of the brightness and turns to violet or deeper red
const paint = [['#eda948', '#8d5058', '#a0686a'], ['#d9563a', '#7c2c46', '#8f3b54'], ['#efbf88', '#94676f', '#a87f84'], ['#4c9c8e', '#2d4c6b', '#3a6079'], ['#7a4a3c', '#40294a', '#533652'], ['#b57f42', '#5d3b4e', '#704b59']].map(c => c.map(hex))

/** The black hangs on the lamp like on a slack rope: the light may wander `off` degrees before the black follows at all.
    With `rate` it is drawn again in jumps, at most so many times a second. Without, it slides after the lamp. */
const hold = { off: 7, rate: 0 }
/** One body and everything the paint has to know about it. */
interface Actor { body: Body; way: number; /** its own `hold.off` */ off?: number; at: Vector3; beat: number; bones: Matrix4[]; lampAt: Vector3[]; keyAt: Vector3[]; lampView: Vector3; keyView: Vector3; coolView: Vector3; /** how much lamp gets here, and where that is going */ warm: number; goal: number; /** from which hand the light for the black comes */ hand: number; /** which drawing it shows, and how long it has flowed out of the one before */ side: number; flow: number; last: number; drawings: number; skin: RawShaderMaterial; hull: RawShaderMaterial; far: RawShaderMaterial; mesh: Mesh; line: Mesh; foot: Mesh }
interface View { rect: [number, number, number, number]; scene: Scene; actors: Actor[]; tall: number; middle: number }
interface Ask { shape: Shape; way: number; rect: View['rect']; /** its own way of holding the light, its own dial, only so many layers */ off?: number; dial?: number; upTo?: number; /** strength of the cool strokes */ rim?: number; /** 0 = the outer line stays dark in the dark */ night?: number; /** a street gone dark: a flat wall of this colour, and where no lamp is people only have two blues left */ wall?: string; /** several bodies in one picture: where they stand, their beat, their colour */ row?: { x: number; z?: number; beat?: number; color?: number }[]; /** how many metres the picture is high, and which height is in its middle */ tall?: number; middle?: number }
/** 'skin' = the body moves for the light but is drawn standing, so every dot of the picture stays one place on the skin */
type Still = boolean | 'skin'
let views: View[] = [], time = 0, still: Still = false
const cam = new PerspectiveCamera(24, 1, 0.5, 40), lamp = new Vector3(), moon = new Vector3(-0.5, 0.72, 0.46).normalize(), depth = new WebGLRenderTarget(8, 8, { minFilter: NearestFilter, magFilter: NearestFilter, depthTexture: new DepthTexture(8, 8, UnsignedIntType) })
const shared: Record<string, IUniform> = { tBrush: { value: brush() }, tDrawn: { value: drawn() }, tDepth: { value: depth.depthTexture }, uLampPos: { value: lamp }, uNearFar: { value: new Vector2(cam.near, cam.far) }, uDot: { value: 0.001 }, uShow: { value: 0 }, uDial: { value: 0 }, uUpTo: { value: 9 }, uRim: { value: 1 }, uNight: { value: 1 }, uGone: { value: dark }, uStreet: { value: 0 }, uSize: { value: new Vector2() }, uOrigin: { value: new Vector2() } }
const kinds = Object.keys(drawings), fill = <T>(a: T[], n: number, f: () => T): T[] => { while (a.length < n) a.push(f()); return a }, v3 = (): Vector3 => new Vector3()

const room = (view: { middle: number }, foot: number, wallColor?: string): Mesh[] => {
  const make = (fragmentShader: string, more: Record<string, IUniform> = {}, soft = false): RawShaderMaterial => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: ROOM_VERT, fragmentShader, uniforms: { ...shared, uWarm: { value: 1 }, uFoot: { value: new Vector4(0, view.middle, foot, 0) }, uWall: { value: new Vector4(...(wallColor ? hex(wallColor).toArray() : [0, 0, 0]), wallColor ? 1 : 0) }, ...more }, transparent: soft, depthWrite: !soft })
  const wall = new Mesh(new PlaneGeometry(60, 9), make(ROOM_FRAG)), floor = new Mesh(new PlaneGeometry(60, 12), wall.material), bulb = new Mesh(new PlaneGeometry(1, 1), make(LAMP_FRAG, { uSoft: { value: 0 } })), glow = new Mesh(new PlaneGeometry(1, 1), make(LAMP_FRAG, { uSoft: { value: 1 } }, true))
  wall.position.set(0, 4.5, -2.6); floor.rotation.x = -Math.PI / 2; floor.position.z = 3.4; bulb.name = glow.name = 'lamp'; glow.renderOrder = 5
  for (const m of [wall, floor, bulb, glow]) m.frustumCulled = false
  return [wall, floor, bulb, glow]
}
const actor = (body: Body, way: number, at: Vector3, beat: number, color?: number): Actor => {
  const s = body.skin, geo = s.geometry(), lampAt = fill([], BONES, v3), keyAt = fill([], BONES, v3), bones = fill([], BONES, () => new Matrix4()), lampView = v3(), keyView = v3(), coolView = v3()
  // the usual radius of every part, so the brush strokes keep one size all over it
  const usual = s.parts.map((_, k) => { let sum = 0, n = 0; for (let i = 0; i < s.pos.length / 3; i++) if (s.part[i * 4] === k) { sum += s.mass[i * 4]!; n++ } return n ? sum / n : 0.1 }), v4 = (): Vector4 => new Vector4()
  const front = fill(s.parts.map((p, k) => { const a = new Vector3(...p.axis), f = new Vector3(...p.front); f.addScaledVector(a, -f.dot(a)).normalize(); return new Vector4(f.x, f.y, f.z, usual[k]) }), PARTS, v4), axis = fill(s.parts.map(p => new Vector4(...p.axis, p.fold ?? 0)), PARTS, v4)
  const kind = fill(s.parts.map(p => new Vector4(Math.max(0, kinds.indexOf(p.kind)) * VARIANTS, p.kind === 'ball' ? 1 : p.kind === 'small' ? 2 : 0, drawings[p.kind]?.round ?? 1, p.clear ?? 0)), PARTS, v4)
  const u: Record<string, IUniform> = { ...shared, uPal: { value: paint.map((c, i) => i === 1 && color !== undefined ? paint[color]! : c).flat() }, uWarm: { value: 1 }, uBones: { value: bones }, uLampAt: { value: lampAt }, uKeyAt: { value: keyAt }, uFront: { value: front }, uAxis: { value: axis }, uKind: { value: kind }, uWay: { value: way }, uVariant: { value: 0 }, uOld: { value: 0 }, uFlow: { value: 1 }, uLine: { value: 0.0042 * Math.max(0.75, Math.min(1.8, body.height)) }, uLampView: { value: lampView }, uKeyView: { value: keyView }, uCoolView: { value: coolView } }
  const make = (hull: number, side: 0 | 1 | 2, fragmentShader = FRAG): RawShaderMaterial => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader, uniforms: { ...u, uHull: { value: hull } }, side })
  const far = make(0, DoubleSide, 'precision mediump float; out vec4 o; void main() { o = vec4(1.); }'), skin = make(0, FrontSide), hull = make(way > 1 ? 2 : 1, BackSide), mesh = new Mesh(geo, skin), line = new Mesh(geo, hull)
  for (const m of [mesh, line]) { m.frustumCulled = false; m.position.copy(at) } mesh.name = 'body'
  const foot = new Mesh(new PlaneGeometry(1, 1), new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: ROOM_VERT, fragmentShader: FOOT_FRAG, uniforms: { ...shared, uFeet: { value: at } } })); foot.rotation.x = -Math.PI / 2; foot.position.set(at.x, 0.004, at.z)
  return { body, way, at, beat, bones, lampAt, keyAt, lampView, keyView, coolView, warm: 1, goal: 1, hand: 1, side: 0, flow: 1, last: -9, drawings: 0, skin, hull, far, mesh, line, foot }
}

const M3 = new Matrix3(), P = new Vector3(), A = new Vector3(), B = new Vector3()
/** The black has its own light. It stands on the lamp's side (`hand`: 1 = right, -1 = left), a little above and never straight in front or behind,
    so there is always some black and never a body that is all black. Without a lamp it is the moon. */
const toKey = (l: Vector3, warm: number, hand: number, out: Vector3): void => { out.set(hand * Math.max(l.x * hand, 0.45), l.y * 0.4 + 0.35, Math.min(0.12, Math.max(0, l.z))).multiplyScalar(warm).addScaledVector(moon, 0.2 + 0.8 * (1 - warm)).normalize() }
/** Where light comes from, for every bone in its own resting frame, so the black sticks to the skin while a body moves. */
const relight = (a: Actor, dt: number): void => {
  const fresh = a.last < 0, many = a.body.skin.bones.length > 3, slack = (a.off ?? hold.off) * Math.PI / 180
  // the lamp comes in three steps, and a step is only taken back a good way further out
  P.copy(a.at); P.y = a.body.middle; const d = P.distanceTo(lamp), level = (x: number): number => x < 2.3 ? 1 : x < 3.3 ? 0.5 : 0; a.goal = Math.max(level(d), Math.min(a.goal, level(d - 0.25))); if (fresh) a.goal = level(d)
  a.warm = fresh ? a.goal : a.warm + (a.goal - a.warm) * Math.min(1, dt * 9); for (const m of [a.skin, a.hull]) m.uniforms.uWarm!.value = a.warm
  // the lamp has to be clearly on the other side before the black changes sides
  A.copy(lamp).sub(P).normalize(); if (fresh ? A.x * a.hand < 0 : A.x * a.hand < -0.15) a.hand = -a.hand
  const now = a.body.skin.bones.map((b, i) => {
    P.set(...b.at); if (many) P.y -= 0.12; P.applyMatrix4(a.bones[i]!).add(a.at); A.copy(lamp).sub(P).normalize(); toKey(A, a.warm, a.hand, B); M3.setFromMatrix4(a.bones[i]!).transpose()
    return [A.clone().applyMatrix3(M3).normalize(), B.clone().applyMatrix3(M3).normalize()] as const
  })
  const wide = (i: number): number => Math.max(a.warm > 0.02 ? now[i]![0].angleTo(a.lampAt[i]!) : 0, now[i]![1].angleTo(a.keyAt[i]!)), free = a.way < 2 || fresh; let moved = false
  if (free || hold.rate) { if (free || (now.some((_, i) => wide(i) > slack) && time - a.last > 1 / hold.rate - 1e-4)) { now.forEach(([l, k], i) => { a.lampAt[i]!.copy(l); a.keyAt[i]!.copy(k) }); moved = true } }
  else now.forEach((n, i) => { for (const [k, held] of [a.lampAt[i]!, a.keyAt[i]!].entries()) { const off = n[k]!.angleTo(held); if (off > slack) { held.lerp(n[k]!, Math.min(off - slack, dt * 9) / off).normalize(); moved = true } } })
  const u = a.skin.uniforms; if (a.flow < 1) { a.flow = Math.min(1, a.flow + dt / 0.25); u.uFlow!.value = a.flow }
  if (!moved) return
  a.last = time; a.drawings++; P.copy(a.at); P.y = a.body.middle; A.copy(lamp).sub(P).normalize(); toKey(A, a.warm, a.hand, B); if (fresh || A.angleTo(a.lampView) > slack) { a.lampView.copy(A); a.keyView.copy(B) }
  // the cool strokes sit away from the lamp, and where no lamp is they are the moon's
  a.coolView.copy(a.lampView).multiplyScalar(-a.warm).addScaledVector(moon, 1 - a.warm)
  // every side of the light has its own drawing, so the same light always gives the same black. The old one flows into the new one.
  const side = Math.floor((Math.atan2(a.keyView.x, a.keyView.z) / Math.PI + 1) * 4 + 0.5) % VARIANTS
  if (side !== a.side) { u.uOld!.value = a.side; u.uVariant!.value = a.side = side; u.uFlow!.value = a.flow = fresh ? 1 : 0 }
}
const render = (): void => {
  const H = canvas.height; gl.setRenderTarget(null); gl.setScissorTest(false); gl.setClearColor(0x120f24, 1); gl.clear()
  for (const v of views) {
    // a wide picture is taken from further away, as in the game, so nobody at the side gets stretched
    const [x, y, w, h] = v.rect; cam.aspect = w / h; cam.fov = Math.min(24, Math.atan(Math.tan(0.37) / cam.aspect) * 360 / Math.PI); const dist = v.tall / (2 * Math.tan(cam.fov * Math.PI / 360)); cam.position.set(0, v.middle + dist * 0.07, dist); cam.lookAt(0, v.middle, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    shared.uDot!.value = 2 * Math.tan(cam.fov * Math.PI / 360) / h; (shared.uSize!.value as Vector2).set(w, h); (shared.uOrigin!.value as Vector2).set(x, H - y - h)
    for (const m of v.scene.children) { if (m.name === 'lamp') { m.position.copy(lamp); m.quaternion.copy(cam.quaternion) } m.visible = m.name === 'body' }
    if (depth.width !== w || depth.height !== h) depth.setSize(w, h)
    // first only how far away everything is, then the picture
    for (const a of v.actors) a.mesh.material = a.far
    gl.setRenderTarget(depth); gl.setViewport(0, 0, w, h); gl.setScissorTest(false); gl.clear(); gl.render(v.scene, cam)
    for (const a of v.actors) a.mesh.material = a.skin; for (const m of v.scene.children) m.visible = true
    gl.setRenderTarget(null); gl.setViewport(x, H - y - h, w, h); gl.setScissor(x, H - y - h, w, h); gl.setScissorTest(true); gl.render(v.scene, cam)
  }
}
/** The lamp walks round once in eight seconds on arm's height and swings in the hand like a real one. Or it is carried along a row, in front one way and behind on the way back. */
const swing = { size: 0.03, round: 1, from: 0.9, row: 0, wide: 5.4 }
const walk = (t: number): void => {
  const bob = swing.size * Math.sin(t * 12.6 + 1)
  if (swing.row) { const k = t / swing.row % 2, there = k < 1, u = there ? k : 2 - k; lamp.set((u * 2 - 1) * swing.wide, 1.15 + bob, there ? 1.05 : -1.05); return }
  const a = t / 8 * Math.PI * 2 * swing.round + swing.from + swing.size * Math.sin(t * 12.6) * 0.6, r = 1.35 + swing.size * Math.sin(t * 9.1); lamp.set(Math.sin(a) * r, 1.25 + 0.06 * Math.sin(t * 2.1) + bob, Math.cos(a) * r)
}
const think = (dt: number): void => {
  time += dt; walk(time)
  for (const v of views) { const low = v.middle < 0.6 ? 0.45 : 0; lamp.y -= low; for (const a of v.actors) { a.body.pose(still === true ? 0.35 : time + a.beat, a.bones); relight(a, dt); if (still === 'skin') a.body.pose(0.35, a.bones) } lamp.y += low }
}
const step = (dt: number): void => { think(dt); render() }
const set = (list: Ask[], w: number, h: number): number[] => {
  gl.setPixelRatio(1); gl.setSize(w, h, false); canvas.style.width = innerWidth + 'px'; canvas.style.height = innerWidth * h / w + 'px'
  for (const v of views) for (const a of v.actors) { a.mesh.geometry.dispose(); a.skin.dispose(); a.hull.dispose(); a.far.dispose() }
  views = list.map(l => {
    const body = bodyOf(l.shape), aspect = l.rect[2] / l.rect[3], tall = l.tall ?? Math.max(body.height * 1.22, body.wide * 1.3 / aspect), middle = l.middle ?? (l.tall ? l.tall * 0.42 : body.middle), scene = new Scene()
    const actors = (l.row ?? [{ x: 0 }]).map(r => actor(body, l.way, new Vector3(r.x, 0, r.z ?? 0), r.beat ?? 0, r.color)); for (const a of actors) { a.off = l.off; for (const m of [a.skin, a.hull]) { if (l.dial !== undefined) m.uniforms.uDial = { value: l.dial }; if (l.upTo !== undefined) m.uniforms.uUpTo = { value: l.upTo }; if (l.rim !== undefined) m.uniforms.uRim = { value: l.rim }; if (l.night !== undefined) m.uniforms.uNight = { value: l.night }; if (l.wall) m.uniforms.uStreet = { value: 1 } } }
    scene.add(...room({ middle }, l.row || l.wall ? 0 : body.skin.bones.length > 3 ? 0.34 : body.height < 0.9 ? 0.42 : 0, l.wall), ...actors.flatMap(a => l.row ? [a.mesh, a.line, a.foot] : [a.mesh, a.line])); return { rect: l.rect, scene, actors, tall, middle }
  })
  time = 0; return views.flatMap(v => v.actors.map(a => a.body.skin.tri.length / 3))
}
Object.assign(window, { set, step, think, gl, hold, swing, lamp, shared, go: (t: number) => { time = t; for (const v of views) for (const a of v.actors) a.last = -9; step(0) }, still: (on: Still) => { still = on }, views: () => views, ready: true })
