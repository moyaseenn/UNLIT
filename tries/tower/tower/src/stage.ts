// Draws the tower: gray like her bare model, gray with the outline, pure black on light, or with its topology lines. Same lamp as the practice house (it hangs on the camera).
import * as THREE from 'three'
import { matOf, own, SHEET, type Piece, type V3 } from './kit.ts'
import { type View } from './views.ts'
import { LIGHT, lampDir } from './light.ts' // a copy of the shared one of Dec 21, 8:40 PM, so that my pictures stay comparable

const VERT = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix, uShadow; uniform float uInk;
in vec3 position, normal, aPush, aCol; in float aW; in vec2 aSheet; out vec3 vP, vN, vC; out vec4 vS; out vec2 vT;
void main(){ vT = aSheet; vec4 q = viewMatrix * vec4(position + aPush * aW * uInk, 1.); vP = q.xyz; vN = mat3(viewMatrix) * normal; vC = aCol; vS = uShadow * vec4(position + normal * .02, 1.); gl_Position = projectionMatrix * q; }`
const FRAG = /* glsl */`precision highp float; precision highp sampler2DShadow; uniform mat4 viewMatrix; uniform sampler2DShadow uDepth; uniform int uMode; uniform sampler2D uSheet; in vec3 vP, vN, vC; in vec4 vS; in vec2 vT; out vec4 o;
${LIGHT}
vec3 lin(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
float lit(){ vec3 q = vS.xyz / vS.w; float s = 0.; for (int i = 0; i < 16; i++) { float a = float(i) * 2.399963, r = sqrt((float(i) + .5) / 16.) * 2.2 / 4096.; s += texture(uDepth, vec3(q.xy + vec2(cos(a), sin(a)) * r, q.z - .0005)); } return s / 16.; }
void main(){ if (uMode == 1) { o = vec4(vec3(.067), 1.); return; }
  vec3 n = normalize(vN), v = normalize(-vP); if (!gl_FrontFacing) n = -n; vec3 paint = uMode == 2 ? lin(vC) : vec3(.55); if (uMode == 3 && vT.x >= 0.) paint = lin(texture(uSheet, vT).rgb);
  o = vec4(srgb(finished(paint, vec3(uMode == 0 ? .05 : 0.), uMode == 0 ? .5 : 0., n, v, dot(n, TO) > 0. ? lit() : 0., transpose(mat3(viewMatrix)))), 1.); }`
const GLASSF = /* glsl */`precision highp float; uniform int uMode; in vec3 vP, vN, vC; in vec4 vS; out vec4 o;
${LIGHT}
void main(){ if (uMode == 1) { o = vec4(vec3(.067), 1.); return; } vec3 n = normalize(vN), v = normalize(-vP); float r = pow(1. - abs(dot(n, v)), 2.2), s = pow(max(0., dot(n, normalize(TO + v))), 60.); o = vec4(vec3(.93, .95, .94), clamp(.10 + .7 * r + s, 0., 1.)); }`
const INKF = /* glsl */`precision highp float; out vec4 o; void main(){ o = vec4(0., 0., 0., 1.); }`
const DEPV = /* glsl */`precision highp float; uniform mat4 uShadow; in vec3 position; void main(){ gl_Position = uShadow * vec4(position, 1.); gl_Position.z = gl_Position.z * 2. - gl_Position.w; gl_Position.xy = gl_Position.xy * 2. - gl_Position.w; }`
const LINEV = /* glsl */`precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; void main(){ vec4 q = viewMatrix * vec4(position, 1.); q.z += .02; gl_Position = projectionMatrix * q; }`
const LINEF = /* glsl */`precision highp float; out vec4 o; void main(){ o = vec4(.03, .04, .05, .78); }`

/** what the picture shows: gray = her bare model, ink = gray with the black outline, black = only the outline, wire = gray with its lines, tint = each material its own flat colour, name = gray, but what lies on the tower's own sheet shows it */
export type Look = 'gray' | 'ink' | 'black' | 'wire' | 'tint' | 'name'
export interface Stage { shoot: (v: View, look: Look, k?: number) => HTMLCanvasElement; tris: number; per: [string, number][] }
export function stage(pieces: Piece[], sheet: THREE.Texture | null = null): Stage {
  const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setPixelRatio(1); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.autoClear = false; THREE.ColorManagement.enabled = false
  const dt = new THREE.DepthTexture(4096, 4096, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.magFilter = dt.minFilter = THREE.LinearFilter
  const rt = new THREE.WebGLRenderTarget(4096, 4096, { depthTexture: dt }), solid = new THREE.Scene(), ink = new THREE.Scene(), shade = new THREE.Scene(), wire = new THREE.Scene(), glass = new THREE.Scene()
  const uni = { uShadow: { value: new THREE.Matrix4() }, uDepth: { value: dt }, uMode: { value: 0 }, uSheet: { value: sheet } }, raw = (o: THREE.ShaderMaterialParameters) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, ...o })
  const main = raw({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...uni, uInk: { value: 0 } }, side: THREE.DoubleSide }), inkM = raw({ vertexShader: VERT, fragmentShader: INKF, side: THREE.BackSide, uniforms: { ...uni, uInk: { value: .72 } } }), grow = raw({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...uni, uInk: { value: 0 } }, side: THREE.DoubleSide })
  const depM = raw({ vertexShader: DEPV, fragmentShader: INKF, side: THREE.DoubleSide, uniforms: uni, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), lineM = raw({ vertexShader: LINEV, fragmentShader: LINEF, transparent: true, depthWrite: false })
  const glassM = raw({ vertexShader: VERT, fragmentShader: GLASSF, uniforms: { ...uni, uInk: { value: 0 } }, transparent: true, depthWrite: false });
  void grow; let tris = 0; const per: [string, number][] = []
  for (const p of pieces) {
    const n = p.S.p.length; if (!n) continue; tris += n / 3; per.push([p.name, n / 3])
    const { n: N, push } = p.S.normals(p.crease), g = new THREE.BufferGeometry(), c = [1, 3, 5].map(i => parseInt(p.col.slice(i, i + 2), 16) / 255)
    const f = (k: number, get: (i: number) => ArrayLike<number>) => { const a = new Float32Array(n * k); for (let i = 0; i < n; i++) { const v = get(i); for (let j = 0; j < k; j++) a[i * k + j] = v[j]! } return new THREE.BufferAttribute(a, k) }
    g.setAttribute('position', f(3, i => p.S.p[i]!)); g.setAttribute('normal', f(3, i => N[i]!)); g.setAttribute('aPush', f(3, i => push[i]!)); g.setAttribute('aCol', f(3, () => c)); g.setAttribute('aW', f(1, i => [p.ink * (p.inkAt ? p.inkAt(p.S.p[i]!, 0) : 1)]))
    g.setAttribute('aSheet', f(2, i => own.has(p.name) ? [p.S.uv[i]![0] / SHEET.wide, p.S.uv[i]![1] / SHEET.high] : [-1, -1]));
    const add = (s: THREE.Scene, mat: THREE.Material) => { const q = new THREE.Mesh(g, mat); q.frustumCulled = false; s.add(q) }
    const clear = matOf.get(p.name) === 'clear glass'; add(clear ? glass : solid, clear ? glassM : main); if (p.ink > 0) add(ink, inkM); if (!p.noShadow && !clear) add(shade, depM)
    // topology: every edge once, without the diagonals of four-cornered faces
    const key = (q: V3) => q.map(x => Math.round(x * 1e3)).join(), seen = new Set<string>(), L: number[] = [], P = p.S.p
    const same = (a: V3, b: V3) => key(a) === key(b)
    for (let t = 0; t < n; t += 3) {
      let skip = -1; for (const o of [t + 3, t - 3]) { if (o < 0 || o >= n || (o > t ? (t / 3) % 2 : (t / 3) % 2 === 0)) continue; for (let e = 0; e < 3; e++) { const a = P[t + e]!, b = P[t + (e + 1) % 3]!; let hit = 0; for (let k = 0; k < 3; k++) if (same(P[o + k]!, a) || same(P[o + k]!, b)) hit++; if (hit === 2) skip = e } }
      for (let e = 0; e < 3; e++) { if (e === skip) continue; const a = P[t + e]!, b = P[t + (e + 1) % 3]!, i = key(a), j = key(b), id = i < j ? i + '|' + j : j + '|' + i; if (seen.has(id)) continue; seen.add(id); L.push(...a, ...b) } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L), 3)); const ls = new THREE.LineSegments(lg, lineM); ls.frustumCulled = false; wire.add(ls)
  }
  const shoot = (v: View, look: Look, k = 3): HTMLCanvasElement => {
    const max = 8192, s = Math.min(k, max / v.w, max / v.h); gl.setSize(v.w * s, v.h * s, false)
    const cam = new THREE.PerspectiveCamera(v.fov, v.w / v.h, 1, 200); cam.position.set(...v.eye); cam.lookAt(...v.look); cam.updateMatrixWorld()
    const e = cam.matrixWorld.elements, sun = [0, 1, 2].map(i => e[i]! * lampDir[0] + e[4 + i]! * lampDir[1] + e[8 + i]! * lampDir[2]) as V3
    uni.uShadow.value.copy(shadowMatrix(sun, [0, 7.8, -1], 13)); gl.setRenderTarget(rt); gl.clear(); gl.render(shade, cam); gl.setRenderTarget(null)
    uni.uMode.value = look === 'black' ? 1 : look === 'tint' ? 2 : look === 'name' ? 3 : 0; gl.setClearColor(new THREE.Color(...(look === 'black' ? [.94, .92, .87] : [0x43 / 255, 0x5a / 255, 0x67 / 255]) as [number, number, number]), 1); gl.clear()
    gl.render(solid, cam); gl.render(glass, cam); if (look === 'ink' || look === 'tint') gl.render(ink, cam); if (look === 'wire') gl.render(wire, cam)
    // smaller by plain averaging in light, not in numbers
    const W = v.w, H = v.h, big = gl.domElement, bx = new OffscreenCanvas(big.width, big.height).getContext('2d', { willReadFrequently: true })!; bx.drawImage(big, 0, 0); const d = bx.getImageData(0, 0, big.width, big.height).data
    const out = document.createElement('canvas'); out.width = W; out.height = H; const ox = out.getContext('2d')!, r = ox.createImageData(W, H), T = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), q = Math.round(s)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let t = 0; for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) t += T[d[((y * q + j) * big.width + x * q + i) * 4 + c]!]!; r.data[(y * W + x) * 4 + c] = 255 * (t / (q * q)) ** (1 / 2.2); r.data[(y * W + x) * 4 + 3] = 255 }
    ox.putImageData(r, 0, 0); return out
  }
  return { shoot, tris, per }
}
/** world -> 0..1 in the lamp's own picture */
function shadowMatrix(sun: V3, c: V3, r: number): THREE.Matrix4 {
  const at = new THREE.Vector3(...c), from = new THREE.Vector3(...sun).multiplyScalar(45).add(at), v = new THREE.Matrix4().lookAt(from, at, new THREE.Vector3(0, 1, 0)); v.setPosition(from); v.invert()
  return new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(new THREE.Matrix4().makeOrthographic(-r, r, r, -r, 5, 90)).multiply(v)
}
