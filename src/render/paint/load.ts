// Opens the one painted picture and lets the graphics chip lay its planes into a stack of layers: tone, line, wear, cool in one dot.
// The picture itself is made by tools/paint/pack.ts, which also says where each plane lies on it.
import {
  ClampToEdgeWrapping, DataArrayTexture, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, NoColorSpace, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RepeatWrapping,
  RGBAFormat, Scene, Texture, UnsignedByteType, WebGLArrayRenderTarget, type WebGLRenderer,
} from 'three'
import { LAYERS, TALL_PX as H, WIDE_PX as W } from './names'
import { OWN_H, OWN_W, ownNumber } from './own'

const VERT = 'in vec3 position; out vec2 uv; void main() { uv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }'
const FRAG = /* glsl */ `precision highp float; precision highp int;
in vec2 uv; uniform sampler2D tSheet; uniform int uLayer; out vec4 o;
const float W = ${W}., H = ${H}., N = ${LAYERS}.;
float plane(vec2 corner, vec2 size) { return texture(tSheet, (corner + clamp(uv * size, vec2(.5), size - .5)) / vec2(textureSize(tSheet, 0))).r; }
void main() {
  float l = float(uLayer); vec2 full = vec2(W, H), half2 = full * .5; vec4 p; // tone and line at full size, two in a row; wear and cool at half size below them, four in a row
  p.r = plane(vec2(0., l * H), full); p.g = plane(vec2(W, l * H), full);
  for (int c = 0; c < 2; c++) { int k = uLayer * 2 + c; p[2 + c] = plane(vec2(float(k % 4) * half2.x, N * H + float(k / 4) * half2.y), half2); }
  o = p;
}`

/** step 2 = half as sharp and a quarter of the memory, for weak computers */
export async function loadPaint(gl: WebGLRenderer, from: Blob | string, step: 1 | 2 = 1): Promise<Texture> {
  const pic = await createImageBitmap(typeof from === 'string' ? await (await fetch(from)).blob() : from, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const sheet = new Texture(pic); sheet.flipY = false; sheet.colorSpace = NoColorSpace; sheet.generateMipmaps = false; sheet.minFilter = sheet.magFilter = LinearFilter; sheet.needsUpdate = true
  const out = new WebGLArrayRenderTarget(W / step, H / step, LAYERS, { depthBuffer: false, format: RGBAFormat, type: UnsignedByteType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, anisotropy: 4, generateMipmaps: false })
  const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { tSheet: { value: sheet }, uLayer: { value: 0 } } })
  const quad = new Mesh(new PlaneGeometry(2, 2), mat), scene = new Scene(), eye = new OrthographicCamera(); quad.frustumCulled = false; scene.add(quad)
  for (let l = 0; l < LAYERS; l++) { mat.uniforms.uLayer!.value = l; out.texture.generateMipmaps = l === LAYERS - 1; gl.setRenderTarget(out, l); gl.render(scene, eye) }
  gl.setRenderTarget(null); mat.dispose(); quad.geometry.dispose(); sheet.dispose(); pic.close()
  return out.texture
}
/** Planes that already lie there as plain numbers (only the bench uses it, to compare with sheets in full colour). */
export function stack(data: Uint8Array, w: number, h: number): DataArrayTexture {
  const t = new DataArrayTexture(data, w, h, data.length / (w * h * 4)); t.format = RGBAFormat; t.type = UnsignedByteType
  t.wrapS = RepeatWrapping; t.wrapT = RepeatWrapping; t.wrapR = ClampToEdgeWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  return t
}

const OWN_FRAG = `precision highp float; in vec2 uv; uniform sampler2D tSheet; out vec4 o; void main() { vec4 c = texture(tSheet, uv); o = vec4(c.rgb * c.a, c.a); }`
/** The buildings' own sheets. Only a few places on the chip: the ones that were not wanted for the longest time make room for the ones we come near to. */
export class OwnSheets {
  /** for every building: where its sheet lies, -1 when it isn't here */
  readonly place = new Float32Array(32).fill(-1)
  readonly texture: Texture
  private out: WebGLArrayRenderTarget; private who: number[]; private when: number[]; private turn = 0; private busy = new Set<number>(); private mat: RawShaderMaterial; private scene = new Scene(); private eye = new OrthographicCamera(); private gl: WebGLRenderer
  constructor(gl: WebGLRenderer, places = 6, step: 1 | 2 = 1) {
    this.gl = gl; this.who = Array.from({ length: places }, () => -1); this.when = this.who.map(() => 0)
    this.out = new WebGLArrayRenderTarget(OWN_W / step, OWN_H / step, places, { depthBuffer: false, format: RGBAFormat, type: UnsignedByteType, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, anisotropy: 4, generateMipmaps: true }); this.texture = this.out.texture
    this.mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: OWN_FRAG, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { tSheet: { value: null } } }); const quad = new Mesh(new PlaneGeometry(2, 2), this.mat); quad.frustumCulled = false; this.scene.add(quad)
  }
  /** Says that a building is near. Its sheet comes when it is there, nobody waits for it. */
  async want(house: string, from: Blob | string): Promise<void> {
    const n = ownNumber(house); if (this.place[n]! >= 0) { this.when[this.place[n]!] = ++this.turn; return } if (this.busy.has(n)) return; this.busy.add(n)
    const pic = await createImageBitmap(typeof from === 'string' ? await (await fetch(from)).blob() : from, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new Texture(pic); t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true
    const at = this.when.indexOf(Math.min(...this.when)), old = this.who[at]!; if (old >= 0) this.place[old] = -1
    const was = this.gl.getRenderTarget(); this.mat.uniforms.tSheet!.value = t; this.gl.setRenderTarget(this.out, at); this.gl.render(this.scene, this.eye); this.gl.setRenderTarget(was); t.dispose(); pic.close()
    this.who[at] = n; this.when[at] = ++this.turn; this.place[n] = at; this.busy.delete(n)
  }
}
