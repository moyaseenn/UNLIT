// The painted sea. It is real water first: the waves come from src/physics/sea.ts, the same ones the boats lie on, and the quay wall throws them back.
// What we see on it is only what a mirror that ripples would show: near the wall the dark stone, further out the town with every lamp, then the sky, each of them torn into short strokes that open and close as the waves pass. Films, numbers and links: docs/research/real/water.md, and sea-at-night.md for the light.
import { BufferAttribute, BufferGeometry } from 'three'
import { SEA, SEA_WAVES } from '../../physics/sea'

/** how many things can lie in the water of one picture: boats, buoys, posts */
export const FLOATS = 10
/** as many lamps can have their road of light on the water in one picture (world.ts, mirror): in the title 57 burn, and those that hang over each other share one */
export const ROADS = 24
/** The water in front of the quay is a real skin that goes up and down on the stone: so many metres out, one row every step along the wall. Further away it is flat, nobody sees ten centimetres from there. */
const SKIN = 30, STEP = 0.42, COLS = 240, ROWS = 34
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
in vec3 vW; in float vFlat; uniform sampler2D tNoise; uniform vec3 cameraPosition, uSkyInk[4]; uniform vec4 uGlint[${ROADS}], uGlintC[${ROADS}], uMoonAt, uAfloat[${FLOATS}], uAfloatB[${FLOATS}]; uniform vec3 uAfloatC[${FLOATS}]; uniform vec2 uMoonDir; uniform int uFrom; uniform mat4 viewMatrix;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${SEA}${RING}
float nz(vec2 p) { return texture(tNoise, p).r; }
void main() {
  vec2 P = vW.xz; vec4 wall = seaWall(P);
  // The sea ends one whole row of dots before the end of the world (the camera sees 1200 metres). A row that is half sea and half sky shone through both, a light line along the horizon.
  if (gl_FragCoord.w - fwidth(gl_FragCoord.w) < 1. / 1199.) discard;
  if (vFlat > .5) { // here lies the skin
    float inside = ringIn(), R = inside > .5 ? uShore.x : uShore.y, r = length(P), d = (inside > .5 ? R - r : r - R) + (R > 0. ? ringOut(P, R) : 0.);
    if (R > 0. && d > -.4 && d < ${SKIN - 1}.) { float st = ringStep(R), a = atan(P.y, P.x) / st - floor(atan(cameraPosition.z, cameraPosition.x) / st + .5), n = 6.2831853 / st; a = mod(a + n * .5, n) - n * .5; if (abs(a) < ${COLS / 2 - 1}.) discard; }
  }
  vec3 eye = cameraPosition - vW; float far = length(eye); vec3 V = eye / far; vec2 px = fwidth(P);
  float hand = nz(P * .031 + 3.) + .5 * nz(P * vec2(.11, .13)) - .75; // the brush

  // the water: how high it stands here, how steep, and how much of its unrest is too small to see from here
  float h = 0., high = 0., sum = 0., lost = .0004; vec2 g = vec2(0.);
  for (int i = uFrom; i < ${SEA_WAVES}; i++) { // (a weak computer leaves out the three finest)
    vec4 w = uWaves[i]; float f = smoothstep(1.9, .5, dot(abs(w.xy), px)); lost += (1. - f * f) * w.w * w.w * .5; if (f <= 0.) continue;
    float k = length(w.xy); vec2 u = w.xy / k, a = seaOne(w, float(i), P); vec2 gg = u * a.y; float s = a.x;
    if (wall.w > .02) { vec2 b = seaOne(w, float(i), P + 2. * wall.z * wall.xy) * wall.w; s += b.x; gg += (u - 2. * dot(u, wall.xy) * wall.xy) * b.y; }
    h += f * s; sum += f * f; high += f * s * w.w / k; g += f * w.w * gg;
  }
  h /= sqrt(sum * .5 + .06);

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
  // The town in it: where does this look meet the wall, and how high up. No ripple lies quite across our look (in a harbour they come back from every wall and every boat), so each one also pushes its piece of
  // the picture aside, this way or that, and the more the further it is to the wall. That's why nothing upright stays upright in moving water: its edge is torn into dashes that get longer towards us (water.md, the white bow).
  // The waves we see push with the lean they have, the ones too small to see are thin rows of the brush that run towards the wall as fast as a ripple does.
  float R0 = uShore.x > 0. ? uShore.x : uShore.y; vec2 way = normalize(Rf.xz), back = V.xz / length(V.xz);
  float askew = (nz(P * .021 + vec2(uTime * .004, 9.)) + .6 * nz(P.yx * .067 + vec2(5., -uTime * .006)) - .8) * 8., row = nz(vec2(seaPast(P) * R0 * .018 + uTime * .02, wall.z * .156 + uTime * .14)) - .5;
  vec2 push = vec2(back.y, -back.x) * 2. * V.y * (dot(g, back) * askew + row * .75); // metres to the side for every metre between here and what we see mirrored
  float into = dot(way, wall.xy), go = wall.z / max(into, .05), town = into > .05 && wall.z < 60. ? seaOn(P + way * go + push * go, R0, .25 + .012 * go) : 0.;
  float behind = 0.; // the town, or a hull, stands between the water here and the moon
  if (town > .01) {
    float y = vW.y + up * go, roofs = 8. + 3.4 * nz(vec2(atan(P.y, P.x) * 5., .37));
    vec3 there = mix(m, mix(c3 * .55, vec3(.33, .19, .20), .42 + .4 * smoothstep(9., 2.6, y)), smoothstep(roofs + .8, roofs - .4, y) * .85), stone = mix(vec3(.055, .060, .080), vec3(.150, .130, .165), smoothstep(.2, 2.5, y));
    m = mix(m, mix(there, stone, smoothstep(2.75, 2.45, y)), town); behind = town * smoothstep(roofs + .8, roofs - .4, y);
  }
  float hidden = 0.; vec3 pale = max(m, c1 * .40); // even in front of the dark stone a little of the sky is in every light stroke
  if (near >= 0) { // The hull in it. A bow leans out, so a boat is longer at the top than in the water, and its mirror picture too (flare: how much longer for every metre up)
    vec4 a = uAfloat[near], b = uAfloatB[near]; float big = length(a.zw); vec2 u = a.zw / big, v = vec2(-u.y, u.x), q = P - a.xy + push * max(nearest, 0.), o = vec2(dot(q, u) / big, dot(q, v) / b.x), dd = vec2(dot(Rf.xz, u) / big, dot(Rf.xz, v) / b.x);
    float flare = big > 1. ? .10 / b.y * Rf.y : 0., A = max(dot(dd, dd) - flare * flare, 1e-5), B = dot(o, dd) - flare, C = dot(o, o) - 1., D = B * B - A * C; if (C <= 0.) { m = pale = uAfloatC[near] * .22; hidden = 1.; } else if (D > 0. && B < 0.) { float t = (-B - sqrt(D)) / A, x = o.x + t * dd.x, y = t * Rf.y, top = b.y * (1. + .55 * x * x), in1 = smoothstep(top + .05, top - .03, y) * .92; vec3 hull = uAfloatC[near] * (y > top * .74 ? .74 : .40); m = mix(m, hull, in1); pale = mix(pale, hull * 1.1, in1); hidden = in1; }
  }
  // painted: a few clear tones, and where one ends the next begins with the edge of a brush
  float tilt = dot(g, normalize(V.xz)) / sqrt(max(.0009, .0106 - lost)) + hand * .9;
  vec3 c = mix(deep, m, clamp(F * 1.15 + .10, 0., 1.));
  c = mix(c, mix(deep * 1.1, pale, clamp(.52 + F, 0., 1.)) * 1.28, smoothstep(.62, .86, tilt) * .88); // it leans away from us: one clear light stroke
  c = mix(c, mix(deep, m, F * .5) * .74, smoothstep(-.62, -.94, tilt) * .80);                       // it leans towards us: we look down into it

  // everything that shines, mirrored: how steep would the water have to be here to throw it into our eye, and how near is it to that
  float el = uMoonAt.y * .0174533; vec3 M = vec3(normalize(uMoonDir) * cos(el), sin(el)).xzy, H = V + M; vec2 need = -H.xz / H.y - g;
  float size = uMoonAt.z * .0087, road = exp(-dot(need, need) / (2. * (size * size * .55 + lost))) * step(0., -dot(V.xz, M.xz)) * (1. - max(hidden, behind)); // half the angle, because a mirror doubles it
  float lit = smoothstep(.30, .46, road * (.80 + .34 * clamp(h, -1., 1.4)) + hand * .20);
  c = mix(c, vec3(.52, .50, .60), smoothstep(.10, .42, road + hand * .2) * .42); c = mix(c, vec3(.98, .91, .74), lit * .94);
  for (int i = 0; i < ${ROADS}; i++) {
    vec4 l = uGlint[i]; if (l.w <= 0.) continue; vec3 to = l.xyz - vW; float d = length(to); H = V + to / d; need = -H.xz / H.y - g;
    float q = dot(need, need); if (q > .4) continue;
    float s = l.w * (1. - hidden) * exp(-q / (2. * (.0008 + lost))) * smoothstep(uGlintC[i].w * 3., uGlintC[i].w * .4, d); s = s * (.84 + .24 * clamp(h, -1., 1.4)) + hand * .22;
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
