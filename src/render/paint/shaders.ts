// Painted things: finished = paint x light. The paint comes from the shared strips (names.ts), the light from our own lamps.
import { WIND } from '../../physics/wind'
import { NOD, ZONES } from '../shaders'
import { HEAD, LIGHT, PAST } from './light'
import { EDGE } from './names'

export const PAINT_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec4 normal; in vec4 aA; in vec4 aB; in vec2 aUV; in vec3 aS; in vec4 aE;
#ifdef HULL
  in vec4 aPush;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}];
uniform sampler2D tPaints, tStrips; uniform float uTime, uHull, uTanY, uResY;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vS; out float vDepth; out float vFar; out vec2 vEdge; out float vDrawn; out float vHold;
flat out vec4 vA; flat out vec4 vP; flat out vec4 vQ; flat out vec4 vR; flat out vec4 vT; flat out int vZi; flat out float vSeed; flat out vec4 vLook; flat out float vMore; flat out vec4 vH;
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 143.7585); }
${PAST}
uniform float uSide;
${WIND}${NOD}
void main() {
  // aA: colours, zone, number of the thing, strip. aB: how worn (100 = as painted), how much it sways, how many of its lines are drawn (100 = all), weight of the outline + 8 x how it holds you
  // vA: colour, kind of thing (0 a thing, 2 and up: no outline), number of the thing, 1 = glass with a lamp behind it
  vec4 par = texelFetch(tPaints, ivec2(int(aA.x + .5), 6), 0); vA = vec4(aA.x, floor(par.x * 255. + .5), aA.z, par.y); vUV = aUV; vS = aS; vSeed = normal.w * 127. + aA.z * .37; vFar = aE.x * .001 - 1.; vEdge = aE.yz * .001; vDrawn = aB.z * .01; vHold = aE.w * .001;
  vLook = vec4(aB.x * .01, step(.5, aE.x), mod(aB.w, 8.), mod(floor(aB.w / 8.), 4.)); vMore = floor(aB.w / 32.); // 1: paving, it shares its neighbours' light. 2: it stands behind the houses
  int k = int(aA.w + .5) - 64; if (k < 0) { vP = vec4(-1.); vQ = vec4(1., 1., 0., -1.); vR = vec4(1.); vT = vec4(.4, 4., 1., 4.); } else { vP = texelFetch(tStrips, ivec2(k, 0), 0); vQ = texelFetch(tStrips, ivec2(k, 1), 0); vR = texelFetch(tStrips, ivec2(k, 2), 0); vT = texelFetch(tStrips, ivec2(k, 3), 0); }
  vH = vec4(step(h1(vSeed + 11.), .5) * 2. - 1., h1(vSeed), h1(vSeed + 3.), h1(vSeed + 7.)); // what chance gives every piece: which way its paper runs, which row, how far along
  if (vP.z > 5.5) { vP.z = 2.; vH = vec4(1., 0., 0., 0.); vEdge = vec2(9.); } // a leaf: every corner says itself where it lies on the sheet, chance has no say
  int zi = int(aA.y + .5); vZi = zi; vec4 zone = uZone[zi];
  vec3 p = (modelMatrix * vec4(position, 1.)).xyz;
  // cloth and leaves: almost still in the dark, alive in the light. The great lamp on a roof nods when the flame lands in it
  float past = pastOf(zone, uSpan[zi], p); p = nod(p);
  float sw = aB.y / 255.; if (sw > 0.) p += windPush(p, sw, mix(.4, 1., smoothstep(0., 14., past)));
  #ifdef HULL
    // the black copy: pushed out by the same width in the world, but never thinner than about a dot and a half on the screen
    float z = -(viewMatrix * vec4(p, 1.)).z, dot1 = 2. * uTanY * z / uResY;
    p += mat3(modelMatrix) * (aPush.xyz * 1.6 / length(modelMatrix[0].xyz)) * max(uHull, dot1 * 1.4); // (a thing that is scaled keeps the outline of its neighbours)
  #endif
  vW = p; vN = normalize(mat3(modelMatrix) * normal.xyz);
  vec4 v = viewMatrix * vec4(p, 1.); vDepth = -v.z; gl_Position = projectionMatrix * v;
  #ifndef MARK
    if (aE.w > 39999.) { // it says how wide it looks (pen.ts, measure). dots: how many that is of a picture 1600 wide. Small things get a finer outline, tiny ones none, or they would be nothing but black
      float dots = (aE.w * .001 - 40.) * 800. * projectionMatrix[0][0] / vDepth; vLook.z = min(vLook.z, dots < 6. ? 0. : dots < 10. ? 1. : dots < 16. ? 2. : dots < 24. ? 3. : dots < 34. ? 4. : 7.);
    }
  #endif
}`

export const PAINT_FRAG = /* glsl */ `${HEAD}
in vec3 vW; in vec3 vN; in vec2 vUV; in vec3 vS; in float vDepth; in float vFar; in vec2 vEdge; in float vDrawn; in float vHold;
flat in vec4 vA; flat in vec4 vP; flat in vec4 vQ; flat in vec4 vR; flat in vec4 vT; flat in int vZi; flat in float vSeed; flat in vec4 vLook; flat in float vMore; flat in vec4 vH;
uniform mat4 viewMatrix; uniform vec3 cameraPosition;
uniform sampler2D tPaints; uniform sampler2DArray tPaint;
#ifdef FULL
  uniform sampler2DArray tFull;
#endif
#ifdef MARK
  uniform sampler2DArray tOwn; uniform float uOwn[32];
#endif
#ifdef WORDS
  uniform sampler2D tGlyph;
#endif
uniform int uShow; uniform float uTanY, uResY;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${LIGHT}
vec3 pc(int row) { return texelFetch(tPaints, ivec2(int(vA.x + .5), row), 0).rgb; }

/** a drawn line stays a line: hard when we come close, never washed away from afar. drawn: 0 nothing, 1 as painted, 2 the faintest too. k: painted dots in one dot of the screen */
float lines(float g, float drawn, float k) { float t = clamp(1.02 - .52 * drawn, .06, 1.1); return (k < 1. ? sat((g - t) / max(k, .22) + .5) : sat((g - (t - .5)) * mix(1., 1.75, sat((k - 1.) / 3.))) * sat(drawn * 4.)) * sat(g * 9.); }
/** the same for what is rubbed off: 0 like new, 1 as painted, 2 hardly any paint left */
float rubbed(float b, float wear, float k) { float t = clamp(1.05 - .55 * wear, .08, 1.05); return (k < 1. ? sat((b - t) / max(k, .4) + .5) : sat((b - t) * 1.6 + .5)) * sat(wear * 4.) * sat(b * 9.); }

/** The painted lines are cut into the surface: under every dark line lies a bright edge, above the next one it goes dark, every strip between two lines is a small round ridge. So the light also needs to know how steep the paint is here: gSlope, along the grain and across it */
vec2 gSlope = vec2(0.); float gCut = 0., gDots = 60.;
float high(vec4 p) { return (1. - sat(p.g * 1.15 - .1)) * min(1., .42 + p.r * 1.15); }
/** tone, line, wear, cool at this dot. k: how many painted dots fall into one dot of the screen */
vec4 paintAt(out float k, out vec3 full, out float cover) {
  bool coat = vQ.w > .5 && vQ.w < 1.5; float next = 0., torn = 0., rows = vP.y, x = vUV.x, y, row, s = vSeed, far = vR.x, way = 1., fold = 1., tallM; vec2 g = vec2(vUV.x / far, 0.), mUV = vec2(dFdx(vUV.x), dFdy(vUV.x)); vec4 mE = vP.z < .5 || vP.z > 1.5 ? vec4(dFdx(vEdge), dFdy(vEdge)) : vec4(-dFdx(vUV.y), dFdx(vUV.y), -dFdy(vUV.y), dFdy(vUV.y)); cover = 1.; // slopes are taken here, where every dot comes by
  #ifdef WORDS // the town's lettering, painted on a board by hand: its shape comes from the sheet of letters, its paint lies on the wood. The grain runs through all letters of a name, and where the brush ran dry the board shows
    { vec2 at = vEdge, dA = dFdx(at), dB = dFdy(at), gA = dFdx(vUV), gB = dFdy(vUV); float um = length(gA) / max(length(dA), 1e-6), tl = 1.25 / vP.y, r0 = floor(vH.y * vP.y);
      vec2 ex = vec2(dA.x / vR.x, dA.y / 1.25), ey = vec2(dB.x / vR.x, dB.y / 1.25); k = max(length(ex * vec2(1024., 256.)), length(ey * vec2(1024., 256.)));
      vec4 w = textureGrad(tPaint, vec3((at.x + vH.z * vR.x) / vR.x, (r0 + abs(mod(at.y / tl, 2.) - 1.) * .996 + .002) / vP.y, vP.x), ex, ey);
      float near = sat(1.5 - k * .5), g = texture(tGlyph, vUV).r, e = fwidth(g) * .75 + 1e-4, rag = 0.;
      if (near > 0. && abs(g - .5) < .2) { // the edge frays where the brush had room on both sides of it. A thin bar and a small eye stay whole, or The Crane reads as The Cranc. d: a dot of the sheet of letters, which goes up by .055 in each
        const float d = 1. / 2048.; vec2 n = normalize(vec2(textureLod(tGlyph, vUV + vec2(2. * d, 0.), 0.).r - textureLod(tGlyph, vUV - vec2(2. * d, 0.), 0.).r, textureLod(tGlyph, vUV + vec2(0., 2. * d), 0.).r - textureLod(tGlyph, vUV - vec2(0., 2. * d), 0.).r) + 1e-5) * 3.5 * d;
        rag = ((w.r - .5) * .20 + (noise(at * 2.3) - .5) * .07) * near * smoothstep(.09, .17, min(textureLod(tGlyph, vUV + n, 0.).r - g, g - textureLod(tGlyph, vUV - n, 0.).r));
      }
      float body = smoothstep(.5 - e, .5 + e, g + rag);
      float g2 = texture(tGlyph, vUV - vec2(.016, .020) * um).r, paper = step(vLook.x, .01), shade = smoothstep(.5 - e, .5 + e, g2 + .02) * (1. - body) * (1. - paper); // under every letter, down to the right, the painter's thin dark shade. Ink on paper (not worn at all) has none, and no grain
      float bare = rubbed(w.b, vLook.x, k) * near; body *= 1. - .9 * bare; cover = max(body, shade * .80); full = vec3(.5);
      return vec4(mix(.5, w.r, .9 - .75 * paper), max(shade * (1. - body), lines(w.g, vDrawn, k) * .30 * (1. - paper)), 0., 0.); }
  #endif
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
  vec2 ed = vEdge; if (vP.z < .5) { tallM = 1.25 / rows; row = floor(vH.y * rows); x += vH.z * far; g.y = vUV.y / rows;
    if (vQ.w > -.5 && vQ.w < 1.5) { next = floor(vUV.y); y = vUV.y - next; row = mod(row + next, rows); x += h1(next * 3.7) * far * step(.5, next); } // wood wider than a row goes on with the next one: all rows are calm at their borders
    else { y = mod(vUV.y + 1., 2.) - 1.; fold = y < 0. ? -1. : 1.; y = abs(y); } }
  else if (vP.z < 1.5) { float h = vUV.y / vQ.x, c = floor(h), w = 1., o = 0.;
    if (vQ.w > -.5) { o = h1(c * 2.3 + s) * .5; if (h < c + o) { c -= 1.; o = h1(c * 2.3 + s) * .5; } w = 1. + h1((c + 1.) * 2.3 + s) * .5 - o; } // planks side by side, no two of them equally wide
    float f = h - c - o; tallM = vQ.x; y = 1. - f; fold = -1.; row = floor(h1(c * 1.7 + s) * rows); x += h1(c * 3.1 + s * 5.) * far; g.y = h / rows;
    if (vQ.w > -.5) { float part = vQ.x * rows / 1.25; tallM = 1.25 / rows; fold = 1.; y = min(.998, f * part + h1(c * 5.3 + s) * max(0., 1. - w * part)); g.y = vUV.y / 1.25; ed = vec2(w - f, f) * vQ.x; } }
  else { tallM = vQ.x; row = 0.; g.y = vUV.y / vQ.x; y = g.y + vH.w; x += vH.z * far; if (vQ.z > 1.5) { if (vEdge.y > 46. && vEdge.y < 54.) { g.y = (vEdge.y - 50.) * .1591549; y = g.y + .5; } else y = g.y + .25 + .16 * vH.w; } } // metal: iron.ts, "a pipe rolled open"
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
      e = mix(e, vec4(.5, 0., 0., 0.), smoothstep(.78, .96, t)); // out before its row ends, or the next row shows through as a line of dashes
      p.r = sat(p.r + (e.r - .5) * 1.1); p.g = max(p.g, e.g); p.b = max(p.b, e.b); p.a = max(p.a * (1. - e.g), e.a);
    }
    if (vP.z > .5 && vP.z < 1.5) p.g = max(p.g, sat(1.3 - d / (.006 + .008 * noise(vec2(vUV.x * .31 + s, s * .7))))); // the joint between two planks
  }
  if (vP.w > -.5 && vLook.y > .5) { // near an end: what happens there is laid over the strip
    float a = min(vUV.x, vFar); // below 0: on the slanted rim of the end. It lies at the end of its cell, from .62 m backwards
    if (a < .56 && !(coat && wear < .05)) {
      float which = vUV.x < vFar ? 17. : 34., r = h1(s * 2.3 + which), cell = coat ? floor(clamp(mod(r * 4. + next * 1.37, 4.) + (wear * (which < 20. ? 1. : .7) - .4) * 4., 0., 7.9)) : floor(mod(r * 8. + next * 2.7, 8.)), er = floor(fract(r * 57.) * vQ.y); vec2 q = vec2(1., rows / vQ.y);
      float stone = step(1.5, vQ.w) * step(vQ.w, 2.5), slope = abs(mE.x) + abs(mE.z); // a stone's end is measured from its upper edge: there it is a corner // paint: the cells go from hardly touched to torn far in, and how worn a thing is picks one. The lower end is the worst, water runs down there and stands (pieces.ts lets the paper begin at it)
      vec3 ae = vec3((cell * .625 + (a < 0. ? .62 + max(a, -.036) : a)) / 5., (er + clamp(stone > .5 && slope > 1e-6 ? vEdge.x * vQ.y / 1.25 : y, .002, .998)) / vQ.y, vP.w); 
      #ifdef FINE
      vec4 e = textureGrad(tPaint, ae, dx * q, dy * q);
      #else
      vec4 e = textureLod(tPaint, ae, log2(max(k, .5)) - .4);
      #endif
      p.r = sat(p.r + e.r - .5); p.g = max(p.g * (1. - e.a * stone), e.g); p.a *= 1. - e.g;
      if (coat) { p.b *= 1. - e.g; torn = sat((e.b - .5) / max(k, .4) + .5) * (1. - e.g);
        // the corners of a painted board go first, and they go round: charcoal outside, a rim of orange, a pale lick where the paint begins
        float cy = min(ed.x, ed.y), lot = h1(s * 1.9 + which + step(ed.y, ed.x) * 7. + next * 3.1), wide = min(.075, (ed.x + ed.y) * .2) * (.6 + 1.1 * fract(lot * 13.)) * min(1.4, .5 + .5 * wear);
        if (lot < .8 * wear) { float f = pow(max(a, 0.) / (wide * 4.2), .6) + pow(cy / wide, .8) + .5 * (noise(vec2(vUV.x * .42 + s * .9, vUV.y * .5)) - .5), px = wide * 205. / max(k, .5), black = sat((.46 - f) * px + .5), bare = sat((1. - f) * px + .5); p.r = sat(p.r + .3 * sat((1.3 - f) * px) * (1. - bare) * step(.35, fract(lot * 29.))); p.g = max(p.g * (1. - bare), black); torn = max(torn, bare) * (1. - black); } } else p.b = max(p.b * (1. - e.g), e.b);
      #ifdef FULL
        vec4 f = textureGrad(tFull, ae, dx * q, dy * q); full = mix(full, f.rgb, f.a);
      #endif
    }
  }
  #else
    p.r = sat(p.r + .30 * smoothstep(.05, .01, vEdge.x) - .30 * smoothstep(.07, .01, vEdge.y)); // weak computers: the edges are only lighter and darker
  #endif
  p.g = lines(p.g, vDrawn * (1. - vR.w * smoothstep(110., 34., gDots)), k); p.b = max(rubbed(p.b, wear, k), torn) * (1. - p.g);
  return p;
  #endif
}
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
  vec3 a = texture(tPaints, vec2(vA.x + .5, .5 + p.r * 2.) / vec2(textureSize(tPaints, 0))).rgb; // from its dark over its own to its light colour
  a = mix(a, pc(5) * (.55 + .9 * p.r), p.a * .8); a = mix(a, (vQ.w > .5 && vQ.w < 1.5 ? vec3(.880, .410, .130) : pc(3)) * (.6 + .8 * p.r), p.b); // under old paint it's the same orange everywhere, whatever colour lies on top
  a = mix(a, pc(4), p.g);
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
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz;

  // ---- the light (light.ts)
  float bristle = (p.r - .5) * (1. - p.g); bool pipe = vQ.z > 1.5 && vEdge.y > 46. && vEdge.y < 54.; Place at = Place(vW, vS, N, Ns, V, vec3(wob, wobf, bristle), vec3(vP.z > 1.5 && vP.z < 2.5 ? vec2(vUV.x, pipe ? vEdge.y * .2 : vUV.y) * vec2(.40, .36) : vUV, vSeed), vZi, vMore, vQ.z, vT.y, vT.w, vT.x);
  Light o = lightOn(at); float worn = vQ.z > 1.5 ? max(p.b, max(smoothstep(.20, .60, p.a) * .996, smoothstep(.50, .68, p.r) * .985)) : p.b;
  #ifdef FINE
    if (pipe && vEdge.x < 35.) { // which way the pipe runs, unpacked again (round.ts, wayOf)
      float K = floor((vUV.y + 8.) / 16.), w = vUV.y - 16. * K, up = clamp(vEdge.x * .1 - 2., -1., 1.), lv = sqrt(1. - up * up); vec3 A = vec3(cos(w) * lv, up, sin(w) * lv), H = normalize(V + o.dir);
      at.Ns = normalize(N + A * (dot(H, A) - dot(N, A)) * K / 15.); o.seen = spot(at.Ns, V, o.own.xyz, mix(at.tight, min(at.tight, 7.), o.calm));
    }
  #endif
  vec3 c = finish(a, o, at, p.g, worn); float lit = o.lit, held = o.held;
  if (vA.w > .5) { // glass with a light behind it: calm, brightest round the lamp, darker towards the rim, in two brushed steps
    float far = 9.; if (vP.z > 4.5) { for (int i = 0; i < uLampN; i++) far = min(far, length((uLamp[i].xy - vW.xy) * vec2(1., .9))); } else far = length(vUV); // a picture from the own sheet has no paper of its own, there the nearest lamp counts
    float near = 1. - far / max(vP.z > 4.5 ? vFar : vFar + vUV.x, .05) + wob * .16 + wobf * .10 + (vP.z > 4.5 ? 0. : (p.r - .5) * .22), mid = smoothstep(.0, .42, near), core = smoothstep(.30, .92, near);
    vec3 warm = vP.z > 4.5 ? a * mix(mix(vec3(.80, .56, .36), vec3(1., .92, .78), mid), vec3(1.06, 1.04, .98), core) : mix(mix(mix(pc(0), pc(1), .35), pc(1), mid), pc(2), core);
    if (vA.w < .75) { float px = vDepth * uTanY * 2. / uResY, q = abs(fract(vUV.y / .064 + .5) - .5) * .064; warm = mix(warm, pc(0), (1. - smoothstep(.0035, .0035 + px * 1.4, q)) * .42 * smoothstep(.030, .010, px)) * (.90 + .22 * mid); } // a paper lantern: hoops of split bamboo shine through as thin dark lines
    c = mix(mix(vec3(dot(a, vec3(.3, .5, .2))) * vec3(.17, .19, .36), c, held * .8), mix(warm, pc(4), p.g), lit); } // glass with a light behind it. While that is out, the lantern somebody holds in front of it shows what is painted on it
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
  c = mix(c, vec3(.165, .180, .400), p.g * .55 * asleepNow * vT.z); // asleep, a line is lighter than what it lies on: that is all we see of things
  #ifdef WORDS
    float quiet_ = abs(float(vZi) - uMine) < .5 ? 0. : uHush; // while somebody works on a sign the other houses' names are quiet: half a name behind the lanterns would only get in the way
    c = mix(c, mix(vec3(.43, .48, .74) * (.80 + .40 * p.r), vec3(.020, .022, .070), p.g), .82 * asleepNow * (1. - quiet_)); // asleep, the pale letters take what light the moon has: a shop's name is the first thing one can read, by night too
    c *= 1. - .62 * quiet_ * asleepNow; cover *= (1. - .55 * quiet_ * asleepNow) * (1. - dot(uGoneBy, step(abs(uGone - vec4(float(vZi))), vec4(.5)))); // (and half a name beside the sign isn't one: the whole of it goes)
  #endif
  // ---- an edge that holds you right now is worn pale by boots and hands: one line, but painted, wider here and thinner there, and no brighter than wood in the light of a lamp
  float carries = vHold;
  #ifdef MARK
    carries = vP.z > 4.5 ? vEdge.y : vHold;
  #endif
  if (carries < .2) {
    // about every 2.3 metres one long bare spot where people step, most in its middle, then nothing for a while, then a short one. Between them the edge is only a little lighter
    float px = vDepth * uTanY * 2. / uResY, q = (vS.x + 1.6 * noise(vec2(vS.x * .05, vS.y * .1))) / 2.3, n = floor(q), f = q - n, a = sat(noise(vec2(n * .371 + .1, vS.y * .19)) * 1.8 - .4), b = sat(noise(vec2(n * .613 + .45, vS.y * .19 + .3)) * 1.8 - .4), rag = noise(vec2(vS.x * .9, vS.y * .37 + .5)) - .5;
    float far = abs(f - .34 - .14 * a), e = .11 + .2 * b, bald = smoothstep(.02, -.02, far - e + rag * .11), more = .85 * step(.3, a) * smoothstep(.012, -.012, abs(f - .9 - .03 * b) - .018 - .045 * a + rag * .04), ws = max(.034, px * 1.7) * (.3 + .74 * bald * sqrt(sat(1. - far / (e + .02))) + .3 * more) * (1. + .5 * rag);
    float s = (1. - smoothstep(ws * .6, ws * 1.15, carries)) * mix(.2, .9, max(bald, more)), may = vLook.w > 1.5 ? lit : 1.; // (our lantern shows a sleeping ledge, but it doesn't make it hold)
    // the colour of bare wood. A ledge whose light is out has none: nothing there would hold you
    c = mix(c, mix(vec3(.80, .74, .62), vec3(.94, .79, .53), held), s * may); p.g *= 1. - s * may; cover = max(cover, s * may);
  }
  if (vW.y < 1.5) { // what stands in the sea is wet as high as the waves reach on it, darker and bluer in two brushed steps, and what is always under water is green. A boat rides on them, so its wet edge is its own.
    bool rides = vS.x < -900.; float high = rides ? vS.y + .46 : vW.y, way = rides ? vS.y * 3. + vW.x : atan(vW.z, vW.x) * 131., drip = noise(vec2(way * .55, vW.y * .10)), rag = noise(vec2(way * .09, .3)) * .34 + drip * .24 - .28;
    float wet = smoothstep(.05, -.03, high - .62 - rag), under = smoothstep(.06, -.04, high - .24 - rag * .7);
    c *= mix(vec3(1.), vec3(.56, .64, .78), wet); c = mix(c, c * vec3(.62, .86, .66) + vec3(0., .006, .004), under);
  }
  if (uShow == 1) c = a;
  #ifdef MARK
    o0 = vec4(c * cover, cover); o1 = vec4(0.);
  #else
    o0 = vec4(c, 0.);
    // which way it looks, which thing it is (200 to 255 are kept free for what lives, body.ts), and in the last one: kind and lit (upper half), weight of its outline (lower half, 8 = an unpainted thing)
    o1 = vec4(nv.xy * .5 + .5, (vA.z > 199.5 ? vA.z - 193. : vA.z) / 255., ((vA.y * 2. + step(.5, held)) * 16. + vLook.z) / 255.);
  #endif
}`

/** the black copy behind everything */
export const HULL_FRAG = /* glsl */ `${HEAD}
flat in vec4 vA; uniform vec3 uInk;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() { o0 = vec4(uInk, 0.); o1 = vec4(.5, .5, vA.z / 255., 8. / 255.); }`
