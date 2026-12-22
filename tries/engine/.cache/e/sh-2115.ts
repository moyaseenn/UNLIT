// Painted things: finished = paint x light. The paint comes from the shared strips (names.ts), the light from our own lamps.
import { LAMPS, ZONES } from '../shaders'
import { EDGE } from './names'

const HEAD = `precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
`
const PAST = `
uniform vec4 uWave;
float pastOf(vec4 zone, vec4 span, vec3 p) {
  float a = min(zone.w - distance(p, zone.xyz), (span.z - p.y) * 1.6);
  return span.w > 1.5 ? max(a, uWave.w - distance(p, uWave.xyz)) : a;
}
`
export const PAINT_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec4 normal; in vec4 aA; in vec4 aB; in vec2 aUV; in vec3 aS; in vec4 aE;
#ifdef HULL
  in vec4 aPush;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}], uStripA[32], uStripB[32], uStripC[32];
uniform sampler2D tPaints; uniform float uTime, uHull, uTanY, uResY;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vS; out float vDepth; out float vFar; out vec2 vEdge; out float vDrawn; out float vHold;
flat out vec4 vA; flat out vec4 vZone; flat out vec4 vPar; flat out vec4 vP; flat out vec4 vQ; flat out vec4 vR; flat out int vZi; flat out float vSeed; flat out vec4 vLook; flat out float vMore; flat out vec4 vH;
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 143.7585); }
${PAST}
void main() {
  // aA: colours, zone, number of the thing, strip. aB: how worn (100 = as painted), how much it sways, how many of its lines are drawn (100 = all), weight of the outline + 8 x how it holds you
  vA = aA; vUV = aUV; vS = aS; vSeed = normal.w * 127. + aA.z * .37; vFar = aE.x * .001 - 1.; vEdge = aE.yz * .001; vDrawn = aB.z * .01; vHold = aE.w * .001;
  vLook = vec4(aB.x * .01, step(.5, aE.x), mod(aB.w, 8.), mod(floor(aB.w / 8.), 4.)); vMore = floor(aB.w / 32.); // 1: paving, it shares its neighbours' light. 2: it stands behind the houses
  int k = int(aA.w + .5) - 64; vP = k < 0 ? vec4(-1.) : uStripA[k]; vQ = k < 0 ? vec4(1., 1., 0., -1.) : uStripB[k]; vR = k < 0 ? vec4(1.) : uStripC[k];
  vH = vec4(step(h1(vSeed + 11.), .5) * 2. - 1., h1(vSeed), h1(vSeed + 3.), h1(vSeed + 7.)); // what chance gives every piece: which way its paper runs, which row, how far along
  int zi = int(aA.y + .5); vZi = zi; vZone = uZone[zi]; vPar = texelFetch(tPaints, ivec2(int(aA.x + .5), 6), 0);
  vec3 p = (modelMatrix * vec4(position, 1.)).xyz;
  // the town takes a breath as the light reaches it; cloth and leaves: almost still in the dark, alive in the light (the same as in the old shader, so that what hangs on a house stays on it)
  float past = pastOf(vZone, uSpan[zi], p), on = step(0., past), br = clamp(past / 7.5, 0., 1.); if (aS.x > -900.) p.y += on * min(1., uSpan[zi].w) * max(aS.y, 0.) * (1. - br) * (1. - br) * sin(br * 11.) * .075;
  float sw = aB.y / 255.; if (sw > 0.) { float ph = dot(p.xz, vec2(.7, .9)); vec2 so = normalize(p.xz + 1e-4); p.xz += (so * (sin(uTime * 1.7 + ph) * .6 + sin(uTime * 2.9 + ph * 1.7) * .4) * .16 + vec2(-so.y, so.x) * sin(uTime * 1.3 + ph) * .07) * sw * mix(.22, 1., on); }
  #ifdef HULL
    // the black copy: pushed out by the same width in the world, but never thinner than about a dot and a half on the screen
    float z = -(viewMatrix * vec4(p, 1.)).z, dot1 = 2. * uTanY * z / uResY;
    p += mat3(modelMatrix) * (aPush.xyz * 1.6) * max(uHull, dot1 * 1.4);
  #endif
  vW = p; vN = normalize(mat3(modelMatrix) * normal.xyz);
  vec4 v = viewMatrix * vec4(p, 1.); vDepth = -v.z; gl_Position = projectionMatrix * v;
  #ifndef MARK
    if (aE.w > 39999.) { // it says how wide it looks (pen.ts, measure). dots: how many of a picture 900 high that is. Small things get a finer outline, tiny ones none, or they would be nothing but black
      float dots = (aE.w * .001 - 40.) * 450. / (uTanY * vDepth); vLook.z = min(vLook.z, dots < 6. ? 0. : dots < 10. ? 1. : dots < 16. ? 2. : dots < 24. ? 3. : dots < 34. ? 4. : 7.);
    }
  #endif
}`

export const PAINT_FRAG = /* glsl */ `${HEAD}
in vec3 vW; in vec3 vN; in vec2 vUV; in vec3 vS; in float vDepth; in float vFar; in vec2 vEdge; in float vDrawn; in float vHold;
flat in vec4 vA; flat in vec4 vZone; flat in vec4 vPar; flat in vec4 vP; flat in vec4 vQ; flat in vec4 vR; flat in int vZi; flat in float vSeed; flat in vec4 vLook; flat in float vMore; flat in vec4 vH;
uniform mat4 viewMatrix; uniform vec4 uZone[${ZONES}], uSpan[${ZONES}]; uniform vec3 cameraPosition;
uniform sampler2D tPaints, tNoise; uniform sampler2DArray tPaint;
#ifdef FULL
  uniform sampler2DArray tFull;
#endif
#ifdef MARK
  uniform sampler2DArray tOwn; uniform float uOwn[32];
#endif
uniform vec4 uLamp[${LAMPS}]; uniform int uLampN; uniform vec4 uLantern; uniform vec2 uStep; uniform int uShow; uniform float uDay, uTanY, uResY;
uniform float uAfar; uniform vec3 uMoonDir, uShDir; uniform vec4 uShWin; uniform sampler2DShadow tShadow;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${PAST}
float noise(vec2 p) { return texture(tNoise, p).r; }
// a small factor on purpose: some compilers add the result to a coordinate before they take the fraction, and with the usual 43758 that leaves steps of 1/256
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 143.7585); }
float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
float sat(float x) { return clamp(x, 0., 1.); }
vec3 pc(int row) { return texelFetch(tPaints, ivec2(int(vA.x + .5), row), 0).rgb; }

/** a drawn line stays a line: hard when we come close, never washed away from afar. drawn: 0 nothing, 1 as painted, 2 the faintest too. k: painted dots in one dot of the screen */
float lines(float g, float drawn, float k) { float t = clamp(1.02 - .52 * drawn, .06, 1.1); return (k < 1. ? sat((g - t) / max(k, .22) + .5) : sat((g - (t - .5)) * mix(1., 1.75, sat((k - 1.) / 3.))) * sat(drawn * 4.)) * sat(g * 9.); }
/** the same for what is rubbed off: 0 like new, 1 as painted, 2 hardly any paint left */
float rubbed(float b, float wear, float k) { float t = clamp(1.05 - .55 * wear, .08, 1.05); return (k < 1. ? sat((b - t) / max(k, .4) + .5) : sat((b - t) * 1.6 + .5) * sat(wear * 4.)) * sat(b * 9.); }

/** The painted lines are cut into the surface: under every dark line lies a bright edge, above the next one it goes dark, every strip between two lines is a small round ridge. So the light also needs to know how steep the paint is here: gSlope, along the grain and across it */
vec2 gSlope = vec2(0.); float gCut = 0., gDots = 60.;
float high(vec4 p) { return (1. - sat(p.g * 1.15 - .1)) * min(1., .42 + p.r * 1.15); }
/** tone, line, wear, cool at this dot. k: how many painted dots fall into one dot of the screen */
vec4 paintAt(out float k, out vec3 full, out float cover) {
  float rows = vP.y, x = vUV.x, y, row, s = vSeed, far = vR.x, way = 1., fold = 1., tallM; vec2 g = vec2(vUV.x / far, 0.), mUV = vec2(dFdx(vUV.x), dFdy(vUV.x)); vec4 mE = vP.z < .5 || vP.z > 1.5 ? vec4(dFdx(vEdge), dFdy(vEdge)) : vec4(-dFdx(vUV.y), dFdx(vUV.y), -dFdy(vUV.y), dFdy(vUV.y)); cover = 1.; // slopes are taken here, where every dot comes by
  #ifdef MARK // a mark: its place on the sheet is given, x and y in parts of the layer. It has a cover instead of the cool strokes
    vec2 mx = dFdx(vUV), my = dFdy(vUV), big = vec2(1024., 256.);
    if (vP.z > 4.5) { // the building's own sheet, in full colour. It is only there while the building is near
      float place = uOwn[int(vHold * 1000. + .5)]; if (place < -.5) { cover = 0.; return vec4(.5, 0., 0., 0.); }
      vec4 m = textureGrad(tOwn, vec3(vUV, place), mx, my); k = max(length(mx * big), length(my * big * 2.)); full = m.rgb / max(m.a, .004); cover = min(1., sat((m.a - .5) * mix(1. / clamp(k, .3, 1.), 1., sat(k - 1.)) + .5) * vLook.x); return vec4(dot(full, vec3(.34, .5, .16)), 0., 0., 0.);
    } k = max(length(mx * big), length(my * big)); vec4 m = textureGrad(tPaint, vec3(vUV, vP.x), mx, my);
    cover = sat((m.r - .5) * mix(1. / clamp(k, .18, 1.), 1., sat(k - 1.)) + .5) * step(.02, m.r); cover = min(1., mix(cover, m.r, .45) * vLook.x); full = vec3(.5); if (vEdge.x < 60.) cover *= smoothstep(.02, .10, vEdge.x + (m.r - .5) * .12 + (noise(vW.xy * .37) - .5) * .5); // what runs along a foot ends in strokes
    return vec4(m.b, lines(m.g, vDrawn, k), m.a, 0.);
  #else
  way = vH.x; x *= way;
  vec2 ed = vEdge; if (vP.z < .5) { tallM = 1.25 / rows; y = mod(vUV.y + 1., 2.) - 1.; fold = y < 0. ? -1. : 1.; y = abs(y); row = floor(vH.y * rows); x += vH.z * far; g.y = vUV.y / rows; }
  else if (vP.z < 1.5) { float h = vUV.y / vQ.x, c = floor(h), w = 1., o = 0.;
    if (vQ.w > -.5) { o = h1(c * 2.3 + s) * .5; if (h < c + o) { c -= 1.; o = h1(c * 2.3 + s) * .5; } w = 1. + h1((c + 1.) * 2.3 + s) * .5 - o; } // planks side by side, no two of them equally wide
    float f = h - c - o; tallM = vQ.x; y = 1. - f; fold = -1.; row = floor(h1(c * 1.7 + s) * rows); x += h1(c * 3.1 + s * 5.) * far; g.y = h / rows;
    if (vQ.w > -.5) { float part = vQ.x * rows / 1.25; tallM = 1.25 / rows; fold = 1.; y = min(.998, f * part + h1(c * 5.3 + s) * max(0., 1. - w * part)); g.y = vUV.y / 1.25; ed = vec2(w - f, f) * vQ.x; } }
  else { tallM = vQ.x; row = 0.; y = vUV.y / vQ.x + vH.w; x += vH.z * far; g.y = vUV.y / vQ.x; }
  vec2 dx = dFdx(g), dy = dFdy(g); vec2 tall = vec2(1024., 256.); k = max(length(dx * tall), length(dy * tall));
  vec3 at = vec3(x / far, (row + y) / rows, vP.x);
  #ifndef FINE
    vec4 p = textureLod(tPaint, at, log2(max(k, .5)) - .4); // weak computers: one plain look
  #else
    vec4 p = textureGrad(tPaint, at, dx, dy);
  #endif
  #ifdef FINE
    gCut *= vR.y; if (gCut > .0002) { // two more looks at the paint: a little further along, a little further across
      const float R = .0125; float h0 = high(p), up = vP.z > 1.5 ? y + R / tallM : clamp(y + R / tallM, 0., .998);
      vec2 d1 = dx * 1.4, d2 = dy * 1.4; float hu = high(textureGrad(tPaint, vec3(at.x + R / far, at.yz), d1, d2)), hv = high(textureGrad(tPaint, vec3(at.x, (row + up) / rows, at.z), d1, d2));
      gSlope = vec2((hu - h0) * way, (hv - h0) * fold) / R;
    }
  #endif
  #ifdef FULL
    full = textureGrad(tFull, at, dx, dy).rgb;
  #endif
  float wear = vLook.x;
  #ifndef LITE
  if (vQ.w > -.5 && (vQ.z < .5 || vEdge.y < 46.)) { // along its far edges a thing is worn pale on the side that looks up and dark on the side that looks down
    float d = min(ed.x, ed.y), low = step(ed.y, ed.x), room = .15625 * min(1., (ed.x + ed.y) * 3.2), t = d / room;
    if (t < 1.) {
      vec2 ex = vec2(mUV.x / 5., mix(mE.x, mE.y, low) / room / 8.), ey = vec2(mUV.y / 5., mix(mE.z, mE.w, low) / room / 8.);
      #ifdef FINE
      vec4 e = textureGrad(tPaint, vec3(vUV.x / 5. + h1(s * 3.7 + low), (vQ.w * 2. + low + clamp(t, .02, .98)) / 8., ${EDGE}.), ex, ey);
      #else
      vec4 e = textureLod(tPaint, vec3(vUV.x / 5. + h1(s * 3.7 + low), (vQ.w * 2. + low + clamp(t, .02, .98)) / 8., ${EDGE}.), log2(max(k, .5)) - .4);
      #endif
      p.r = sat(p.r + (e.r - .5) * 1.1); p.g = max(p.g, e.g); p.b = max(p.b, e.b); p.a = max(p.a * (1. - e.g), e.a);
    }
    if (vP.z > .5 && vP.z < 1.5) p.g = max(p.g, sat(1.3 - d / (.006 + .008 * noise(vec2(vUV.x * .31 + s, s * .7))))); // the joint between two planks
  }
  if (vP.w > -.5 && vLook.y > .5) { // near an end: what happens there is laid over the strip
    float a = min(vUV.x, vFar);
    if (a < .58) {
      float r = h1(s * 2.3 + (vUV.x < vFar ? 17. : 34.)), cell = floor(r * 8.), er = floor(fract(r * 57.) * vQ.y); vec2 q = vec2(1., rows / vQ.y);
      vec3 ae = vec3((cell * .625 + a) / 5., (er + clamp(y, 0., 1.)) / vQ.y, vP.w); 
      #ifdef FINE
      vec4 e = textureGrad(tPaint, ae, dx * q, dy * q);
      #else
      vec4 e = textureLod(tPaint, ae, log2(max(k, .5)) - .4);
      #endif
      p.r = sat(p.r + e.r - .5); p.g = max(p.g, e.g); p.b = max(p.b * (1. - e.g), e.b); p.a *= 1. - e.g;
      #ifdef FULL
        vec4 f = textureGrad(tFull, ae, dx * q, dy * q); full = mix(full, f.rgb, f.a);
      #endif
    }
  }
  #else
    p.r = sat(p.r + .30 * smoothstep(.05, .01, vEdge.x) - .30 * smoothstep(.07, .01, vEdge.y)); // weak computers: the edges are only lighter and darker
  #endif
  p.g = lines(p.g, vDrawn * (1. - vR.w * smoothstep(110., 34., gDots)), k); p.b = rubbed(p.b, wear, k) * (1. - p.g);
  return p;
  #endif
}
/** the shadow of the whole street, cast from the upper left into one picture that only changes when we walk on. brush: the strokes that fray its border */
float shade(float brush) {
  if (uShDir.z < .5 || vS.x < -900.) return 1.;
  float k = 2.5 - vS.z; vec2 u = (vec2(vS.x + uShDir.x * k, vS.y - uShDir.y * k) - uShWin.xz) * uShWin.yw; if (min(u.x, u.y) < .002 || max(u.x, u.y) > .998) return 1.;
  float z = (vS.z + 12.) / 30. - .0024, s = texture(tShadow, vec3(u, z));
  #ifdef FINE
    vec2 r = uShWin.yw * .055; s = (s + texture(tShadow, vec3(u + r * vec2(1., .4), z)) + texture(tShadow, vec3(u + r * vec2(-.4, 1.), z)) + texture(tShadow, vec3(u + r * vec2(-1., -.4), z)) + texture(tShadow, vec3(u + r * vec2(.4, -1.), z))) * .2;
  #elif !defined(LITE)
    vec2 r = uShWin.yw * .05; s = (s + texture(tShadow, vec3(u + r * vec2(1., .5), z)) + texture(tShadow, vec3(u - r * vec2(1., .5), z))) * .33333;
  #endif
  return smoothstep(.34, .66, s + brush);
}
/** what smooth things mirror: dark paint mirrors strongly, pale paint hardly, rust and ink never */
vec3 mirror(vec3 alb) { return vec3(1., .80, .78) * (.045 + .36 * clamp(1. - dot(alb, vec3(.3333)) / .17, 0., 1.)); }
float quiet(float x) { x = sqrt(x); return sqrt(x * sqrt(x)); } // x to the power of .375
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 srgb(vec3 c) { c = sqrt(clamp(c, 0., 1.)); vec3 q = sqrt(c); return max(.585122381 * c + .783140355 * q - .368262736 * sqrt(q), 0.); } // the same curve to within 1 of 255, without a power

void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
  // ---- the paint
  float dots = uResY / (2. * uTanY * vDepth); vec3 Ns = N; vec2 mU = dFdx(vUV), mV = dFdy(vUV); vec3 mX = dFdx(vW), mY = dFdy(vW); // dots: how many of the screen a metre has here
  #ifdef FINE
    gCut = smoothstep(80., 130., dots);
  #endif
  gDots = dots;
  float facing = max(dot(N, V), 0.), sq = facing * facing, away = sq / max(length(vec2(dFdx(sq), dFdy(sq))), 1e-4); // how many dots it is to the outline of a round thing
  float k = 1., cover = 1.; vec3 full = vec3(.5); vec4 p = vP.x < -.5 || (vP.z > 3.5 && vP.z < 4.5) ? vec4(.5, 0., 0., 0.) : paintAt(k, full, cover);
  #ifdef MARK
    if (cover < .004 && (vP.z > 4.5 ? vEdge.y : vHold) > .2) discard; // (a mark can be nothing but the line along an edge that carries you)
  #endif
  #ifdef LITE
    float wob = noise(vW.xz * .23 + vW.y * .31) - .5, wobf = p.r - .5;
  #else
    float wob = noise(vW.xz * .23 + vW.y * .31) - .5, wobf = noise(vW.xz * .55 + vW.yy * .45) - .5;
  #endif
  #ifndef MARK
    if (vQ.z > .5 && vEdge.y > 46. && vEdge.y < 54.) { // round metal mirrors the sky once: one tall bright band and one dark one, along the thing, however it is turned (pieces.ts knows how far round it is from the bright one). Rust mirrors nothing
      float hand = noise(vW.xy * .21 + vSeed * .13), off = abs(vEdge.y - 50.), wide = .17 + .20 * hand, q = dot(N, vec3(.80, -.60, 0.)) + (hand - .5) * .16, s1 = max(fwidth(vEdge.y), .03), s2 = max(fwidth(q), .03), on = 1. - p.b;
      p.r = clamp(p.r + .22 * (1. - smoothstep(wide, wide + .40, off)) * on - .32 * smoothstep(.38 - s2, .38 + s2, q) * (1. - smoothstep(.74, .92, q)) * on, 0., 1.); p.r = mix(p.r, .97, (1. - smoothstep(wide - s1, wide + s1, off)) * on * .88);
    }
  #endif
  vec3 a = texture(tPaints, vec2(vA.x + .5, .5 + p.r * 2.) / vec2(textureSize(tPaints, 0))).rgb; // from its dark over its own to its light colour
  a = mix(a, pc(5) * (.55 + .9 * p.r), p.a * .8); a = mix(a, pc(3) * (.6 + .8 * p.r), p.b); a = mix(a, pc(4), p.g);
  #ifdef FULL
    a = full;
  #endif
  #ifdef MARK
    if (vP.z > 4.5) a = full;
  #endif
  if (uShow == 2) a = vec3(.62);
  if (gCut > .0002) { // tip the surface by the slope of its paint
    float tall = vP.z < .5 ? 1.25 / vP.y : 1.; mU.y *= tall; mV.y *= tall; float det = mU.x * mV.y - mV.x * mU.y;
    if (abs(det) > 1e-12) { vec3 al = (mX * mV.y - mY * mU.y) / det, ov = (mY * mU.x - mX * mV.x) / det; Ns = normalize(N - (al / dot(al, al) * gSlope.x + ov / dot(ov, ov) * gSlope.y) * gCut); }
  }
  vec3 alb = lin(a), nv = (viewMatrix * vec4(N, 0.)).xyz;

  // ---- the light. Its borders are brushed: they follow slow noise that stands still in the world, and the strokes of the paint they fall on
  float bristle = (p.r - .5) * (1. - p.g);
  float past = pastOf(vZone, uSpan[vZi], vW) + wob * 1.1 + wobf * .25 + bristle * .55;
  if (mod(vMore, 2.) > .5 && past < 0.) { // paving and walls: the light runs on a little past the last lit door, and frays
    float run = 1.7 + wob * 3.4 + wobf * .9 + sin(vS.y * .9 + vS.z * 1.3) * .5; vec4 span = uSpan[vZi]; int ia = max(vZi - 1, 0), ib = min(vZi + 1, ${ZONES - 1});
    past = max(past, max(min(pastOf(uZone[ia], uSpan[ia], vW) + wob * 1.1, run - (vS.x - span.x)), min(pastOf(uZone[ib], uSpan[ib], vW) + wob * 1.1, run - (span.y - vS.x))));
  }
  float lit = edge(0., past);
  float sh = shade(bristle * .5 + wobf * .35), sky = .5 + .5 * N.y, moon = max(dot(N, uMoonDir), 0.) * mix(.2, 1., sh); vec3 key = mix(vec3(.30, .27, .36), vec3(1.), sh);
  vec3 asleep = vec3(.026, .036, .172) * (.55 + .45 * sky) * (1. - .55 * sat(N.y)) + vec3(.082, .124, .400) * moon * (1. - .62 * sat(N.y));   // what the night leaves of it
  vec3 awake = vec3(.108, .102, .285) * (.55 + .45 * sky) + vec3(.080, .080, .150) * sat(N.y) + vec3(.09, .11, .24) * moon;        // a lit town between its lamps: violet, and a pale lavender on what faces up
  vec3 L = vec3(0.); float shine = vQ.z, gl = 0., glow = 0., sumF = 0., sumS = 0., sumK = 0.; // all lamps together make one light with one border, the way a painter draws it
  if (lit > 0. || uLantern.w > .02) for (int i = vMore > 1.5 ? 0 : -1; i < uLampN; i++) { // what stands behind the houses is out of our lantern's reach
    vec4 l = i < 0 ? uLantern : uLamp[i]; vec3 d = l.xyz - vW; float r = length(d), f = 1. - r / max(l.w, .01); if (f < -.12) continue;
    if (i < 0) f += (noise(vW.xz * .23 + vW.y * .31 + uStep) - .5) * .12; // only the lantern we carry draws its edge anew, a step at a time
    f += wob * .10 + wobf * .05 + bristle * .10; d /= max(r, .01);
    float nl = dot(Ns, d) + bristle * .12, s = .10 + .90 * clamp(nl * .85 + .15, 0., 1.), on = i < 0 ? 1. : lit, w = sat(f); w *= w * w * s * on; sumF += w; sumS += w * s; sumK += w * smoothstep(.25, .8, f); // close to a lamp its own light fills the street's shadow
    #ifndef LITE
      if (f > .31 && (shine > .02 || gCut > .0002)) { // only what is smooth, or close enough to show its cut lines, throws the lamp back
        float e1 = smoothstep(.31, .37, f) * on; vec3 H = normalize(d + V); if (shine > .02) gl += pow(max(dot(N, H), 0.), 44.) * e1;
        if (gCut > .0002) glow += max(0., pow(max(dot(Ns, H), 0.), 13.) - pow(max(dot(N, H), 0.), 13.)) * (.45 + .55 * smoothstep(.62, .70, f)) * e1 * vR.z;
      }
    #endif
  }
  if (sumF > 1e-6) { // three brushed rings. Away from the lamp things get darker and a little cooler, never redder
    float s = sumS / sumF, f = pow(sumF / s, .33333), e0 = edge(.05, f), e1 = edge(.34, f), e2 = edge(.66, f);
    L = mix(vec3(.37, .335, .44), mix(vec3(1.32, 1.08, .78), vec3(2.08, 1.77, 1.31), e2), e1) * e0 * (.80 + .40 * sat(f)) * s * mix(key, vec3(1.), .42 * sumK / sumF);
  }
  if (uAfar > .5) L = max(L, lit * sat(.78 - max(vS.y, 0.) * .125 - max(-vS.y, 0.) * .30 + wob * .35 + .1) * vec3(1.5, 1.24, .90)); // seen from far away a lit town glows from its street up
  L = min(L * 1.12, vec3(2.45, 2.0, 1.42)); if (vMore > 1.5) L *= .42;
  float blue = sat((max(alb.g, alb.b) - alb.r) / (max(alb.g, alb.b) + .01) * 1.3); L = mix(L, vec3(dot(L, vec3(.34, .50, .16))) * vec3(.96, 1.02, 1.0), .62 * blue); // a warm lamp would turn blue paint gray. It stays blue, only paler
  float held = max(lit, sat(dot(L, vec3(.6)))); alb = mix(mix(vec3(.257 * quiet(dot(alb, vec3(.25, .60, .15)) + .002)), alb, .16), alb, held); // without light there is hardly any colour, and pale and dark paints move closer together
  vec3 base = mix(asleep, awake, lit); if (vMore > 1.5) base *= .72; if (uDay > .5) { base = vec3(.42, .47, .62) * (.45 + .55 * sky); L = vec3(1.55, 1.32, .98) * key * edge(.12, dot(N, normalize(vec3(-.45, .62, .64))) + bristle * .22) * (.55 + .45 * max(dot(N, normalize(vec3(-.45, .62, .64))), 0.)); lit = 1.; held = 1.; }
  // the dark where a thing meets the ground
  float foot = mix(.45, 1., smoothstep(0., .34, vS.y + wobf * .1 + max(N.y, 0.) * 9.)); L *= foot; base *= foot;
  // the cool light from behind the houses, pale lilac: we get it where we look along a thing that faces up, a step, a ledge, the upper edge of a log. By night the moon has only a little of it left
  float fres = 1. - max(dot(N, V), 0.); fres *= fres * fres; vec3 rim = (vec3(.20, .26, .52) * fres * sat(N.y * .8 + .35) * .55 * (1. - smoothstep(.86, .98, N.y)) + mix(vec3(.013, .018, .042), vec3(.120, .129, .195), lit) * fres * fres * smoothstep(0., .3, N.y)) * (1. - p.g) * foot;
  vec3 sum = (alb + .006) * (base + L) + vec3(.105, .088, .064) * min(glow, 1.4) * (1. - p.g) * smoothstep(.0, .05, dot(alb, vec3(.333))); // even black paint catches a breath of light, only the outline stays black
  float hot = max(sum.r, max(sum.g, sum.b)); if (hot > 1.) sum = mix(sum / hot, vec3(1., .97, .88), min(.8, (hot - 1.) * .55) * smoothstep(.22, .60, sum.g / hot)); // too much light turns to warm white, never to yellow; red stays red
  vec3 c = srgb(sum + rim * (.55 + alb) + mirror(alb) * shine * (1. - p.g) * (1. - p.b) * (vec3(4.2, 3.7, 2.9) * smoothstep(.30, .42, gl + bristle * .10) * sh + mix(vec3(.34, .29, .27) * (base + L * .5), base + L * .35, smoothstep(-.3, .5, reflect(-V, N).y))));
  if (vPar.y > .5) { // glass with a light behind it: calm, brightest round the lamp, darker towards the rim, in two brushed steps
    float far = 9.; if (vP.z > 4.5) { for (int i = 0; i < uLampN; i++) far = min(far, length((uLamp[i].xy - vW.xy) * vec2(1., .9))); } else far = length(vUV); // a picture from the own sheet has no paper of its own, there the nearest lamp counts
    float near = 1. - far / max(vFar, .05) + wob * .16 + wobf * .10 + (vP.z > 4.5 ? 0. : (p.r - .5) * .22), mid = smoothstep(.06, .17, near), core = smoothstep(.46, .60, near);
    vec3 warm = vP.z > 4.5 ? a * mix(mix(vec3(.80, .56, .36), vec3(1., .92, .78), mid), vec3(1.06, 1.04, .98), core) : mix(mix(mix(pc(0), pc(1), .35), pc(1), mid), pc(2), core); c = mix(vec3(dot(a, vec3(.3, .5, .2))) * vec3(.17, .19, .36), mix(warm, pc(4), p.g), lit); } // glass with a light behind it
  #ifdef MARK
    if (vP.z > 3.5 && vP.z < 4.5) { // clear glass: a black border just inside its outline, a pale line beside that, a bent window in it. What stands inside shows through
      float hand = noise(vW.xy * .43 + vW.z * .29), w = max(.030 * dots, 1.3) * (.72 + .56 * hand), ink = 1. - smoothstep(w - .7, w + .7, away), pale = smoothstep(w, w * 1.25, away) * (1. - smoothstep(w * 1.8, w * 2.3, away)) * smoothstep(.40, .50, noise(vW.xy * .37 + 7.) + .22 * nv.y), body = smoothstep(.10, .85, facing + wobf * .25);
      float bend = nv.x + .50 + .16 * nv.y * nv.y + wobf * .10, win = edge(0., .105 - abs(bend)) * edge(-.34, nv.y + wobf * .3) * edge(-.72, -nv.y) * (1. - .85 * edge(0., .055 - abs(nv.y - .30))), win2 = edge(0., .035 - abs(nv.x - .60 - .12 * nv.y * nv.y)) * edge(-.10, nv.y) * edge(-.55, -nv.y);
      vec3 on = mix(pc(0), mix(pc(1), pc(2), smoothstep(.72, 1.0, facing + wob * .30)), body), off = mix(vec3(.115, .140, .300), vec3(.150, .180, .360), sat(nv.y));
      c = mix(off, on, lit); cover = mix(mix(.62, .22, body), mix(.90, .46, body), lit);
      float bright = max(max(win, win2 * .8), pale); c = mix(c, mix(vec3(.36, .42, .70), vec3(1., .97, .86), lit), bright); cover = max(cover, bright * mix(.66, .95, lit)); c = mix(c, vec3(0.), ink); cover = max(cover, ink);
    }
  #endif
  float asleepNow = 1. - held;
  c = mix(c, vec3(.165, .180, .400), p.g * .55 * asleepNow); // asleep, a line is lighter than what it lies on: that is all we see of things
  // ---- edges. The moon draws every upper edge once, thin and blue, broken here and there and gone before the ends. An edge that holds you is one clean pale line
  #ifndef MARK
  if (vEdge.x < .2) {
    float px = vDepth * uTanY * 2. / uResY, w = max(.013, px * 1.2), end = vLook.y > .5 ? smoothstep(.0, .30, min(vUV.x, vFar) + (noise(vec2(vSeed * .37, .3)) - .5) * .3) : 1.;
    float on = smoothstep(.36, .46, noise(vec2(vUV.x * .21 + vSeed * .113, vSeed * .071)) + .1), m = (1. - smoothstep(w * .6, w * 1.15, vEdge.x)) * on * end * sat(N.y * .7 + N.z * .7 - N.x * .4 + .2);
    c = mix(c, vec3(.33, .34, .64), m * .92 * asleepNow);
  }
  #endif
  float carries = vHold;
  #ifdef MARK
    carries = vP.z > 4.5 ? vEdge.y : vHold;
  #endif
  if (carries < .2) {
    float px = vDepth * uTanY * 2. / uResY, ws = max(.026, px * 1.7), s = 1. - smoothstep(ws * .8, ws * 1.1, carries), may = vLook.w > 1.5 ? lit : 1.; // (our lantern shows a sleeping ledge, but it doesn't make it hold)
    // where you can stand right now: one clean line, bone-white, warm in the light. Where its light is out: a thin violet brush line in uneven pieces that gets lost
    float line = noise(vec2(vW.x * .13 + vSeed * .17, vSeed * .31)) + .55 * noise(vec2(vW.x * .47 + vSeed * .7, .4)), wv = max(.012, px * 1.25) * (.55 + .9 * noise(vec2(vW.x * .3, vSeed * .11))), v = (1. - smoothstep(wv * .7, wv * 1.3, abs(carries - px * .4))) * smoothstep(.60, .74, line);
    c = mix(c, vec3(.36, .36, .68), v * .9 * (1. - may)); c = mix(c, mix(vec3(.965, .905, .775), vec3(1., .93, .72), held), s * may); p.g *= 1. - s * may; cover = max(cover, max(s * may, v * .9 * (1. - may)));
  }
  if (uShow == 1) c = a;
  #ifdef MARK
    o0 = vec4(c * cover, cover); o1 = vec4(0.);
  #else
    o0 = vec4(c, 0.);
    // which way it looks, which thing it is, and in the last one: kind and lit (upper half), weight of its outline (lower half, 8 = an unpainted thing)
    o1 = vec4(nv.xy * .5 + .5, vA.z / 255., ((floor(vPar.x * 255. + .5) * 2. + step(.5, max(lit, step(.35, L.r)))) * 16. + vLook.z) / 255.);
  #endif
}`

/** the black copy behind everything */
export const HULL_FRAG = /* glsl */ `${HEAD}
flat in vec4 vA; uniform vec3 uInk;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() { o0 = vec4(uInk, 0.); o1 = vec4(.5, .5, vA.z / 255., 8. / 255.); }`
