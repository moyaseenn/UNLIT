// Is it the light or the paint? The practice house with its own finished paint, drawn by OUR renderer under OUR light, from the same cameras as in the practice (table/house, read only, stays out of the game).
//   /dev/paint.html?what=proof&cam=10&bg=plain   &only=^sign,^ring   &lamp=hers (its place and height as hers, the default) or ours   &hull=0 leaves out the black copies
import { BackSide, BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DoubleSide, FrontSide, GLSL3, Group, LinearMipmapLinearFilter, Mesh, RawShaderMaterial, TextureLoader, Vector2, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../src/render/ink'
import { HEAD, LIGHT } from '../src/render/paint/light'
import { spotOf } from '../src/render/paint/names'
import { MAT } from '../src/world/palette'
import { pieces } from '../../paint-stone/house/src/build.ts'
import '../../paint-stone/house/src/all.ts'
import { views } from '../../paint-stone/house/src/views.ts'
import { glossOf } from '../../paint-stone/house/src/gloss.ts'
import { bounceOf } from '../../paint-stone/house/src/bounce.ts'

const FROM = '/@fs/Users/yaseenmo/Developer/unlit-try/paint-stone/house/sheets/'
const VERT = /* glsl */ `${HEAD}in vec3 position, normal, aS; in vec2 uv; in vec4 aHang; uniform mat4 viewMatrix, projectionMatrix; out vec3 vW, vN, vS; out vec2 vU; flat out vec2 vH;
void main() { vW = position; vN = normal; vS = aS; vU = uv; vH = aHang.xy; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`
const FRAG = /* glsl */ `${HEAD}in vec3 vW, vN, vS; in vec2 vU; flat in vec2 vH; uniform mat4 viewMatrix; uniform vec3 cameraPosition, uGlow, uLeft, uNear; uniform sampler2D uMap; uniform float uCut, uBehind, uShine, uTight; uniform vec2 uPer; uniform int uShow;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${LIGHT}
float height(vec2 at, float blur) { return smoothstep(.0, .36, dot(texture(uMap, at, blur).rgb, vec3(.3333))); }
vec3 cutIn(vec3 n) { // as the practice does it
  vec3 px = dFdx(vW), py = dFdy(vW); vec2 a = dFdx(vU) / uPer, b = dFdy(vU) / uPer; float d = a.x * b.y - b.x * a.y; if (abs(d) < 1e-12) return n;
  vec3 along = (px * b.y - py * a.y) / d, over = (py * a.x - px * b.x) / d, tilt = vec3(0.);
  for (int i = 0; i < 3; i++) { float r = i == 0 ? .007 : i == 1 ? .016 : .034, blur = float(i) * 1.1; vec2 x = vec2(r, 0.) * uPer, y = vec2(0., r) * uPer;
    tilt += (along / dot(along, along) * (height(vU + x, blur) - height(vU - x, blur)) + over / dot(over, over) * (height(vU + y, blur) - height(vU - y, blur))) / (2. * r) * (i == 0 ? .2 : i == 1 ? .35 : .45); }
  return normalize(n - tilt * uCut); }
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.) N = -N; vec3 Ns = cutIn(N); vec4 t = texture(uMap, vU); float shiny = clamp(t.a * 2. - 1., 0., 1.), ink = 1. - smoothstep(.002, .02, dot(lin(t.rgb), vec3(.3333)));
  Place at = Place(vW, vS, N, Ns, V, vec3(0.), vec3(vU / uPer, 0.), 1, 0., uShine * shiny, uTight, uBehind); Light o = lightOn(at);
  o.base += uGlow * max(-N.y, 0.) + uLeft * max(-dot(N, uAway) * -1., 0.) + uNear; vec3 c = finish(t.rgb, o, at, ink, 0.);
  if (uShow == 1) c = t.rgb; vec3 nv = (viewMatrix * vec4(N, 0.)).xyz; o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, vH.x / 255., (16. + vH.y) / 255.);
}`
export async function proof(ink: Ink, q: URLSearchParams): Promise<{ group: Group; look: (c: PerspectiveCamera) => void }> {
  const only = q.get('only')?.split(',').map(w => new RegExp(w)), list = pieces.filter(p => p.S.p.length && (!only || only.some(r => r.test(p.name)))), group = new Group(), sheets = await (await fetch(FROM + 'index.json')).json() as Record<string, { file: string; u0: number; v0: number; w: number; h: number; k: number }>
  const load = new TextureLoader(), had = new Map<string, Promise<any>>(), tex = (f: string) => { let t = had.get(f); if (!t) { t = load.loadAsync(FROM + f).then(x => { x.flipY = false; x.wrapS = x.wrapT = ClampToEdgeWrapping; x.minFilter = LinearMipmapLinearFilter; x.anisotropy = 16; x.needsUpdate = true; return x }); had.set(f, t) } return t }
  const hull = new RawShaderMaterial({ glslVersion: GLSL3, side: BackSide, vertexShader: `${HEAD}in vec3 position, aPush; uniform mat4 viewMatrix, projectionMatrix; void main() { gl_Position = projectionMatrix * viewMatrix * vec4(position + aPush, 1.); }`, fragmentShader: `${HEAD}layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; void main() { o0 = vec4(0.); o1 = vec4(.5, .5, 5. / 255., 16. / 255.); }` }), black = q.get('hull') !== '0'
  await Promise.all(list.map(async (p, i) => {
    const s = sheets[p.sheet ?? p.name] ?? sheets[p.name]; if (!s) return; const n = p.S.p.length, g = new BufferGeometry(), { n: N, push } = p.S.normals(p.crease, p.calm), swell = black ? p.swell ?? .28 : 0, w = (j: number) => p.ink * (p.inkAt ? p.inkAt(p.S.p[j]!, p.S.g[j]!) : 1)
    const set = (name: string, k: number, get: (j: number) => ArrayLike<number>) => { const a = new Float32Array(n * k); for (let j = 0; j < n; j++) { const v = get(j); for (let c = 0; c < k; c++) a[j * k + c] = v[c]! } g.setAttribute(name, new BufferAttribute(a, k)) }
    const at = (j: number) => p.S.p[j]!.map((x: number, c: number) => x + push[j]![c]! * w(j) * swell); set('position', 3, at); set('normal', 3, j => N[j]!); set('aS', 3, j => { const v = at(j); return [v[0], v[1], -v[2]] }); set('uv', 2, j => [(p.S.uv[j]![0] - s.u0) * s.k / s.w, (p.S.uv[j]![1] - s.v0) * s.k / s.h]); set('aA', 4, () => [MAT.wood!, 1, 0, 0])
    set('aHang', 4, () => [6 + ((i * 5) % 190), black ? 0 : p.ink > 0.03 ? 5 : 3, 0, 0]); set('aPush', 3, j => push[j]!.map((x: number) => x * w(j) * (1 - swell)))
    const G = glossOf(p.name), B = bounceOf(p.name), m = ink.follow(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: p.twoSided ? DoubleSide : FrontSide, uniforms: { ...ink.shared, uMap: { value: await tex(s.file) }, uPer: { value: new Vector2(s.k / s.w, s.k / s.h) }, uCut: { value: G.cut }, uBehind: { value: B.behind }, uShine: { value: G.metal ? 2 : G.rope ? .4 : G.mirror[0] / .038 }, uTight: { value: spotOf(G.smooth) }, uGlow: { value: new Vector3(...B.glow) }, uLeft: { value: new Vector3(...B.left) }, uNear: { value: new Vector3(...B.near) } } }))
    const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.userData.s = p.noShadow === true ? undefined : 0; group.add(mesh); if (black && p.ink > 0) { const h = new Mesh(g, hull); h.frustumCulled = false; group.add(h) }
  }))
  const v = (views as any)[q.get('cam') ?? '10'] ?? (views as any)['10'], M = v.M as [number, number, number][]
  ink.shared.uTown!.value = 1; ink.painted = true
  if (q.get('lamp') !== 'ours') { // her one lamp hangs on the camera: 20.7 degrees to the right, 33.7 up. Our shadow picture and our light get the same way
    const a = 20.7 * Math.PI / 180, h = 33.7 * Math.PI / 180, L = [Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)], w = [0, 1, 2].map(i => M[0]![i]! * L[0]! + M[1]![i]! * L[1]! + M[2]![i]! * L[2]!)
    ink.face = () => { (ink.shared.uShDir!.value as Vector3).set(-w[0]! / w[2]!, w[1]! / w[2]!, 1); (ink.shared.uKey!.value as Vector3).set(w[0]!, w[1]!, w[2]!); (ink.shared.uAway!.value as Vector3).set(-M[0]![0], 0, -M[0]![2]).normalize(); (ink.shared.uFront!.value as Vector3).set(M[2]![0], 0, M[2]![2]).normalize() }
  }
  return { group, look: c => { c.fov = 2 * Math.atan(640 / v.f) * 180 / Math.PI; c.aspect = 1.25; c.near = 5; c.far = 80; c.updateProjectionMatrix(); c.position.set(v.eye[0], v.eye[1], v.eye[2]); c.matrixAutoUpdate = false; c.matrix.set(M[0]![0], M[1]![0], M[2]![0], v.eye[0], M[0]![1], M[1]![1], M[2]![1], v.eye[1], M[0]![2], M[1]![2], M[2]![2], v.eye[2], 0, 0, 0, 1); c.matrix.decompose(c.position, c.quaternion, c.scale); c.matrixWorldNeedsUpdate = true; c.updateMatrixWorld(true) } }
}
