// The painted sea. It is real water first: the waves come from src/physics/sea.ts, the same ones the boats lie on, and the quay wall throws them back.
// What we see on it is only what a mirror that ripples would show: near the wall the dark stone, further out the town with every lamp, then the sky, each of them torn into short strokes that open and close as the waves pass. Films, numbers and links: docs/research/real/water.md, and sea-at-night.md for the light.
import { BufferAttribute, BufferGeometry } from 'three'
import { SEA, SEA_WAVES } from '../../physics/sea'

/** how many things can lie in the water of one picture: boats, buoys, posts */
export const FLOATS = 10
/** The water in front of the quay is a real skin that goes up and down on the stone: so many metres out, one row every step along the wall. Further away it is flat, nobody sees ten centimetres from there. */
const SKIN = 30, STEP = 0.42, COLS = 240, ROWS = 34
/** metres from the quay's edge to the fronts of the houses */
const FRONTS = 5.7
export function seaGeometry(): BufferGeometry {
  // y tells the shader what a point is. 0: the flat sea, in metres. 1: the skin at the wall, x counts the steps along it, z is the way out from it
  const at: number[] = [-1200, 0, -1200, -1200, 0, 1200, 1200, 0, 1200, 1200, 0, -1200], tri = [0, 1, 2, 0, 2, 3]
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) at.push(i - COLS / 2, 1, SKIN * (j / ROWS) ** 1.5)
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const a = 4 + j * (COLS + 1) + i, b = a + COLS + 1; tri.push(a, b, a + 1, a + 1, b, b + 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setIndex(tri); return g
}

/** which wall the camera has in front of it, and the step along it */
const RING = /* glsl */ `
float ringIn() { return uShore.x > 0. && length(cameraPosition.xz) < uShore.x + 6. ? 1. : 0.; }
float ringStep(float r) { return 6.2831853 / max(1., floor(6.2831853 * r / ${STEP} + .5)); }
// where the street hasn't begun yet the skin lies further out, so the ferry has real waves round it too
float ringOut(vec2 p, float R) { return 12. * (1. - seaOn(p, R, 1.6)); }`

export const PAINT_SEA_VERT = /* glsl */ `precision highp float; precision highp int;
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 cameraPosition; out vec3 vW; out float vFlat;
${SEA}${RING}
void main() {
  vW = position; vFlat = 1. - position.y;
  if (position.y > .5) {
    float inside = ringIn(), R = inside > .5 ? uShore.x : uShore.y; if (R <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
    float st = ringStep(R), a = (floor(atan(cameraPosition.z, cameraPosition.x) / st + .5) + position.x) * st, out1 = ringOut(vec2(cos(a), sin(a)), R), r = R + (inside > .5 ? -1. : 1.) * (position.z - .5 - out1); // it begins half a metre inside the stone
    vW.xz = r * vec2(cos(a), sin(a)); vW.y = seaHeight(vW.xz) * (out1 > .01 ? smoothstep(0., 3., position.z) : 1.) * smoothstep(${SKIN}., ${SKIN * 0.6}., position.z) * smoothstep(${COLS / 2}., ${COLS / 2 - 14}., abs(position.x));
  }
  gl_Position = projectionMatrix * (viewMatrix * vec4(vW, 1.));
}`

export const PAINT_SEA_FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec3 vW; in float vFlat; uniform sampler2D tNoise; uniform vec3 cameraPosition, uSkyInk[4]; uniform vec4 uGlint[12], uGlintC[12], uMoonAt, uAfloat[${FLOATS}], uAfloatB[${FLOATS}]; uniform vec3 uAfloatC[${FLOATS}]; uniform vec2 uMoonDir; uniform int uFrom; uniform mat4 viewMatrix, uWas; uniform sampler2D tGlass; uniform float uGlass, uQuay;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${SEA}${RING}
float nz(vec2 p) { return texture(tNoise, p).r; }
// The houses in the water, as they stood in the last picture: where does the mirrored look meet the wall, and over the kerb the fronts of the houses, and what did we see there. A stroke of the brush has one slope and so one look.
// (Every ripple with a look of its own would tear them into threads, like oil on water. And the picture is taken soft, so no ink line and no window bar gets into the sea.) a: 0 where the last picture didn't reach.
#define DAB 3
vec4 town(vec2 slope, vec3 V, vec4 wall) {
  vec3 r = reflect(-V, normalize(vec3(-slope.x, 1., -slope.y))); float flatly = length(r.xz), up = (abs(r.y) + .004) / flatly; vec2 P = vW.xz, go = r.xz / flatly; float into = dot(go, wall.xy); if (into < .05) return vec4(0.);
  float R = uShore.x + ${FRONTS.toFixed(1)}, b = dot(P, go), t = wall.z / into; if (vW.y + up * t > uQuay) t = -b + sqrt(max(0., b * b - dot(P, P) + R * R));
  vec4 c = uWas * vec4(P.x + go.x * t, vW.y + up * t, P.y + go.y * t, 1.); vec2 at = c.xy / max(c.w, .01) * .5 + .5, e = smoothstep(vec2(0.), vec2(.05), at) * smoothstep(vec2(1.), vec2(.95), at);
  // one dab of paint after the other: every dab has the colour of its middle, and only its rim is soft
  // (the dabs lie along the wall, like everything on this water, and their rims are torn the way a flat brush tears them)
  float an = atan(P.y, P.x) * uShore.x; vec2 grid = vec2(textureSize(tGlass, DAB)), q = at * grid + (vec2(nz(vec2(an * .031, wall.z * .13)), nz(vec2(an * .037 + .5, wall.z * .15 + .3))) - .5) * 2.4 - .5, f = fract(q); at = (floor(q) + .5 + smoothstep(.36, .64, f)) / grid;
  vec3 dab = textureLod(tGlass, at, float(DAB)).rgb; float l = dot(dab, vec3(.3, .59, .11)); dab = max(vec3(0.), mix(vec3(l), dab, 1.25)) * (1. + .5 * smoothstep(.50, .80, l)); // what shines there shines here, what lies in the shade is nearly gone
  return vec4(dab, c.w > 0. ? e.x * e.y * smoothstep(60., 40., wall.z) : 0.);
}
void main() {
  vec2 P = vW.xz; vec4 wall = seaWall(P);
  if (vFlat > .5) { // here lies the skin
    float inside = ringIn(), R = inside > .5 ? uShore.x : uShore.y, r = length(P), d = (inside > .5 ? R - r : r - R) + (R > 0. ? ringOut(P, R) : 0.);
    if (R > 0. && d > -.4 && d < ${SKIN - 1}.) { float st = ringStep(R), a = atan(P.y, P.x) / st - floor(atan(cameraPosition.z, cameraPosition.x) / st + .5), n = 6.2831853 / st; a = mod(a + n * .5, n) - n * .5; if (abs(a) < ${COLS / 2 - 1}.) discard; }
  }
  vec3 eye = cameraPosition - vW; float far = length(eye); vec3 V = eye / far; vec2 px = fwidth(P);
  float hand = nz(P * .031 + 3.) + .5 * nz(P * vec2(.11, .13)) - .75; // the brush

  // the water: how high it stands here, how steep, and how much of its unrest is too small to see from here
  float h = 0., high = 0., sum = 0., lost = .0004; vec2 g = vec2(0.), calm = g; // calm: without the ripples
  for (int i = uFrom; i < ${SEA_WAVES}; i++) { // (a weak computer leaves out the three finest)
    vec4 w = uWaves[i]; float f = smoothstep(1.9, .5, dot(abs(w.xy), px)); lost += (1. - f * f) * w.w * w.w * .5; if (f <= 0.) continue;
    float k = length(w.xy); vec2 u = w.xy / k, a = seaOne(w, float(i), P); vec2 gg = u * a.y; float s = a.x;
    if (wall.w > .02) { vec2 b = seaOne(w, float(i), P + 2. * wall.z * wall.xy) * wall.w; s += b.x; gg += (u - 2. * dot(u, wall.xy) * wall.xy) * b.y; }
    h += f * s; sum += f * f; high += f * s * w.w / k; gg *= f * w.w; g += gg; if (i > 4) calm += gg;
  }
  h /= sqrt(sum * .5 + .06);
  // every time the water leans against the stone, small waves run back out from the whole wall: that's why the light in front of a quay lies in short strokes along it
  float here = uShore.x > 0. ? uShore.x : uShore.y, fine = 1. - smoothstep(.9, 2.2, dot(px, vec2(9.5))); if (here > 0. && wall.z < 9. && fine > 0. && uFrom < 3) {
    float an = atan(P.y, P.x) * here, on = seaOn(P, here, .6) * fine * exp(-wall.z / 4.2) * smoothstep(.22, .62, nz(vec2(an * .043, .3 + wall.z * .03 - uTime * .013)));
    g -= wall.xy * (.15 * cos(9.5 * wall.z - uTime * 9.65 + 9. * nz(vec2(an * .061, .8 - uTime * .011))) + .09 * cos(14.6 * wall.z - uTime * 11.97 + 11. * nz(vec2(an * .11, .1 + uTime * .015)))) * on;
  }

  // what lies in the water: it sends rings away, and it stands in the mirror
  float ring = 0., edge = 0.; int near = -1; float nearest = 1e4;
  for (int i = 0; i < ${FLOATS}; i++) {
    vec4 a = uAfloat[i], b = uAfloatB[i]; if (b.x <= 0.) continue; vec2 q = P - a.xy; float big = length(a.zw), l = length(q); if (l > big + 9.) continue;
    vec2 u = a.zw / big, on = vec2(dot(q, u) / big, dot(q, vec2(-u.y, u.x)) / b.x); if (b.w > .5 && abs(on.x) < .9 && abs(on.y) < pow(1. - on.x * on.x * 1.23, .8) * .72) discard; // no water in the boat
    float e = length(on), off = (e - 1.) * l / max(e, .05);
    if (off < 5.) { float ripple = b.z * exp(-max(off, 0.) / .95) * (.35 + 1.1 * nz(q * .23 + vec2(uTime * .021, .4 * float(i)))) * smoothstep(3.1, .9, dot(px, vec2(9.))); g += q / max(l, .01) * ripple * cos(off * (11.5 - 1.1 * off) - uTime * 7.4); edge = max(edge, smoothstep(.055 + max(px.x, px.y) * .7, .015, abs(off - .02))); }
    if (off < nearest) { nearest = off; near = i; }
  }

  vec3 N = normalize(vec3(-g.x, 1., -g.y)), Rf = reflect(-V, N); Rf.y = abs(Rf.y) + .004; float c5 = 1. - clamp(dot(N, V), 0., 1.), F = .03 + .97 * c5 * c5 * c5 * c5 * c5, up = Rf.y / length(Rf.xz);
  vec3 c0 = uSkyInk[0], c1 = uSkyInk[1], c2 = uSkyInk[2], c3 = uSkyInk[3], deep = c3 * .30 + vec3(0., .010, .014);
  // the sky in it: bright over the horizon, dark further up
  vec3 m = mix(mix(c0, c1, .45) * .82, c3 * .55, smoothstep(.03, .62, up));
  // the town in it: where does this look meet the wall, and how high up
  float into = dot(normalize(Rf.xz), wall.xy); vec2 go = normalize(Rf.xz); if (into > .05 && wall.z < 60. && seaOn(P + go * wall.z / into, uShore.x > 0. ? uShore.x : uShore.y, .6) > .5) {
    float y = vW.y + up * wall.z / into, over = y - uQuay; float roofs = 5.4 + 3.4 * nz(vec2(atan(P.y, P.x) * 5., .37));
    m = mix(m, mix(c3 * .55, vec3(.28, .19, .23), .42 + .4 * smoothstep(6.4, 0., over)), smoothstep(roofs + .8, roofs - .4, over) * .85); vec3 stone = mix(vec3(.055, .060, .080), vec3(.150, .130, .165), smoothstep(-2.4, 0., over)); m = mix(m, stone, smoothstep(.15, -.15, over));
  }
  vec3 pale = max(m, c1 * .40); // even in front of the dark stone a little of the sky is in every light stroke
  if (near >= 0) { // the hull in it
    vec4 a = uAfloat[near], b = uAfloatB[near]; float big = length(a.zw); vec2 u = a.zw / big, v = vec2(-u.y, u.x), q = P - a.xy, o = vec2(dot(q, u) / big, dot(q, v) / b.x), dd = vec2(dot(Rf.xz, u) / big, dot(Rf.xz, v) / b.x);
    float A = dot(dd, dd), B = dot(o, dd), C = dot(o, o) - 1., D = B * B - A * C; if (C <= 0.) m = pale = uAfloatC[near] * .22; else if (D > 0. && B < 0.) { float t = (-B - sqrt(D)) / A, x = o.x + t * dd.x, y = t * Rf.y, top = b.y * (1. + .55 * x * x), in1 = smoothstep(top + .05, top - .03, y) * smoothstep(2.6, 1.1, nearest / b.y) * .92; vec3 hull = uAfloatC[near] * (y > top * .74 ? .74 : .40); m = mix(m, hull, in1); pale = mix(pale, hull * 1.1, in1); }
  }
  // painted: a few clear tones, and where one ends the next begins with the edge of a brush
  // (far out only the long waves are left, and those would lie there like window blinds. So the brush tears them into short dashes and lifts off more and more.)
  float out2 = smoothstep(64., 92., far), dash = out2 > 0. ? nz(vec2(atan(P.y, P.x) * 2.3, log(far) * 1.5 - uTime * .010)) + .6 * nz(vec2(atan(P.y, P.x) * 5.9 + .4, log(far) * 3.7 + uTime * .017)) - .80 : 0.;
  float tilt = dot(g, normalize(V.xz)) / sqrt(max(.0009, .0106 - lost)) * (1. - .74 * out2) + hand * .9 * (1. - out2) + dash * 3.4 * out2;
  float light = smoothstep(.62, .86, tilt), dark = smoothstep(-.62, -.94, tilt);
  vec3 c = mix(deep, m, clamp(F * 1.15 + .10, 0., 1.)), cl = mix(deep * 1.1, pale, clamp(.52 + F, 0., 1.)) * 1.28, cd = mix(deep, m, F * .5) * .74;
  float close = smoothstep(46., 27., far) * uGlass; if (uShore.x > 0. && wall.z < 60. && close > 0.) { // the town is near enough to be seen in it. From across the harbour it's only its lamps.
    vec2 to = normalize(V.xz), side = vec2(-to.y, to.x), s = side * dot(calm, side) + to * dot(calm, to) * .4; to *= .103; vec4 a = town(s, V, wall); c = mix(c, mix(deep, a.rgb, .62), a.a * close);
    if (light > 0.) { a = town(s + to * 1.15, V, wall); cl = mix(cl, mix(deep, a.rgb, .80) + c1 * .06, a.a * close); } if (dark > 0.) { a = town(s - to * 1.2, V, wall); cd = mix(cd, mix(deep, a.rgb, .40), a.a * close); }
  }
  c = mix(c, cl, light * .88); // it leans away from us: one clear light stroke
  c = mix(c, cd, dark * .80);  // it leans towards us: we look down into it

  // everything that shines, mirrored: how steep would the water have to be here to throw it into our eye, and how near is it to that
  float el = uMoonAt.y * .0174533; vec3 M = vec3(normalize(uMoonDir) * cos(el), sin(el)).xzy, H = V + M; vec2 need = -H.xz / H.y - g;
  float size = uMoonAt.z * .0087, road = exp(-dot(need, need) / (2. * (size * size * .55 + lost))) * step(0., -dot(V.xz, M.xz)); // half the angle, because a mirror doubles it
  if (uShore.x > 0. && far < 40. && length(P) < uShore.x) { vec2 u = normalize(M.xz); float R = uShore.x + ${FRONTS.toFixed(1)}, b = dot(P, u), t = -b + sqrt(max(0., b * b - dot(P, P) + R * R)); vec2 q = P + u * t; float a = atan(q.y, q.x), roof = uQuay + 3.4 + 5.4 * nz(vec2(a * 3.1, .61)); road *= mix(1., smoothstep(roof - .5, roof + .5, t * M.y / length(M.xz)), seaOn(q, uShore.x, 3.) * smoothstep(40., 24., far)); } // from down here the houses stand in front of it
  float lit = smoothstep(.30, .46, road * (.80 + .34 * clamp(h, -1., 1.4)) + hand * .20);
  c = mix(c, vec3(.52, .50, .60), smoothstep(.10, .42, road + hand * .2) * .42); c = mix(c, vec3(.98, .91, .74), lit * .94);
  for (int i = 0; i < 12; i++) {
    vec4 l = uGlint[i]; if (l.w <= 0.) continue; vec3 to = l.xyz - vW; float d = length(to); H = V + to / d; need = -H.xz / H.y - g;
    float q = dot(need, need); if (q > .4) continue;
    float s = exp(-q / (2. * (.0006 + .0022 * l.w * l.w + lost))) * smoothstep(uGlintC[i].w * 3., uGlintC[i].w * .4, d); s = s * (.84 + .24 * clamp(h, -1., 1.4)) + hand * .22;
    c = mix(c, uGlintC[i].rgb * vec3(.50, .36, .34), smoothstep(.10, .34, s) * .50); c = mix(c, uGlintC[i].rgb * vec3(1., 1.06, 1.10), smoothstep(.40, .56, s) * .92); // a warm shine, and the bright strokes in it
  }
  // the edge: a thin pale line where the water touches the stone, and where a wave has just climbed up it a torn piece of foam that slides off again
  float dot1 = max(px.x, px.y) * .5; if (wall.z < 3. && seaOn(P, uShore.x > 0. ? uShore.x : uShore.y, .3) > .5) {
    float an = atan(P.y, P.x) * (uShore.x > 0. ? uShore.x : uShore.y), torn = nz(vec2(an * .083, .2 + uTime * .017)) + .7 * nz(vec2(an * .41, .7 - uTime * .023)) - .85, hit = smoothstep(.04, .30, high + torn * .22);
    float wide = .018 + dot1 * .5 + .20 * hit * smoothstep(-.25, .35, torn), foam = smoothstep(wide + max(.02, dot1), wide, wall.z) * mix(.42, 1., hit) + smoothstep(.055 + dot1, .015, abs(wall.z - .55 - .9 * max(0., .28 - high) - torn * .7)) * smoothstep(.10, .26, torn + high * .3) * .8;
    c = mix(c, mix(c0, vec3(.82, .80, .82), .55), clamp(foam, 0., 1.) * .62);
  }
  c = mix(c, mix(c0, vec3(.78), .45), edge * (.10 + .50 * smoothstep(.42, .66, nz(P * .55 + uTime * .03))) * .8);
  c = mix(c, c0 * .44, .8 * smoothstep(180., 900., far)); // out there it melts into the haze under the sky
  o0 = vec4(c, 0.); o1 = vec4((viewMatrix * vec4(0., 1., 0., 0.)).xy * .5 + .5, 3. / 255., (4. + .5) / 16.);
}`
