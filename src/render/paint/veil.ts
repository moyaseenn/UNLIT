// The thin layer on top of the paint: the dark where a thing stands or a roof hangs over, and the glow around a lamp.
// All of it is one call for a whole house. It darkens and lightens what is already there (premultiplied alpha), and leaves the outline pass alone.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, ZeroFactor, type IUniform } from 'three'
import { ZONES } from '../shaders'

export type V3 = [number, number, number]
/** c: the middle. a, b: half its length and half its depth, as directions. how: 0 a round shade, 1 a shade that is darkest along its upper edge, 2 a glow that always faces us, 3 the colour a thing throws on its neighbour, 4 light that falls out of a door and lies on the ground (b: away from the door, seed: how wide it is at the door, 0 to 1) */
export interface Veil { c: V3; a: V3; b: V3; how: 0 | 1 | 2 | 3 | 4; k: number; zone: number; seed: number; /** the colour of a 3 */ rgb?: V3 }

const HEAD = 'precision highp float; precision highp int; precision highp sampler2D;\n'
const VERT = /* glsl */ `${HEAD}
in vec3 position; in vec4 aC; in vec4 aH; // place, then the corner (-1..1) and zone, then how, how strong, seed
uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uZone[${ZONES}], uSpan[${ZONES}], uWave; uniform float uTime;
out vec2 vP; out vec2 vM; flat out vec4 vH; flat out float vOn; flat out vec3 vC;
void main() {
  int zi = int(aC.w + .5); vec4 z = uZone[zi], s = uSpan[zi]; vP = aC.xy; vH = aH; vC = mod(floor(aC.zzz / vec3(65536., 256., 1.)), 256.) / 255.;
  vec4 v = viewMatrix * vec4(position, 1.); vM = position.xz;
  float past = min(z.w - distance(position, z.xyz), (s.z - position.y) * 1.6); if (s.w > 1.5) past = max(past, uWave.w - distance(position, uWave.xyz)); vH.w = clamp(past, 0., 1.);
  if (aH.x > 1.5 && aH.x < 2.5) { vOn = clamp(past * .4, 0., 1.); v.xy += aC.xy * aC.z * vOn * (1. + .012 * sin(uTime * .9 + aH.z)); v.z += .05; } else vOn = 1.;
  gl_Position = vOn > .01 ? projectionMatrix * v : vec4(5., 5., 5., 1.);
}`
const FRAG = /* glsl */ `${HEAD}
in vec2 vP; in vec2 vM; flat in vec4 vH; flat in float vOn; flat in vec3 vC; uniform sampler2D tNoise; uniform float uDay; uniform int uShow;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float noise(vec2 p) { return texture(tNoise, p).r - .5; }
float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
void main() {
  if (uShow > 0) discard;
  o1 = vec4(0.);
  if (vH.x > 3.5) { // light out of a door: one clear brushed edge, a paler half near the door, gone at the far end
    float t = vP.y * .5 + .5, r = abs(vP.x) / mix(vH.z, 1., t) + noise(vM * vec2(.9, .35)) * .12 + noise(vM * vec2(3.1, 1.3)) * .05, far = t + noise(vec2(vM.x * .5, 1.7)) * .30 + noise(vM * vec2(2.3, .5)) * .10;
    float A = (1. - edge(.94, r)) * (.26 * (1. - edge(.94, far)) + .24 * (1. - edge(.60, far))) * vH.y * vH.w; if (A < .004) discard; o0 = vec4(vec3(1., .74, .38) * A, A * .30); return;
  }
  if (vH.x > 2.5) { // red things turn the wall beside them red brown: two soft brushed steps that add their colour, only where there is light to throw
    float r = length(vP) + noise(vec2(vP.x * .45 + vH.z, vP.y * .8)) * .40 + noise(vM * vec2(1.7, 2.3) + vH.z) * .20; o0 = vec4(vC * vH.y * vH.w * (.13 * (1. - edge(.92, r)) + .15 * (1. - edge(.55, r))), 0.); return;
  }
  if (vH.x > 1.5) { // a lamp's glow in painted rings, the brush going round
    float a = atan(vP.y, vP.x) / 6.28318, r = length(vP) + noise(vec2(a * 2. + vH.z, vH.z)) * .10 + noise(vec2(a * 9. + vH.z, length(vP) * .5)) * .05;
    float A = .11 * (1. - edge(.92, r)) + .17 * (1. - edge(.60, r)) + .42 * (1. - edge(.33, r));
    vec3 c = mix(vec3(1., .56, .22), vec3(1., .86, .56), 1. - edge(.33, r)); A *= vH.y * (uDay > .5 ? .25 : 1.); o0 = vec4(c * A, A * .3); return;
  }
  float n = noise(vec2(vP.x * .35 + vH.z, vP.y * 1.3)) * .30 + noise(vM * vec2(.9, 3.1) + vH.z) * .08, r = vH.x < .5 ? length(vP) + n : max(abs(vP.x) * .9, (1. - vP.y) * .5) + n * .8;
  float A = 1. - smoothstep(.20, 1., r); A = .62 * A * (.5 + .5 * A) * vH.y; if (A < .004) discard; // one soft dark, no steps
  o0 = vec4(mix(vec3(.014, .016, .070), vec3(.075, .040, .030), vH.w) * A, A); // on something lit the dark is a warm brown, on something asleep it is the night
}`
export const veilMaterial = (u: Record<string, IUniform>) => new RawShaderMaterial({
  glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: u,
  blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
})
export function veilMesh(list: Veil[], mat: RawShaderMaterial): Mesh {
  const n = list.length, P = new Float32Array(n * 12), C = new Float32Array(n * 16), H = new Float32Array(n * 16), I: number[] = []
  list.forEach((v, i) => { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { const q = i * 4 + k, glow = v.how === 2; for (let d = 0; d < 3; d++) P[q * 3 + d] = v.c[d]! + (glow ? 0 : v.a[d]! * x! + v.b[d]! * y!); C.set([x!, y!, glow ? v.a[0] : v.rgb ? Math.round(v.rgb[0] * 255) * 65536 + Math.round(v.rgb[1] * 255) * 256 + Math.round(v.rgb[2] * 255) : 0, v.zone], q * 4); H.set([v.how, v.k, v.seed, 0], q * 4) }); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3) })
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('aC', new BufferAttribute(C, 4)); g.setAttribute('aH', new BufferAttribute(H, 4)); g.setIndex(I)
  const m = new Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; return m
}
