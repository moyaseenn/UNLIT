// The light in the captain's cabin. It is the town's own light and paint (render/paint/light.ts, shaders.ts), so the table looks like the street, with four things changed for one small room:
//   the hanging lamp throws a real shadow of everything on the table, seen from where its flame is right now, so all shadows point away from it and move when it swings,
//   the pale chart throws warm light back up on what stands on it,
//   every little house has its own light, on or off, straight from the save (tOn, red). One that sleeps is night blue, the street that is picked stands in our own light (green),
//   the ground of an island wakes up where light falls on it (blue), and all of this is only for the models (alpha),
//   what is drawn on paper is a sheet of its own (tInk) instead of the shared strips.
// The town's shaders stay untouched: a few of their lines are exchanged here (tests/chart.test.ts sees that those lines still exist).
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CustomBlending, DataTexture, DepthTexture, DoubleSide, FrontSide, GLSL3, LessEqualCompare, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, NearestFilter, NoColorSpace, OneFactor,
  OneMinusSrcAlphaFactor, OneMinusSrcColorFactor, PerspectiveCamera, RawShaderMaterial, RedFormat, RGBAFormat, Scene, UnsignedByteType, UnsignedShortType, Vector2, Vector3, Vector4, WebGLRenderTarget, ZeroFactor, type IUniform, type Material,
} from 'three'
import { LEVELS, type Ink } from '../render/ink'
import { HEAD, LIGHT } from '../render/paint/light'
import { PAINT_FRAG, PAINT_VERT } from '../render/paint/shaders'
import { LAMPS, ZONES } from '../render/shaders'

type Swap = [was: string, now: string]
const CAST = /* glsl */ `
uniform highp sampler2DShadow tCast; uniform mat4 uCast; uniform vec2 uCastPx; uniform vec3 uBounce;
/** 1: the lamp sees this place, 0: something on the table stands in its light */
float castBy(vec3 W, vec3 N) {
  vec4 q = uCast * vec4(W + N * .03, 1.); if (q.w < .05) return 1.; vec3 p = q.xyz / q.w * .5 + .5; if (min(p.x, p.y) < .004 || max(p.x, p.y) > .996) return 1.; p.z -= .0005;
  p.xy += (vec2(noise(W.xz * .31), noise(W.zx * .29 + .4)) - .5) * uCastPx * 5.; // its rim is brushed, not cut
  float s = texture(tCast, p);
  #ifndef LITE
    vec2 r = uCastPx * 1.5; s += texture(tCast, p + vec3(r.x, r.y * .4, 0.)) + texture(tCast, p + vec3(-r.x * .4, r.y, 0.)) + texture(tCast, p + vec3(-r.x, -r.y * .4, 0.)) + texture(tCast, p + vec3(r.x * .4, -r.y, 0.));
    #ifdef FINE
      r *= 1.9; s += texture(tCast, p + vec3(r.x * .92, -r.y * .38, 0.)) + texture(tCast, p + vec3(r.x * .38, r.y * .92, 0.)) + texture(tCast, p + vec3(-r.x * .92, r.y * .38, 0.)) + texture(tCast, p + vec3(-r.x * .38, -r.y * .92, 0.)); s /= 9.;
    #else
      s *= .2;
    #endif
  #endif
  return s;
}
/** light that comes back up from the chart: strongest on what looks down or sideways, close to the paper, near the lamp */
vec3 bounced(vec3 W, vec3 N) { vec3 b = vec3(0.); for (int i = 0; i < uLampN; i++) { vec2 d = uLamp[i].xz - W.xz; float w = uLamp[i].w; b += uBounce / (1. + dot(d, d) / (w * w * .06)); } return b * sat(.62 - N.y * .62) * exp2(-max(W.y, 0.) * .8); }
`
/** The light that falls out of the windows of lit houses, seen from above (pour), and laid on in three broad strokes with a ragged rim. */
const WARM = `
uniform sampler2D tWarm; uniform vec4 uWarm;
float warmAt(vec2 p) { return texture(tWarm, (p - uWarm.xy) * uWarm.zw).r * 4. * (.72 + .56 * noise(p * .47)); }
float poolOf(float w) { return .30 * smoothstep(.13, .20, w) + .32 * smoothstep(.40, .50, w) + .38 * smoothstep(.86, 1.02, w); }
`
export const LIGHT_SWAPS: Swap[] = [
  ['float f = lampOn(i, a, d); sum += f; dir += d * f; }', 'float f = lampOn(i, a, d); if (i == 0) f *= castBy(a.W, a.N); sum += f; dir += d * f; }'],
  ['o.base = mix(asleep, awake, o.held);', 'o.base = mix(asleep, awake, o.held) + bounced(W, N);'],
  ['Light lightOn(Place a) {', `${CAST}${WARM}Light lightOn(Place a) {`],
]
export const VERT_SWAPS: Swap[] = [
  ['int zi = int(aA.y + .5); vZi = zi;', 'vOn = texelFetch(tOn, ivec2(int(aA.y + .5), 0), 0); int zi = 1; vZi = zi;'],
  ['void main() {', 'uniform sampler2D tOn; flat out vec4 vOn;\nvoid main() {'],
]
export const FRAG_SWAPS: Swap[] = [
  ['a = mix(a, pc(4), p.g);', 'a = mix(a, pc(4), p.g); if (vOn.a > .5) { gWarm = warmAt(vW.xz); gUp = max(max(vOn.r, vOn.g * .8), vOn.b * smoothstep(.12, .42, gWarm)); float pale = dot(a, vec3(.3, .5, .2)); a = mix(mix(vec3(pale), a, .46) * vec3(.38, .48, .80) * (.80 / (pale + .40)) + vec3(.0, .012, .045), a, gUp); a = min(a + vec3(.07, .045, .0) * vOn.g * (1. - vOn.b) * (1. - vOn.r), vec3(1.)); }'],
  // where the light of lit houses falls it takes the place of the big lamp's, so nothing gets brighter than the windows it comes from
  ['vec3 c = finish(a, o, at, p.g, worn);', 'if (vOn.a > .5) { float pool = poolOf(gWarm) * max(vOn.r, vOn.b); o.L = mix(o.L, vec3(1.78, .98, .38) * (.60 + .28 * max(N.y, 0.) + .30 * max(N.z, 0.)), pool * .88); o.base *= 1. - .5 * pool; o.amt *= mix(.30, 1., gUp) * (1. - .6 * pool); if (gUp < .5) at.shine *= .45; } vec3 c = finish(a, o, at, p.g, worn);'],
  ['uniform int uShow; uniform float uTanY, uResY;', 'uniform int uShow; uniform float uTanY, uResY; flat in vec4 vOn; float gWarm = 0., gUp = 1.;'],
  ['if (vW.y < 1.5) {', 'if (false) {'], // the harbour's wet edge: down at this height the town stands in the sea, here it's a dry table
  ...LIGHT_SWAPS,
]
/** Exchanges the lines. A line that is gone (somebody changed the town's light) stays as it is: then the table has no shadow, but it opens. */
const swap = (s: string, list: Swap[]): string => list.reduce((t, [was, now]) => t.replace(was, () => now), s)

/** the most numbers a house can have: 0 is everything that has no light of its own and always looks awake */
export const HOUSES = 256
/** how fine the picture of the fallen light is: about 25 dots for the length of a lead pencil's point to its end */
const WIDE = 384, DEEP = 188

const SHEET_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec3 normal; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vW, vN; out vec2 vUV; out float vDepth;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; vUV = uv; vec4 v = viewMatrix * w; vDepth = -v.z; gl_Position = projectionMatrix * v; }`
const SHEET_FRAG = /* glsl */ `${HEAD}
in vec3 vW, vN; in vec2 vUV; in float vDepth; uniform mat4 viewMatrix; uniform vec3 cameraPosition; uniform sampler2D tInk; uniform float uNum, uTwo, uPick, uGlow;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${swap(LIGHT, LIGHT_SWAPS)}
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
  vec4 t = uTwo > .5 ? mix(texture(tInk, vec2(vUV.x, vUV.y * .5 + .5)), texture(tInk, vec2(vUV.x, vUV.y * .5)), uPick) : texture(tInk, vUV); if (t.a < .5) discard;
  float wob = noise(vW.xz * .23 + vW.y * .31) - .5, wobf = noise(vW.xz * .55 + vW.yy * .45) - .5;
  Place at = Place(vW, vec3(vW.x, 1., -vW.z), N, N, V, vec3(wob, wobf, 0.), vec3(vUV, 0.), 1, 0., 0., 17., 17., .15);
  Light o = lightOn(at); o.L += vec3(.95, .50, .15) * poolOf(warmAt(vW.xz)) * .8; vec3 c = finish(t.rgb, o, at, 0., 0.); c += t.rgb * uGlow * uPick;
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz; o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, uNum / 255., 20. / 255.);
}`

/** Everything a light in a painted room needs: its own lamps, its shadow, and which houses are lit. */
export class CabinLight {
  /** the flame of the hanging lamp, then the light that lies on what is picked. The fourth number is how far they reach */
  readonly lamps = [new Vector4(0, 4.4, -2.3, 17), new Vector4(0, 3, 3, 0.01), ...Array.from({ length: LAMPS - 2 }, () => new Vector4(0, -999, 0, 0.01))]
  readonly on = new DataTexture(new Uint8Array(HOUSES * 4), HOUSES, 1, RGBAFormat, UnsignedByteType)
  /** from above: how much light of lit houses falls on every spot of the table */
  private readonly fallen = new DataTexture(new Uint8Array(WIDE * DEEP), WIDE, DEEP, RedFormat, UnsignedByteType)
  readonly own: Record<string, IUniform>
  private eye = new PerspectiveCamera()
  private map!: WebGLRenderTarget
  private black: RawShaderMaterial
  private mine: RawShaderMaterial[] = []
  /** the rectangle of the table the shadow picture covers: left, right, back, front */
  constructor(private ink: Ink, private box: [number, number, number, number]) {
    const all = (v: Vector4) => ({ value: Array.from({ length: ZONES }, () => v) }), far = new Vector4(0, -999, 0, 0.01)
    this.on.magFilter = this.on.minFilter = NearestFilter; this.on.unpackAlignment = 1; (this.on.image.data as Uint8Array)[0] = 255; this.on.needsUpdate = true; this.fallen.magFilter = this.fallen.minFilter = LinearFilter; this.fallen.unpackAlignment = 1; this.fallen.needsUpdate = true
    this.own = {
      ...ink.shared, uZone: all(new Vector4(0, 0, 0, 999)), uSpan: all(new Vector4(-1e4, 1e4, 1e4, 0)), uWave: { value: new Vector4(0, -999, 0, -1) }, uLamp: { value: this.lamps }, uLampS: { value: Array.from({ length: LAMPS }, () => new Vector2(-1e5, 1e5)) },
      uLampN: { value: 2 }, uLantern: { value: far }, uOther: { value: far }, uShDir: { value: new Vector3(0, 0, 0) }, uPassN: { value: 0 }, uFeetN: { value: 0 }, uAfar: { value: 0 }, uTown: { value: 0.22 }, uDusk: { value: 1 }, uDay: { value: 0 },
      uKey: { value: new Vector3(-0.42, 0.52, 0.74).normalize() }, uAway: { value: new Vector3(1, 0, 0) }, uFront: { value: new Vector3(0, 0, 1) },
      tOn: { value: this.on }, tWarm: { value: this.fallen }, uWarm: { value: new Vector4(box[0], box[2], 1 / (box[1] - box[0]), 1 / (box[3] - box[2])) }, tCast: { value: null }, uCast: { value: new Matrix4() }, uCastPx: { value: new Vector2() }, uBounce: { value: new Vector3(0.34, 0.2, 0.09) },
    }
    this.black = new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, colorWrite: false, vertexShader: 'in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; void main() { gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }', fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }' })
    this.sized()
  }
  /** Pours the light of every lit house on the table: where its light stands, how far it reaches and how bright it is right now. A window lights what is near it and very little of what is two houses away. */
  pour(lights: readonly (readonly [x: number, z: number, reach: number, bright: number])[]): void {
    const [x0, x1, z0, z1] = this.box, sx = WIDE / (x1 - x0), sz = DEEP / (z1 - z0), sum = new Float32Array(WIDE * DEEP), out = this.fallen.image.data as Uint8Array
    for (const [x, z, reach, k] of lights) if (k > 0.004) for (let j = Math.max(0, Math.floor((z - z0 - reach) * sz)); j <= Math.min(DEEP - 1, (z - z0 + reach) * sz); j++) for (let i = Math.max(0, Math.floor((x - x0 - reach) * sx)); i <= Math.min(WIDE - 1, (x - x0 + reach) * sx); i++) {
      const dx = (i + 0.5) / sx + x0 - x, dz = (j + 0.5) / sz + z0 - z, d = (dx * dx + dz * dz) / (reach * reach); if (d < 1) sum[j * WIDE + i]! += (k * (1 - d) * (1 - d)) / (1 + d * 9)
    }
    for (let i = 0; i < sum.length; i++) out[i] = Math.min(255, sum[i]! * 63.75); this.fallen.needsUpdate = true
  }
  /** the shadow picture is finer on strong computers */
  private sized(): void {
    const q = LEVELS[this.ink.level]!, w = q.lite ? 1024 : q.fine ? 2048 : 1536, h = Math.round(w * 0.54); if (this.map?.width === w) return
    this.map?.dispose(); this.map = new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter }); const d = new DepthTexture(w, h, UnsignedShortType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; this.map.depthTexture = d
    this.own.tCast!.value = d; (this.own.uCastPx!.value as Vector2).set(1 / w, 1 / h)
  }
  /** What the lamp sees of the table right now. Only what is on layer 1 throws a shadow. */
  cast(scene: Scene): void {
    this.sized(); const [x0, x1, z0, z1] = this.box, l = this.lamps[0]!, e = this.eye, n = 0.4, k = n / l.y, gl = this.ink.gl
    e.up.set(0, 0, -1); e.position.set(l.x, l.y, l.z); e.lookAt(l.x, 0, l.z); e.updateMatrixWorld(); e.layers.set(1)
    e.projectionMatrix.makePerspective((x0 - l.x) * k, (x1 - l.x) * k, (l.z - z0) * k, (l.z - z1) * k, n, l.y + 1.5); e.projectionMatrixInverse.copy(e.projectionMatrix).invert()
    ;(this.own.uCast!.value as Matrix4).multiplyMatrices(e.projectionMatrix, e.matrixWorldInverse)
    gl.setRenderTarget(this.map); gl.clear(true, true, false); const was = scene.overrideMaterial; scene.overrideMaterial = this.black; gl.render(scene, e); scene.overrideMaterial = was; gl.setRenderTarget(null)
  }
  /** Starts to translate all shaders these materials need, in the background: that takes the longest, so it comes first. */
  warm(of: Material[]): void { const s = new Scene(), one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(9), 3)); for (const m of [...of, this.black]) s.add(new Mesh(one, m)); this.ink.gl.compile(s, this.eye); one.dispose() }
  private keep(m: RawShaderMaterial): RawShaderMaterial { this.mine.push(this.ink.follow(m)); return m }
  /** painted things (the shared strips), and with mark the see-through marks on them */
  paint(mark = false): RawShaderMaterial {
    return this.keep(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: swap(PAINT_VERT, VERT_SWAPS), fragmentShader: swap(PAINT_FRAG, FRAG_SWAPS), side: FrontSide, defines: mark ? { MARK: 1 } : {}, uniforms: this.own,
      ...(mark ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, ...LAID, blendSrcAlpha: OneFactor } : {}) }))
  }
  /** Something drawn on paper. num: its number for the outline (1 to 5 are never given to anything else). two: the sheet holds two of them, one above the other, and uPick goes from the first to the second. */
  sheet(c: HTMLCanvasElement, num: number, two = false): RawShaderMaterial {
    const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8; t.generateMipmaps = true; this.ink.gl.initTexture(t)
    return this.keep(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: SHEET_VERT, fragmentShader: SHEET_FRAG, side: DoubleSide, uniforms: { ...this.own, tInk: { value: t }, uNum: { value: num }, uTwo: { value: two ? 1 : 0 }, uPick: { value: 0 }, uGlow: { value: 0 } } }))
  }
  /** a material of one's own with the cabin's light in it. The two shaders may use everything in light.ts */
  special(vertexShader: string, body: string, o: { uniforms?: Record<string, IUniform>; laid?: boolean; /** light in the air: many of them on top of each other never get whiter than one */ air?: boolean; side?: typeof DoubleSide } = {}): RawShaderMaterial {
    return this.keep(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: HEAD + vertexShader, fragmentShader: HEAD + 'layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;\n' + swap(LIGHT, LIGHT_SWAPS) + body, side: o.side ?? DoubleSide, uniforms: { ...this.own, ...o.uniforms }, ...(o.laid ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, ...LAID, ...(o.air ? { blendDst: OneMinusSrcColorFactor } : {}) } : {}) }))
  }
  dispose(): void { for (const m of this.mine) { this.ink.forget(m); m.dispose() } this.map.dispose(); this.on.dispose(); this.fallen.dispose(); this.black.dispose() }
}
/** laid on top of what is there: its colour counts as much as it covers, and the outline pass doesn't see it */
const LAID = { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor } as const
/** throws a shadow on the table */
export const casts = (m: Mesh): Mesh => { m.layers.enable(1); return m }
