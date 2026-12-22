// A living body in the painted world: our two, the people, a gull, a cat. Its skin hangs on bones, its paint comes from its own sheet or from the shared strips,
// the town's lamps light it, and black shapes that turn away from the lamp lie on top (docs/research/characters-ink.md). It writes the same two pictures as a house, so the same pen draws its outline.
// One body has ONE light: the lamps around it are added up once per picture, on the processor. So no lamp's border ever runs across a belly, and every step of light is one calm sweep.
import { BufferAttribute, BufferGeometry, CustomBlending, DataTexture, DoubleSide, FloatType, GLSL3, Matrix4, Mesh, NearestFilter, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, RGBAFormat, Vector2, Vector3, Vector4, ZeroFactor, type IUniform, type PerspectiveCamera, type Texture } from 'three'
import type { Ink } from '../ink'
import { CARRIED, FINISH, HEAD, HELP, SHADE } from './light'

/** What every corner of its mesh says:
      position, normal   in the resting body, in metres
      aPaper             its place on the body's own sheet (0..1), or with strips: metres along and across the strip
      aHang              bone, thing, weight of its line (0 none .. 7 fat, see ink.ts WEIGHT), how round it is here (radius in metres).
                         Two things meet in a line. A thing with a half (2.5) grows out of its neighbour, like an arm out of a shoulder: there is a line only where one of them hangs in front of the other
      aInk               which way its black is drawn (BLACK below)
    and if it needs them:
      aBones, aHold      up to four bones and how hard each of them pulls (look.soft)
      aPlain             the normal of the round shape under its folds. Black and light follow that one and only take real folds from the other
      aOpen              the middle of all directions light can reach it from, and how far off that middle a lamp may stand (as a cosine)
      aPaint             colour (paint() in colours.ts) and strip (PAINT in names.ts, PLAIN = none), when there is no sheet */
const VERT = /* glsl */ `${HEAD}
in vec3 position, normal, aPlain; in vec2 aPaper, aPaint; in vec4 aHang, aBones, aHold, aOpen; in float aInk;
uniform mat4 viewMatrix, projectionMatrix; uniform highp sampler2D tBody; uniform vec3 uStand;
out vec3 vW, vN, vPlain, vRest, vLamp, vKey; out vec4 vOpen; out vec2 vPaper; out float vDeep, vLine, vRound; flat out float vThing, vWay, vShade; flat out vec2 vPaint;
${SHADE}
void main() {
  // tBody: five dots for each bone, three rows of its matrix, the way to the lamp, the way to the lamp of the black
  vec4 m[5]; for (int r = 0; r < 5; r++) m[r] = vec4(0.);
  #ifdef SOFT
    float all = 1e-6; for (int i = 0; i < 4; i++) if (aHold[i] > .004) { int b = int(aBones[i] + .5) * 5; all += aHold[i]; for (int r = 0; r < 5; r++) m[r] += texelFetch(tBody, ivec2(b + r, 0), 0) * aHold[i]; }
    for (int r = 0; r < 5; r++) m[r] /= all; // only what really pulls counts, or the point would drift off towards the middle of the world
  #else
    int b = int(aHang.x + .5) * 5; for (int r = 0; r < 5; r++) m[r] = texelFetch(tBody, ivec2(b + r, 0), 0);
  #endif
  vec4 p = vec4(position, 1.); vW = vec3(dot(m[0], p), dot(m[1], p), dot(m[2], p)); vRest = position;
  vec3 plain = dot(aPlain, aPlain) > .1 ? aPlain : normal, open = dot(aOpen.xyz, aOpen.xyz) > .1 ? aOpen.xyz : plain; // (what a mesh leaves out reads as 0, 0, 0, 1)
  vN = vec3(dot(m[0].xyz, normal), dot(m[1].xyz, normal), dot(m[2].xyz, normal)); vPlain = vec3(dot(m[0].xyz, plain), dot(m[1].xyz, plain), dot(m[2].xyz, plain));
  vOpen = vec4(dot(m[0].xyz, open), dot(m[1].xyz, open), dot(m[2].xyz, open), dot(aOpen.xyz, aOpen.xyz) > .1 ? aOpen.w : 0.); vLamp = m[3].xyz; vKey = m[4].xyz;
  vPaper = aPaper; vPaint = aPaint; vThing = aHang.y; vLine = aHang.z; vRound = max(aHang.w, .012); vWay = aInk; vShade = shade(uStand);
  vec4 v = viewMatrix * vec4(vW, 1.); vDeep = -v.z; gl_Position = projectionMatrix * v;
}`

/** What the black may know about a place on the skin. N: the plain shape's normal with its real folds. key: the way to the lamp of the black. toUs: the way to us, level.
    reach: how far the lamp of the black can still sink before no light gets here (less than 0: none does). shut: 1 in a closed crease. rest: its place in the resting body. R: how round it is here, in metres. dots: how many of the screen a metre has. less: how much less black it wants. seed: the number of its thing */
const SKIN = 'struct Skin { vec3 N, key, toUs, rest; vec2 paper; float reach, shut, R, dots, less, seed; int way; };\n'
/** How the black is drawn if a body doesn't bring its own code. Any measure will do, only the place where it turns 0 counts: more than 0 is black. The angles are people C's (characters-ink.md, step 5).
    aInk 0: one calm sweep, and in one place the brush lifts off in seven strokes of which no two are alike (round bodies). 1: calm (heads, hats). 2: calm and a little less (wings, small things). 3: a limb, its border swings in one long S. 4: cloth, a longer S and its real folds. 8: it shines by itself (the glass of a lantern). 9: never black (hands). 10: a face: never black, and no hard border of light runs across it */
export const BLACK = /* glsl */ `
float stroke(float along, float s, float at, float wide, float far) { float k = 1. - s / far; return k <= 0. ? k * .1 : wide * pow(k, .75) - abs(along - at - .10 * s * s / far); }
float blackAt(Skin k) {
  if (k.way > 7) return -1.;
  vec3 F = normalize(k.toUs - k.key * dot(k.toUs, k.key)); float rho = acos(clamp(-dot(k.N, k.key), -1., 1.)), phi = atan(dot(k.N, cross(k.key, F)), dot(k.N, F)), y = k.rest.y + k.seed * .13; // rho: how far from the darkest point, phi: round it, 0 is the side that faces us
  float skin = (-k.reach - .22 - k.less) * 1.2; // what the skin itself knows: here no light can get to
  float edge = k.way == 1 ? 1.12 : k.way == 2 ? 1.08 : k.way == 3 ? 1.32 + .34 * sin(y * 17.) : k.way == 4 ? 1.32 + .34 * sin(y * 7.5 - 2.05) + .08 * sin(y * 19.) : 1.24 + .05 * sin(phi * 2. + .7), d = edge - k.less - rho;
  if (k.way == 0) { float s = .10 - d, a = phi * sin(max(rho, .3)); if (s > 0.) { d = max(d, stroke(a, s, -.62, .040, .20)); d = max(d, stroke(a, s, -.44, .095, .52)); d = max(d, stroke(a, s, -.27, .034, .27)); d = max(d, stroke(a, s, -.05, .115, .80)); d = max(d, stroke(a, s, .15, .046, .37)); d = max(d, stroke(a, s, .33, .075, .58)); d = max(d, stroke(a, s, .52, .030, .22)); } }
  return mix(d, max(skin, d - 1.), k.shut);
}
`
const FRAG = (black: string) => /* glsl */ `${HEAD}
in vec3 vW, vN, vPlain, vRest, vLamp, vKey; in vec4 vOpen; in vec2 vPaper; in float vDeep, vLine, vRound; flat in float vThing, vWay, vShade; flat in vec2 vPaint;
uniform mat4 viewMatrix; uniform vec3 cameraPosition, uStand, uToUs, uWarm, uInks[2]; uniform vec4 uFrom[4], uTo[4]; uniform sampler2D tSheet, tPaints, tStrips; uniform sampler2DArray tPaint;
uniform int uShow; uniform float uLit, uFill, uBright, uFolds, uFloor, uNumber, uDial, uGround, uTanY, uResY, uGlow, uDusk;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${HELP}float shadow(vec3 S) { return vShade; } // a body has asked at its corners already
${FINISH}
/** a clean step, one dot wide */
float cut(float x) { return clamp(x / max(fwidth(x), .0015) + .5, 0., 1.); }
${SKIN}${black}
void main() {
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN), plain = normalize(vPlain); if (!gl_FrontFacing) { N = -N; plain = -plain; }
  vec3 bent = N - plain; bent *= smoothstep(.06, .22, length(bent)); vec3 M = normalize(plain + bent * .8); // only real folds count, not every small unevenness
  // ---- the paint
  float ink, tone = .5; vec3 a;
  #ifdef SHEET // its own sheet: plain paint without light in it, the last channel is black that is painted on. The face has a picture for each way the eye can be, and jumps from one to the next
    vec2 at = vPaper, dx = dFdx(vPaper), dy = dFdy(vPaper);
    for (int i = 0; i < 4; i++) { vec4 f = uFrom[i]; if (vPaper.x < f.x || vPaper.x > f.z || vPaper.y < f.y || vPaper.y > f.w) continue; vec2 k = uTo[i].zw / (f.zw - f.xy); at = uTo[i].xy + (vPaper - f.xy) * k; dx *= k; dy *= k; }
    vec4 p = textureGrad(tSheet, at, dx, dy); vec2 size = vec2(textureSize(tSheet, 0)); float k = max(length(dx * size), length(dy * size)); // k: painted dots in one dot of the screen
    if (vWay > 9.5 && k > 1.) { vec4 wide = textureGrad(tSheet, at, dx * 3., dy * 3.); p = mix(p, clamp(textureGrad(tSheet, at, dx * .7, dy * .7) * 2. - wide, 0., 1.), .85 * smoothstep(1., 2.2, k)); } // from far away the white of an eye and its black would run into one gray: whatever differs from what lies round it gets pulled apart again
    ink = k < 1. ? sat((p.a - .5) / max(k, .25) + .5) : p.a; a = p.rgb;
  #else // the shared strips, the same brush as on every house
    int col = int(vPaint.x + .5), s = int(vPaint.y + .5) - 64; vec4 P = texelFetch(tStrips, ivec2(max(s, 0), 0), 0), Q = texelFetch(tStrips, ivec2(max(s, 0), 1), 0); float far = texelFetch(tStrips, ivec2(max(s, 0), 2), 0).x;
    vec2 uv = vPaper / vec2(far, Q.x) + vec2(fract(vThing * .37), 0.); vec4 p = texture(tPaint, vec3(uv, P.x)); if (s < 0) p = vec4(.5, 0., 0., 0.); tone = p.r; ink = sat((p.g - .5) * 1.75 + .5) * .8;
    a = texture(tPaints, vec2(float(col) + .5, .5 + p.r * 2.) / vec2(textureSize(tPaints, 0))).rgb; a = mix(a, texelFetch(tPaints, ivec2(col, 5), 0).rgb * (.55 + .9 * p.r), p.a * .6); a = mix(a, texelFetch(tPaints, ivec2(col, 4), 0).rgb, ink); ink = 0.;
  #endif
  if (uShow == 2) { a = vec3(.62); ink = 0.; }

  // ---- the light in three flat steps, their borders cut by hand: a dark brown shade, a thin burnt band where the light ends, a warm half light, light
  vec3 lamp = normalize(vLamp), key = normalize(vKey), open = normalize(vOpen.xyz + bent * .8); float dots = uResY / (2. * uTanY * vDeep);
  float wob = (noise(vRest.xy * .55 + vRest.z * .3) - .5) * .06 + (tone - .5) * .22 + uFolds * step(abs(vWay - 2.), .5) * sin(vRest.y * 13. + 1.9 * sin(vRest.y * 5. + vThing) + atan(vRest.z, vRest.x) * 1.5), d1 = dot(open, lamp) - vOpen.w + wob, face = step(9.5, vWay), s1 = max(uFloor > 0. ? smoothstep(.05, .15, d1) : cut(d1 - .10), face), s2 = mix(cut(d1 - .64 + vOpen.w * .5), smoothstep(.22, .78, d1), face), sky = .5 + .5 * N.y;
  float moon = cut(dot(M, uMoonDir) + wob - .30) * .78 + .10; Light o; o.hue = vec3(1.); o.fire = o.calm = 0.; o.lit = uLit; o.dir = o.far = lamp; o.own = vec4(0.); o.amt = min(uWarm.x * .5, 1.) * vShade;
  // the black: shapes where the skin turns away from the lamp's side. They are ink, no lamp shines on them
  float turned = blackAt(Skin(M, key, uToUs, vRest, vPaper, dot(open, key) - vOpen.w, smoothstep(.30, .60, vOpen.w), vRound, dots, uDial, floor(vThing), int(vWay + .5))), black = cut(turned), deep = 0.; vec3 dark = vec3(.10, .07, .07), roof = vec3(.40, .34, .34);
  float q = max(dot(plain, V), 0.), sq = q * q, away = sq / max(length(vec2(dFdx(sq), dFdy(sq))), 1e-4) / dots, brush = noise(vRest.xy * vec2(.9, 1.7) + vRest.z * 1.3); // away: how far it is from here to the outline, in metres
  if (uFloor > 0.) { // the people of the town have flat fronts, and on a flat one all that black lands in one piece, like a hole in their clothes. There it's their own paint, darker, with a bit of the night in it, and it begins softly. Black stays only as a line along the outline that gets up to three centimetres wide, as on our two
    deep = (1. - face) * smoothstep(-.10, .10, turned); dark = uFloor * mix(vec3(1.09, 1.12, 1.33), vec3(.85, .88, 1.12), deep); roof = vec3(.74, .70, .74); black *= clamp((min(vRound, .11) * (.12 + .18 * brush) - away) * dots + .5, 0., 1.) * cut(.62 - q);
  }
  o.L = uWarm * mix(mix(dark, mix(vec3(.56, .52, .50), vec3(.60, .53, .50), face), s1), mix(vec3(.98), vec3(.82, .76, .70), face), s2 * s1) * mix(roof, vec3(1.), max(vShade, uFill)); // a body in the shadow of a roof gets darker as a whole, but we never lose sight of it
  o.held = max(uLit, sat(uWarm.x * 1.6)); o.base = mix(vec3(.026, .036, .172) * (.55 + .45 * sky) + vec3(.082, .124, .400) * moon, uDusk > .5 ? soft(N) * 1.25 * min(1., .10 + 1.1 * o.amt) + vec3(.056, .068, .140) * (.55 + .45 * sky) + vec3(.030, .044, .110) * max(dot(N, V), 0.) : soft(N) * 1.25, o.held) * (1. - .28 * deep);
  // at night a face is the first thing we see of somebody: it never gets less light than this, and keeps its light and its dark side
  float level = dot(uWarm * vec3(.82, .76, .70) * mix(roof, vec3(1.), max(vShade, uFill)) + o.base, vec3(.3, .55, .15)), seen = mix(1., max(1., uBright * mix(.42, 1., o.held) / max(level, .02)), face); o.L *= seen; o.base *= seen;
  if (abs(vWay - 8.) < .5) { o.L = vec3(2.03, 1.83, 1.4); o.lit = o.amt = o.held = 1.; ink *= .92; } // it shines by itself
  vec3 c = finish(a, o, Place(vW, vec3(uStand.x, vW.y - uGround, uStand.z), N, N, V, vec3(wob, wob, 0.), vec3(0.), 0, 0., .5, 30., 30., .3), ink, 0.); float held = o.held;

  c = mix(c, mix(uInks[0], uInks[1], held), max(black, ink)); c = mix(c, vec3(.165, .180, .400), ink * (1. - black) * .55 * (1. - held)); // asleep, a painted line is paler than what it lies on
  #ifndef LITE // close up a few loose cool strokes just inside the outline, on the side away from the lamp
    float see = smoothstep(105., 150., dots); if (see > 0. && vRound > .035 && black * held > .5) {
      float small = clamp(vRound / .07, .3, 1.); brush = smoothstep(.36, .62, brush);
      float from = max(.0065 * small, 3. / dots); c = mix(c, vec3(.36, .50, .80), cut(away - from) * cut(from + max(.0085 * small, 2. / dots) * brush - away) * see * step(.3, brush));
    }
  #endif
  if (uShow == 1) c = mix(a, vec3(.05, .04, .07), ink); if (uShow == 3) c = vec3(1. - black);
  c = mix(c, vec3(1., .95, .80), uGlow);
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz; float grows = step(.25, fract(vThing));
  o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, (uNumber + floor(vThing)) / 255., ((grows * 2. + step(.5, held)) * 16. + floor(vLine + .5)) / 255.);
}`

export type V3 = [number, number, number]
export interface BodyLook {
  bones: number
  /** the first of the numbers that keep its parts apart for the pen. The town uses 1 to 246, everything that lives shares 247 to 255 */
  number: number
  /** its own painted sheet. Without one it takes the shared strips */
  sheet?: Texture
  /** every corner hangs on up to four bones */
  soft?: boolean
  /** where each bone sits in the resting body. With it every bone has its own way to the lamp (people, who carry one in their hand). Without it the whole body has one (a gull) */
  joints?: V3[]
  /** the bones that carry a face, x is where it looks: the lamp comes a little from the front there, as on a film set, so nobody's face is ever half dark */
  faces?: number[]
  /** how much less black it gets: 0 as drawn, .2 our two, .4 the people of the town */
  dial?: number
  /** the least light a face gets, however dark it is (0 = no help, 1 = as if it stood next to a lamp) */
  bright?: number
  /** how far the border of the light swings on cloth (INK.wing), so it never runs straight down a coat. 0 = not at all, .2 the people of the town */
  folds?: number
  /** The people of the town: how much of the light their shade keeps, so nobody is ever black in the middle of their clothes. 0 = big black shapes, as they were drawn */
  floor?: number
  /** Up to four places of the sheet that were drawn more than once (eyes, brows and mouth for everything a face can feel, a side with and without its wing): where such a place lies (left, top, right, bottom), where its first drawing lies, the others beside it with four dots between them (left, top, wide, high), or a list of all its drawings. All 0..1 */
  again?: [Vector4, Vector4 | Vector4[]][]
  /** its own way of drawing the black: GLSL with float blackAt(Skin k), and what that code needs besides */
  black?: string; more?: Record<string, IUniform>
  /** the light of the black comes a little more from the front: for round bodies that are seen from close by, they'd get too dark (a gull) */
  frontal?: boolean
}
/** Where a body stands. at: its middle in the world. s, z: the same place on the street, metres along it and in front of the houses (for the shadows; leave them out up on a roof). ground: the height of what it stands on */
/** at: its middle. whole: the middle of all of them, when it's only a part of somebody (a coat, a head): what lies in the light and what doesn't is asked there, so nobody has a coloured jacket and a blue head */
export interface Stand { at: Vector3; whole?: Vector3; time: number; zone: number; camera: PerspectiveCamera; s?: number; z?: number; ground?: number }

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), SLACK = 7 * Math.PI / 180
const D = new Vector3(), L = new Vector3(), Q = new Vector3(), K = new Vector3(), J = new Vector3(), R = new Vector3(), U = new Vector3(), P = new Vector3(), VOID = new BufferGeometry()

export class Body {
  readonly mesh: Mesh
  /** the soft dark under it, if it stands on something (footOf). It gets to know the light too */
  foot?: Mesh
  readonly material: RawShaderMaterial
  private data: Float32Array; private tex: DataTexture; private u: Record<string, IUniform>; private n: number; private joints?: V3[]; private again: [Vector4, Vector4 | Vector4[]][]
  private last = -9; private faces: number[]; private held = false; private hand = 1; private frontal: boolean; private lamps: Vector3[]; private keys: Vector3[]
  constructor(private ink: Ink, geometry: BufferGeometry, o: BodyLook) {
    this.n = o.bones; this.joints = o.joints; this.faces = o.faces ?? []; this.again = o.again ?? []; this.frontal = !!o.frontal; this.data = new Float32Array(o.bones * 20); this.tex = new DataTexture(this.data, o.bones * 5, 1, RGBAFormat, FloatType); this.tex.minFilter = this.tex.magFilter = NearestFilter
    this.lamps = Array.from({ length: o.bones }, () => new Vector3(0, 1, 0)); this.keys = Array.from({ length: o.bones }, () => new Vector3(0.6, 0.6, 0.5).normalize())
    this.u = {
      ...ink.shared, ...o.more, tBody: { value: this.tex }, tSheet: { value: o.sheet ?? null }, uStand: { value: new Vector3(-999, 0, 0) }, uGround: { value: -99 }, uToUs: { value: new Vector3(0, 0, 1) }, uWarm: { value: new Vector3() }, uLit: { value: 0 }, uFill: { value: 0 }, uBright: { value: o.bright ?? 0 }, uFolds: { value: o.folds ?? 0 }, uFloor: { value: o.floor ?? 0 },
      uFrom: { value: [0, 1, 2, 3].map(() => new Vector4(9, 9, 9, 9)) }, uTo: { value: [0, 1, 2, 3].map(() => new Vector4()) }, uNumber: { value: o.number }, uDial: { value: o.dial ?? 0 }, uGlow: { value: 0 }, uInks: { value: [new Vector3(0.030, 0.038, 0.115), new Vector3(0.052, 0.040, 0.070)] },
    }
    this.material = ink.follow(new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG(o.black ?? BLACK), side: DoubleSide, defines: { ...(o.sheet ? { SHEET: 1 } : {}), ...(o.soft ? { SOFT: 1 } : {}) }, uniforms: this.u }))
    this.mesh = new Mesh(geometry, this.material); this.mesh.frustumCulled = false; this.pick(0, 0)
  }
  /** One matrix for each bone, from the resting body into the world: three's own, or twelve numbers in three rows. */
  pose(m: readonly (Matrix4 | ArrayLike<number>)[]): void {
    const d = this.data; m.forEach((b, i) => { const o = i * 20, e = (b as Matrix4).elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) d[o + r * 4 + c] = e ? e[c * 4 + r]! : (b as ArrayLike<number>)[r * 4 + c]! })
  }
  /** which drawing of a place it shows (look.again), -1 = the one on the body itself */
  pick(place: 0 | 1 | 2 | 3, drawing: number): void {
    const a = this.again[place], from = (this.u.uFrom!.value as Vector4[])[place]!, to = (this.u.uTo!.value as Vector4[])[place]!; if (!a || drawing < 0) { from.setScalar(9); return }
    from.copy(a[0]); if (Array.isArray(a[1])) { to.copy(a[1][drawing] ?? a[1][0]!); return }
    to.copy(a[1]); to.x += (to.z + 4 / ((this.u.tSheet!.value as { image?: { width: number } } | null)?.image?.width || 1)) * drawing
  }
  set dial(n: number) { this.u.uDial!.value = n }
  /** Works out its light and sends everything off. Once per picture, after the pose. */
  light(w: Stand): void {
    const s = this.ink.shared, zone = (s.uZone!.value as Vector4[])[w.zone]!, span = (s.uSpan!.value as Vector4[])[w.zone]!, wave = s.uWave!.value as Vector4, lamps = s.uLamp!.value as Vector4[], only = s.uLampS!.value as Vector2[], moon = s.uMoonDir!.value as Vector3, day = (s.uDay!.value as number) > 0.5
    const off = (v: Vector4) => Math.hypot(w.at.x - v.x, w.at.y - v.y, w.at.z - v.z), c = w.whole ?? w.at, from = (v: { x: number; y: number; z: number }) => Math.hypot(c.x - v.x, c.y - v.y, c.z - v.z), past = Math.max(Math.min(zone.w - from(zone), (span.z - c.y) * 1.6), span.w > 1.5 ? wave.w - from(wave) : -1), lit = past > 0 || day ? 1 : 0, dt = w.time - this.last, fresh = dt < 0 || dt > 0.5; this.last = w.time
    // the same sum as in light.ts: the town's one light from its side, and the lamps nearby, all of them together. Our own lantern counts fully in the dark, and only a little in a lit street
    const T = s.uTown!.value as number, key = s.uKey!.value as Vector3, near: [Vector4, number][] = []; let sum = 0
    const soft = (l: Vector4) => { const f = clamp(1 - off(l) / Math.max(l.w, 0.01)); return f * f * (3 - 2 * f) }
    const dusk = (s.uDusk!.value as number) > 0.5, lamp = (l: Vector4) => { if (!dusk) return soft(l); const r = off(l) ** 2, k = l.w * l.w, e = 1 - r / (k * 3.6); return e < 0 ? 0 : 0.85 * e * e / (1 + r / (k * 0.145)) } // the evening: every lamp by itself, as in light.ts
    if (lit) for (let i = 0; i < (s.uLampN!.value as number); i++) { const end = w.s === undefined ? 1 : clamp(Math.min(w.s - only[i]!.x, only[i]!.y - w.s) / 1.9); if (end > 0) { const f = end * end * (3 - 2 * end) * lamp(lamps[i]!); if (f > 0) { sum += f; near.push([lamps[i]!, dusk ? f * 2 : f * 0.55]) } } }
    // whoever carries a lantern, we, the other player or somebody who lives here: the one whose light reaches furthest over this one counts
    let own = s.uLantern!.value as Vector4, reach = -9; for (let i = 0; i < CARRIED.length; i++) { const l = s[CARRIED[i]!]!.value as Vector4, r = l.w > 0.02 ? 1 - from((s.uRing!.value as Vector3[])[i]!) / l.w : -9; if (r > reach) { reach = r; own = l } }
    this.held = fresh ? reach > 0.05 : reach > (this.held ? 0.02 : 0.08)
    const amt = lit * (dusk ? Math.max(0.17, T + 1.25 * (1 - 2 ** (-2.9 * sum ** 1.7))) : T + (1.12 - T) * (1 - 2 ** (-2.2 * sum))), lan = this.held && own.w > 0.02 ? (lit ? (dusk ? 1.8 / (1 + off(own) ** 2 * 0.16) : 0.34) * soft(own) : 0.34 + 0.8 * soft(own)) : 0, // nobody in a lit street ever quite disappears (.17)
      some = amt + lan > 0.01, warm = this.u.uWarm!.value as Vector3
    L.set(2.03, 1.83, 1.4).multiplyScalar(Math.min(dusk ? 1.25 : 1.1, amt + lan)); if (dusk) { const far = 1 - clamp((amt + lan - 0.1) / 0.75), t = far * far * (3 - 2 * far); L.x *= 1 + 0.02 * t; L.y *= 1 - 0.2 * t; L.z *= 1 - 0.48 * t }
     warm.lerp(L, fresh ? 1 : Math.min(1, dt * 9))
    this.u.uLit!.value = lit; this.u.uFill!.value = Math.min(1, lan / Math.max(amt + lan, 0.01) + 0.3 * clamp(sum)); (this.u.uStand!.value as Vector3).set(w.s ?? -999, w.at.y, w.z ?? 0); this.u.uGround!.value = w.ground ?? -99
    // from us: what is right and what is towards us, both level
    const e = w.camera.matrixWorld.elements; R.set(e[0]!, 0, e[2]!).normalize(); U.set(e[8]!, 0, e[10]!).normalize(); (this.u.uToUs!.value as Vector3).copy(U)
    const on = some ? Math.min(1, warm.x) : 0, d = this.data, way = (from: Vector3, out: Vector3): Vector3 => {
      if (day) return out.copy(key); if (!some) return out.copy(moon); out.copy(key).multiplyScalar(T * lit); for (const [l, k] of near) out.addScaledVector(P.set(l.x, l.y, l.z).sub(from).normalize(), k)
      if (lan) out.lerp(P.set(own.x, own.y, own.z).sub(from).normalize(), lan / (lan + amt)); return out.normalize()
    }
    way(w.at, D); const side = D.dot(R); if (fresh ? side * this.hand < 0 : side * this.hand < -0.15) this.hand = -this.hand // the lamp has to be clearly on the other side before the black changes sides
    const count = this.joints ? this.n : 1
    for (let i = 0; i < count; i++) {
      const o = i * 20, j = this.joints?.[i]; if (j) J.set(d[o]! * j[0] + d[o + 1]! * j[1] + d[o + 2]! * j[2] + d[o + 3]!, d[o + 4]! * j[0] + d[o + 5]! * j[1] + d[o + 6]! * j[2] + d[o + 7]!, d[o + 8]! * j[0] + d[o + 9]! * j[1] + d[o + 10]! * j[2] + d[o + 11]!); else J.copy(w.at)
      way(J, D)
      // the black has a light of its own: on the lamp's side, but always from the side and from above, never straight from the front or from behind. So there is always some black and nobody is all black. Without a lamp it is the moon
      const x = D.dot(R) * this.hand, z = D.dot(U); K.set(0, this.frontal ? clamp(D.y, 0.42, 0.75) : D.y * 0.4 + 0.35, 0).addScaledVector(R, this.hand * Math.max(x, this.frontal ? 0.55 : 0.45)).addScaledVector(U, this.frontal ? clamp(z, 0.25, 0.55) : clamp(z, 0, 0.12)).multiplyScalar(on).addScaledVector(moon, 0.2 + 0.8 * (1 - on)).normalize()
      if (some) D.set(0, Math.max(D.y, 0.5), 0).addScaledVector(R, this.hand * Math.max(x, 0.5)).addScaledVector(U, clamp(z, -0.2, 0.55)).normalize() // a lamp straight in front would make a round body flat
      if (this.faces.includes(i)) D.addScaledVector(P.set(d[o]!, d[o + 4]!, d[o + 8]!).normalize(), 1.05).normalize()
      // both hang on the lamp like on a slack rope, in the bone's own frame: so they stick to the skin while an arm swings, and a trembling hand moves nothing
      for (const [now, held, row] of [[D, this.lamps[i]!, 12], [K, this.keys[i]!, 16]] as const) {
        if (j) Q.set(d[o]! * now.x + d[o + 4]! * now.y + d[o + 8]! * now.z, d[o + 1]! * now.x + d[o + 5]! * now.y + d[o + 9]! * now.z, d[o + 2]! * now.x + d[o + 6]! * now.y + d[o + 10]! * now.z).normalize(); else Q.copy(now)
        const gap = held.angleTo(Q); if (fresh) held.copy(Q); else if (gap > SLACK) held.lerp(Q, Math.min(gap - SLACK, dt * 9) / gap).normalize()
        for (let r = 0; r < 3; r++) d[o + row + r] = j ? d[o + r * 4]! * held.x + d[o + r * 4 + 1]! * held.y + d[o + r * 4 + 2]! * held.z : held.getComponent(r)
      }
    }
    if (!this.joints) for (let i = 1; i < this.n; i++) for (let r = 12; r < 20; r++) d[i * 20 + r] = d[r]!
    if (this.foot) (this.foot.material as RawShaderMaterial).uniforms.uOn!.value = Math.max(lit, on)
    this.tex.needsUpdate = true
  }
  dispose(): void { this.ink.forget(this.material); this.material.dispose(); this.tex.dispose(); this.mesh.geometry = VOID }
}

/** The soft dark a body leaves on the ground, in two brushed tones like the one under a house. Set its position (a hand's breadth over the ground is too much, a finger's is right) and its scale (half as wide and deep as it stands). */
export function footOf(ink: Ink): Mesh {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2])
  const m = new Mesh(g, new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { ...ink.shared, uOn: { value: 1 } },
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    vertexShader: `${HEAD}in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`,
    fragmentShader: `${HEAD}in vec3 vP; uniform float uOn; uniform int uShow; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
${HELP}void main() { if (uShow > 0) discard; float r = length(vP.xz) + (noise(vP.xz * vec2(.21, .63)) - .5) * .46, A = .34 * (1. - edge(.92, r)) + .36 * (1. - edge(.60, r)); if (A < .004) discard; o0 = vec4(mix(vec3(.014, .016, .070), vec3(.130, .056, .056), uOn) * A, A); o1 = vec4(0.); }` }))
  m.frustumCulled = false; m.renderOrder = 4; m.userData.noShadow = true; return m
}
