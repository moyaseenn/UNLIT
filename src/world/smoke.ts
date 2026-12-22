/**
 * The smoke over the chimneys, and the steam over whatever boils. One rope for each pot, never a row of balls: thin where it comes out, wider the further it gets, with round heads
 * left and right that run together on their way up. It's as old as the way along the rope says, and every bit of it has ridden on all the gusts since it left the pot, slowly between the
 * roofs and quicker above them. So it stands up in a lull and lies down in a gust, together with the washing under it. All of it is a sum of the town's clock and its one wind
 * (physics/wind.ts), so both laptops see the same smoke and nobody has to send it. The numbers, the film and the photos: docs/research/real/smoke.md.
 */
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector4 } from 'three'
import { WIND } from '../physics/wind'
import type { Ink } from '../render/ink'
import type { V3 } from './pen'

/** p: the mouth of the pot. zone: whose stove it is. size: 1 is a big house. steam: from a kettle or a wash house, white and gone after a few metres */
export interface Pot { p: V3; zone: number; size: number; steam?: boolean }

/** how long one sees it, in seconds, and how many lines there are across it */
const LAST = 10, STEAM = 3.4, LINES = 30

const VERT = /* glsl */ `
precision highp float;
in vec3 position; in vec4 aK; in vec2 aP; // the pot, then how far along the rope (0 to 1), which side, how big, one number of its own, then since when it burns and whether it's steam
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uTime, uSide;
${WIND}
out vec4 vQ; out vec3 vR; out vec4 vD; flat out vec2 vS;
const float WIDE = 1.5; // so much of its half width there is to each side, for the heads
float rise(float a, float g, float b) { return b * (pow(a + .4, .6667) - .5429) / (.67 + .33 * g); }
// how far along the street and how far up it is after a seconds, if it leaves the pot at the place s
vec2 way(float a, float s, float b) {
  float x = 0., g = 0., h = 0., d = a / 6.;
  for (int i = 0; i < 6; i++) { float q = (float(i) + .5) * d, w = windGust(s + x, uTime - a + q); g += w; h = rise(q, g / float(i + 1), b); x += d * 1.6 * (.22 + .78 * smoothstep(0., 4.2, h)) * w; }
  return vec2(x, rise(a, g / 6., b));
}
void main() {
  float steam = aP.y, last = steam > .5 ? ${STEAM.toFixed(1)} : ${LAST.toFixed(1)}, burns = uTime - aP.x; if (burns < 0.) { gl_Position = vec4(5., 5., 5., 1.); return; }
  vec3 pot = (modelMatrix * vec4(position, 1.)).xyz; float a = min(last, burns) * pow(aK.x, 1.6), e = .04 + .02 * a, b = .75 + .5 * aK.z, s = windPlace(pot.xz);
  vec2 w = windWay(pot.xz), o = way(a, s, b), n = way(a + e, s, b);
  // it winds a little, slower and wider the further it is
  float sway = .10 * sqrt(a) * aK.z * sin((uTime - a) * 1.3 + aK.w * 40. + a * .5), next = .10 * sqrt(a + e) * aK.z * sin((uTime - a - e) * 1.3 + aK.w * 40. + (a + e) * .5);
  vec3 p = pot + vec3(w.x, 0., w.y) * (o.x + sway) + vec3(0., o.y, 0.), t = vec3(w.x, 0., w.y) * (n.x + next - o.x - sway) + vec3(0., n.y - o.y, 0.);
  vec4 v = viewMatrix * vec4(p, 1.); vec2 along = (viewMatrix * vec4(t, 0.)).xy; float far = length(along) + 1e-5; along /= far;
  float half_ = (.075 + .15 * o.y + .10 * o.x) * mix(.7, 1., aK.z);
  v.xy += vec2(-along.y, along.x) * aK.y * half_ * WIDE; v.z += .04;
  vQ = vec4(aK.y * WIDE, uTime - a, a / last, half_); vR = vec3(far / e, o.y, aK.w); vD = vec4(along, v.xy); vS = vec2(steam, aK.z);
  gl_Position = projectionMatrix * v;
}`
const FRAG = /* glsl */ `
precision highp float; precision highp sampler2D;
in vec4 vQ; in vec3 vR; in vec4 vD; flat in vec2 vS;
uniform sampler2D tNoise; uniform vec2 uMoon; uniform vec4 uTone;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float noise(vec2 p) { return texture(tNoise, p).r; }
vec2 hash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
// Heads of one size: every S seconds one leaves the pot, left and right in turns. xy: where its surface looks here, z: how far in we are (0 at its edge), w: which one it is
vec4 heads(float S, float born, float u, float perWidth, float seed) {
  float j0 = floor(born / S + .5); vec4 best = vec4(0., 0., -9., 0.);
  for (int i = -1; i <= 1; i++) {
    float j = j0 + float(i); vec2 h = hash(vec2(mod(j, 997.), S * 7.3 + seed * 91.)); float odd = mod(j, 2.) * 2. - 1.;
    vec2 d = vec2(u - odd * (.26 + .22 * h.x), (born - (j + (h.y - .5) * .4) * S) * perWidth); float r = .60 + .24 * h.y, q = 1. - dot(d, d) / (r * r);
    if (q > best.z) best = vec4(d / r, q, j);
  }
  return best;
}
void main() {
  o1 = vec4(0.);
  float u = vQ.x, born = vQ.y, old = vQ.z, wide = vQ.w, speed = max(vR.x, .02), perWidth = speed / wide;
  // the right size of a head is as big as the rope is wide. Between two sizes the smaller ones run together into the bigger ones
  float L = log2(.95 / perWidth / .16), lo = floor(L), f = smoothstep(.2, .8, L - lo), S = .16 * exp2(lo);
  vec4 A = heads(S, born, u, perWidth, vR.z), B = heads(S * 2., born, u, perWidth, vR.z), H = mix(A, B, f);
  float core = 1. - u * u / .5; if (core > H.z) H = vec4(mix(H.xy, vec2(u * .7, 0.), clamp((core - H.z) * 2., 0., 1.)), core, H.w);
  float n1 = noise(vec2(u * .10 * wide + vR.z, born * .075 * speed)), n2 = noise(vec2(born * speed * .26 + 3.1, u * wide * .26 + vR.z * 7.));
  // clear edge at the pot, soft further on, and from half of its life it opens in holes
  float cover = smoothstep(0., mix(.16, .95, smoothstep(0., .7, old)), H.z + (n2 - .5) * .34 * old), gone = smoothstep(.30, 1., old);
  cover *= smoothstep(gone * 1.25 - .28, gone * 1.25 + .06, .18 + .62 * n1 + .24 * n2 + .12 * clamp(H.z, 0., 1.)) * mix(.86, .30, smoothstep(0., .9, old));
  if (vS.x > .5) cover *= smoothstep(old * old * 1.5 - .2, old * old * 1.5 + .25, H.z); // steam: the dry air eats it from its edge
  cover *= 1. - smoothstep(.92, 1., old); if (cover < .004) discard;
  // three tones and a brush that goes round with every head: a dark belly, the middle, a pale edge towards the moon
  vec2 look = vec2(-vD.y, vD.x) * H.x - vD.xy * H.y; float round_ = length(H.xy), brush = (noise(vec2(atan(H.y, H.x) * .035 + H.w * .37, round_ * .34 + H.w * .11)) - .5) * smoothstep(.10, .55, wide), l = dot(look, normalize(uMoon)) + brush * .95;
  vec3 dark = mix(vec3(.205, .205, .43), vec3(.40, .43, .66), vS.x), mid = mix(vec3(.335, .325, .58), vec3(.62, .66, .86), vS.x), pale = mix(vec3(.56, .55, .79), vec3(.88, .91, 1.), vS.x);
  vec3 c = mix(mix(dark, mid, smoothstep(-.34, -.18, l)), pale, smoothstep(.36, .54, l) * .85);
  c = mix(c, c * vec3(1.42, 1.16, .74) + vec3(.09, .045, 0.), exp(-vR.y * 1.8) * .7 * uTone.x); // the light of the house reaches up a little way
  o0 = vec4(c * cover, cover);
}`

const mats = new WeakMap<Ink, RawShaderMaterial>()
const material = (ink: Ink): RawShaderMaterial => {
  let m = mats.get(ink)
  if (!m) mats.set(ink, (m = new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, transparent: true, depthWrite: false, uniforms: { ...ink.shared, uMoon: { value: ink.moon }, uTone: { value: new Vector4(1, 0, 0, 0) } },
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  })))
  return m
}

/** All the smoke of one house in one call. A stove is lit when the light comes to its house, and then the first smoke climbs out of the pot. Where it was light already it has been burning for a long time. */
export function smokeMesh(list: Pot[], ink: Ink): Mesh {
  const n = LINES * 2, P = new Float32Array(list.length * n * 3), K = new Float32Array(list.length * n * 4), Q = new Float32Array(list.length * n * 2), I: number[] = []
  list.forEach((e, i) => {
    for (let k = 0; k < LINES; k++) for (const side of [0, 1]) { const v = i * n + k * 2 + side; P.set(e.p, v * 3); K.set([k / (LINES - 1), side * 2 - 1, e.size, (e.p[0] * 0.137 + e.p[2] * 0.071 + i * 0.31) % 1], v * 4); Q.set([1e9, e.steam ? 1 : 0], v * 2) }
    for (let k = 0; k + 1 < LINES; k++) { const v = i * n + k * 2; I.push(v, v + 1, v + 3, v, v + 3, v + 2) }
  })
  const g = new BufferGeometry(), since = new BufferAttribute(Q, 2); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('aK', new BufferAttribute(K, 4)); g.setAttribute('aP', since); g.setIndex(I)
  const m = new Mesh(g, material(ink)); m.frustumCulled = false; m.renderOrder = 5
  const lit = list.map((): boolean | null => null), wave = ink.shared.uWave!.value as Vector4
  m.onBeforeRender = () => {
    list.forEach((e, i) => {
      const z = ink.zones[e.zone]!, s = ink.spans[e.zone]!, off = (q: Vector4): number => q.w - Math.hypot(e.p[0] - q.x, e.p[1] - q.y, e.p[2] - q.z), past = Math.min(off(z), (s.z - e.p[1]) * 1.6), on = (s.w > 1.5 ? Math.max(past, off(wave)) : past) > 0
      if (on === lit[i]) return
      const t = !on ? 1e9 : lit[i] === null ? -1e4 : (ink.shared.uTime!.value as number); lit[i] = on; for (let k = 0; k < n; k++) Q[(i * n + k) * 2] = t
      since.needsUpdate = true
    })
  }
  return m
}
