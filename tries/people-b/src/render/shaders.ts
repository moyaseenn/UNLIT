// All the drawing happens in two passes. The first lays down flat colour and, beside it, what the
// pen needs to know (which way a surface faces, which object it is, how far away). The second
// inks the picture: contours, creases, a bone-white moon edge in the dark, dark ink in the light.

export const ZONES = 64
export const LAMPS = 16
/** how many things may stand in one person's light: a hat, a head, arms and what they hold */
export const CASTS = 12

const HEAD = `precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DShadow;
`
/**
 * How far the light has run past a point. A zone is a place on the street with a door: its light
 * spreads from the door (xyz, reach in w) but climbs no higher than the last floor that works
 * (z of the span, a height above the sea). Below zero is dark. A span whose w is over 1.5 is also
 * waiting for the one big wave that starts at a beacon.
 */
const PAST = `
uniform vec4 uWave;
float pastOf(vec4 zone, vec4 span, vec3 p) {
  float a = min(zone.w - distance(p, zone.xyz), (span.z - p.y) * 1.6);
  return span.w > 1.5 ? max(a, uWave.w - distance(p, uWave.xyz)) : a;
}
`

/** Shared by everything that belongs to a zone. */
export const WORLD_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec4 normal; in vec4 aA; in vec4 aB; in vec2 aUV; in vec3 aS;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}];
uniform sampler2D tPal;
uniform float uTime;
uniform int uDynZone;
uniform vec3 uDynPos;
#ifdef BONES
  uniform sampler2D tBone;
#endif
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vS; out float vDepth;
flat out vec4 vA; flat out vec4 vB; flat out vec4 vZone; flat out vec4 vPar; flat out int vZi;
${PAST}
void main() {
  vA = aA; vB = aB; vUV = aUV; vS = aS;
  int zi = int(aA.y + .5);
  #ifdef DYN
    zi = uDynZone;
    vS = vec3(-999., aS.y, 0.);
  #endif
  vZone = uZone[zi]; vZi = zi;
  vPar = texelFetch(tPal, ivec2(int(aA.x + .5), 6), 0);
  vec3 p = (modelMatrix * vec4(position, 1.)).xyz;
  vec3 n = normalize(mat3(modelMatrix) * normal.xyz);
  #ifdef BONES
    // people: every part hangs on a bone, four texels each: three rows of a matrix, then the zone it stands in
    int bi = int(aS.x + .5); ivec2 bo = ivec2((bi % 64) * 4, bi / 64);
    vec4 b0 = texelFetch(tBone, bo, 0), b1 = texelFetch(tBone, bo + ivec2(1, 0), 0), b2 = texelFetch(tBone, bo + ivec2(2, 0), 0), q = vec4(position, 1.);
    zi = int(texelFetch(tBone, bo + ivec2(3, 0), 0).x + .5); vZone = uZone[zi]; vZi = zi;
    p = vec3(dot(b0, q), dot(b1, q), dot(b2, q)); n = normalize(vec3(dot(b0.xyz, normal.xyz), dot(b1.xyz, normal.xyz), dot(b2.xyz, normal.xyz)));
  #endif
  vec4 span = uSpan[zi];
  float past = pastOf(vZone, span, p); // metres since the wave of light went by
  float on = step(0., past);
  #ifndef DYN
    // the town takes a breath as the light reaches it
    float k = clamp(past / 7.5, 0., 1.);
    p.y += on * min(1., span.w) * max(aS.y, 0.) * (1. - k) * (1. - k) * sin(k * 11.) * .075;
    // cloth and leaves: almost still in the dark, alive in the light
    float sw = aB.y / 255.;
    if (sw > 0.) {
      float ph = dot(p.xz, vec2(.7, .9));
      vec2 o = normalize(p.xz + 1e-4);
      float w = sin(uTime * 1.7 + ph) * .6 + sin(uTime * 2.9 + ph * 1.7) * .4;
      p.xz += (o * w * .16 + vec2(-o.y, o.x) * sin(uTime * 1.3 + ph) * .07) * sw * mix(.22, 1., on);
    }
    if (aB.z > .5 && aB.z < 1.5) { // smoke: flat discs that face the reader, close enough to read as one plume
      float life = fract(uTime * .085 + aUV.y);
      vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), bk = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
      float odd = fract(aUV.y * 5.71 + position.z * .37);
      float r = aUV.x * (.17 + (.50 + .74 * odd) * pow(life, .8)) * smoothstep(0., .04, life) * (1. - smoothstep(.55, 1., life));
      if (life > .5 && r < .24 * aUV.x) r = 0.; // no soap bubbles at the end
      float bend = life * life * 4.6 + sin(life * 7. + position.x) * .24 * life + (fract(odd * 7.3) - .5) * 1.3 * life * (1. - .4 * life);
      p = position + vec3(0., 1., 0.) * (life * 4.4 * aUV.x + normal.y * r) + rt * (bend * aUV.x + normal.x * r) + bk * (1. - life) * .1;
      vUV = normal.xy; vS = vec3(-999., fract(odd * 3.7), 0.); n = bk;
      past = pastOf(vZone, span, position);
    }
    if (aB.z > 3.5) past = 1.; // it carries its own light
    if ((vPar.z > .75 && past < 0.) || (abs(vPar.z - .5) < .2 && past > 0.)) p = vec3(0., -900., 0.); // some things only exist in the light, some only in the dark
  #endif
  vW = p; vN = n;
  vec4 v = viewMatrix * vec4(p, 1.);
  vDepth = -v.z;
  gl_Position = projectionMatrix * v;
}`

/**
 * People are drawings on a sheet that faces the reader (src/world/drawn). Nothing here bends
 * anything: the drawing arrives finished, a new one whenever somebody moves. This step only
 * unpacks it and says that the whole sheet lies a step nearer than where its feet are, so the
 * pavement in front of a shoe doesn't cut the shoe off. What lies on top of what inside one
 * drawing is counted in coats of paint, and only the depth test gets to know about it.
 */
export const FOLK_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec2 aN; in vec2 aUV; in vec2 aC;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
uniform vec4 uZone[${ZONES}];
uniform sampler2D tPal;
out vec3 vW; out vec3 vN; out vec2 vUV; out vec3 vS; out float vDepth; out vec3 vOn;
flat out vec4 vA; flat out vec4 vB; flat out vec4 vZone; flat out vec4 vPar; flat out int vZi; flat out vec4 vSheet;
void main() {
  vOn = position;
  float c = aC.x + .5, pat = floor(c / 16384.); c -= pat * 16384.; float m2 = floor(c / 128.), m = floor(c - m2 * 128.);
  float k = aC.y + .5, shade = floor(k / 1024.); k -= shade * 1024.; float kind = floor(k / 64.), zone = floor(k - kind * 64.);
  vA = vec4(m, zone, 77., pat); vB = vec4(m2, 0., 0., 0.);
  int zi = int(zone); vZone = uZone[zi]; vZi = zi; vPar = texelFetch(tPal, ivec2(int(m), 6), 0);
  vN = vec3(aN, 0.); vUV = aUV; vS = vec3(-999., position.y, 0.);
  vec4 w = modelMatrix * vec4(position.xy, 0., 1.);
  vW = w.xyz; vSheet = vec4(normalize(modelMatrix[2].xz), kind, shade);
  vec4 v = viewMatrix * w; vDepth = -v.z;
  gl_Position = projectionMatrix * v;
  v.z += .30 + position.z; vec4 d = projectionMatrix * v;
  gl_Position.z = d.z / d.w * gl_Position.w;
}`

export const WORLD_FRAG = /* glsl */ `${HEAD}
in vec3 vW; in vec3 vN; in vec2 vUV; in vec3 vS; in float vDepth;
flat in vec4 vA; flat in vec4 vB; flat in vec4 vZone; flat in vec4 vPar; flat in int vZi;
#ifdef DRAWN
  flat in vec4 vSheet; // which way the sheet faces (x, z), what this is (0 paint, 1 outline, 2 a stroke inside), painted in the shade or not
  in vec3 vOn;         // where on the sheet, and how high in the pile
  uniform vec4 uKey;   // where this person's light comes from (right, up, towards us), and how strong it is where they stand
  uniform vec4 uCast[${CASTS * 2}]; uniform int uCastN; // what stands in it: a stick from a to b, how thick at both ends, how high in the pile
#endif
uniform mat4 viewMatrix; uniform vec4 uZone[${ZONES}], uSpan[${ZONES}]; // place of the door and reach of the light; then first and last metre of street, how high the light has climbed, how fresh it is
uniform vec3 cameraPosition;
uniform sampler2D tPal, tNoise, tGlyph;
uniform sampler2DShadow tShadow;
uniform vec4 uShWin;   // s0, 1/width, v0, 1/height
uniform vec3 uShDir;   // slide along the street and down the wall per metre of depth, on or off
uniform vec4 uLamp[${LAMPS}]; uniform int uLampN;
uniform vec4 uLantern; // the lamplighter's own light: place and reach
uniform float uTime, uBoil, uFar, uNear, uAfar, uSide; uniform vec4 uHaze;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;

float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
vec3 pal(float m, int row) { return texelFetch(tPal, ivec2(int(m + .5), row), 0).rgb; }
float noise(vec2 p) { return texture(tNoise, p).r; }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// a pen line of width w around f == 0, thinning out instead of turning to mush far away
float pen(float f, float w) {
  float a = fwidth(f) + 1e-6;
  return (1. - smoothstep(w - a * .6, w + a * .6, abs(f))) * smoothstep(2.6, 1.0, a / max(w, 1e-4));
}
${PAST}
// cloth for people, by number (WEAVE in palette.ts). u is measured in metres round the body, v down it. 1 where the second colour is
#ifdef DRAWN
float weave(int k, vec2 p) {
  vec2 w = fwidth(p); float s;
  if (k == 32 || k == 33) { float g = k == 32 ? .092 : .078, x = k == 32 ? p.y : p.x, q = abs(fract(x / g) - .5) * g, fw = (k == 32 ? w.y : w.x) + 1e-5; s = smoothstep(-fw, fw, q - g * .29); return mix(s, .42, smoothstep(.25, .6, fw / g)); }
  if (k == 34) { float g = .092; vec2 c = p / g; c.x += .5 * mod(floor(c.y), 2.); float fw = (w.x + w.y) * .7 + 1e-5, q = length((fract(c) - .5) * g); s = 1. - smoothstep(-fw, fw, q - g * .21); return mix(s, .14, smoothstep(.2, .5, fw / g)); }
  if (k == 35) { float g = .115; vec2 q = abs(fract(p / g) - .5) * g, f = smoothstep(-w, w, q - g * .27); return mix((f.x + f.y) * .5, .46, smoothstep(.25, .6, (w.x + w.y) * .5 / g)); }
  if (k == 36) { float g = .036, c = p.x / g, z = abs(fract(c) - .5) * 2.; float q = abs(fract((p.y - z * g * .7) / g) - .5) * g, fw = w.y + w.x * .7 + 1e-5; s = smoothstep(-fw, fw, q - g * .33); return s * .55 * (1. - smoothstep(.2, .45, fw / g)); }
  if (k == 37) { vec2 g = vec2(.13, .19), c = p / g, q = abs(fract(c) - .5); float d = .5 - (q.x + q.y), fw = w.x / g.x + w.y / g.y + 1e-5; s = smoothstep(-fw, fw, d); return mix(s, .5, smoothstep(.4, .9, fw)); }
  { float g = .16, z = abs(fract(p.x / .1) - .5) * .1, q = abs(fract((p.y - z) / g) - .5) * g, fw = w.x + w.y + 1e-5; s = smoothstep(-fw, fw, q - g * .33); return mix(s, .33, smoothstep(.25, .6, fw / g)); }
}
#endif
#ifdef DRAWN
// in the shade of something that lies higher in the pile. rough: the brush isn't a ruler
float shaded(float rough) {
  float s = 0., w = fwidth(vOn.x) * .75 + 1e-5;
  for (int i = 0; i < uCastN; i++) {
    vec4 a = uCast[i * 2], b = uCast[i * 2 + 1]; vec2 p = vOn.xy - a.xy, d = a.zw - a.xy;
    float t = clamp(dot(p, d) / max(dot(d, d), 1e-7), 0., 1.), q = length(p - d * t) - mix(b.x, b.y, t) + rough;
    s = max(s, (1. - smoothstep(-w, w, q)) * step(vOn.z, b.z));
  }
  return s;
}
#endif
float ruled(vec2 p, float gap, float w) { float f = (fract(p.x / gap) - .5) * gap; return pen(f, w); }

void main() {
  vec3 V = normalize(cameraPosition - vW);
  #ifdef DRAWN
    // a drawing only stores how far each rim looks away; in between it bulges like the real thing
    vec2 e = vN.xy; float ee = dot(e, e); if (ee > .97) { e *= sqrt(.97 / ee); ee = .97; }
    vec3 bu = vec3(e, sqrt(1. - ee)), N = vec3(bu.x * vSheet.y + bu.z * vSheet.x, bu.y, bu.z * vSheet.y - bu.x * vSheet.x);
  #else
    vec3 N = normalize(vN);
    if (dot(N, V) < 0.) N = -N;
  #endif
  vec2 rad = normalize(vW.xz) * uSide;
  vec3 ln = vec3(dot(N.xz, vec2(rad.y, -rad.x)), N.y, dot(N.xz, rad)); // along the street, up, out
  int pat = int(vA.w + .5);
  float m = vA.x, m2 = vB.x;
  bool own = vS.x < -900.;

  // ---- the light: hard-edged pools, and a reach that ends in a drawn line
  float wob = noise(vW.xz * .23 + vW.y * .31 + uBoil) - .5;
  #ifdef LITE
    float wobf = 0.;
  #else
    float wobf = noise(vW.xz * .55 + vW.yy * .45 + uBoil * 3.) - .5;
  #endif
  vec4 span = uSpan[vZi];
  float past = pastOf(vZone, span, vW) + wob * 1.1 + wobf * .25;
  float fr = min(1., span.w);
  if (vB.w > .5 && past < 0.) { // paving and walls: the light runs on a little past the last lit door, and frays
    float run = 1.7 + wob * 3.4 + wobf * .9 + sin(vS.y * .9 + vS.z * 1.3) * .5;
    int ia = max(vZi - 1, 0), ib = min(vZi + 1, ${ZONES - 1}); vec4 za = uZone[ia], zb = uZone[ib];
    float pa = min(pastOf(za, uSpan[ia], vW) + wob * 1.1, run - (vS.x - span.x)), pb = min(pastOf(zb, uSpan[ib], vW) + wob * 1.1, run - (span.y - vS.x));
    if (pa > past) { past = pa; fr = min(1., uSpan[ia].w); }
    if (pb > past) { past = pb; fr = min(1., uSpan[ib].w); }
  }
  bool self = vB.z > 3.5; // an answer made of light doesn't wait for the street
  float lit = self ? 1. : edge(0., past);
  vec3 tl = uLantern.xyz - vW;
  float dl = length(tl);
  float reach = 1. - dl / max(.01, uLantern.w) + wob * .07 + wobf * .03;
  if (vB.z > 1.5) reach = -1.; // the parapet keeps the light on the street
  float lan = edge(0., reach) * step(.02, uLantern.w);
  float face = dot(N, tl) / max(dl, .01);
  float glowF = lan * edge(.40, reach) * edge(-.05, face);
  float litF = lan * edge(-.12, face);

  float field = -1.;
  bool warm = lit + lan > 0.;
  if (warm) for (int i = 0; i < uLampN; i++) { vec4 l = uLamp[i]; field = max(field, 1. - distance(vW, l.xyz) / l.w); }
  field += wob * .10 + wobf * .03;
  if (uAfar > .5 && !own) field = max(field, .78 - max(vS.y, 0.) * .125 - max(-vS.y, 0.) * .30 + wob * .35 + (hash(vec2(floor(vA.z), 3.)) - .5) * .22);

  if (vB.z > 2.5) field = .56 + wob * .3; // a ship at sea carries its own light
  if (self) field = .9;

  float sh = 1., soft = 1.;
  vec3 q = vec3(vS.x + ln.x * .05, vS.y + ln.y * .05, vS.z - ln.z * .05);
  if (!own && uShDir.z > .5) {
    float k = ${'2.5'} - q.z;
    vec2 u = (vec2(q.x + uShDir.x * k, q.y - uShDir.y * k) - uShWin.xz) * uShWin.yw;
    if (u.x > .002 && u.x < .998 && u.y > .002 && u.y < .998) {
      float z = (q.z + 12.) / 30. - .0009;
      sh = texture(tShadow, vec3(u, z));
      #ifdef FINE
        vec2 r = uShWin.yw * .2;
        soft = (sh + texture(tShadow, vec3(u + r * vec2(1., .3), z)) + texture(tShadow, vec3(u - r * vec2(1., .3), z))
          + texture(tShadow, vec3(u + r * vec2(-.3, 1.), z)) + texture(tShadow, vec3(u - r * vec2(-.3, 1.), z))) * .2;
      #else
        soft = sh;
      #endif
      sh = smoothstep(.38, .62, sh);
    }
  }
  #ifdef DRAWN
    // somebody drawn has one light, the one that matters where they stand, and what it reaches is painted in a few long strokes
    int tone = int(vSheet.w + .5); // 0 the light decides, 1 painted in the shade, 2 a light stroke, 3 a dark corner
    float strong = clamp(uKey.w, 0., 1.), brush = noise(vUV * vec2(2.3, .62) + vA.x * .37) - .5, form = dot(bu, uKey.xyz) + brush * .28;
    float under_ = tone == 1 || tone == 3 ? 1. : tone == 0 ? shaded(brush * .022) : 0.;
    sh = 1. - under_;
    float pool = edge(.46 - strong * .62, form), hot = edge(1.02 - strong * .28, form) * sh;
    litF = lan * edge(.20, form) * sh; glowF = lan * edge(.40, reach) * edge(.84, form) * sh;
  #else
    float key = step(-.02, dot(ln, vec3(-.5, .72, .46)));
    sh *= key; soft = min(soft, mix(.25, 1., key));
    float pool = edge(0., field), hot = edge(.5, field) * edge(-.35, ln.z + ln.y);
  #endif
  float inZone = lit * (1. - lan * (1. - lit));

  // ---- what is drawn on the surface
  float ink = 0., alt = 0., emit = vPar.y;
  if (pat == 22 || pat == 23) { // a letter, cut out of the sheet it was drawn on: solid, or only its outline
    float g = texture(tGlyph, vUV).r, gw = fwidth(g) * .75 + 1e-4;
    float body = pat == 22 ? smoothstep(.5 - gw, .5 + gw, g) : step(abs(g - .5), max(.10, gw * 1.3));
    if (body < .5) discard;
  }
  float cs = 1.;
  #ifdef DRAWN
    if (pat >= 32) alt = weave(pat, vUV);
  #endif
  if (pat == 7) { alt = edge(0., sin(vUV.x * 3.14159)); ink = pen(sin(vUV.x * 3.14159) * .3, .02); }
  else if (pat == 8) { float g = .42; alt = edge(0., sin(vUV.y / g * 3.14159)); ink = pen(sin(vUV.y / g * 3.14159) * .13, .010); }
  else if (pat == 10) cs = step(.0, sin((vUV.x * .8 + vUV.y * 1.15) * 2.1 + vA.z) - .86); // glass
  else if (pat == 14) ink = 1.;
  else if (pat == 17) { // a drawn cloud: a sliver of shade, and here and there a curl
    float r = length(vUV), a = atan(vUV.y, vUV.x);
    alt = step(.93, length(vUV - vec2(-.17, .20)));
    ink = pen(r - .84, .035) * step(vS.y, .62) * step(abs(a + .75 + vS.y * 2.2), .85 + .5 * vS.y) * step(.12, r);
  }
  else if (pat == 18) { float z = abs(fract(vUV.x) - .5) * 2.; float f = fract(vUV.y - z * .5); alt = edge(.5, f); ink = pen((f - .5) * .4, .012) + pen((abs(f - .5) - .5) * .4, .012); }
  #ifndef LITE
  else if (pat == 1) { // cobbles: fans of small stones, only some of them drawn
    vec2 p = vUV; p.x += .5 * floor(p.y / .8) * .9;
    vec2 c = vec2((fract(p.x / .9) - .5) * .9, fract(p.y / .8) * .8);
    float r = length(c * vec2(1., 1.)), ring = floor(r / .2);
    float a = atan(c.x, c.y) * (ring + .5) * 1.35 + ring * 1.7;
    float show = smoothstep(.46, .56, noise(vUV * .13 + .37));
    ink = max(pen((fract(r / .2) - .5) * .2 - .1 + .0, .012) + pen((fract(r / .2) - .5) * .2 + .1, .012), pen((fract(a) - .5) * .2, .010)) * show;
    alt = 0.;
    cs = .9 + .1 * step(.5, hash(floor(vec2(a, ring)) + floor(p / vec2(.9, .8)) * 7.));
  } else if (pat == 2) { // roof tiles
    vec2 g = vec2(.27, .24), p = vUV; float row = floor(p.y / g.y); p.x += mod(row, 2.) * g.x * .5;
    vec2 c = vec2((fract(p.x / g.x) - .5) * g.x, fract(p.y / g.y) * g.y);
    float d = length(vec2(c.x, c.y - .135)) - .135;
    d = c.y > .135 ? abs(c.x) - .135 : d;
    float h = hash(vec2(floor(p.x / g.x), row));
    ink = pen(d, .013) * step(.12, h) * smoothstep(.36, .46, noise(vUV * .11 + .7) + .12);
    alt = step(.88, h);
  } else if (pat == 3) { // a few bricks showing through the plaster
    vec2 g = vec2(.46, .17), p = vUV; float row = floor(p.y / g.y); p.x += mod(row, 2.) * g.x * .5 + hash(vec2(row, 3.)) * .1;
    vec2 c = (fract(p / g) - .5) * g, d = abs(c) - g * .5 + .028; vec2 id = floor(p / g);
    float on = step(.60, noise(id * vec2(.031, .023) + .13) ) * step(.25, hash(id + .5));
    float bx = max(d.x, d.y);
    ink = pen(bx, .011) * on;
    alt = on * step(bx, 0.) * step(.8, hash(id * 1.7 + 4.));
  } else if (pat == 4 || pat == 5) { // boards
    vec2 p = pat == 4 ? vUV : vUV.yx; float g = .2 + 0. * p.x; float id = floor(p.x / g);
    ink = ruled(p, g, .010);
    float h = hash(vec2(id, 2.));
    ink = max(ink, pen((fract(p.y / 2.7 + h) - .5) * 2.7, .012) * step(abs(fract(p.x / g) - .5), .5));
    ink = max(ink, pen((fract(p.x / g) - .5) * g + .035 * sin(p.y * 3. + h * 20.) , .005) * step(.62, noise(vec2(id * .17, p.y * .16))));
    alt = step(.8, h);
  } else if (pat == 6) { // lattice screens
    vec2 p = vUV; vec2 r = vec2(p.x + p.y, p.x - p.y) * .7071; float g = .15;
    vec2 f = (fract(r / g) - .5) * g;
    ink = max(pen(f.x, .020), pen(f.y, .020));
  }
  else if (pat == 9) { // painted tiles
    vec2 g = vec2(.36), c = (fract(vUV / g) - .5), id = floor(vUV / g); vec2 a = abs(c);
    float d = a.x + a.y; float st = max(step(d, .2), step(.36, min(a.x, a.y) + .02) );
    float ring = step(abs(length(a - .5) - .30), .045);
    alt = max(st, ring);
    ink = max(pen(a.x - .5, .02), pen(a.y - .5, .02)) * .8;
  } else if (pat == 12) { ink = pen((fract(vUV.x) - .5) * .4, .012); alt = step(.5, fract(vUV.x * .5)); }
  else if (pat == 13) { // big stones in the retaining walls, drawn in patches
    vec2 g = vec2(1.15, .52), p = vUV; float row = floor(p.y / g.y); p.x += mod(row, 2.) * g.x * .5 + hash(vec2(row, 9.)) * .5;
    vec2 c = (fract(p / g) - .5) * g, d = abs(c) - g * .5 + .03, id = floor(p / g);
    float show = smoothstep(.50, .56, noise(id * vec2(.05, .032) + .4));
    ink = pen(length(max(d + .08, 0.)) - .08, .014) * show;
    alt = show * step(.86, hash(id)) * .30;
  }
  else if (pat == 16) { vec2 g = vec2(.16, .13), p = vUV; float row = floor(p.y / g.y); p.x += mod(row, 2.) * g.x * .5;
    vec2 c = vec2((fract(p.x / g.x) - .5) * g.x, fract(p.y / g.y) * g.y); ink = pen(length(vec2(c.x, c.y - .08)) - .08, .008); }
  else if (pat == 20) { // rock: broken lines that lie the way the stone was laid
    float y = vUV.y + (noise(vUV * vec2(.045, .02) + vA.z * .13) - .5) * 1.6 + vUV.x * .10;
    float id = floor(y / .84);
    ink = pen((fract(y / .84) - .5) * .84, .034) * step(.50, noise(vec2(vUV.x * .075 + id * .37, id * .21 + vA.z * .07)));
  }
  else if (pat == 21) { // leaves: a few loose curls, and the reader sees the rest
    vec2 g = vec2(.34, .27), p = vUV; float row = floor(p.y / g.y); p.x += hash(vec2(row, 4.)) * g.x;
    vec2 id = vec2(floor(p.x / g.x), row), c = (fract(p / g) - .5) * g + (vec2(hash(id + .3), hash(id + 7.)) - .5) * .11;
    ink = pen(length(c) - .070, .012) * step(.46, hash(id * 1.3 + 2.)) * step(-.012, c.y + c.x * .5);
  }
  #endif

  // ---- night: three inks
  float under = step(ln.y, -.35);
  float top = edge(.55, ln.y);
  vec3 n0 = pal(m, 0), n1 = pal(m, 1), n2 = pal(m, 2);
  vec3 night = mix(n1, n0, max(1. - smoothstep(.0, 1., sh), under));
  night = mix(night, n2, top);
  if (alt > 0.) night = mix(night, mix(pal(m2, 1), pal(m2, 2), top), alt * .8);

  // ---- light: shade, colour, glow
  vec3 a3 = vec3(0.), a4 = a3, a5 = a3;
  if (warm) { a3 = pal(m, 3); a4 = pal(m, 4); a5 = pal(m, 5); }
  if (warm && alt > 0.) { a3 = mix(a3, pal(m2, 3), alt); a4 = mix(a4, pal(m2, 4), alt); a5 = mix(a5, pal(m2, 5), alt); }
  float on = max(pool * sh, litF);
  vec3 day = mix(a3, a4, on);
  day = mix(day, a5, hot * mix(.35, 1., sh) * step(.02, hot));
  vec3 byHand = mix(mix(a3, a4, litF), a5, glowF);
  #ifdef DRAWN
    if (tone == 2) { day = mix(mix(a3, a4, .6), a5, on); byHand = mix(mix(a3, a4, .6), a5, litF); night = mix(n1, n2, .7); }
    else if (tone == 3) { day = byHand = mix(a3, pal(m, 7), .38); night = n0; }
    else if (vSheet.z < .5 && emit < .5) {
      // the brush goes once more round every form: a lighter edge where the lamp is, a thin cool one from the moon behind
      vec2 to = normalize(uKey.xy + vec2(.001, .15)); float warmEdge = edge(.86 + brush * .16, dot(e, to)), coolEdge = edge(.885 + brush * .12, dot(e, normalize(vec2(-to.x, .16)))) * (1. - under_);
      day = mix(day, a5, warmEdge * on); byHand = mix(byHand, a5, warmEdge * litF);
      vec3 cool = mix(a3, vec3(.56, .60, .94), .50);
      day = mix(day, cool, coolEdge * (1. - on)); byHand = mix(byHand, cool, coolEdge * (1. - litF));
      vec3 deep = pal(m, 7); day = mix(day, deep, .20 * under_); byHand = mix(byHand, deep, .20 * under_);
    }
  #endif
  // feathering: strokes run out of the shadow into the light
  #ifdef FINE
  if (!own && emit < .5 && pat != 14 && vDepth < uFar * .8) {
    vec2 h = abs(ln.z) > .5 ? vS.xy : abs(ln.y) > .5 ? vS.xz * vec2(1., -1.) : vS.zy;
    float rl = (h.x * .8 + h.y * .6);
    float jit = noise(vec2(floor(rl / .15) * .37, .2)) - .5;
    float tone = 1. - max(min(soft, clamp(field * 5. + .62 + jit * .5, 0., 1.)), litF);
    float w = clamp((tone - .18) * 1.25, 0., 1.) * (1. - on * .0);
    float ht = ruled(vec2(rl, 0.), .15, .05 * w * on);
    day = mix(day, a3, ht * on * step(.01, w));
  }
  #endif
  if (emit > .5) { day = mix(a4, a5, pat == 10 ? edge(.42, vUV.y) * 0. + step(vUV.y, .42) : cs * hot); if (pat == 10) day = mix(day, a3, step(.93, vUV.y));
    // the pole-lamp shows you a window, it doesn't switch it on
    float alive = step(.5, max(n1.r, n1.g)), shine = step(.90, sin((vUV.x * 1.0 - vUV.y * 1.3) * 3.2 + vA.z * 1.7));
    byHand = mix(pat == 10 ? mix(vec3(.180, .115, .310), vec3(.985, .700, .390), shine * .85) : vec3(.455, .365, .590), day, alive); }
  else if (pat == 1) { day = mix(day, mix(day, a3, .35), (1. - cs) * 5. * on); byHand = mix(byHand, a3, (1. - cs) * 2.); }

  if (pat == 10) { // dark glass keeps one slanted glint
    float gl = step(.965, sin((vUV.x * 1.0 - vUV.y * 1.3) * 3.2 + vA.z * 1.7));
    night = mix(n1, n2 * 1.9, gl * .8);
  }

  vec3 c = mix(night, day, lit);
  c = mix(c, byHand, lan * (1. - lit));
  #ifndef DRAWN
  c = mix(c, a5, glowF * lit * .55 * (1. - emit));
  #endif

  // the edge of the wave: white-hot, then gold, then the colours themselves
  float fresh = self ? 0. : lit * fr * (1. - emit);
  c = mix(c, vec3(1., .80, .36), fresh * (1. - edge(1.5, past)) );
  c = mix(c, vec3(1., .97, .86), fresh * (1. - edge(.62, past)));
  c = mix(c, a5, fresh * edge(1.5, past) * (1. - edge(4.2, past)) * .75);
  float L = max(lit, lan);

  // distance, in steps, like layers of cut paper
  float cls = floor(vPar.x * 255. + .5);
  #ifdef DRAWN
    cls = 4.;
    if (vSheet.z > .5) { // ink takes the colour of what it is drawn on. By night an outline is black and a fold is a paler violet
      // the brush leans harder in places and its hairs leave the edge a little rough. Measured in widths of the line, so it's the same from near and far
      float across = vSheet.z < 1.5 ? vUV.x : abs(vUV.x * 2. - 1.), lean = noise(vec2(vUV.y * .017, .31 + uBoil)), hairs = noise(vec2(vUV.y * .09, .77 + uBoil));
      if (across > 1.12 - .62 * lean * lean - .20 * hairs) discard;
      vec3 on = pal(m, 7);
      c = mix(vSheet.z < 1.5 ? vec3(.022, .030, .110) : mix(n1, vec3(.440, .425, .745), .50), vSheet.z < 1.5 ? on * .72 : on, L);
      ink = 0.;
    }
  #endif
  float far = clamp(floor((vDepth - uFar * .6) / uFar * 3. + 1.), 0., 3.) / 3. * max(step(cls, 1.5), step(abs(cls - 4.), .5));
  c = mix(c, uHaze.rgb, min(1., far * mix(uHaze.w, .30, L)));
  // and what stands nearest the paper's edge is nearly solid black
  #ifndef DRAWN
  c = mix(c, vec3(.030, .040, .130), step(vDepth, uFar * .335) * (1. - L) * .55 * uNear);
  #endif

  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz;
  o0 = vec4(c, clamp(ink, 0., 1.));
  o1 = vec4(nv.xy * .5 + .5, vA.z / 255., (cls * 2. + step(.5, L) + .5) / 16.);
}`

export const SHADOW_VERT = /* glsl */ `${HEAD}
in vec3 aS; in vec4 aA;
uniform vec4 uShWin; uniform vec3 uShDir; uniform sampler2D tPal;
void main() {
  float k = 2.5 - aS.z;
  vec2 u = (vec2(aS.x + uShDir.x * k, aS.y - uShDir.y * k) - uShWin.xz) * uShWin.yw;
  vec4 par = texelFetch(tPal, ivec2(int(aA.x + .5), 6), 0);
  gl_Position = vec4(u * 2. - 1., (aS.z + 12.) / 30. * 2. - 1., 1.);
  if (par.z > .25 || aS.x < -900.) gl_Position = vec4(5., 5., 5., 1.);
}`
export const SHADOW_FRAG = /* glsl */ `${HEAD}
layout(location = 0) out vec4 o0; void main() { o0 = vec4(1.); }`

export const QUAD_VERT = /* glsl */ `${HEAD}
in vec3 position; out vec2 uv; void main() { uv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`

/** The inking pass. */
export const INK_FRAG = /* glsl */ `${HEAD}
in vec2 uv;
uniform sampler2D tCol, tGeo, tNoise; uniform highp sampler2D tDepth;
uniform vec2 uRes, uTan, uClip, uMoon, uSky; uniform vec4 uCode;
uniform float uPx, uSeed, uTime, uLine, uSeaMode; uniform vec3 uSkyInk[4];
uniform mat3 uBasis;
layout(location = 0) out vec4 o0;

float lin(float d) { return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); }
vec3 view(vec2 p, float z) { return vec3((p * 2. - 1.) * uTan * z, -z); }
vec3 dec(vec2 e) { vec2 f = e * 2. - 1.; return vec3(f, sqrt(max(0., 1. - dot(f, f)))); }
float nz(vec2 p) { return texture(tNoise, p).r; }

const vec3 BONE = vec3(.965, .905, .775);

// the night sky is four flat inks with hand-cut borders, and engraved lines that follow them
vec3 sky(vec2 p) {
  vec3 d = normalize(uBasis * vec3((p * 2. - 1.) * uTan, -1.));
  float el = asin(clamp(d.y, -1., 1.)) * 57.2958;
  float az = atan(d.z, d.x) * 57.2958 - uSky.x;
  az = mod(az + 180., 360.) - 180.;
  float a = az * .0174533;
  float b1 = 2.5 + 1.6 * sin(a * 3. + .6) + .8 * sin(a * 7. + 2.) + (nz(vec2(az * .004, .1)) - .5) * 2.;
  float b2 = 8.5 + 2.6 * sin(a * 2. + 2.2) + 1.2 * sin(a * 5. + .4) + (nz(vec2(az * .005, .4)) - .5) * 3.;
  float b3 = 17. + 3.6 * sin(a * 2. - .7) + 1.5 * sin(a * 4. + 1.) + (nz(vec2(az * .004, .7)) - .5) * 4.;
  vec3 c0 = uSkyInk[0], c1 = uSkyInk[1], c2 = uSkyInk[2], c3 = uSkyInk[3];
  float w = fwidth(el) * .8;
  vec3 c = mix(c0, c1, smoothstep(b1 - w, b1 + w, el));
  c = mix(c, c2, smoothstep(b2 - w, b2 + w, el));
  c = mix(c, c3, smoothstep(b3 - w, b3 + w, el));
  // engraved strokes just above each border
  float t1 = el - b1, t2 = el - b2, t3 = el - b3;
  float gap = .55;
  float s = 0.;
  for (int i = 0; i < 3; i++) {
    float t = i == 0 ? t1 : i == 1 ? t2 : t3;
    float k = floor(t / gap), f = abs(fract(t / gap) - .5) * gap;
    float len = nz(vec2(az * .012 + k * .31, k * .17 + float(i) * .4));
    float on = step(0., t) * step(t, gap * 5.) * smoothstep(.50 + k * .045, .53 + k * .045, len);
    s = max(s, on * (1. - smoothstep(.055 - w, .055 + w, f)));
  }
  vec3 up = c * .72 + vec3(.0, .0, .03);
  return mix(c, mix(c, c0 * 1.05, .55), s);
}

const vec2 RING[8] = vec2[8](vec2(1., 0.), vec2(.707, .707), vec2(0., 1.), vec2(-.707, .707), vec2(-1., 0.), vec2(-.707, -.707), vec2(0., -1.), vec2(.707, -.707));

void main() {
  // the hand that drew it is never quite still: twice a second the line is drawn again
  vec2 q = uv * uRes / uPx;
  vec2 shake = vec2(nz(q * .0021 + uSeed), nz(q * .0021 + uSeed + .47)) - .5;
  shake += (vec2(nz(q * .0068 + uSeed * 1.7), nz(q * .0068 + uSeed * 1.7 + .31)) - .5) * .30;
  vec2 off = shake * 3.6 * uPx / uRes;
  vec2 pl = uv + off, pc = uv + off * .35;

  vec4 col = texture(tCol, pc);
  vec4 geo = texture(tGeo, pl);
  float d0 = texture(tDepth, pl).r, dc = texture(tDepth, pc).r;
  bool air = d0 >= .99999;
  vec3 fill = col.rgb;
  if (dc >= .99999) fill = mix(sky(pc), col.rgb, clamp(max(col.r, max(col.g, col.b)) * 1.05, 0., 1.)); // halos hang in front of the sky too
  float inkFill = dc >= .99999 ? 0. : col.a;
  float code = floor(geo.a * 16.);
  float L = air ? 0. : mod(code, 2.), cls = air ? 9. : floor(code * .5);

  float z0 = air ? uClip.y : lin(d0);
  vec3 n0 = dec(geo.rg);
  vec3 P0 = view(pl, z0);
  float press = .72 + .75 * nz(q * .011 + 3.1);           // the pen leans harder in places
  float size = clamp(pow(17. / z0, .62), .30, 1.6);       // near things get the heavy brush
  float rc = max(.55 * uPx, .95 * uPx * size) * uLine;
  float rs = max(.9 * uPx, 2.5 * uPx * size * press) * uLine;

  // people (class 4) bring their own lines, so nothing is drawn around them here. A line of the wall behind runs right up to them
  bool person = cls == 4.;
  float thin = 0., bold = 0.; float zN = z0, LN = L, clsN = cls;
  float slope = 1. / max(.12, n0.z);
  for (int i = 0; i < 8; i++) {
    #ifndef FINE
      if ((i & 1) == 1) continue;
    #endif
    vec2 dir = RING[i];
    vec2 p = pl + dir * rc / uRes;
    float d1 = texture(tDepth, p).r; vec4 g1 = texture(tGeo, p);
    bool air1 = d1 >= .99999;
    float z1 = air1 ? uClip.y : lin(d1), cd = floor(g1.a * 16.);
    float e = 0.;
    if (person || (!air1 && floor(cd * .5) == 4.)) e = 0.;
    else if (air != air1) e = 1.;
    else if (!air) {
      float pd = abs(dot(n0, view(p, z1) - P0));
      e = max(step(.035 + z0 * .0022, pd), max(step(dot(n0, dec(g1.rg)), .80), step(.002, abs(g1.b - geo.b))));
    }
    thin += e;
    if (e > 0. && z1 < zN) { zN = z1; LN = mod(cd, 2.); clsN = floor(cd * .5); }

    p = pl + dir * rs / uRes;
    d1 = texture(tDepth, p).r;
    float z2 = d1 >= .99999 ? uClip.y : lin(d1);
    float gap = z0 - z2;
    if (gap > .28 + z2 * .012) {
      cd = floor(texture(tGeo, p).a * 16.);
      if (floor(cd * .5) != 4.) { bold += 1.; if (z2 < zN) { zN = z2; LN = mod(cd, 2.); clsN = floor(cd * .5); } }
    }
  }
  #ifndef FINE
    thin *= 2.; bold *= 2.;
  #endif
  thin = smoothstep(.0, 2.4, thin); bold = smoothstep(.0, 2.4, bold);
  // soft things (stars, marks on the moon) are never outlined
  if (clsN > 2.5 && clsN < 8.5) { thin = 0.; bold = 0.; }

  // a line that lifts off the paper now and then
  float breaks = smoothstep(.30, .40, nz(q * .021 + 7.7));
  float farT = 1. - smoothstep(26., 74., zN) * .62 * (1. - uSeaMode);
  float far2 = 1. - smoothstep(60., 220., zN) * .5;

  float lineL = step(.5, LN);
  // light: one dark ink. dark: black contour, violet creases, and a bone edge towards the moon
  vec3 inkL = vec3(.095, .055, .175), inkD = vec3(.022, .030, .110), violet = vec3(.440, .425, .745);
  vec3 c = fill;
  c = mix(c, mix(violet, inkL, lineL), inkFill * mix(.42, .82, lineL) * farT);
  float isSky = clsN > 1.5 && clsN < 8.5 ? 1. : 0.;
  float creaseA = thin * mix(.34 * breaks + .16, .92, lineL) * mix(1., farT, .8);
  c = mix(c, mix(violet, inkL, lineL), creaseA * (1. - isSky));
  c = mix(c, mix(inkD, inkL, lineL), bold * mix(.92, 1., lineL) * (1. - isSky * .75) * far2);

  // the moon catches the edges that face it
  if (!air && L < .5 && (cls < 1.5 || cls == 4.)) {
    float w = clamp(3.4 * uPx * size * press, .9 * uPx, 5. * uPx) * uLine;
    vec2 to = normalize(vec2(uMoon.x, uMoon.y) + vec2(0., .35));
    vec2 pm = pl + to * w / uRes;
    float dm = texture(tDepth, pm).r; float zm = dm >= .99999 ? uClip.y : lin(dm);
    float pd = zm - z0 - w * z0 * uTan.y * 2. / uRes.y * slope * 1.5;
    float rim = step(.32 + z0 * .014, pd);
    vec2 pm2 = pl + to * w * .5 / uRes; float dm2 = texture(tDepth, pm2).r; float zm2 = dm2 >= .99999 ? uClip.y : lin(dm2);
    rim = max(rim, step(.32 + z0 * .014, zm2 - z0 - w * z0 * uTan.y / uRes.y * slope * 1.5));
    rim *= smoothstep(.22, .30, nz(q * .013 + 1.3) + .06);
    vec3 rimC = mix(BONE, vec3(.50, .48, .80), clamp((z0 - 24.) / 14., 0., .86) * (1. - uSeaMode));
    c = mix(c, rimC, rim);
  }

  // the code scene: the world steps back where the writing hangs
  if (uCode.x > 0.) {
    vec2 k = (uv - uCode.yz) / vec2(.40, .46);
    float m = 1. - smoothstep(.25, 1.25, length(k));
    m *= uCode.x * (1. - .72 * smoothstep(.62, .80, dot(c, vec3(.3, .5, .2))) * (air || (cls > 1.5 && cls != 4.) ? 1. : 0.));
    float g = dot(c, vec3(.3, .5, .2));
    c = mix(c, mix(vec3(.062, .074, .220), vec3(.105, .118, .315), smoothstep(.0, .55, g)), m * .84);
  }
  // paper takes ink a little unevenly
  float grain = nz(q * .06) * .5 + nz(q * .0043 + .2) * .5 - .5;
  c *= 1. + grain * .045;
  o0 = vec4(c, 1.);
}`

/** Last step: shrink to the screen, smoothing whatever steps are left. */
export const FINAL_FRAG = /* glsl */ `${HEAD}
in vec2 uv; uniform sampler2D tMap; uniform vec2 uPix; uniform float uSoft;
layout(location = 0) out vec4 o0;
float lum(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
void main() {
  vec3 m = texture(tMap, uv).rgb;
  if (uSoft < .5) { o0 = vec4(m, 1.); return; }
  float a = lum(texture(tMap, uv + uPix * vec2(-.5, -.5)).rgb), b = lum(texture(tMap, uv + uPix * vec2(.5, -.5)).rgb);
  float c = lum(texture(tMap, uv + uPix * vec2(-.5, .5)).rgb), d = lum(texture(tMap, uv + uPix * vec2(.5, .5)).rgb), e = lum(m);
  float lo = min(e, min(min(a, b), min(c, d))), hi = max(e, max(max(a, b), max(c, d)));
  if (hi - lo < .06) { o0 = vec4(m, 1.); return; }
  vec2 dir = vec2(-((a + b) - (c + d)), (a + c) - (b + d));
  float r = 1. / (min(abs(dir.x), abs(dir.y)) + max((a + b + c + d) * .03, .008));
  dir = clamp(dir * r, -6., 6.) * uPix;
  vec3 A = .5 * (texture(tMap, uv + dir * (1. / 3. - .5)).rgb + texture(tMap, uv + dir * (2. / 3. - .5)).rgb);
  vec3 B = A * .5 + .25 * (texture(tMap, uv - dir * .5).rgb + texture(tMap, uv + dir * .5).rgb);
  float l = lum(B);
  o0 = vec4(l < lo || l > hi ? A : B, 1.);
}`

/** Flat rings of light around lamps, beams and other see-through shapes. */
export const HALO_VERT = /* glsl */ `${HEAD}
in vec3 position; in vec4 aC; in vec4 aH; // centre and zone, then size, kind, tint, phase
uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uZone[${ZONES}], uSpan[${ZONES}]; uniform float uTime, uSide; uniform vec3 cameraPosition;
out vec2 vP; flat out vec4 vH; flat out float vOn;
${PAST}
void main() {
  int zi = min(int(aC.w + .5), ${ZONES - 1});
  float past = pastOf(uZone[zi], uSpan[zi], aC.xyz);
  vOn = aC.w > 90. ? 1. : clamp(past * .4, 0., 1.);
  float turn = acos(clamp(dot(normalize(aC.xz), normalize(cameraPosition.xz)), -1., 1.));
  if (uSide > 0. && turn > acos(min(1., length(aC.xz) * .86 / length(cameraPosition.xz))) + .30) vOn = 0.; // round the back of the hill
  float pop = 1. + (1. - clamp(past / 9., 0., 1.)) * .9 * step(aC.w, 90.);
  vP = position.xy; vH = aH;
  vec4 v = viewMatrix * vec4(aC.xyz, 1.);
  v.xy += position.xy * aH.x * vOn * pop * (1. + .025 * sin(uTime * 3. + aH.w * 9.));
  v.z -= .22;
  gl_Position = vOn > .01 ? projectionMatrix * v : vec4(5., 5., 5., 1.);
}`
export const HALO_FRAG = /* glsl */ `${HEAD}
in vec2 vP; flat in vec4 vH; flat in float vOn; uniform sampler2D tNoise; uniform float uBoil;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() {
  float r = length(vP), a = atan(vP.y, vP.x) / 6.28318 + vH.w;
  r += (texture(tNoise, vec2(a * 1.0 + vH.w, uBoil)).r - .5) * .05;
  float w = fwidth(r) * .8 + 1e-5;
  float disc = 1. - smoothstep(.46 - w, .46 + w, r), core = 1. - smoothstep(.29 - w, .29 + w, r);
  float n = 11., f = fract(a * n + uBoil * .21) - .5, k = floor(a * n + uBoil * .21);
  float ray = step(1.05, vH.y) * step(.60, r) * step(r, mix(.80, .96, mod(k, 2.))) * (1. - smoothstep(.026, .026 + w, abs(f) / n * 6.28318 * r));
  vec3 c = vH.z < .5 ? vec3(.985, .690, .300) : vH.z < 1.5 ? vec3(.965, .500, .340) : vec3(.520, .860, .690);
  c = mix(c, vH.z < 1.5 ? vec3(1., .905, .610) : vec3(.86, 1., .86), max(core, ray));
  float A = min(1., max(disc * .86, ray * .9) * vH.y);
  if (A < .004) discard;
  o0 = vec4(c * A, A); o1 = vec4(0.);
}`

/** The sea: one flat ink, and the short strokes a pen makes for water. */
export const SEA_VERT = /* glsl */ `${HEAD}
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; out vec3 vW; out float vDepth;
void main() { vW = position; vec4 v = viewMatrix * vec4(position, 1.); vDepth = -v.z; gl_Position = projectionMatrix * v; }`
export const SEA_FRAG = /* glsl */ `${HEAD}
in vec3 vW; in float vDepth; uniform sampler2D tNoise; uniform vec3 cameraPosition; uniform float uTime, uBoil; uniform vec2 uMoonDir;
uniform vec4 uGlint[12]; uniform vec4 uGlintC[12]; uniform mat4 viewMatrix; uniform vec2 uShore; uniform vec2 uFwd;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float nz(vec2 p) { return texture(tNoise, p).r; }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main() {
  vec2 to = vW.xz - cameraPosition.xz; float dist = length(to);
  vec2 fwd = normalize(uFwd), side = vec2(-fwd.y, fwd.x);
  float along = dot(vW.xz, side), deep = dot(to, fwd);
  // strokes live in rows that get wider with distance, so they stay the same size on the page
  float row = log(max(deep, 2.)) * 26.; float ri = floor(row), rf = fract(row) - .5;
  float scale = max(deep, 2.) * .062;
  float x = along / scale + hash(vec2(ri, 1.)) * 40. + uTime * (hash(vec2(ri, 5.)) - .5) * .16;
  float ci = floor(x), cf = fract(x) - .5;
  float h = hash(vec2(ci, ri));
  float len = .16 + .32 * hash(vec2(ci + 3., ri));
  float body = 1. - pow(clamp(abs(cf) / len, 0., 1.), 2.);
  float stroke = step(abs(rf) + (nz(vec2(x * .3, uBoil)) - .5) * .16, .30 * body) * step(abs(cf), len);
  vec3 deepC = vec3(.070, .088, .268), midC = vec3(.118, .140, .372), farC = vec3(.235, .232, .505);
  float band = dist * .011 + (nz(vec2(along * .004, dist * .002)) - .5) * .5;
  vec3 c = mix(deepC, midC, step(.95, band)); c = mix(c, farC, step(3.1, band));
  float cluster = nz(vec2(along * .006 + .3, log(max(deep, 2.)) * .19)) * .62 + nz(vec2(along * .0031 + .1, log(max(deep, 2.)) * .83)) * .38;
  c = mix(c, mix(vec3(.300, .305, .610), vec3(.43, .41, .72), step(.9, band)), stroke * step(.56, h * .35 + cluster * .78));
  // the moon's road
  vec2 md = normalize(uMoonDir);
  float off = abs(dot(normalize(to), vec2(-md.y, md.x))) , ahead = step(0., dot(to, md));
  float road = (.016 + .050 * hash(vec2(ri, 12.))) * mix(1., 1.35, smoothstep(60., 20., deep));
  float sd = dot(normalize(to), vec2(-md.y, md.x)) + (hash(vec2(ri, 8.)) - .5) * .030; off = abs(sd);
  float m = ahead * step(off, road) * step(.0030, abs(sd - (hash(vec2(ri, 21.)) - .5) * .12) + step(.62, hash(vec2(ri, 22.))));
  float glint = step(abs(rf), .34 * (1. - pow(clamp(off / road, 0., 1.), 2.))) * m;
  c = mix(c, vec3(.96, .90, .77), glint * step(.18, hash(vec2(ri, 4.))));
  // what is lit on the shore, laid down on the water in strokes
  for (int i = 0; i < 12; i++) {
    vec4 g = uGlint[i]; if (g.w <= 0.) continue;
    vec2 gt = normalize(g.xz - cameraPosition.xz), gd = g.xz - cameraPosition.xz;
    float o = abs(dot(normalize(to), vec2(-gt.y, gt.x)));
    float before = length(gd) - dist;
    float wdt = (g.w / length(gd)) * (.30 + 1.1 * hash(vec2(ri, float(i) * 3.)));
    o = abs(dot(normalize(to), vec2(-gt.y, gt.x)) + (hash(vec2(ri, float(i) * 7.)) - .5) * .7 * g.w / length(gd));
    float reach = step(0., before) * step(before, uGlintC[i].w * (.55 + .6 * hash(vec2(ri * .37, float(i)))));
    float s = step(abs(rf), .34 * (1. - pow(clamp(o / wdt, 0., 1.), 2.))) * step(o, wdt) * reach * step(before / uGlintC[i].w * .85 - .08, hash(vec2(ri, float(i) + .5)));
    c = mix(c, uGlintC[i].rgb, s);
  }
  // two foam lines where the water meets the stone: radii of the inner and the outer shore
  float an = atan(vW.z, vW.x), rr = length(vW.xz) + (nz(vec2(an * 1.7, .5)) - .5) * 3.;
  float foam = 0.;
  for (int i = 0; i < 2; i++) {
    float shore = i == 0 ? uShore.x : uShore.y, out_ = i == 0 ? -1. : 1.; if (shore <= 0.) continue;
    float w = (rr - shore) * out_;
    foam = max(foam, step(abs(w - .5 - .25 * sin(uTime * .6)), .20) + step(abs(w - 2.2 - .3 * sin(uTime * .6 + 1.)), .10) * step(.45, nz(vec2(an * 9., .2))));
  }
  c = mix(c, vec3(.80, .76, .82), min(1., foam) * .8);
  vec3 nv = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
  o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, 3. / 255., (4. + .5) / 16.);
}`
