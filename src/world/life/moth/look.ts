// How a moth is drawn. All of them are one mesh (shape.ts), drawn once for all moths at the same time: the chip itself turns every wing round its hinge, so hundreds cost hardly more than one.
// The beat is the one from the films (docs/research/real/moth.md, "How it moves"): the front edge goes first, the hem is skin and follows a tenth of a beat later, so the wing twists and bends by itself.
// The light is the same as on our people: three flat steps, black shapes, and one thing only a wing can do: a lamp behind it shines through, and then we see its veins like in a church window.
import { DataTexture, DoubleSide, FloatType, GLSL3, NearestFilter, RawShaderMaterial, RGBAFormat, Vector3, type IUniform, type Texture } from 'three'
import type { Ink } from '../../../render/ink'
import { HEAD, HELP } from '../../../render/paint/light'
import { LAMPS } from '../../../render/shaders'
import { card, DOTS, KINDS, PARTS, rows, SHEET, STEPS } from './kinds'

/** where in the table of the kinds what stands */
const AT = { fore: 0, hind: STEPS + 1, cards: 2 * STEPS + 2, body: 2 * STEPS + 6, hem: 2 * STEPS + 7, sits: 2 * STEPS + 9 }, WIDE = 64, RAD = Math.PI / 180
/** Everything the chip has to know about the kinds, one row each: how the wings are cut, where they lie on the sheet, how the body is */
export function kindTable(): DataTexture {
  const d = new Float32Array(WIDE * KINDS.length * 4)
  KINDS.forEach((k, j) => {
    const put = (c: number, v: ArrayLike<number>) => d.set(v, (j * WIDE + c) * 4), [cx, cy] = card(j)
    rows(k.fore).forEach((r, i) => put(AT.fore + i, r)); rows(k.hind).forEach((r, i) => put(AT.hind + i, r))
    for (const [i, name] of (['fore', 'hind', 'body', 'tuft'] as const).entries()) { const q = PARTS[name]; put(AT.cards + i, [(cx + q.at[0] - q.from[0] * DOTS) / SHEET[0], (cy + q.at[1] + q.from[1] * DOTS) / SHEET[1], DOTS / SHEET[0], -DOTS / SHEET[1]]) } // place on the sheet = first two + (x, y) times the last two
    put(AT.body, [k.fat, k.long, k.comb, k.glow]); for (const [i, w] of [k.fore, k.hind].entries()) put(AT.hem + i, w.hem ? [w.hem[0], w.hem[1], w.hem[2], w.hem[3] === 'round' ? 1 : 0] : [0, 1, 1, 1]); put(AT.sits, k.sits.map(x => x * RAD))
  })
  const t = new DataTexture(d, WIDE, KINDS.length, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t
}

const VERT = /* glsl */ `${HEAD}
in vec3 position, aSit, normal, aWide; in vec4 aPart; in vec2 aPaper; in float aThin, iDeep;
in vec4 iPlace, iTurn, iBeat, iSort; // where, how big. how it is turned. beat (0 = wings up), half the way of a beat, middle, folded (1 = shut). kind, a number of its own, sitting, how awake its marks are (0..1, and from there to 2: how full of stolen light it is)
uniform mat4 viewMatrix, projectionMatrix; uniform highp sampler2D tKind; uniform float uTanY, uResY; uniform vec4 uLamp[${LAMPS}], uLantern, uOther, uHost; uniform vec2 uLampS[${LAMPS}]; uniform int uLampN;
out vec3 vW, vN, vDir; out vec2 vPaper; out vec4 vAt; out vec3 vLight; flat out vec4 vWhat, vHem; flat out float vFull;
const float TAU = 6.2831853;
vec4 K(int c) { return texelFetch(tKind, ivec2(c, int(iSort.x + .5)), 0); }
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 rest; float amp;
/** a point of a wing in the air. i: step from the shoulder, v: 0 front edge .. 1 hem */
vec3 wing(int i, float v, float hind) {
  vec4 e = K(i + (hind > .5 ? ${AT.hind} : ${AT.fore})); vec2 q = mix(e.xy, e.zw, v); float r = clamp(q.x / .45, 0., 1.), chord = distance(e.xy, e.zw), side = aPart.w, fold = iBeat.w;
  float a = TAU * (iBeat.x - .46 * v * chord * smoothstep(0., .5, r) - .05 * r * r - .07 * hind), open = 1. - fold; // the front edge leads, the hem and the tip come later, the hind wing later still
  float up = mix(iBeat.z + iBeat.y * mix(1., .82, hind) * cos(a), hind > .5 ? rest.w : rest.y, fold), sweep = mix(-.28 * amp * cos(a - .5) - .06 * hind, hind > .5 ? rest.z : rest.x, fold);
  float c = cos(sweep), s = sin(sweep); vec2 f = vec2(q.x * c - q.y * s, q.x * s + q.y * c); f.x = mix(f.x, max(f.x, -.022), fold);
  vec3 h = vec3(position.x, position.y + .026 * fold * (1. - .5 * hind), position.z * side); float belly = chord * (.055 + .05 * sin(a) * amp) * sin(3.14159 * v) * smoothstep(0., .15, r); // it billows, more on the way down
  return h + vec3(f.y, sin(up) * f.x + cos(up) * belly, (cos(up) * f.x - sin(up) * belly) * side);
}
void main() {
  // (from far away they're drawn bigger, or nobody would see that it's a moth: a small one up to a third, one of the swarm up to twice)
  int part = int(aPart.x + .5); vec4 body = K(${AT.body}); rest = K(${AT.sits}); amp = clamp(iBeat.y, 0., 1.2) * (1. - iBeat.w); vec4 mid = viewMatrix * vec4(iPlace.xyz, 1.); float sit = iSort.z, size = max(iPlace.w * clamp(.052 * uTanY * -mid.z / max(iPlace.w, .01), 1., iPlace.w > .55 ? 1.9 : 1.3), 1e-4), hind = part == 6 ? 1. : 0.; vec3 p, n; vec4 on = vec4(aPart.yz, 0., 0.); vHem = vec4(0.);
  if (part >= 5) {
    int i = int(aPart.y + .5), j = min(i, ${STEPS - 2}); float v = aPart.z; p = wing(i, v, hind); vec3 du = wing(min(i + 1, ${STEPS}), v, hind) - wing(max(i - 1, 0), v, hind), dv = wing(j, min(v + .3, 1.), hind) - wing(j, max(v - .3, 0.), hind); n = normalize(cross(du, dv)) * -aPart.w;
    vec4 e = K(i + (part == 6 ? ${AT.hind} : ${AT.fore})), at = K(${AT.cards} + part - 5); float chord = distance(e.xy, e.zw); vec2 q = mix(e.xy, e.zw, v); vPaper = at.xy + q * at.zw; on = vec4(aPart.y / ${STEPS}., v, v * chord, (1. - v) * chord); vHem = K(${AT.hem} + part - 5);
  } else {
    p = mix(position, aSit, sit) + aWide * body.z; n = normal; if (part <= 1) p *= vec3(body.y, body.x, body.x); vec4 at = K(${AT.cards} + (part == 1 ? 3 : 2));
    vPaper = part == 1 ? at.xy + vec2(.07 + aPart.z * .062, .02 + aPart.y * .26) * at.zw : at.xy + vec2(aPaper.x, aPaper.y * .07) * at.zw; if (part == 1) on.z = aPart.w; if (part == 3) on.z = aPaper.x * body.z; if (part == 3 || part == 4) vPaper = at.xy + vec2(.04, .02) * at.zw;
  }
  // the whole body answers every beat: it sinks while the wings go up and rocks a sixth of a beat behind them
  float rock = -.17 * amp * cos(TAU * (iBeat.x - .17)), c = cos(rock), s = sin(rock); p = vec3(p.x * c - p.y * s, p.x * s + p.y * c - .036 * amp * cos(TAU * (iBeat.x - .25)), p.z); n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z);
  vec3 W = iPlace.xyz + turn(iTurn, p) * size; vN = turn(iTurn, n); vec4 view = viewMatrix * vec4(W, 1.); float dot1 = 2. * uTanY * max(-view.z, .05) / uResY, dots = size / dot1; // how many metres one dot of the screen is here, how many dots the moth is wide
  if (aThin > 0.) W += vN * (dots > 34. ? max(aThin * size, dot1 * .6) : 0.); // legs are never thinner than a dot, and gone when it is only a speck
  vW = W; view = viewMatrix * vec4(W, 1.); gl_Position = projectionMatrix * view; if (iDeep > 0.) { vec4 back = projectionMatrix * vec4(view.xyz * (1. + iDeep / max(-view.z, .1)), 1.); gl_Position.z = back.z / back.w * gl_Position.w; } vAt = on; // (iDeep: the same place in the picture, only further away) vWhat = vec4(aPart.x + (aPart.w > 0. ? .2 : 0.), iSort.y, dots, size > 6. ? 4. : size > 2.6 ? 2. : 0.);
  // the lamps nearby, all of them together, and the lanterns we carry. The same sum as in render/paint/light.ts, once for each corner
  float sum = 0.; vec3 dir = vec3(0.); for (int i = 0; i < uLampN; i++) { vec4 l = uLamp[i]; vec3 d = l.xyz - W; float q = dot(d, d), w = l.w * l.w, e = 1. - q / (w * 3.6); if (e <= 0.) continue; float f = e * e / (1. + q / (w * .145)); sum += f; dir += d * inversesqrt(max(q, 1e-4)) * f * 2.; }
  float amt = 1.25 * (1. - exp2(-2.9 * pow(sum, 1.7))), lan = 0.; for (int i = 0; i < 3; i++) { vec4 l = i == 0 ? uLantern : i == 1 ? uOther : uHost; if (l.w < .02) continue; vec3 d = l.xyz - W; float q = length(d), f = 1. - q / l.w; if (f <= 0.) continue; f = f * f * (3. - 2. * f); f *= 1.75 / (1. + q * q * .16); if (f > lan) { lan = f; dir += d / max(q, .01) * f * 2.; } }
  vDir = dir; vLight = vec3(amt + lan, clamp((amt + lan) * 1.6, 0., 1.), min(iSort.w, 1.) * body.w); vFull = clamp(iSort.w - 1., 0., 1.);
}`

const FRAG = /* glsl */ `${HEAD}
in vec3 vW, vN, vDir; in vec2 vPaper; in vec4 vAt; in vec3 vLight; flat in vec4 vWhat, vHem; flat in float vFull;
uniform mat4 viewMatrix; uniform vec3 cameraPosition; uniform sampler2D tSheet; uniform int uShow; uniform float uDusk; uniform vec3 uBehind; // where the moon stands in the picture
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${HELP}
float cut(float x) { return clamp(x / max(fwidth(x), .0015) + .5, 0., 1.); }
const vec3 INKS[2] = vec3[2](vec3(.030, .038, .115), vec3(.052, .040, .070));
void main() {
  int part = int(vWhat.x + .5); float dots = vWhat.z, seed = vWhat.y, held = vLight.y, close = smoothstep(26., 70., dots); bool wing = part >= 5; vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (part != 0 && part != 2 && dot(N, V) < 0.) N = -N;
  // ---- the paint
  vec4 p = texture(tSheet, vPaper); float ink = 0., vein = 0., thing = 0., rim = 9.; vec3 a = p.rgb;
  if (wing) {
    float x = (vAt.x - vHem.z) / max(1. - vHem.z, .01) * vHem.y, y = abs(fract(x) * 2. - 1.), bite = vHem.x * (vHem.w > .5 ? 1. - sqrt(max(1. - y * y, 0.)) : y) * smoothstep(0., .6, x) * (1. - smoothstep(vHem.y - .7, vHem.y, x)); // the hem: scallops or teeth
    float hem = vAt.w - bite; if (hem < 0.) discard; rim = min(vAt.z, hem) * dots; ink = sat((p.a - .55) * 5.); vein = smoothstep(.06, .40, p.a); thing = 1. + float(part - 5) * 2. + step(.1, fract(vWhat.x));
  } else if (part == 1) { // a tuft: paler to its tip, dark in the root and along one side, like one stroke of a brush
    ink = sat((p.a - .5) * 3.) * close; rim = (1. - abs(vAt.y)) * (1. - vAt.x * .9) * .022 * dots; a *= mix(1., .88, vAt.z);
  } else if (part == 0) ink = sat((p.a - .5) * 3.);
  else if (part == 3) { // the feeler: a quill with teeth on both sides, that melt into a leaf when it is far away
    float teeth = 15., gap = .5 * smoothstep(1.4, 4., dots * .17 / teeth), k = fract(vAt.x * teeth + abs(vAt.y) * 1.1), quill = .0035 / max(vAt.z, .0035); if (abs(vAt.y) > max(quill, 1.3 / max(vAt.z * dots, .01)) && k > 1. - gap) discard; a = mix(vec3(.36, .25, .20), a, .25); thing = 5.;
  } else if (part == 4) { a = mix(a * .92, vec3(.42, .28, .22), step(.6, fract(vAt.x * 3.2 + .2))); thing = 6.; }
  if (uShow == 2) { a = vec3(.62); ink = 0.; }

  // ---- the light
  vec3 L = dot(vDir, vDir) > 1e-6 ? normalize(vDir) : uMoonDir, alb = lin(a), warm = LAMP * min(vLight.x, 1.25); float far = 1. - sat((vLight.x - .1) / .75); far = far * far * (3. - 2. * far) * uDusk; warm *= vec3(1. + .02 * far, 1. - .2 * far, 1. - .48 * far); // nearly white in the middle, then warmer and darker
  float wob = (noise(vPaper * 2.3 + seed) - .5) * .10, f = dot(N, L) + wob, s1 = cut(f - .06), s2 = cut(f - .52), sky = .5 + .5 * N.y, moon = cut(dot(N, uMoonDir) + wob - .30) * .78 + .10;
  vec3 lit = warm * mix(mix(vec3(.13, .09, .085), vec3(.58, .53, .50), s1), vec3(1.), s2), base = mix(vec3(.026, .036, .172) * (.55 + .45 * sky) + vec3(.082, .124, .400) * moon, soft(N) * 1.25 * min(1., .10 + 1.1 * vLight.x) + vec3(.056, .068, .140) * (.55 + .45 * sky), held);
  if (wing) { // a wing is skin: what shines on its back comes out in front, warmer, and the veins stay dark
    float b = smoothstep(.02, .45, -f), two = part == 5 ? smoothstep(.70, .52, vAt.x) * smoothstep(.46, .62, vAt.y) : smoothstep(.30, .16, vAt.y) * smoothstep(.75, .55, vAt.x); // where two wings lie on each other it's half as bright
    lit = mix(lit, warm * vec3(1.02, .80, .50) * .92 * (1. - .5 * two), b) * mix(1., .30, vein * max(b, .35)); base *= mix(1., .55, vein);
    float m = dot(-V, uBehind), skin = (1. - .85 * vein) * (1. - .45 * two); float disc = smoothstep(.974, .990, m); base += (vec3(.42, .50, .86) * pow(sat(-dot(V, uMoonDir)), 7.) * (1. - disc) + vec3(1.25, 1.12, .82) * disc * close + vec3(.16, .17, .30) * smoothstep(.80, .985, m) * (1. - disc)) * skin; // and in front of the moon, where the far ones are only black
    base += vec3(.24, .27, .52) * (1. - close) * (1. - disc) * uDusk * pow(abs(dot(N, uMoonDir)), 2.) * (1. - held); // from far away a wing flashes pale whenever it turns to the moon
  }
  alb = mix(mix(vec3(.257 * quiet(dot(alb, vec3(.25, .60, .15)) + .002)), alb, .16), alb, max(held, .25 * vLight.z)); vec3 c = srgb(alb * (lit + base)); vec3 black = held > .5 ? INKS[1] : INKS[0];
  if (wing || part == 0) c = mix(c, vec3(.052, .044, .098), smoothstep(.972, .988, dot(-V, uBehind)) * (1. - close) * .86 * (1. - vFull));
  if (vFull > 0.) { // full of stolen light: it glows from the shoulders out, and the veins and the fur stay dark in front of it
    float out1 = wing ? vAt.x : 1.; vec3 gold = mix(vec3(1.0, .82, .42), vec3(.90, .37, .10), smoothstep(.10, .72, out1)); if (wing) { float burnt = 1. - smoothstep(.0, .30, min(vAt.w / .30, (1. - vAt.x) * 1.5) + .06 * (noise(vPaper * 9. + seed) - .5)); gold = mix(gold, vec3(.115, .045, .070), burnt * .93); c = mix(c, gold * mix(1., .20, vein) * mix(.55, 1., smoothstep(.08, .34, dot(a, vec3(.3, .5, .2)))), vFull * .94); } else if (part == 0) c = mix(c, gold * .55, vFull * .45);
  }
  if (part == 2) { // the eye: black glass with the lamp in it, and a second, smaller light below
    vec3 R = reflect(-V, N); float g = cut(dot(R, L) - .80), g2 = cut(dot(R, normalize(vec3(-L.x, -.5, 0.) + V)) - .90), ring = cut(dot(N, V) - .28); c = mix(vec3(.30, .20, .16) * (.3 + held), mix(vec3(.012, .010, .022), vec3(.30, .13, .05), held * smoothstep(.0, -.8, dot(N, L) - .3)), ring); c = mix(c, vec3(.98, .56, .16), .85 * step(.01, vLight.z) * ring * smoothstep(.15, .75, dot(N, V))); /* theirs shine back, like a cat's */ c = mix(c, mix(vec3(.62, .70, .95), vec3(1., .93, .74), held), max(g, g2 * .55)); thing = 7.; ink = 0.;
  } else if (part < 2) { float d = -dot(N, normalize(L * .8 + vec3(0., .55, 0.))) - .50 + wob * .8; ink = max(ink, cut(d) * (part == 0 ? 1. : .9)); } // black where the fur turns away from the lamp
  float shines = vLight.z * smoothstep(.50, .72, dot(a, vec3(.3, .5, .2))); if (wing && shines > 0.) c = mix(c, a * vec3(1.04, 1.04, 1.08), shines * mix(1., .35, held) * (1. - ink)); // what it ate

  // ---- the ink: its own thin line round every wing and every tuft while it is small, the big pen of the town when it is big
  float line = vWhat.w < .5 ? clamp(.0115 * dots, .85, 3.) * close : wing ? .5 * close : 0.; if (part == 1) line = clamp(.0038 * dots, .4, 1.8) * close * step(.0, vAt.y) * smoothstep(.15, .6, vAt.x); if (wing || part == 1) ink = max(ink, sat(line + .5 - rim) * step(.02, line)); if (part == 0 && vWhat.w < .5) ink = max(ink, close * cut(.26 - dot(N, V)));
  c = mix(c, black, ink); if (uShow == 1) c = mix(a, vec3(.05, .04, .07), max(ink, vein * .4)); if (uShow == 3) c = vec3(1. - ink);
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz; o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, (200. + step(.5, fract(seed * 7.)) * 8. + thing) / 255., (step(.5, held) * 16. + vWhat.w) / 255.);
}`

/** One material for every moth there is: ink.follow makes it as fine as the computer allows. more: anything a special moth needs besides */
export function mothMaterial(ink: Ink, sheet: Texture, more: Record<string, IUniform> = {}): RawShaderMaterial {
  return ink.follow(new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...ink.shared, tKind: { value: (table ??= kindTable()) }, tSheet: { value: sheet }, uBehind: { value: new Vector3() }, ...more } }))
}
let table: DataTexture | null = null
