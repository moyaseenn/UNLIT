// The light of the painted world, one piece of code for everything in it: houses (shaders.ts) and living bodies (body.ts).
// finished = paint x light, and the light is ours: the town's wave, all lamps as one light with one border, the moon, one shadow picture, a cool light from behind.
// Everything here is written into a shader that has FINE (strong computers) or LITE (weak ones) or neither.
import { LAMPS, ZONES } from '../shaders'

export const HEAD = `precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
`
/** how many metres ago the light of the town went by (less than 0: not yet) */
export const PAST = `
uniform vec4 uWave;
float pastOf(vec4 zone, vec4 span, vec3 p) {
  float a = min(zone.w - distance(p, zone.xyz), (span.z - p.y) * 1.6);
  return span.w > 1.5 ? max(a, uWave.w - distance(p, uWave.xyz)) : a;
}
`
/** small helpers, and what one dot tells the light and gets back */
export const HELP = /* glsl */ `
uniform sampler2D tNoise; uniform float uDay; uniform vec3 uMoonDir;
float noise(vec2 p) { return texture(tNoise, p).r; }
// a small factor on purpose: some compilers add the result to a coordinate before they take the fraction, and with the usual 43758 that leaves steps of 1/256
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 143.7585); }
float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
float sat(float x) { return clamp(x, 0., 1.); }
const vec3 DARK = vec3(.17, .11, .12); // what a shadow leaves of a lamp: a sixth of the red, a tenth of the rest, so it is red brown and never gray
float quiet(float x) { x = sqrt(x); return sqrt(x * sqrt(x)); } // x to the power of .375
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 srgb(vec3 c) { c = sqrt(clamp(c, 0., 1.)); vec3 q = sqrt(c); return max(.585122381 * c + .783140355 * q - .368262736 * sqrt(q), 0.); } // the same curve to within 1 of 255, without a power

/** Where a dot is and what it's like. W: in the world. S: metres along the street, height, how far in front of the houses. N: how it faces, Ns: the same with the paint's own ridges. V: to the eye.
    brush: slow noise, quicker noise, the stroke of paint under it: they fray every border of the light. more: 1 paving (shares its neighbours' light), 2 it stands behind the houses.
    shine: how much it mirrors, tight: how narrow, behind: how much of the cool light from behind it takes, cut: how deep its lines go, sheen: what their ridges throw back */
struct Place { vec3 W, S, N, Ns, V, brush; int zone; float more, shine, tight, behind, cut, sheen; };
/** What falls on it. L: from the lamps, base: from the night or the town around, rim: the cool light from behind. lit: the town's light is there, held: some light is there. sh: 0 in the street's shadow. gl: the lamps in it as in a mirror, glow: on its ridges */
struct Light { vec3 L, base, rim; float lit, held, sh, gl, glow, foot; };
`
/** the shadow, on its own, so that a body can ask for it once at its corners */
export const SHADE = /* glsl */ `
uniform vec3 uShDir; uniform vec4 uShWin; uniform sampler2DShadow tShadow; uniform highp sampler2D tShFar;
/** the shadow of the whole street, cast from the upper left into one picture that only changes when we walk on. brush: the strokes that fray its border */
float shade(vec3 S, float brush) {
  if (uShDir.z < .5 || S.x < -900.) return 1.;
  float k = 2.5 - S.z; vec2 u = (vec2(S.x + uShDir.x * k, S.y - uShDir.y * k) - uShWin.xz) * uShWin.yw; if (min(u.x, u.y) < .002 || max(u.x, u.y) > .998) return 1.;
  float z = (S.z + 12.) / 30. - .0024, s = texture(tShadow, vec3(u, z));
  #ifdef FINE // sharp close behind a thing, softer the further it falls, as a real lamp would throw it: first four looks how far away the thing is that stands in the light
    vec2 q = uShWin.yw * .30; float way = 0., n = 0.;
    for (int i = 0; i < 4; i++) { vec2 e = texture(tShFar, u + q * vec2(i < 2 ? -1. : 1., (i & 1) == 0 ? -1. : 1.) * (i == 0 || i == 3 ? 1. : .45)).rg; float d = z - e.x - e.y / 255.; if (d > .0005) { way += d; n += 1.; } }
    float wide = clamp(.04 * 51.6 * way / max(n, 1.), .045, .30); vec2 r = uShWin.yw * wide; // 51.6: metres along the light for the whole depth of the picture
    s = (s + texture(tShadow, vec3(u + r * vec2(1., .4), z)) + texture(tShadow, vec3(u + r * vec2(-.4, 1.), z)) + texture(tShadow, vec3(u + r * vec2(-1., -.4), z)) + texture(tShadow, vec3(u + r * vec2(.4, -1.), z))) * .2;
    float soft = smoothstep(.08, .30, wide); return smoothstep(mix(.34, .10, soft), mix(.66, .90, soft), s + brush);
  #elif !defined(LITE)
    vec2 r = uShWin.yw * .05; s = (s + texture(tShadow, vec3(u + r * vec2(1., .5), z)) + texture(tShadow, vec3(u - r * vec2(1., .5), z))) * .33333;
  #endif
  return smoothstep(.34, .66, s + brush);
}
`
/** all lamps, dot by dot */
export const LAMPLIGHT = /* glsl */ `
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}]; uniform vec4 uLamp[${LAMPS}]; uniform vec2 uLampS[${LAMPS}]; uniform int uLampN; uniform vec4 uLantern; uniform vec2 uStep; uniform float uAfar;
${PAST}
Light lightOn(Place a) {
  Light o; float wob = a.brush.x, wobf = a.brush.y, bristle = a.brush.z; vec3 W = a.W, N = a.N, V = a.V;
  // the light's borders are brushed: they follow slow noise that stands still in the world, and the strokes of the paint they fall on
  float past = pastOf(uZone[a.zone], uSpan[a.zone], W) + wob * 1.1 + wobf * .25 + bristle * .55;
  if (mod(a.more, 2.) > .5 && past < 0.) { // paving and walls: the light runs on a little past the last lit door, and frays
    float run = 1.7 + wob * 3.4 + wobf * .9 + sin(a.S.y * .9 + a.S.z * 1.3) * .5; vec4 span = uSpan[a.zone]; int ia = max(a.zone - 1, 0), ib = min(a.zone + 1, ${ZONES - 1});
    past = max(past, max(min(pastOf(uZone[ia], uSpan[ia], W) + wob * 1.1, run - (a.S.x - span.x)), min(pastOf(uZone[ib], uSpan[ib], W) + wob * 1.1, run - (span.y - a.S.x))));
  }
  float lit = edge(0., past);
  float sh = shade(a.S, bristle * .5 + wobf * .35), sky = .5 + .5 * N.y, moon = max(dot(N, uMoonDir), 0.) * mix(.2, 1., sh); vec3 key = mix(DARK, vec3(1.), sh);
  vec3 asleep = vec3(.026, .036, .172) * (.55 + .45 * sky) * (1. - .55 * sat(N.y)) + vec3(.082, .124, .400) * moon * (1. - .62 * sat(N.y));   // what the night leaves of it
  vec3 awake = vec3(.108, .102, .285) * (.55 + .45 * sky) + vec3(.080, .080, .150) * sat(N.y) + vec3(.09, .11, .24) * moon;        // a lit town between its lamps: violet, and a pale lavender on what faces up
  vec3 L = vec3(0.); float gl = 0., glow = 0., sumF = 0., sumS = 0., sumK = 0.; // all lamps together make one light with one border, the way a painter draws it
  if (lit > 0. || uLantern.w > .02) for (int i = a.more > 1.5 ? 0 : -1; i < uLampN; i++) { // what stands behind the houses is out of our lantern's reach
    vec4 l = i < 0 ? uLantern : uLamp[i]; vec3 d = l.xyz - W; float r = length(d), f = 1. - r / max(l.w, .01); if (f < -.12) continue;
    if (i >= 0 && a.S.x > -900.) { vec2 only = uLampS[i]; float x = a.S.x + wob * .9; if (x < only.x || x > only.y) continue; } // a lamp that belongs to one house stays there, from here to there along the street
    if (i < 0) f += (noise(W.xz * .23 + W.y * .31 + uStep) - .5) * .12; // only the lantern we carry draws its edge anew, a step at a time
    f += wob * .10 + wobf * .05 + bristle * .10; d /= max(r, .01);
    float nl = dot(a.Ns, d) + bristle * .12, s = .10 + .90 * clamp(nl * .85 + .15, 0., 1.), on = i < 0 ? 1. : lit, w = sat(f); w *= w * w * s * on; sumF += w; sumS += w * s; sumK += w * smoothstep(.25, .8, f); // close to a lamp its own light fills the street's shadow
    #ifndef LITE
      if (f > .31 && (a.shine > .02 || a.cut > .0002)) { // only what is smooth, or close enough to show its cut lines, throws the lamp back
        float e1 = smoothstep(.31, .37, f) * on; vec3 H = normalize(d + V); if (a.shine > .02) gl += pow(max(dot(N, H), 0.), a.tight) * e1;
        if (a.cut > .0002) glow += max(0., pow(max(dot(a.Ns, H), 0.), 13.) - pow(max(dot(N, H), 0.), 13.)) * (.45 + .55 * smoothstep(.62, .70, f)) * e1 * a.sheen;
      }
    #endif
  }
  if (sumF > 1e-6) { // three brushed rings. Away from the lamp things get darker and a little cooler, never redder
    float s = sumS / sumF, f = pow(sumF / s, .33333), e0 = edge(.05, f), e1 = edge(.34, f), e2 = edge(.66, f);
    L = mix(vec3(.37, .335, .44), mix(vec3(1.32, 1.08, .78), vec3(2.08, 1.77, 1.31), e2), e1) * e0 * (.80 + .40 * sat(f)) * s * mix(key, vec3(1.), .25 * sumK / sumF);
  }
  if (uAfar > .5) L = max(L, lit * sat(.78 - max(a.S.y, 0.) * .125 - max(-a.S.y, 0.) * .30 + wob * .35 + .1) * vec3(1.5, 1.24, .90)); // seen from far away a lit town glows from its street up
  L = min(L * 1.12, vec3(2.45, 2.0, 1.42)); if (a.more > 1.5) L *= .42;
  o.lit = lit; o.sh = sh; o.gl = gl; o.glow = glow; o.L = L; o.base = mix(asleep, awake, lit); if (a.more > 1.5) o.base *= .72;
  return o;
}
`
/** from paint and light to the finished colour */
export const FINISH = /* glsl */ `
/** what smooth things mirror: dark paint mirrors strongly, pale paint hardly, rust and ink never */
vec3 mirror(vec3 alb) { return vec3(1., .80, .78) * (.045 + .36 * clamp(1. - dot(alb, vec3(.3333)) / .17, 0., 1.)); }

/** The finished colour: paint a (as drawn, not linear) in the light o. ink: how much of the dot is a drawn line, rust: how much is worn. */
vec3 finish(vec3 paint, inout Light o, Place a, float ink, float rust) {
  vec3 alb = lin(paint), L = o.L, base = o.base, N = a.N, V = a.V; float wobf = a.brush.y, bristle = a.brush.z, lit = o.lit;
  float blue = sat((max(alb.g, alb.b) - alb.r) / (max(alb.g, alb.b) + .01) * 1.3); L = mix(L, vec3(dot(L, vec3(.34, .50, .16))) * vec3(.96, 1.02, 1.0), .62 * blue); // a warm lamp would turn blue paint gray. It stays blue, only paler
  float held = max(lit, sat(dot(L, vec3(.6)))); alb = mix(mix(vec3(.257 * quiet(dot(alb, vec3(.25, .60, .15)) + .002)), alb, .16), alb, held); // without light there is hardly any colour, and pale and dark paints move closer together
  if (uDay > .5) { float sky = .5 + .5 * N.y; vec3 to = normalize(vec3(-.45, .62, .64)); base = vec3(.42, .47, .62) * (.45 + .55 * sky); L = vec3(1.55, 1.32, .98) * mix(DARK * 1.6, vec3(1.), o.sh) * edge(.12, dot(N, to) + bristle * .22) * (.55 + .45 * max(dot(N, to), 0.)); lit = 1.; held = 1.; }
  // the dark where a thing meets the ground
  float foot = mix(.45, 1., smoothstep(0., .34, a.S.y + wobf * .1 + max(N.y, 0.) * 9.)); L *= foot; base *= foot;
  // the cool light from behind the houses, pale lilac: we get it where we look along a thing that faces up, a step, a ledge, the upper edge of a log. By night the moon has only a little of it left
  float fres = 1. - max(dot(N, V), 0.), f2 = fres * fres; fres *= f2 * f2; vec3 rim = vec3(.80, .86, 1.30) * a.behind * mix(.05, .40, lit) * fres * smoothstep(0., .3, N.y) * (1. - ink) * foot;
  vec3 sum = (alb + .002) * (base + L) + vec3(.105, .088, .064) * min(o.glow, 1.4) * (1. - ink) * smoothstep(.0, .05, dot(alb, vec3(.333))); // even black paint catches a breath of light, only the outline stays black
  float hot = max(sum.r, max(sum.g, sum.b)); if (hot > 1.) sum = mix(sum / hot, vec3(1., .97, .88), min(.8, (hot - 1.) * .55) * smoothstep(.22, .60, sum.g / hot)); // too much light turns to warm white, never to yellow; red stays red
  o.held = held; o.lit = lit; o.L = L;
  return srgb(sum + rim + mirror(alb) * a.shine * (1. - ink) * (1. - rust) * (vec3(4.2, 3.7, 2.9) * smoothstep(.30, .42, o.gl + bristle * .10) * o.sh + mix(vec3(.34, .29, .27) * (base + L * .5), base + L * .35, smoothstep(-.3, .5, reflect(-V, N).y))));
}
`
export const LIGHT = HELP + SHADE + LAMPLIGHT + FINISH
