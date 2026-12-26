// How a flame is painted: a shader on one flat card that always looks at us. It knows the flame as tapering strokes: one long chain, the body, flames that lick out of it, small ones in front of its belly, and two it uses as arms.
// It melts them into one shape and paints that shape from the outside in: red, orange, gold, and light layers that end in tongues of their own. Every border is brushed along the way the gas runs, none of them is a clean ring.
// The face lies in the fire (docs/research/real/flame.md): round each eye the fire is cooler, as in a hollow, the brows are two tongues of it, and another one burns in the mouth. The eyes are drawn like those of our girl,
// white with a big dark middle and one thick stroke over them, so from far away one still sees where it looks. (Two dark holes in a white flame looked like a skull when it was small.)
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3, Vector4, ZeroFactor, type IUniform } from 'three'
import type { Ink } from '../../render/ink'

/** The body is a chain of this many strokes. Its top is one of four more while it gets a neck and tears off, and flies on as that, up to three of them at once. This many licks of three strokes each come out of it or stay behind it in flight, a few more burn in front of its belly, and an arm has five */
export const SPINE = 9, CAP = 4, CAPS = 3, LICKS_AT = SPINE + CAP * CAPS, LICKS = 13, FRONTS = 3, ARM = 5, FRONT_AT = LICKS_AT + LICKS * 3, ARMS_AT = FRONT_AT + FRONTS * 3, STROKES = ARMS_AT + ARM * 2

const VERT = /* glsl */ `precision highp float;
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uFoot, uRight, uUp, uAxis; uniform vec4 uBox; uniform float uNear; out vec2 vP; out float vDeep;
void main() { vP = mix(uBox.xy, uBox.zw, position.xy * .5 + .5); vec4 v = viewMatrix * vec4(uFoot + uRight * vP.x + uUp * vP.y, 1.); vDeep = -v.z; gl_Position = projectionMatrix * v;
  vec4 n = projectionMatrix * vec4(v.xy, min(v.z + uNear + dot(vP, uAxis.xy) * uAxis.z, -.2), 1.); gl_Position.z = n.z / n.w * gl_Position.w; } // uNear: so many metres nearer to us than it is, only for what covers what: in the lantern it shines through the glass in front of it, also when that is tilted (uAxis: which way its rod points on this card, and how much nearer it gets with every metre up)`

const FRAG = (edge: boolean): string => /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec2 vP; in float vDeep; uniform vec3 uAxis; uniform vec4 uRoom, uHole; // in the glass of a lantern: where the iron foot ends and the iron roof begins, how wide the glass is there and in the middle (half of it). 0 = no glass. uHole: where the wick is on this card. z: 0 = the lantern is closed. Else it is on its way through the chimney: over the height w it is out, and what is further beside the lantern than z isn't behind it
uniform sampler2D tNoise; uniform float uTanY, uResY; uniform vec4 uAB[${STROKES}], uRS[${STROKES}]; uniform int uBones, uLicks;
uniform vec4 uBody;  // how high it is at rest (metres), how wide its belly is (half of it), a number of its own, its own clock in steps of a twelfth of a second
uniform vec4 uFlow;  // which way its gas runs (cos, sin), how much of it is blue, how bright
uniform vec4 uHead;  // the middle of its face, how far it is tilted (cos, sin)
uniform vec4 uEyes;  // how far open: left, right. where they look: right, up
uniform vec4 uLids;  // 1 = a closed line instead of an open eye, which way that line bends, brow: turned, lifted
uniform vec4 uMouth; // how far open, how much it smiles, how wide, how big the eyes are
uniform vec4 uMore;  // how strong the dark line round it is, how high it is right now (1 = at rest), cheeks, how much its face is stretched
uniform vec4 uBits;  // the blue cup at its foot, 1 if it is somebody: a face, arms and flames in front of its belly (an ember has none of that), how big the dark middle of its eyes is, how many barbs have run up its edge
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float noise(vec2 p) { return texture(tNoise, p).r; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float px;                                                          // one dot of the screen in metres
float cov(float d) { return clamp(.5 - d / px, 0., 1.); }          // inside (less than 0) or outside, with an edge exactly one dot wide
/** One tapering stroke. x: how far to its edge, y: how far along its flame that is, z: how thick it is there */
vec3 stroke(int i, vec2 p) { vec2 a = uAB[i].xy, b = uAB[i].zw - a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-9), 0., 1.), r = mix(uRS[i].x, uRS[i].y, h); return vec3(length(p - a - b * h) - r, mix(uRS[i].z, uRS[i].w, h), r); }
/** the same for a face: from a to b, so and so thick */
float line(vec2 p, vec2 a, vec2 b, float ra, float rb) { b -= a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-9), 0., 1.); return length(p - a - b * h) - mix(ra, rb, h); }
/** the upper border of a layer of fire: sharp tips next to each other with round valleys between them, each of another height, and all of them always on their way */
float tips(float x, float wide, float t, float n) { float u = x / wide + n * 7.3 + .35 * sin(t * 1.9 + n), i = floor(u), w = abs(fract(u) - .5) * 2., one = noise(vec2(i * .137 + n, t * .16)); return pow(1. - w, 1.5) * (.35 + 1.1 * one); }

void main() {
  float S = uBody.x, R = uBody.y, tall = uMore.y; px = max(vDeep * 2. * uTanY / uResY, 1e-5); vec2 p = vP; float close = clamp(S / px / 80., .2, 1.);
  // nothing of it goes through iron or glass
  if (uRoom.w > 0.) { vec2 q = p - uHole.xy; float h = dot(q, uAxis.xy), s = abs(q.x * uAxis.y - q.y * uAxis.x); bool glass = h > uRoom.x && h < uRoom.y && s < mix(uRoom.z, uRoom.w, sin(3.14159 * clamp(h / uRoom.y, 0., 1.))); if (!glass && (uHole.z == 0. || (h < uHole.w && s < uHole.z))) discard; }
  // ---- the shape, and three more inside it, each of them thinner than the one round it. Less than 0 is inside. A tongue only melts into the body where it comes out of it, so there is night between the tongues
  float dO = 1e3, dM = 1e3, dY = 1e3, dC = 1e3, way = 0., near = 1e3, no = .03 * S, hand = 0.;
  for (int i = 0; i < uBones; i++) { vec3 l = stroke(i, p); float r = l.z, s = l.y, d = l.x + r; if (l.x < near) { near = l.x; way = s; vec2 a = uAB[i].zw - uAB[i].xy, b = p - uAB[i].xy; hand = a.x * b.y - a.y * b.x; } dO = min(dO, l.x); dM = min(dM, d - r * (.90 - .42 * s) + no * s * s * .6); dY = min(dY, d - r * (.80 - .50 * s) + no * s * s); dC = min(dC, d - r * (.60 - .55 * s) + no * s); }
  // its flanks are never smooth: small barbs run up along them with the gas, faster and further apart the higher they get, each one comes out slowly and is gone at once, as on every flame
  if (uBits.y > .5) { float u = 5.2 * sqrt(max(way, 0.)) - uBits.w + step(0., hand) * .5 + uBody.z * 3., n = floor(u), f = u - n, one = noise(vec2(n * .173 + uBody.z, step(0., hand) * .4 + .3)); float barb = f * smoothstep(1., .62, f) * smoothstep(.30, .62, one) * smoothstep(.04, .16, way) * max(smoothstep(.92, .55, way), smoothstep(1.0, 1.1, way)); dO -= S * .060 * barb; dM -= S * .034 * barb; }
  for (int j = 0; j < uLicks; j++) {
    float o = 1e3, m = 1e3, y = 1e3, s0 = 0.; for (int q = 0; q < 3; q++) { vec3 l = stroke(${LICKS_AT} + j * 3 + q, p); float d = l.x + l.z; if (l.x < near) { near = l.x; way = l.y; } if (l.x < o) s0 = l.y; o = min(o, l.x); m = min(m, d - l.z * (.74 - .42 * l.y)); y = min(y, d - l.z * (.44 - .40 * l.y)); }
    float k = S * mix(.085, .018, smoothstep(.40, .72, s0)); dO = smin(dO, o, k); dM = smin(dM, m, k * .8); dY = smin(dY, y, k * .6);
  }
  // its arms are two of its flames that it has learned to use: they grow out of it like any other. Only the lower half of one is painted once more over the body, where a hand lies in front of it
  float dFree = dO, dArm = 1e3, rArm = 1.; if (uBits.y > .5) for (int k = 0; k < 2; k++) {
    float o = 1e3, m = 1e3, y = 1e3; for (int q = 0; q < ${ARM}; q++) { vec3 l = stroke(${ARMS_AT} + k * ${ARM} + q, p); float d = l.x + l.z; if (l.x < near) { near = l.x; way = .30 + .55 * l.y; } o = min(o, l.x); m = min(m, d - l.z * .62); y = min(y, d - l.z * .20); if (q > 0 && l.x < dArm) { dArm = l.x; rArm = l.z; } }
    dO = smin(dO, o, S * .05); dM = smin(dM, m, S * .05); dY = smin(dY, y, S * .035);
  }
  float dBody = dO, old = smoothstep(1.06, 1.9, way); // old: how long ago this piece tore off (it goes on counting where its top ends, see Piece in flame.ts)
  float ink = uMore.x * S * .017; if (dO > ink + S * .09) discard;

  // ---- the brush: long strokes that run with the gas, and the hairs in them. They wander up with it, twelve drawings a second
  vec2 q = vec2(p.x * uFlow.y - p.y * uFlow.x, p.x * uFlow.x + p.y * uFlow.y) / S; float t = uBody.w, seed = uBody.z; // q: across it, along it
  q.x += (noise(vec2(q.y * .22 + seed, t * .11)) - .5) * .16;                                       // (no stroke is straight)
  float broad = noise(vec2(q.x * 1.35 + seed, q.y * .30 - t * .70)) - .5, hair = noise(vec2(q.x * 3.7 + seed * 1.7, q.y * .34 - t * .74)) - .5;
  float thin = smoothstep(.30, 1.0, way), fray = S * (broad * mix(.045, .075, thin) + hair * mix(.020, .042, thin) * close), ragged = S * (broad * mix(.018, .030, thin) + hair * mix(.004, .018, thin) * close); dBody += ragged; dArm += ragged * .5;
  dBody += S * old * (.010 + .16 * max(0., hair * .7 + broad + .04)); // what tore off falls to shreds, along the way it goes

  // ---- five colours, from the outside in, each darker and redder than the one inside it. The blue comes up from the foot, where a real flame has it too
  float blue = uFlow.z, cold = max(smoothstep(blue * 1.5 + .02, blue * 1.5 - .16, q.y + broad * .22) * step(.001, blue), smoothstep(.5, .8, blue) * step(1., way));
  vec3 RED = mix(vec3(.800, .195, .085), vec3(.200, .190, .600), cold), ORANGE = mix(vec3(.970, .440, .105), vec3(.270, .390, .870), cold), GOLD = mix(vec3(1., .680, .180), vec3(.420, .640, .980), cold), LIGHT = mix(vec3(1., .845, .400), vec3(.670, .850, 1.), cold), PALE = mix(vec3(1., .955, .730), vec3(.900, .970, 1.), cold), DEEP = RED * vec3(.74, .52, .70), DARK = mix(vec3(.180, .045, .070), vec3(.060, .055, .200), cold);
  vec3 c = mix(RED, DEEP, smoothstep(.09, .15, hair) * .8 * close);
  float org = cov(dBody + S * mix(.020, .036, thin) + fray * .5); c = mix(c, mix(ORANGE, RED, smoothstep(.13, .19, hair + broad * .4) * .55 * close), org);
  float gld = cov(dM + fray * .8) * org; c = mix(c, mix(GOLD, ORANGE, smoothstep(.11, .17, -hair + broad * .5) * close * .62), gld);
  // the light layers end in tongues of their own, higher and lower ones, so inside it burns as well and isn't rings in an egg
  float yel = cov(max(dY + S * .008 + fray * .7, (q.y - tall * (.44 + .34 * tips(q.x, .115, t, seed))) * S * .55)) * gld; c = mix(c, mix(LIGHT, GOLD, smoothstep(.12, .20, hair - broad * .3) * .55 * close), yel);
  float pal = cov(max(dC + fray * .5, (q.y - tall * (.17 + .26 * tips(q.x + .3, .098, t * .6, seed + .4))) * S * .5)) * yel; c = mix(c, PALE, pal * .92);
  c = mix(c, DEEP * .82, old * .85);                                                                 // and gets dark, like anything that glows and cools
  // the foot: a thin cup of blue at its edge, where the gas has only just caught fire
  float cup = smoothstep(.045, .025, q.y + broad * .30 + hair * .16) * uBits.x; c = mix(c, mix(vec3(.520, .420, .860), vec3(.310, .235, .690), cov(-(dBody + S * .020) + fray * .4)), cup * cov(-(dBody + S * .046) + fray * .6) * .92);

  if (uBits.y > .5) {
  // ---- small flames that lick up in front of its belly: they grow out of it, so at their root they have no border
  for (int j = 0; j < ${FRONTS}; j++) { float d = 1e3, s = 0., r = 1.; for (int k = 0; k < 3; k++) { vec3 l = stroke(${FRONT_AT} + j * 3 + k, p); if (l.x < d) { d = l.x; s = l.y; r = l.z; } }
    d += ragged * .8; float grown = smoothstep(.08, .55, s), a = cov(d) * grown; vec3 f = mix(mix(ORANGE, RED, .22), ORANGE, cov(d + S * .009 + fray * .2)); f = mix(f, GOLD, cov(d + r * .46 + fray * .4)); f = mix(f, LIGHT, cov(d + r * .80 + fray * .3)); c = mix(c, f, a); }

  // ---- the face, in its own little world: 1 is half as wide as the belly. Small, it gets a little bigger, as anybody would draw it
  vec2 away = p - uHead.xy; float small = 1. + .20 * smoothstep(110., 50., S / px); vec2 f = vec2(away.x * uHead.z + away.y * uHead.w, (-away.x * uHead.w + away.y * uHead.z) / uMore.w) / (R * small); float dot1 = px / (R * small), big = uMouth.w, K = R * small; vec2 look = uEyes.zw;
  float wob = (noise(f * .11 + seed + t * .13) - .5) * .08, least = .42 * dot1; vec3 GLOW = mix(vec3(.860, .270, .080), vec3(.260, .330, .860), cold);
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1. : 1., narrow = 1. - .30 * max(look.x * side, 0.), open = i == 0 ? uEyes.x : uEyes.y; vec2 m = vec2(side * .375 * (1. - .12 * abs(look.x)) + look.x * .20, .10 + look.y * .10), e = f - m; e.x += e.y * side * .06; e.y += wob * .3;
    float rx = .205 * narrow * big, ry = (e.y > 0. ? .305 : .245) * big, oval = (length(vec2(e.x / rx, e.y / ry)) - 1.) * min(rx, ry), u = e.x / rx;
    // the fire is cooler round an eye, most of all over it: it lies in a hollow
    float hollow = clamp(1. - (length((e - vec2(side * .02, .05)) / vec2(rx + .11, ry + .12)) + broad * .5 - .62) / .42, 0., 1.); c = mix(c, mix(GOLD, ORANGE, .42), hollow * .72 * (1. - uLids.x * .55));
    // the lid comes down from above, the lower one a little up
    float lid = mix(-.20 * big, ry * 1.02, clamp(open, 0., 1.)) - u * u * .05, low = -.245 * big * (1. - .35 * (1. - open)), d = max(max(oval, e.y - lid), low - e.y);
    float white = cov(d * K) * (1. - uLids.x) * smoothstep(.04, .14, open); c = mix(c, vec3(1., .990, .950), white); c = mix(c, mix(LIGHT, GOLD, .5), white * smoothstep(-.10, .02, e.y - lid + .04) * .75);
    vec2 at = e - vec2(look.x * .085 - side * .012, look.y * .085 - .005), pr = vec2(.142 * narrow, .186) * big * uBits.z; float pupil = (length(at / pr) - 1.) * min(pr.x, pr.y); c = mix(c, mix(DARK, GLOW, smoothstep(.15, -.95, at.y / pr.y) * .85), cov(pupil * K) * white);
    c = mix(c, vec3(1., .985, .930), max(cov((length(at - vec2(.045, .070) * big) - .046 * big) * K), cov((length(at + vec2(.052, .072) * big) - .020 * big) * K) * .8 * close) * white);
    // one brush stroke over the eye, thick in the middle, and under it hardly a line
    float thick = max(mix(.014, .052 * (1. - .45 * u * u), smoothstep(-.25, .45, e.y / ry + (1. - open) * .8)), least); float above = smoothstep(-.35, .15, e.y / ry + (1. - open)); c = mix(c, mix(RED, DARK, above), cov((abs(d) - thick) * K) * (1. - uLids.x) * smoothstep(.04, .14, open) * mix(.75, 1., above));
    float bend = uLids.y, ly = e.y - bend * (.10 - .13 * u * u), arc = max(abs(ly) - max(.050 * (1. - .30 * u * u), least), abs(e.x) - rx * 1.18); c = mix(c, DARK, cov(arc * K) * max(uLids.x, smoothstep(.14, .04, open)));
    // the brow is a small tongue of fire as well: thick at the nose, sharp outside, and its end licks up
    vec2 b = vec2(m.x + side * .01, m.y + .305 * big + .105 + uLids.w * .13); float turn = uLids.z; vec2 b0 = b + vec2(-side * .150, -turn * .16 - .020), b1 = b + vec2(side * .025, .040 + turn * .010), b2 = b + vec2(side * .215, .005 + turn * .13); float brow = min(line(f, b0, b1, .024, .038), line(f, b1, b2, .038, .004)) + wob * .15; c = mix(c, mix(DEEP, DARK, .25), cov((brow - least * .4) * K));
    // two short strokes on each cheek when it's happy
    for (int k = 0; k < 2; k++) { vec2 a = vec2(side * (.50 + float(k) * .115) + look.x * .17, -.235 + look.y * .06); c = mix(c, mix(ORANGE, RED, .45), cov((line(f, a + vec2(-.022, -.048), a + vec2(.022, .048), .020, .013) - least * .3) * K) * uMore.z); }
  }
  // the mouth: a line with a bend, and when it opens the lower half drops. Inside burns a small tongue
  { float w = .205 * uMouth.z, open = uMouth.x, my = -.335 + look.y * .07; vec2 e = f - vec2(look.x * .22, my); float u = clamp(e.x / w, -1.3, 1.3), arc = uMouth.y * .125 * (u * u - .45), thick = max(.038 * (1. - .35 * u * u), least);
    float top = mix(arc, uMouth.y * .045 * (u * u - .45), min(open * 1.6, 1.)), low = arc - open * .290 * sqrt(max(1. - u * u, 0.)), d = max(max(e.y - top - thick, low - thick - e.y), (abs(e.x) - w) * .9);
    float m = cov((d + wob * .06) * K); c = mix(c, DARK, m); float tongue = (length((e - vec2(0., low + open * .02)) / vec2(w * .62, max(open * .150, .001))) - 1.) * open * .150; c = mix(c, mix(RED, ORANGE, .55), cov(tongue * K) * m * step(.12, open)); }

  // ---- a hand in front of it: with a border of its own, but only well inside the body, so nobody sees where the arm begins
  { float a = cov(dArm) * smoothstep(-.035, -.060, dFree / S); vec3 f = mix(RED, ORANGE, cov(dArm + S * .008)); f = mix(f, GOLD, cov(dArm + S * .016 + fray * .3)); f = mix(f, LIGHT, cov(dArm + rArm * .55 + fray * .25)); c = mix(c, DEEP, cov(dArm - S * .009) * smoothstep(-.035, -.060, dFree / S) * .85); c = mix(c, f, a); }
  }
  c *= uFlow.w;

  // ---- the dark line: a brush that starts sure under its belly, on the side away from where the gas runs, and lifts off long before the tips
  dO = dBody; vec2 g = vec2(dFdx(dO), dFdy(dO)); g /= max(length(g), 1e-6); float lean = smoothstep(-.45, .75, dot(g, normalize(vec2(-.55, -.83)))), wide = ink * (.35 + .95 * lean) * (1. - smoothstep(.45, .95, way)) * (.72 + .9 * (broad + .5) * .6), A = cov(dO - wide);
  vec3 dark = mix(vec3(.250, .050, .045), vec3(.060, .060, .190), cold); c = mix(dark, c, cov(dO));
${edge ? '  if (!(A < .5 && A >= .01)) discard; o0 = vec4(c * A, A); o1 = vec4(0.);' : '  if (!(A >= .5)) discard; o0 = vec4(c, 0.); o1 = vec4(.5, .5, 199. / 255., 112. / 255.);'} // (it is its own light: the pen draws no line round it, and none of the lines behind it shine through)
}`

export type Uniforms = Record<string, IUniform>

/** The card a flame is painted on. Two meshes with the same picture: the solid one, and its soft edge, one dot wide. */
export function card(ink: Ink): { solid: Mesh; edge: Mesh; u: Uniforms; dispose(): void } {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  const four = (n: number): Vector4[] => Array.from({ length: n }, () => new Vector4()), own: Uniforms = {
    uNear: { value: 0 }, uAxis: { value: new Vector3(0, 1, 0) }, uRoom: { value: new Vector4() }, uHole: { value: new Vector4() }, uFoot: { value: new Vector3() }, uRight: { value: new Vector3(1, 0, 0) }, uUp: { value: new Vector3(0, 1, 0) }, uBox: { value: new Vector4(-1, -1, 1, 1) }, uAB: { value: four(STROKES) }, uRS: { value: four(STROKES) }, uBones: { value: SPINE }, uLicks: { value: 0 },
    uBody: { value: new Vector4(1, 0.3, 0, 0) }, uFlow: { value: new Vector4(0, 1, 0, 1) }, uHead: { value: new Vector4(0, 0, 1, 0) }, uEyes: { value: new Vector4(1, 1, 0, 0) }, uLids: { value: new Vector4() }, uMouth: { value: new Vector4(0, 1, 1, 1) }, uMore: { value: new Vector4(1, 1, 0, 1) }, uBits: { value: new Vector4(1, 1, 1, 0) },
  }, u: Uniforms = { tNoise: ink.shared.tNoise!, uTanY: ink.shared.uTanY!, uResY: ink.shared.uResY!, ...own }
  const make = (edge: boolean): Mesh => {
    const m = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG(edge), side: DoubleSide, forceSinglePass: true, uniforms: u, ...(edge ? { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor } : {}) }))
    m.frustumCulled = false; m.userData.noShadow = true; m.renderOrder = edge ? 6 : 0; return m
  }
  const solid = make(false), edge = make(true)
  return { solid, edge, u, dispose: () => { g.dispose(); for (const m of [solid, edge]) (m.material as RawShaderMaterial).dispose() } }
}
