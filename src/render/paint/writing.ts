/**
 * Letters painted on wood with a brush. They take the same light as the plank under them, so they are bright near the flame and darker at the far
 * end, their edge wavers like a hand's, and where the brush was dry a little of the grain comes through. Never darker than one can read.
 */
import { CustomBlending, DoubleSide, GLSL3, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial } from 'three'
import type { Ink } from '../ink'
import { ZONES } from '../shaders'
import { HEAD, LIGHT } from './light'

const VERT = /* glsl */ `${HEAD}
in vec3 position; in vec3 aUV; in vec4 aInk; // aUV: its place in the letters' texture, and how big the font is, in metres of the board
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vW; out vec3 vN; out vec2 vP; out vec3 vUV; out vec4 vInk;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); vP = position.xy * (.74 / aUV.z); vUV = aUV; vInk = aInk;
  gl_Position = projectionMatrix * viewMatrix * w;
}`
const FRAG = /* glsl */ `${HEAD}${LIGHT}
uniform sampler2D tGlyph; uniform vec3 cameraPosition;
in vec3 vW; in vec3 vN; in vec2 vP; in vec3 vUV; in vec4 vInk;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() {
  float big = smoothstep(.24, .50, vUV.z), g = texture(tGlyph, vUV.xy).r + ((noise(vP * .9) - .5) * .10 + (noise(vP * 3.1) - .5) * .05) * mix(.30, 1., big), w = fwidth(g) * .8 + 1e-4, body = smoothstep(.47 - w, .47 + w, g);
  if (body < .01) discard;
  // long thin streaks along the plank, where the brush was dry. Small letters are painted with a full brush, or nobody could read them
  #ifdef SHEET // on paper: the brush is full, and the ink runs to the edge of every stroke and dries darker there
    float dry = 0., thin = .16 * smoothstep(.30, .75, noise(vP * vec2(.35, .35) + 5.)) * smoothstep(.50, .80, g);
  #else
    float dry = noise(vec2(vP.x * .11, vP.y * 2.3)) * .6 + noise(vec2(vP.x * .29, vP.y * 5.1)) * .4, thin = smoothstep(.60, .70, dry) * .34 * smoothstep(.25, .70, vUV.z);
  #endif
  Place a = Place(vW, vec3(-999., 9., 0.), vN, vN, normalize(cameraPosition - vW), vec3(0.), vec3(vP, 0.), ${ZONES - 1}, 0., .12, 9., 9., 0.);
  // Only how bright the light is counts, not its colour: mustard stays mustard. Pale paint on the dark wood never gets too dark to read
  Light o = lightOn(a); const vec3 EYE = vec3(.30, .59, .11); float own = dot(vInk.rgb, EYE), k = dot(finish(vInk.rgb, o, a, 0., 0.), EYE) / max(own, .02);
  k = own > .3 ? clamp(k * 1.06, mix(.40, .80, uBare), 1.06) : clamp(k, .55, 1.); vec3 c = vInk.rgb * k * mix(vec3(1.), vec3(1.05, .99, .90), o.fire); c *= 1. - .10 * smoothstep(.45, .75, dry);
  c = mix(c, vInk.rgb * 1.04, max(vInk.a - 1., 0.)); // the word the flame is reading right now glows by itself
  float A = body * (1. - thin) * min(vInk.a, 1.); o0 = vec4(c * A, A); o1 = vec4(0.);
}`

const made = [new WeakMap<Ink, RawShaderMaterial>(), new WeakMap<Ink, RawShaderMaterial>()] as const
/** The paint for letters. There is one for all of them, and it knows the lamps of the street. sheet: they're on paper and not on wood. */
export function writingPaint(ink: Ink, sheet = false): RawShaderMaterial {
  const all = made[sheet ? 1 : 0], old = all.get(ink); if (old) return old
  const m = ink.follow(new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: sheet ? { SHEET: 1 } : {}, side: DoubleSide, forceSinglePass: true, uniforms: ink.shared, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  }))
  all.set(ink, m); return m
}
