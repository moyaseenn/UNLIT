/**
 * The water in the cut through the harbor (world/harbor.ts): one sees through it, it gets darker and bluer the deeper it is, light comes only from above,
 * and where it ends there's a pale line. Painted with the same light as the wood beside it. docs/research/real/harbor-cut.md
 */
import { CustomBlending, DoubleSide, GLSL3, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial } from 'three'
import type { Ink } from '../ink'
import { ZONES } from '../shaders'
import { HEAD, LIGHT } from './light'

const VERT = /* glsl */ `${HEAD}
in vec3 position; in vec2 aAt; // where it is along the water, and how deep under its surface, in units of the tide board
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vW; out vec3 vN; out vec2 vAt;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); vAt = aAt; gl_Position = projectionMatrix * viewMatrix * w; }`
const FRAG = /* glsl */ `${HEAD}${LIGHT}
uniform vec3 cameraPosition; uniform float uTime;
in vec3 vW; in vec3 vN; in vec2 vAt;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() {
  float x = vAt.x, d = max(vAt.y, 0.), deep = smoothstep(0., 3.3, d), hand = noise(vec2(x * .8, 3.7)) - .5;
  // short strokes of the brush, long ones near the surface, and they drift slowly
  float strokes = noise(vec2(x * .45 + uTime * .05, d * 2.6 - uTime * .03)) * .6 + noise(vec2(x * 1.3 - uTime * .07, d * 5.2)) * .4;
  float beams = smoothstep(.52, .72, noise(vec2(x * .55 + d * .16 + uTime * .03, 7.3))) * exp(-d * .55);
  vec3 c = mix(vec3(.23, .50, .56), vec3(.085, .185, .34), smoothstep(0., 1., deep + (strokes - .5) * .35)); float A = mix(.40, .66, deep);
  c += vec3(.16, .22, .19) * beams; c += vec3(.10, .14, .13) * smoothstep(.60, .70, strokes) * exp(-d * 1.1);
  float line = 1. - smoothstep(.15 + .07 * hand, .19 + .07 * hand, d), under = exp(-max(d - .15, 0.) * 3.6);
  c = mix(c, vec3(.45, .74, .76), under * .6); A = mix(A, .78, under * .6); c = mix(c, vec3(.88, .97, .93), line); A = mix(A, .96, line);
  Place a = Place(vW, vec3(-999., 9., 0.), vN, vN, normalize(cameraPosition - vW), vec3(0.), vec3(vAt, 0.), ${ZONES - 1}, 0., .12, 9., 9., 0.);
  Light o = lightOn(a); const vec3 EYE = vec3(.30, .59, .11); float own = max(dot(c, EYE), .02), k = clamp(dot(finish(c, o, a, 0., 0.), EYE) / own, .62, 1.05);
  c *= k; o0 = vec4(c * A, A); o1 = vec4(0.);
}`

const made = new WeakMap<Ink, RawShaderMaterial>()
/** The paint for that water. There is one, and ink.ts asks for its shader before anybody plays. */
export function harborWater(ink: Ink): RawShaderMaterial {
  const old = made.get(ink); if (old) return old
  const m = ink.follow(new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, forceSinglePass: true, uniforms: ink.shared, transparent: true, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  }))
  made.set(ink, m); return m
}
