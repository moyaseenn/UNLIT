// How a flame is painted: a shader on one flat card that always looks at us. It knows the flame as a few tapering strokes (one long one, the body, and short ones that lick out of it),
// melts them into one shape and paints that shape from the outside in: red, orange, gold, and a core that is nearly white. Every border is brushed along the way the gas runs, none of them is a clean ring.
// The face is part of the fire (docs/research/real/flame.md): the eyes are the dark spot every real flame has round its wick, two holes through which you look into the dark inside,
// so round each of them lie the same painted steps as round the whole flame, only the other way round. No white eyeballs and no black line round a cut-out.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector2, Vector3, Vector4, ZeroFactor, type IUniform } from 'three'
import type { Ink } from '../../render/ink'

/** the body is a chain of this many strokes, and this many licks of three strokes each come out of it or have torn off */
export const SPINE = 9, LICKS = 9, STROKES = SPINE + LICKS * 3

const VERT = /* glsl */ `precision highp float;
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uFoot, uRight, uUp; uniform vec4 uBox; out vec2 vP; out float vDeep;
void main() { vP = mix(uBox.xy, uBox.zw, position.xy * .5 + .5); vec4 v = viewMatrix * vec4(uFoot + uRight * vP.x + uUp * vP.y, 1.); vDeep = -v.z; gl_Position = projectionMatrix * v; }`

const FRAG = (edge: boolean): string => /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec2 vP; in float vDeep; uniform sampler2D tNoise; uniform float uTanY, uResY; uniform vec4 uAB[${STROKES}], uRS[${STROKES}]; uniform int uLicks;
uniform vec4 uBody;  // how high it is at rest (metres), how wide its belly is (half of it), a number of its own, its own clock in steps of a twelfth of a second
uniform vec4 uFlow;  // which way its gas runs (cos, sin), how much of it is blue, how bright
uniform vec4 uHead;  // the middle of its face, how far it is tilted (cos, sin)
uniform vec4 uEyes;  // how far open: left, right. where they look: right, up
uniform vec4 uLids;  // 1 = a closed line instead of a hole, which way that line bends, brow: turned, lifted
uniform vec4 uMouth; // how far open, how much it smiles, how wide, how big the eyes are
uniform vec4 uMore;  // how strong the dark line round it is, how much of it is there, cheeks, how strong the brows are
uniform vec2 uBits;  // the blue cup at its foot, and 1 if it has a face (what tore off has none)
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
float noise(vec2 p) { return texture(tNoise, p).r; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float px;                                                          // one dot of the screen in metres
float cov(float d) { return clamp(.5 - d / px, 0., 1.); }          // inside (less than 0) or outside, with an edge exactly one dot wide

void main() {
  float S = uBody.x, R = uBody.y; px = max(vDeep * 2. * uTanY / uResY, 1e-5); vec2 p = vP;
  // ---- the shape, five times, one inside the other: all of it, gold, pale gold, the core, the hottest spot. Each is thinner and ends lower than the one round it, so each is a flame with tips of its own. Less than 0 is inside
  float dO = 1e3, dM = 1e3, dY = 1e3, dC = 1e3, dH = 1e3, way = 0., near = 1e3, k = .075 * S, no = .03 * S;
  for (int i = 0; i < ${SPINE}; i++) {
    vec2 a = uAB[i].xy, b = uAB[i].zw - a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-9), 0., 1.), l = length(p - a - b * h), r = mix(uRS[i].x, uRS[i].y, h), s = mix(uRS[i].z, uRS[i].w, h);
    if (l - r < near) { near = l - r; way = s; } dO = min(dO, l - r); dM = min(dM, l - r * (.92 - .40 * s) + no * s * s * .6); dY = min(dY, l - r * (.86 - .62 * s) + no * s * s); dC = min(dC, l - r * (.78 - .78 * s) + no * s); dH = min(dH, l - r * (.60 - .95 * s) + no * s * 1.6);
  }
  for (int j = 0; j < uLicks; j++) {
    float o = 1e3, m = 1e3; for (int q = 0; q < 3; q++) { int i = ${SPINE} + j * 3 + q; vec2 a = uAB[i].xy, b = uAB[i].zw - a; float h = clamp(dot(p - a, b) / max(dot(b, b), 1e-9), 0., 1.), l = length(p - a - b * h), r = mix(uRS[i].x, uRS[i].y, h), s = mix(uRS[i].z, uRS[i].w, h);
      if (l - r < near) { near = l - r; way = s; } o = min(o, l - r); m = min(m, l - r * (.80 - .50 * s) + no * .5 * s); }
    dO = smin(dO, o, k); dM = smin(dM, m, k * .8);
  }
  float line = uMore.x * S * .020; if (dO > line + S * .09) discard;

  // ---- the brush: long strokes that run with the gas, and the hairs in them. They wander up with it, twelve drawings a second
  vec2 q = vec2(p.x * uFlow.y - p.y * uFlow.x, p.x * uFlow.x + p.y * uFlow.y) / S; float t = uBody.w, seed = uBody.z; // q: across it, along it
  q.x += (noise(vec2(q.y * .22 + seed, t * .11)) - .5) * .22;                                       // (no stroke is straight)
  float broad = noise(vec2(q.x * 1.35 + seed, q.y * .30 - t * .36)) - .5, hair = noise(vec2(q.x * 3.7 + seed * 1.7, q.y * .34 - t * .30)) - .5, close = clamp(S / px / 70., .25, 1.);
  float tips = smoothstep(.30, 1.0, way), fray = S * (broad * mix(.050, .085, tips) + hair * mix(.022, .045, tips) * close);
  dO += S * (broad * mix(.022, .034, tips) + hair * mix(.004, .020, tips) * close);

  // ---- four colours, from the outside in. Each step is darker and redder than the one inside it. The blue comes up from the foot, where a real flame has it too
  float blue = uFlow.z, high = q.y + broad * .22, cold = smoothstep(blue * 1.5 + .02, blue * 1.5 - .16, high) * step(.001, blue);
  vec3 RED = mix(vec3(.855, .235, .105), vec3(.235, .215, .640), cold), ORANGE = mix(vec3(.985, .500, .130), vec3(.300, .420, .900), cold), GOLD = mix(vec3(1., .765, .260), vec3(.500, .720, 1.), cold), PALE = mix(vec3(1., .930, .690), vec3(.860, .945, 1.), cold);
  float rim = S * mix(.026, .046, tips);
  vec3 c = RED; c = mix(c, RED * vec3(.78, .58, .70), smoothstep(.11, .17, hair) * .8 * close);
  float org = cov(dO + rim + fray * .5); c = mix(c, mix(ORANGE, mix(RED, ORANGE, .42), smoothstep(.13, .19, hair + broad * .4) * close), org);
  float gld = cov(dM + fray * .8) * org; c = mix(c, mix(GOLD, mix(ORANGE, GOLD, .42), smoothstep(.12, .18, -hair + broad * .5) * close * .9), gld);
  float yel = cov(dY + S * .012 + fray * .8) * gld; c = mix(c, mix(GOLD, PALE, .52), yel);
  float pal = cov(dC + S * .010 + fray * .55) * yel; c = mix(c, PALE, pal);
  float hot = cov(dH + fray * .35) * pal; c = mix(c, mix(PALE, vec3(1., .985, .930), .8), hot);
  // the foot: a thin cup of blue, always there, only at its edge
  float low = q.y + broad * .20 + hair * .07; float cup = smoothstep(.052, .040, low) * cov(-(dO + S * .040) + fray * .5) * uBits.x; c = mix(c, vec3(.560, .480, .860), cup * .75); c = mix(c, vec3(.330, .260, .690), cup * cov(-(dO + S * .016) + fray * .4) * .9);
  c *= uFlow.w;

  // ---- the face, in its own little world: 1 is half as wide as the belly
  if (uBits.y > .5) {
  vec2 away = p - uHead.xy, f = vec2(away.x * uHead.z + away.y * uHead.w, -away.x * uHead.w + away.y * uHead.z) / R; float dot1 = px / R, big = uMouth.w; vec2 look = uEyes.zw;
  float hole = 1e3, halo = 1e3, inside = 0., spark = 0., brow = 1e3, wob = (noise(f * .11 + seed + t * .13) - .5) * .10;
  vec3 DARK = mix(vec3(.170, .045, .070), vec3(.060, .055, .200), cold), GLOW = mix(vec3(.780, .200, .080), vec3(.260, .330, .860), cold);
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1. : 1., turned = look.x * side, narrow = 1. - .20 * max(turned, 0.), open = i == 0 ? uEyes.x : uEyes.y; vec2 m = vec2(side * .37 * (1. - .10 * abs(look.x)) + look.x * .140, .085 + look.y * .090), e = f - m;
    float rx = .172 * narrow * big, ry = .272 * big; e.x += e.y * side * .05;
    // the hole. Its lower lid comes up a little when it closes, the upper one does most of it
    float hy = ry * max(open, .02), ey = e.y + ry * (1. - open) * .30, r = length(vec2(e.x / rx, ey / hy)); float dEye = (r - 1.) * min(rx, hy) / max(r * .5 + .5, .6) + wob * .25;
    // closed: a line that bends up (it's glad) or down (it sleeps)
    float bend = uLids.y, ly = e.y - bend * (.10 - .62 * e.x * e.x / (rx * rx) * .17), dLine = max(abs(ly) - .050 * (1. - .32 * e.x * e.x / (rx * rx)), abs(e.x) - rx * 1.22);
    float d = mix(dEye, dLine, uLids.x); if (uLids.x < .5 && open < .10) d = max(abs(ey) - .040, abs(e.x) - rx); hole = min(hole, d); halo = min(halo, (length(vec2(e.x / (rx + .036), ey / (hy + .036 * smoothstep(.0, .5, open)))) - 1.) * min(rx, hy));
    float up = clamp((ey / hy) * .5 + .5, 0., 1.); if (d < dot1) inside = 1. - up;
    // the ember in it: this is what looks at you, and it lies on the side of what it looks at
    vec2 at = e - vec2(rx * (.24 + look.x * .20), ry * (.34 + look.y * .16)); spark = max(spark, clamp(.5 - (length(at / vec2(1., 1.15)) - .066 * big) / dot1, 0., 1.) * step(.45, open) * (1. - uLids.x)); at = e + vec2(rx * .34, ry * .42); spark = max(spark, clamp(.5 - (length(at) - .030 * big) / dot1, 0., 1.) * step(.7, open) * (1. - uLids.x) * .8 * close);
    vec2 b = f - m - vec2(side * .01, .335 * big + uLids.w * .16); float an = uLids.z * side; b = vec2(b.x * cos(an) + b.y * sin(an), -b.x * sin(an) + b.y * cos(an)); b.y += b.x * b.x * .55; brow = min(brow, max(abs(b.y) - .046 * (1. - .55 * smoothstep(-.02, .17, b.x * side)), abs(b.x) - .165));
  }
  float ring = cov((halo - wob * .3) * R) * (1. - uLids.x); c = mix(c, mix(ORANGE, GOLD, .45), ring * .9);        // round the hole the core is cooler
  c = mix(c, mix(ORANGE, RED, .8), cov((brow + wob * .15) * R) * uMore.w);
  for (int i = 0; i < 2; i++) { vec2 e = f - vec2((i == 0 ? -.57 : .57) + look.x * .12, -.235 + look.y * .06); c = mix(c, mix(ORANGE, GOLD, .25), clamp(1. - (length(e / vec2(.150, .085)) + broad * 1.2 + hair * .6 - .62) / .30, 0., 1.) * uMore.z); }
  float eye = cov(hole * R); vec3 deep = mix(DARK, GLOW, smoothstep(.55, 1.0, inside)); c = mix(c, deep, eye); c = mix(c, vec3(1., .955, .800), spark * eye);
  // the mouth: a line with a bend, and when it opens the lower half drops
  { float w = .175 * uMouth.z, open = uMouth.x, my = -.330 + look.y * .07; vec2 e = f - vec2(look.x * .16, my); float u = clamp(e.x / w, -1.3, 1.3), arc = uMouth.y * .105 * (u * u - .45), thick = .036;
    float top = mix(arc, uMouth.y * .03 * (u * u - .45), min(open * 1.6, 1.)), low = arc - open * .235 * sqrt(max(1. - u * u, 0.)), d = max(max(e.y - top - thick, low - thick - e.y), (abs(e.x) - w) * .9);
    float m = cov((d + wob * .06) * R); c = mix(c, mix(ORANGE, GOLD, .3), cov((d - .040) * R) * .6 * step(.12, open)); c = mix(c, mix(DARK, GLOW, smoothstep(.25, .0, (e.y - low) / max(open * .235, .02)) * step(.2, open) * .8), m); }
  }

  // ---- the dark line: a brush that starts sure under its belly, on the side away from where the gas runs, and lifts off long before the tips
  vec2 g = vec2(dFdx(dO), dFdy(dO)); g /= max(length(g), 1e-6); float lean = smoothstep(-.45, .75, dot(g, normalize(vec2(-.55, -.83)))), wide = line * (.25 + .95 * lean) * (1. - smoothstep(.35, .80, way)) * (.72 + .9 * (broad + .5) * .6), A = cov(dO - wide);
  vec3 dark = mix(vec3(.285, .062, .050), vec3(.060, .060, .190), cold); c = mix(dark, c, cov(dO)); A *= uMore.y;
${edge ? '  if (A >= .5 || A < .01) discard; o0 = vec4(c * A, A); o1 = vec4(0.);' : '  if (A < .5) discard; o0 = vec4(c, 0.); o1 = vec4(.5, .5, 199. / 255., 112. / 255.);'} // (it is its own light: the pen draws no line round it, and none of the lines behind it shine through)
}`

export type Uniforms = Record<string, IUniform>

/** The card a flame is painted on. Two meshes with the same picture: the solid one, and its soft edge, one dot wide. */
export function card(ink: Ink): { solid: Mesh; edge: Mesh; u: Uniforms; dispose(): void } {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  const four = (n: number): Vector4[] => Array.from({ length: n }, () => new Vector4()), own: Uniforms = {
    uFoot: { value: new Vector3() }, uRight: { value: new Vector3(1, 0, 0) }, uUp: { value: new Vector3(0, 1, 0) }, uBox: { value: new Vector4(-1, -1, 1, 1) }, uAB: { value: four(STROKES) }, uRS: { value: four(STROKES) }, uLicks: { value: 0 },
    uBody: { value: new Vector4(1, 0.3, 0, 0) }, uFlow: { value: new Vector4(0, 1, 0, 1) }, uHead: { value: new Vector4(0, 0, 1, 0) }, uEyes: { value: new Vector4(1, 1, 0, 0) }, uLids: { value: new Vector4() }, uMouth: { value: new Vector4(0, 1, 1, 1) }, uMore: { value: new Vector4(1, 1, 0.5, 0) }, uBits: { value: new Vector2(1, 1) },
  }, u: Uniforms = { tNoise: ink.shared.tNoise!, uTanY: ink.shared.uTanY!, uResY: ink.shared.uResY!, ...own }
  const make = (edge: boolean): Mesh => {
    const m = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG(edge), side: DoubleSide, uniforms: u, ...(edge ? { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor } : {}) }))
    m.frustumCulled = false; m.userData.noShadow = true; m.renderOrder = edge ? 6 : 0; return m
  }
  const solid = make(false), edge = make(true)
  return { solid, edge, u, dispose: () => { g.dispose(); for (const m of [solid, edge]) (m.material as RawShaderMaterial).dispose() } }
}
