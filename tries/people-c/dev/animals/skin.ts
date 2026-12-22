// How a living body is painted: its own sheet (plain paint, no light in it, and black ink beside it), one lamp in three flat steps, and black shapes that turn away from the lamp.
// It writes the same two pictures as everything painted (render/paint/shaders.ts), so the same pen draws the same line round it.
// One body has one light: the lamps around it are added up once per picture on the processor. So no border of a lamp ever runs across a belly, and every step stays one calm sweep.
import { DoubleSide, GLSL3, RawShaderMaterial, Vector3, Vector4, type IUniform, type Texture } from 'three'
import { clamp, type Bone, type V3 } from './body'

const VERT = (bones: number) => /* glsl */ `precision highp float; precision highp int;
in vec3 position, normal; in vec2 aPaper; in vec4 aHang; in float aInk;
uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uBone[${bones * 3}];
out vec3 vN, vRest; out vec2 vPaper; out float vLine, vRound, vHead; flat out float vThing, vInk;
void main() {
  int b = int(aHang.x + .5) * 3; vec4 x = uBone[b], y = uBone[b + 1], z = uBone[b + 2], p = vec4(position, 1.);
  vec3 W = vec3(dot(x, p), dot(y, p), dot(z, p)); vN = vec3(dot(x.xyz, normal), dot(y.xyz, normal), dot(z.xyz, normal)); vRest = position;
  vPaper = aPaper; vThing = aHang.y; vLine = aHang.z; vRound = aHang.w; vInk = aInk; vHead = aInk == 1. ? 1. : 0.; gl_Position = projectionMatrix * viewMatrix * vec4(W, 1.);
}`

const FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec3 vN, vRest; in vec2 vPaper; in float vLine, vRound, vHead; flat in float vThing, vInk;
uniform mat4 viewMatrix; uniform sampler2D tNoise, tSheet; uniform int uShow; uniform float uDay; uniform vec3 uMoonDir;
uniform vec4 uFrom[2], uTo[2]; uniform float uPick[2]; uniform vec3 uLight, uKey, uWarm; uniform float uLit, uNumber, uDial;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;

float sat(float x) { return clamp(x, 0., 1.); }
/** a clean step, one dot wide */
float cut(float x) { return clamp(x / max(fwidth(x), 1e-5) + .5, 0., 1.); }
float noise(vec2 p) { return texture(tNoise, p).r; }
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 srgb(vec3 c) { c = sqrt(clamp(c, 0., 1.)); vec3 q = sqrt(c); return max(.585122381 * c + .783140355 * q - .368262736 * sqrt(q), 0.); }
float quiet(float x) { x = sqrt(x); return sqrt(x * sqrt(x)); }

/** One stroke of a brush that lifts off: where it sits along the edge, how wide it starts, how far it reaches. All angles on the round body. */
float stroke(float along, float s, float at, float wide, float far) { float k = 1. - s / far, off = abs(along - at - .10 * s * s / far); return k <= 0. ? far - s - off : wide * pow(k, .75) - off; }
/** How deep in the black a place lies, as an angle, more than 0 = black. A body that turns away from the light is black in one calm sweep;
    in one place the brush lifts off, in seven strokes of which no two are alike. rho: angle from the darkest point, phi: round it, 0 = the side that faces us. */
float body(float rho, float phi, float edge) {
  float d = edge + .05 * sin(phi * 2. + .7) - rho, s = rho - edge + .10, a = phi * sin(max(rho, .3));
  if (s > 0.) { d = max(d, stroke(a, s, .50, .030, .24)); d = max(d, stroke(a, s, .65, .085, .62)); d = max(d, stroke(a, s, .80, .034, .30)); d = max(d, stroke(a, s, .95, .070, .85)); d = max(d, stroke(a, s, 1.09, .042, .42)); d = max(d, stroke(a, s, 1.22, .060, .66)); d = max(d, stroke(a, s, 1.35, .028, .27)); }
  return d;
}

void main() {
  vec3 N = normalize(vN);
  // ---- the paint. Some places were drawn more than once: the face for every way the eye can be, the side for a folded and an open wing. They jump from one drawing to the next
  vec2 at = vPaper, dx = dFdx(vPaper), dy = dFdy(vPaper);
  if (vInk < 1.5) for (int i = 0; i < 2; i++) { vec4 f = uFrom[i]; if (uPick[i] < 0. || vPaper.x < f.x || vPaper.x > f.z || vPaper.y < f.y || vPaper.y > f.w) continue; vec2 k = uTo[i].zw / (f.zw - f.xy); at = uTo[i].xy + vec2((uTo[i].z + 4. / float(textureSize(tSheet, 0).x)) * uPick[i], 0.) + (vPaper - f.xy) * k; /* four dots lie between two drawings */ dx = dFdx(vPaper) * k; dy = dFdy(vPaper) * k; }
  vec4 p = textureGrad(tSheet, at, dx, dy); vec2 size = vec2(textureSize(tSheet, 0)); float k = max(length(dx * size), length(dy * size)); // k: painted dots in one dot of the screen
  float ink = k < 1. ? sat((p.a - .5) / max(k, .25) + .5) : p.a; vec3 a = p.rgb;
  if (uShow == 2) { a = vec3(.62); ink = 0.; }

  // ---- the light in three flat steps, their borders cut by hand
  float wob = (noise(vRest.xy * .55 + vRest.z * .3) - .5) * .16, d1 = dot(N, uLight) + wob, s1 = cut(d1 - .10), s2 = cut(d1 - .64), sky = .5 + .5 * N.y, held = max(uLit, sat(dot(uWarm, vec3(.6))));
  vec3 alb = lin(a); alb = mix(mix(vec3(.257 * quiet(dot(alb, vec3(.25, .60, .15)) + .002)), alb, .16), alb, held); // without light there is hardly any colour
  float moon = cut(dot(N, uMoonDir) + wob - .30) * .78 + .10;
  vec3 night = vec3(.026, .036, .172) * (.55 + .45 * sky) + vec3(.082, .124, .400) * moon, town = vec3(.108, .102, .285) * (.60 + .40 * sky) + vec3(.09, .11, .24) * moon * .6;
  // shade is violet, the middle step a warm one, the light almost white
  float force = dot(uWarm, vec3(.35, .45, .2)); vec3 L = mix(force * vec3(.235, .205, .33), uWarm * 1.12 * mix(vec3(.64, .565, .53), vec3(1.02, 1.0, .97), s2), s1);
  float blue = sat((max(alb.g, alb.b) - alb.r) / (max(alb.g, alb.b) + .01) * 1.3); L = mix(L, vec3(dot(L, vec3(.34, .50, .16))) * vec3(.96, 1.02, 1.0), .62 * blue);
  vec3 sum = (alb + .006) * (mix(night, town, uLit) + L); float hot = max(sum.r, max(sum.g, sum.b)); if (hot > 1.) sum = mix(sum / hot, vec3(1., .97, .88), min(.8, (hot - 1.) * .55) * smoothstep(.22, .60, sum.g / hot));
  vec3 c = srgb(sum);

  // ---- the black shapes: where the skin turns away from the lamp's side. They are ink, no lamp shines on them
  vec3 F = normalize(vec3(0., 0., 1.) - uKey * uKey.z); float rho = acos(clamp(-dot(N, uKey), -1., 1.)), phi = atan(dot(N, cross(uKey, F)), dot(N, F)), black = 0.;
  if (vInk < .5) black = cut(body(rho, phi, 1.20 - uDial)); else if (vInk < 1.5) black = cut(1.02 - uDial - rho + .05 * sin(phi * 2.)); else black = cut(1.08 - uDial - rho);
  float all = max(black, ink); c = mix(c, mix(vec3(.030, .038, .115), vec3(.052, .040, .070), held), all); c = mix(c, vec3(.165, .180, .400), ink * .55 * (1. - held)); // asleep, a painted line is paler than what it lies on

  if (uShow == 1) c = mix(a, vec3(.05, .04, .07), ink); if (uShow == 3) c = vec3(0.);
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz;
  o0 = vec4(c, 0.); o1 = vec4(nv.xy * .5 + .5, (uNumber + vThing) / 255., (step(.5, held) * 16. + floor(vLine + .5)) / 255.);
}`

/** The fatness of a line as the pen counts it (render/paint/ink.ts, WEIGHT) */
export const lineNumber = (fat: number): number => [0, 0.5, 0.72, 0.86, 1, 1.25, 1.6, 2.1].reduce((b, w, i, l) => (Math.abs(w - fat) < Math.abs(l[b]! - fat) ? i : b), 0)

export interface SkinLook { /** paint beside ink, see paint.ts */ sheet: Texture; bones: number; /** Up to two places that were drawn more than once: where such a place lies (left, top, right, bottom) and where its first drawing lies, the others beside it (left, top, wide, high). All 0..1 */ again?: [Vector4, Vector4][]; /** the first of the numbers that keep its parts apart for the pen */ number: number; /** how much less black it gets: 0 normal */ dial?: number }
/** What the lamps do at one place, exactly the town's own sums (paint/shaders.ts), once for the whole body: from where, how warm, and if the light is on here at all */
interface Light { from: Vector3; warm: Vector3; lit: number }

/** One material for one body. shared: the town's own lamps, moon and noise (Ink.shared), so nothing has to be told twice. */
export class Skin {
  readonly material: RawShaderMaterial
  private bones: Vector4[]; private shared: Record<string, IUniform>; private last = -9; private key = new Vector3(0.6, 0.6, 0.5).normalize()
  constructor(shared: Record<string, IUniform>, o: SkinLook) {
    this.shared = shared; this.bones = Array.from({ length: o.bones * 3 }, () => new Vector4()); const again = [0, 1].map(i => o.again?.[i] ?? [new Vector4(9, 9, 9, 9), new Vector4()]), { tNoise, uShow, uDay, uMoonDir } = shared as Record<string, IUniform>
    this.material = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT(o.bones), fragmentShader: FRAG, side: DoubleSide, uniforms: { tNoise: tNoise!, uShow: uShow!, uDay: uDay!, uMoonDir: uMoonDir!, uBone: { value: this.bones }, tSheet: { value: o.sheet }, uLight: { value: new Vector3(0, 1, 0) }, uKey: { value: this.key }, uWarm: { value: new Vector3() }, uLit: { value: 0 }, uFrom: { value: again.map(a => a[0]) }, uTo: { value: again.map(a => a[1]) }, uPick: { value: [0, -1] }, uNumber: { value: o.number }, uDial: { value: o.dial ?? 0 } } })
  }
  pose(bones: Bone[]): void { bones.forEach((b, i) => { for (let r = 0; r < 3; r++) this.bones[i * 3 + r]!.set(b[r * 4]!, b[r * 4 + 1]!, b[r * 4 + 2]!, b[r * 4 + 3]!) }) }
  /** which drawing of a place is shown: -1 = the one on the body itself */
  pick(place: 0 | 1, drawing: number): void { (this.material.uniforms.uPick!.value as number[])[place] = drawing }
  /** The light where it stands now. t: seconds, zone and span: the light zone it lives in, the town's own numbers. */
  light(at: V3, t: number, zone: Vector4, span: Vector4): Light {
    const u = this.material.uniforms, wave = this.shared.uWave!.value as Vector4, lamps = this.shared.uLamp!.value as Vector4[], n = this.shared.uLampN!.value as number, day = (this.shared.uDay!.value as number) > 0.5
    const past = Math.max(Math.min(zone.w - Math.hypot(at[0] - zone.x, at[1] - zone.y, at[2] - zone.z), (span.z - at[1]) * 1.6), span.w > 1.5 ? wave.w - Math.hypot(at[0] - wave.x, at[1] - wave.y, at[2] - wave.z) : -1), lit = past > 0 || day ? 1 : 0
    let sum = 0; const from = new Vector3(), add = (l: Vector4, on: number) => { const d = new Vector3(l.x - at[0], l.y - at[1], l.z - at[2]), r = d.length(), w = clamp(1 - r / Math.max(l.w, 0.01)) ** 3 * on; sum += w; from.addScaledVector(d, w / Math.max(r, 0.01)) }
    add(this.shared.uLantern!.value as Vector4, 1); for (let i = 0; i < n; i++) add(lamps[i]!, lit)
    const ring = Math.cbrt(sum), warm = u.uWarm!.value as Vector3; if (ring < 0.05) warm.setScalar(0); else (ring < 0.34 ? warm.set(0.37, 0.335, 0.44) : ring < 0.66 ? warm.set(1.32, 1.08, 0.78) : warm.set(2.08, 1.77, 1.31)).multiplyScalar(0.8 + 0.4 * Math.min(1, ring))
    if (day) { warm.set(1.55, 1.32, 0.98); from.set(-0.45, 0.62, 0.64) } else if (ring < 0.05) from.copy(this.shared.uMoonDir!.value as Vector3)
    from.normalize(); (u.uLight!.value as Vector3).copy(from); u.uLit!.value = lit
    // The black has a light of its own: on the lamp's side, but always a little from the side and from above. It follows slowly, so that no shape jumps about.
    const side = Math.sign(from.x || 1) * clamp(Math.abs(from.x), 0.45, 0.62), want = new Vector3(side, clamp(from.y, 0.7, 0.9), clamp(from.z, 0.05, 0.22)).normalize(), gap = this.key.angleTo(want), dt = t - this.last; this.last = t
    if (dt < 0 || dt > 0.5) this.key.copy(want); else if (gap > 0.12) this.key.lerp(want, Math.min(1, (dt * 9) / gap)).normalize()
    return { from, warm, lit }
  }
}
