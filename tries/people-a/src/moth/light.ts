/**
 * How a moth is lit and inked. It lives in the same light as the town (the
 * zones, the lamps, the lantern), but it brings its own lines, so the pen of
 * the town leaves it alone (class 3).
 *
 * In lamplight: three flat tones of every colour and a thick dark line round
 * the outside, darker and warmer than what it goes round. In the dark a moth is
 * darker than the night, and only the edges that look at the moon are drawn,
 * thin and pale.
 *
 * The thick line is the same shape a second time, a little fatter and a step
 * further back. Wherever something lies close behind, it is hidden, and that is
 * why there is no line between a wing and the back it grows from.
 */
import { DoubleSide, GLSL3, RawShaderMaterial, Vector2, Vector3, Vector4, type IUniform, type Texture } from 'three'
import { HEAD, LAMPS, PAST, ZONES } from '../render/shaders'
import { furSheet } from './sheet'

/** What a triangle is made of. */
export const SKIN = 0, WING = 1, FUR = 2, EYE = 3, PAPER = 4
export const BONES = 44, PAINTS = 16

const VERT = /* glsl */ `${HEAD}
in vec3 position; in vec3 normal; in vec2 uv;
in vec4 aBone, aWeight; // up to four bones a point
in vec4 aPart;          // what it's made of, its paint, a second paint, how heavy its outline is
in vec4 aNote;          // 1 for the outline copy, which strip of fur, a step lighter or darker, spare
uniform vec4 uBone[${BONES * 3}];
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 cameraPosition;
uniform float uHigh, uLine;
out vec3 vW; out vec3 vN; out vec2 vUV; out float vPx; out vec2 vOut;
flat out vec4 vPart; flat out vec4 vNote;
void main() {
  vec4 q = vec4(position, 1.); vec3 p = vec3(0.), n = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float w = aWeight[i]; if (w < .004) break;
    int b = int(aBone[i] + .5) * 3; vec4 x = uBone[b], y = uBone[b + 1], z = uBone[b + 2];
    p += w * vec3(dot(x, q), dot(y, q), dot(z, q)); n += w * vec3(dot(x.xyz, normal), dot(y.xyz, normal), dot(z.xyz, normal));
  }
  vW = (modelMatrix * vec4(p, 1.)).xyz; vN = normalize(mat3(modelMatrix) * n);
  vec4 v = viewMatrix * vec4(vW, 1.);
  float metre = projectionMatrix[1][1] * uHigh * .5 / max(.05, -v.z), k = uHigh / 900.; // how many dots a metre is, here
  if (projectionMatrix[3][3] > .5) metre = projectionMatrix[1][1] * uHigh * .5;
  vPx = clamp(uLine * metre, 1.15 * k, 7. * k) * aPart.w / 128.; vOut = vec2(0.);
  if (aNote.x > .5) {
    vec3 nv = mat3(viewMatrix) * vN;
    if (aPart.x < .5 || aPart.x > 2.5) { vOut = nv.xy; v.xy += nv.xy / max(.35, length(nv.xy)) * vPx / metre; }
    v.xyz *= 1. + uLine * 3.4 / max(.05, -v.z);
  }
  vUV = uv; vPart = aPart; vNote = aNote;
  gl_Position = projectionMatrix * v;
}`

/** The three tones of a colour, the ink that belongs to it, and what is left of it in the dark. Shared with the swarm. */
export const TONES = /* glsl */ `
float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
vec3 shadeOf(vec3 c) { return c * vec3(.62, .47, .74) + vec3(.030, .002, .062); }
vec3 paleOf(vec3 c) { return c + (1. - c) * vec3(.30, .32, .20) * (.35 + .65 * c); }
vec3 inkOf(vec3 c) { return mix(vec3(.105, .050, .150), c * vec3(.34, .19, .28), .55); }
vec3 nightOf(vec3 c) { float l = dot(c, vec3(.32, .52, .16)); return mix(vec3(.018, .024, .082), vec3(.070, .078, .225), smoothstep(.25, .95, l)); }
const vec3 PALE = vec3(.860, .800, .740);
`

const FRAG = /* glsl */ `${HEAD}
in vec3 vW; in vec3 vN; in vec2 vUV; in float vPx; in vec2 vOut;
flat in vec4 vPart; flat in vec4 vNote;
uniform mat4 viewMatrix; uniform vec3 cameraPosition;
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}], uLamp[${LAMPS}], uLantern; uniform int uLampN, uZoneAt;
uniform sampler2D tNoise, tWing, tEdge; uniform highp sampler2DArray tFur;
uniform vec3 uPaint[${PAINTS}];
uniform float uTime, uBoil, uSide, uUnder, uAlone, uFade, uId; uniform vec2 uMoon;
uniform vec4 uLook; // where the eyes look (across, up), how wide the pupils are, how far the lids are down
uniform vec4 uKnow; // how many lights are on in the eyes, how much the lower lid smiles, how far each brow is down
layout(location = 0) out vec4 o0;
#ifndef FLAT
layout(location = 1) out vec4 o1;
#endif
float noise(vec2 p) { return texture(tNoise, p).r; }
${PAST}${TONES}
// how many dots it is to the place where a distance is nought
float dots(float d) { return d / max(length(vec2(dFdx(d), dFdy(d))), 1e-5); }
#define EYES
void main() {
  bool outline = vNote.x > .5;
  float kind = floor(vPart.x + .5);
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN);
  float faces = dot(N, V); bool back = faces < 0.; if (back) N = -N;
  float press = .66 + .60 * noise(vW.xy * .31 + vW.z * .23 + uBoil * .5) + .10 * noise(vW.xy * 1.9 + vW.z); // the brush leans harder in places
  vec3 c = uPaint[int(vPart.y + .5)]; float tone = vNote.z / 127. - 1., d = 99., line = 0., glow = 0.;
  vec2 away = vOut;

  if (kind == 1.) {
    vec2 p = vUV; if (back && uUnder > .5) p.y += .5;
    float e = texture(tEdge, p).r - .5; d = dots(e); away = -vec2(dFdx(e), dFdy(e));
    c = texture(tWing, p).rgb; if (back && uUnder < .5) c = mix(c, uPaint[int(vPart.y + .5)], .35) * vec3(.90, .84, .90);
    line = 1. - smoothstep(vPx * .30 - .5, vPx * .30 + .6, d);
  } else if (kind == 2.) {
    vec4 t = texture(tFur, vec3(vUV, vNote.y)); d = dots(t.b - .5); away = -vec2(dFdx(t.b), dFdy(t.b));
    c = mix(c, uPaint[int(vPart.z + .5)], edge(.52, vUV.y + (t.r - .5) * .5)); tone += (t.r - .5) * 1.7; line = t.g * .85;
    if (back) tone -= 1.2;
  }
  if (outline) { if (d < -vPx * press) discard; } else if (d < 0.) discard;
  if (uFade > 0. && noise(vW.xy * 1.7 + vW.z) < uFade * 1.15) discard; // a moth that is coming apart

  // ---- which light falls on it
  vec2 rad = uAlone > .5 ? vec2(0., 1.) : normalize(vW.xz) * uSide;
  vec3 ln = vec3(dot(N.xz, vec2(rad.y, -rad.x)), N.y, dot(N.xz, rad)); // along the street, up, out
  float wob = noise(vW.xz * .23 + vW.y * .31 + uBoil) - .5;
  float past = pastOf(uZone[uZoneAt], uSpan[uZoneAt], vW) + wob * 1.1, lit = uAlone > .5 ? 1. : edge(0., past);
  vec3 tl = uLantern.xyz - vW; float dl = length(tl), reach = 1. - dl / max(.01, uLantern.w) + wob * .07, lan = uAlone > .5 ? 0. : edge(0., reach) * step(.02, uLantern.w);
  float field = uAlone > .5 ? 1. : -1.; if (uAlone < .5 && lit > 0.) for (int i = 0; i < uLampN; i++) field = max(field, 1. - distance(vW, uLamp[i].xyz) / uLamp[i].w);
  float key = dot(ln, normalize(vec3(-.5, .72, .46))) + tone * .42, hand = dot(N, tl) / max(dl, .01) + tone * .42;
  float on = lit * edge(-.10, key) * edge(0., field + wob * .1), hot = on * edge(.74, key) , onH = lan * edge(-.14, hand), hotH = lan * edge(.62, hand) * edge(.40, reach);
  if (kind == 1.) onH = max(onH, lan * .55); // a wing lets some of the light through
  float L = max(lit, lan);

  if (kind == 3.) {
    /*eye*/
  }
  vec3 day = mix(shadeOf(c), c, max(on, onH)); day = mix(day, paleOf(c), max(hot * .8, hotH));
  vec3 ink = inkOf(c), night = nightOf(c);
  float top = smoothstep(.35, .55, dot(ln, normalize(vec3(uMoon.x, 1.1, -.35)))); night += vec3(.020, .024, .066) * top;
  vec3 o;
  if (outline) {
    // by night only the edge that looks at the moon is there
    float moon = smoothstep(.05, .45, dot(normalize(away + 1e-6), normalize(uMoon + vec2(0., .25)))) * step(-vPx * press * .55, d);
    o = mix(mix(vec3(.010, .014, .050), PALE, moon), ink, L);
  } else {
    o = mix(mix(night, mix(night, vec3(.34, .33, .60), .55), line), mix(day, ink, line), L);
  }
  o = mix(o, c, glow);
  #ifdef FLAT
    o0 = vec4(o, 1.);
  #else
    vec3 nv = (viewMatrix * vec4(N, 0.)).xyz;
    o0 = vec4(o, 0.); o1 = vec4(nv.xy * .5 + .5, uId / 255., (6. + step(.5, L) + .5) / 16.);
  #endif
}`

const blank: Record<string, IUniform> = {
  uZone: { value: Array.from({ length: ZONES }, () => new Vector4(0, -999, 0, -1)) }, uSpan: { value: Array.from({ length: ZONES }, () => new Vector4(-1e4, 1e4, 1e4, 0)) },
  uLamp: { value: Array.from({ length: LAMPS }, () => new Vector4(0, -999, 0, 0.01)) }, uLampN: { value: 0 }, uLantern: { value: new Vector4(0, -999, 0, 0.01) },
  uWave: { value: new Vector4(0, 0, 0, -1) }, uTime: { value: 0 }, uBoil: { value: 0 }, uSide: { value: 1 },
}

/** One moth's own material. `shared` is the light of the town; without it the moth stands in a light of its own, for the pages that show one. */
export function mothMaterial(shared: Record<string, IUniform> | null, noise: Texture, sheet: { colour: Texture; edge: Texture; under: boolean } | null, paint: Vector3[]): RawShaderMaterial {
  const light = shared ?? blank
  return new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, defines: shared ? {} : { FLAT: 1 },
    uniforms: {
      uZone: light.uZone!, uSpan: light.uSpan!, uWave: light.uWave!, uLamp: light.uLamp!, uLampN: light.uLampN!, uLantern: light.uLantern!, uTime: light.uTime!, uBoil: light.uBoil!, uSide: light.uSide!,
      tNoise: { value: noise }, tFur: { value: furSheet() }, tWing: { value: sheet?.colour ?? noise }, tEdge: { value: sheet?.edge ?? noise }, uUnder: { value: sheet?.under ? 1 : 0 },
      uBone: { value: new Float32Array(BONES * 12) }, uPaint: { value: paint }, uZoneAt: { value: 0 }, uAlone: { value: shared ? 0 : 1 }, uFade: { value: 0 }, uId: { value: 90 },
      uMoon: { value: new Vector2(-0.5, 0.8) }, uHigh: { value: 900 }, uLine: { value: 0.017 }, uLook: { value: new Vector4(0, 0, 0.5, 0) }, uKnow: { value: new Vector4(0, 0, 0, 0) },
    },
  })
}
