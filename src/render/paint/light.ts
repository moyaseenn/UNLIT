// The light of the painted world, one piece of code for everything in it: houses (shaders.ts) and living bodies (body.ts).
// On a house it is the light the practice was painted for (table/HOW-light-and-metal.md, measured on her official pictures):
//   finished = paint x (lamp x angle x shadow + soft light) + the lamp and the sky as in a mirror + a cool light from behind.
// It turns softly inside a shape. No steps, no rings, nothing frayed: what looks strong is the paint. Shade is a warm dark of the same colour.
// Ours are three things she doesn't need: how much of the lamp there is comes from the town's lamps (all of them make one light from one side, and one of them throws the shadow),
// the night with its violet and its moon, and ONE hard brushed border, where the light ends and nothing holds you any more.
// Everything here is written into a shader that has FINE (strong computers) or LITE (weak ones) or neither.
import { LAMPS, ZONES } from '../shaders'
import { PASSERS } from './passers'

export const HEAD = `precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
`
/** Who can carry a light through the dark, and the uniform each one has for its own: we, the other lamplighter, and whoever lives here and calls us with a lamp (world/handlamp.ts). Nobody ever takes anybody else's place, so everyone with a burning lantern is lit, and the wall beside them too */
export const CARRIED = ['uLantern', 'uOther', 'uHost'] as const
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
/** The lamp seen in a surface: metal and lacquer get a small white spot with a hard border, rough things a wide weak one. e: how narrow (names.ts works it out from how smooth a strip is) */
float spot(vec3 n, vec3 v, vec3 to, float e) { return dot(n, to) > 0. ? .0775 * (e + 4.) * exp2(e * (dot(n, normalize(v + to)) - 1.)) : 0.; }
uniform sampler2D tNoise; uniform float uDay; uniform vec3 uMoonDir, uKey, uAway, uFront; // uKey: to the light that throws the street's shadow. uAway: level, away from it. uFront: from the houses to the street
float noise(vec2 p) { return texture(tNoise, p).r; }
// a small factor on purpose: some compilers add the result to a coordinate before they take the fraction, and with the usual 43758 that leaves steps of 1/256
float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 143.7585); }
float edge(float e, float x) { float w = fwidth(x) * .75 + 1e-5; return smoothstep(e - w, e + w, x); }
float sat(float x) { return clamp(x, 0., 1.); }
float quiet(float x) { x = sqrt(x); return sqrt(x * sqrt(x)); } // x to the power of .375
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 srgb(vec3 c) { c = sqrt(clamp(c, 0., 1.)); vec3 q = sqrt(c); return max(.585122381 * c + .783140355 * q - .368262736 * sqrt(q), 0.); } // the same curve to within 1 of 255, without a power
const vec3 LAMP = vec3(2.03, 1.83, 1.40); // one warm lamp
/** what a side gets that no lamp reaches: very little, brown, a little redder on the side away from the lamp. Never blue, never gray */
vec3 soft(vec3 n) { float a = dot(n, uAway); return vec3(.12, .083, .065) + vec3(.0, .01, .025) * max(n.y, 0.) + vec3(.23, .085, .06) * max(a, 0.) + vec3(.02, .02, .015) * max(-a, 0.) + vec3(.06, .04, .02) * max(-n.y, 0.); }

/** Where a dot is and what it's like. W: in the world. S: metres along the street, height, how far behind the front of the houses. N: how it faces, Ns: the same with the paint's own ridges. V: to the eye.
    brush: slow noise, quicker noise, the stroke of paint under it: they fray the one border of the light. grain: metres along and across its paper, and a number of its own: the moon paints along it. more: 1 paving (shares its neighbours' light), 2 it stands behind the houses.
    shine: 0 throws nothing back, up to 1 as lacquer does, 2 bare metal. tight: how narrow, near: the same for a lantern carried past right in front of it, behind: how much of the cool light from behind it takes */
struct Place { vec3 W, S, N, Ns, V, brush, grain; int zone; float more, shine, tight, near, behind; };
/** What falls on it. L: from the lamps, base: soft light, or the night. dir: where the lamps' light comes from, amt: how much of it gets here. lit: the town's light is there, held: some light is there, so it holds you.
    hue: 1 = a lamp, or the orange of a naked flame, fire: how much of the light is that flame's.
    far, own: the same way once more for the street's lamps alone, and for the lanterns we carry with how much of it all is theirs. seen: how much of those lanterns a polished thing mirrors here. A mirror sees every lamp by itself, never one in the middle between two */
struct Light { vec3 L, base, dir, hue, far; vec4 own; float lit, held, amt, fire, calm, seen; };
`
/** the shadow at one place, for a body that asks once at its corners */
export const SHADE = /* glsl */ `
uniform vec3 uShDir; uniform vec4 uShWin; uniform sampler2DShadow tShadow; uniform highp sampler2D tShFar;
/** where a place of the street lies in the shadow picture (cast from the upper left, it only changes when we walk on), and how deep */
vec3 shadowAt(vec3 S) { float k = 2.5 - S.z; return vec3((vec2(S.x + uShDir.x * k, S.y - uShDir.y * k) - uShWin.xz) * uShWin.yw, (S.z + 12.) / 30.); }
bool noShadow(vec3 S, vec3 q) { return uShDir.z < .5 || S.x < -900. || min(q.x, q.y) < .004 || max(q.x, q.y) > .996; }
float shade(vec3 S) { vec3 q = shadowAt(S); return noShadow(S, q) ? 1. : texture(tShadow, vec3(q.xy, q.z - .0024)); }
`
/** the shadow dot by dot: sharp close behind a thing, softer the further it falls, as a real lamp would throw it */
const SHADE_SOFT = /* glsl */ `
#ifdef FINE
  const vec2 DISK[12] = vec2[12](vec2(.204, 0.), vec2(-.261, .239), vec2(.040, -.455), vec2(.328, .428), vec2(-.603, -.107), vec2(.571, -.363), vec2(-.191, .711), vec2(-.363, -.702), vec2(.785, .287), vec2(-.819, .350), vec2(.396, -.848), vec2(.279, .938));
#endif
float shadow(vec3 S) {
  vec3 q = shadowAt(S), a = dFdx(q), b = dFdy(q); if (noShadow(S, q)) return 1.;
  #ifdef LITE
    return smoothstep(.12, .88, texture(tShadow, vec3(q.xy, q.z - .0024)));
  #else // every look compares with the plane the dot lies in, or slanted sides would shade themselves
    float det = a.x * b.y - a.y * b.x; vec2 slope = abs(det) < 1e-14 ? vec2(0.) : clamp(vec2(b.y * a.z - a.y * b.z, a.x * b.z - b.x * a.z) / det, vec2(-13.3, -5.), vec2(13.3, 5.)); // (at most five metres deeper for every metre along)
    #ifdef FINE // first eight looks how far away the thing is that stands in the light
      float way = 0., n = 0.; for (int i = 0; i < 8; i++) { vec2 o = DISK[i + 4] * .16 * uShWin.yw; vec2 e = texture(tShFar, q.xy + o).rg; float d = q.z + dot(slope, o) - .0011 - e.x - e.y / 255.; if (d > 0.) { way += d; n++; } }
      vec2 r = clamp(.04 * 40. * way / max(n, 1.), .034, .24) * uShWin.yw; float s = 0.; // 40: metres along the light for the whole depth of the picture
      for (int i = 0; i < 12; i++) { vec2 o = DISK[i] * r; s += texture(tShadow, vec3(q.xy + o, q.z + dot(slope, o) - .0011)); }
      return smoothstep(.02, .98, s / 12.);
    #else
      vec2 r = .062 * uShWin.yw; float s = texture(tShadow, vec3(q.xy, q.z - .0014)); for (int i = 0; i < 4; i++) { vec2 o = r * vec2(i < 2 ? 1. : -1., (i & 1) == 0 ? .5 : -.5) * (i == 0 || i == 3 ? 1. : 1.) + r * vec2((i & 1) == 0 ? -.5 : .5, i < 2 ? .5 : -.5); s += texture(tShadow, vec3(q.xy + o, q.z + dot(slope, o) - .0014)); }
      return smoothstep(.04, .96, s * .2);
    #endif
  #endif
}
`
/** all lamps, dot by dot */
export const LAMPLIGHT = /* glsl */ `
uniform vec4 uZone[${ZONES}], uSpan[${ZONES}]; uniform vec4 uLamp[${LAMPS}]; uniform vec2 uLampS[${LAMPS}]; uniform int uLampN; uniform vec4 uLantern, uOther, uHost; uniform vec3 uRing[3]; uniform vec3 uBurns; uniform vec3 uFlame; uniform vec4 uBoard, uBlind; uniform vec3 uPost; uniform float uSoft, uAfar, uTown, uDusk, uHush, uMine, uBare; uniform vec4 uGone, uGoneBy; // uBurns: how bright our lantern, the second player's and the one of whoever lives here burn right now, around 1. Only this breathes: a light whose reach wobbles makes its border jump. uFlame: where our flame burns when it's out of its glass. uBoard, uBlind: how many metres a place lies behind the board with the code, and to the right of its left edge as we see it.  uBare: 1 = the flame in our lantern has jumped out of its glass and burns in the open.  uHush: 1 = something important hangs right in front of us (the sign with the code), and everything behind it lowers its voice. uMine: the house that sign hangs on. uGone: up to four other houses whose names it hangs in front of, and uGoneBy how far each of them has faded.  uTown: how much light the whole town makes together. uDusk: 1 = the street, an evening in which only lamps are bright, 0 = one house on a plate with one big lamp (the bench)
${PAST}${PASSERS}
/** One lamp by itself: half as bright at .38 of its reach, a fifth at twice that, a tenth at three times (light spreads out over a ball). d: the way to it */
float lampOn(int i, Place a, out vec3 d) {
  vec4 l = uLamp[i]; d = l.xyz - a.W; float r = dot(d, d), w = l.w * l.w, e = 1. - r / (w * 3.6); if (e < 0.) return 0.;
  float own = 1.; if (a.S.x > -900.) { vec2 only = uLampS[i]; own = smoothstep(0., 1.9, min(a.S.x - only.x, only.y - a.S.x)); if (own <= 0.) return 0.; } // a lamp that belongs to one house stays there, from here to there along the street. Over the last two metres it thins out, so nobody sees a line where it ends
  d *= inversesqrt(max(r, 1e-4)); return own * e * e / (1. + r / (w * .145)) * sat(dot(a.N, d) * .82 + .18); // a little goes round the corner
}
/** Many lamps together: they add up, but nothing gets brighter than bright. And weak light counts for less, the way a photo of a night market shows it: pools of light, and real dark between them */
float glow(float sum) { return 1.25 * (1. - exp2(-2.9 * pow(max(sum, 0.), 1.7))); }
Light lightOn(Place a) {
  Light o; o.hue = vec3(1.); o.fire = o.calm = 0.; float wob = a.brush.x, wobf = a.brush.y, bristle = a.brush.z; vec3 W = a.W, N = a.N;
  // the border of the town's light is brushed: it follows slow noise that stands still in the world, and the strokes of the paint it falls on
  float past = pastOf(uZone[a.zone], uSpan[a.zone], W) + wob * 1.1 + wobf * .25 + bristle * .55;
  if (mod(a.more, 2.) > .5 && past < 0.) { // paving and walls: the light runs on a little past the last lit door, and frays
    float run = 1.7 + wob * 3.4 + wobf * .9 + sin(a.S.y * .9 + a.S.z * 1.3) * .5; vec4 span = uSpan[a.zone]; int ia = max(a.zone - 1, 0), ib = min(a.zone + 1, ${ZONES - 1});
    past = max(past, max(min(pastOf(uZone[ia], uSpan[ia], W) + wob * 1.1, run - (a.S.x - span.x)), min(pastOf(uZone[ib], uSpan[ib], W) + wob * 1.1, run - (span.y - a.S.x))));
  }
  float lit = edge(0., past), sh = shadow(a.S), sky = .5 + .5 * N.y, haze = uTown * mix(1., mix(.25, 1., exp2(-max(a.S.y - 3., 0.) * .32)), uDusk); // the lamps hang low, so the upper floors get less and less of the town's light
  // Every lamp comes from where it hangs. What the whole town throws up into the haze comes softly from one side and is all that throws the houses' shadow
  float sum = 0., hand = 1.; vec3 dir = vec3(0.), d; if (lit > 0.) for (int i = 0; i < uLampN; i++) { float f = lampOn(i, a, d); sum += f; dir += d * f; }
  // whoever stands between a lamp and this place takes that lamp away from it. Two people in front of one lamp take it only once
  float before = sum; if (a.more < 1.5) { int was = -1; float open = 1.; for (int j = 0; j <= uPassN; j++) {
    int i = j < uPassN ? int(uPass[j].x + .5) : -2; if (i != was) { if (open < .999) { if (was == ${LAMPS}) hand = open; else if (lit > 0.) { float f = lampOn(was, a, d) * (1. - open); sum = max(sum - f, 0.); dir -= d * f; } } was = i; open = 1.; }
    if (j < uPassN) open = min(open, past1(j, W));
  } }
  float amt = lit * (haze * sh + glow(sum)); dir = dir * 2. + uKey * haze * (.3 + .7 * sh); o.far = normalize(dir + uKey * .001); o.own = vec4(0.);
  // the lanterns people carry: ours, the other player's, and that of whoever lives here. In the dark their light ends in a hard border: up to there things hold you. In a lit street they only add a little, without a border
  // Each lantern is counted by itself, never one lamp in the middle between them that nobody carries. each: how much of it gets here, how much lands on this side, and how much of it a polished thing mirrors. sums adds them up, top is the strongest
  vec3 sums = vec3(0.), top = vec3(0.), way = vec3(0.); float full = 0., peak = 0., end = 0.; if (a.more < 1.5 && a.S.x < 9e5) for (int i = 0; i < 3; i++) { // (not on a paper in front of the lens: that has a lamp of its own)
    vec4 cl = i == 0 ? uLantern : i == 1 ? uOther : uHost; if (cl.w < .02) continue;
    // the board with the code (on) keeps its light at its own left edge for as long as the flame is out, so it gets bright and dark slowly and not in the moment when the light goes round that edge
    float deep = 9., right = 0., on = 0.; if (i == 0 && uBare > 0.) { deep = dot(uBoard.xyz, W) + uBoard.w; right = dot(uBlind.xyz, W) + uBlind.w; on = smoothstep(.45, .25, abs(deep)) * smoothstep(-.4, -.2, right); }
    // the lantern swings, the middle of its border hardly does (world/life/flame-ring.ts)
    vec3 d = mix(cl.xyz, uPost, on) - W, m = mix(uRing[i], uPost, on) - W; float r = length(d), f = 1. - r / cl.w, far = length(m), rim = 1. - far / cl.w; if (max(f, rim) < -.2) continue;
    // a frayed border can stand still, but it can't travel: it would be torn patches that come and go. So while our flame flies its light ends softly (uSoft), and the strokes come back where it lands
    // And where it falls straight onto a wall it ends softly too, a wall like that is lit or dark all at once
    float head = dot(N, m) / max(far, .01); head = 1. - sqrt(max(1. - head * head, 0.));
    float g = rim + ((noise(W.xz * .23 + W.y * .31) - .5) * .12 + wob * .10 + wobf * .05 + bristle * .10) * min(1., 4.1 / cl.w), w = fwidth(g) * .75 + 1e-5 + .16 * head * head + (i == 0 ? uSoft * .3 : 0.), held = smoothstep(.05 - w, .05 + w, g);
    f = sat(f); f = f * f * (3. - 2. * f); float one = mix(held * (.34 + .80 * f), mix(.34 * f, 1.80 * f / (1. + r * r * .16), uDusk), lit); vec3 to = d / max(r, .01);
    if (i == 0 && uBare > 0.) { // our flame has jumped out of its glass and burns in front of the board with the code
      // what lies behind that board gets nothing of it, the board stands in the way. Its shadow stays where it is while the flame walks about
      float behind = uBare * smoothstep(.15, .5, deep) * smoothstep(-1.2, .1, right), ramp = mix(1., uBare * uBare * (3. - 2. * uBare), on); held *= 1. - behind; one *= (1. - behind) * mix(1., .5, uBare);
      one *= ramp;
      // and it is a small orange fire: a warm pool on the wood right behind it, much less a step further on. Iron and brass get less of it, or they'd turn white
      // (for the board it always burns in front of it, also while it flies round the edge)
      vec3 q = uFlame - uBoard.xyz * max(dot(uBoard.xyz, uFlame) + uBoard.w + .14, 0.) * on - W; float s = dot(q, q), pool = uBare * ramp * (a.shine > 1.5 ? .7 : 3.) / (1. + s * 5.); to = normalize(to * one + q * inversesqrt(s + 1e-4) * pool + 1e-4 * uKey); one += pool; o.fire = sat(uBare * one / max(one + max(amt, 0.), .001)); // (never more than all of it, or the letters would be red)
    }
    end = max(end, held); one *= i == 0 ? uBurns.x : i == 1 ? uBurns.y : uBurns.z; if (i == 0) o.calm = max(uBare, uSoft);
    full += one; peak = max(peak, one); if (i == 0) one *= mix(hand, 1., on * uBare); /* nobody's shadow falls on the code while our flame burns in front of it */ way += to * one;
    vec3 each = one * vec3(1., max(dot(a.Ns, to), 0.), a.shine > .01 ? spot(a.Ns, a.V, to, mix(a.near, min(a.near, 7.), o.calm)) : 0.); sums += each; top = max(top, each);
  }
  // Two lanterns side by side don't look twice as bright, the eye gets used to it. The strongest one counts fully and the others a third. All of them added up took the colour away from what's between them: a blue door was white
  sums = mix(top, sums, .3); full = mix(peak, full, .3); float lan = sums.x; way = normalize(way + uKey * 1e-4); dir = mix(normalize(dir + uKey * .001), way, lan / max(lan + amt, .001));
  // left: how much of all light still gets here past them. Two lamps half fill each other's shadows, so a real one is often hardly there: ours are more than twice as dark on purpose, or nobody would see them
  float left = (amt + lan) / max(lit * (haze * sh + glow(before)) + full, .001); left *= sqrt(left);
  if (a.zone != ${ZONES - 1}) left *= 1. - .40 * uHush; // the last zone is what hangs in front
  o.dir = normalize(dir); o.own = vec4(way, lan / max(lan + amt, .001)); o.seen = sums.z / max(lan, .001); o.amt = (amt + lan) * left; o.lit = lit; o.held = max(lit, end); o.hue = mix(o.hue, vec3(1.22, .60, .20), o.fire); // (a candle is 1850 K: far more orange than a lamp)
  o.L = LAMP * o.hue * mix(vec3(1.), vec3(1.02, .80, .52), uDusk * (1. - smoothstep(.10, .85, o.amt))) * max(o.amt * max(dot(a.Ns, o.dir), 0.) + left * (sums.y - lan * max(dot(a.Ns, way), 0.)), 0.); // nearly white in the middle, then warmer and darker. (what's added is nought for one lantern: two of them from left and right aren't one straight ahead)
  if (a.S.x > 9e5) { // a paper in front of the lens: its lamps have a colour of their own (Ink.lampMore), the night sky's, or that of the flame that stands right over it
    float sky = 0., fire = 0.; for (int i = 0; i < uLampN; i++) { float f = lampOn(i, a, d); if (uLampS[i].y > 2.9e6) fire += f; else if (uLampS[i].y > 1.9e6) sky += f; }
    o.L *= mix(mix(vec3(1.), vec3(.40, .78, 2.70), sky / max(sum, 1e-4)), vec3(1.07, .80, .44), fire / max(sum, 1e-4));
  }
  if (uAfar > .5) o.L = max(o.L, lit * sat(.78 - max(a.S.y, 0.) * .125 - max(-a.S.y, 0.) * .30 + wob * .35 + .1) * vec3(1.5, 1.24, .90)); // seen from far away a lit town glows from its street up
  // the night: hardly anything, blue violet. The moon lays a few broad strokes on what faces it. They follow the grain, are never twice the same, and stop in the middle of things
  float face = max(dot(N, uMoonDir), 0.) * mix(.35, 1., sh), m = 0.; if (o.held < 1.) { // where: whole stretches of a wall get none at all
    float where = smoothstep(.44, .60, noise(vec2(a.S.x * .031 + a.S.z * .02, a.S.y * .083) + a.grain.z * .037));
    m = smoothstep(.585, .635, noise(vec2(a.grain.x * .092 + a.grain.z * .173, a.grain.y * .47 + a.grain.z * .317)) - .10 * (1. - where) + bristle * .16 + wobf * .10) * smoothstep(.42, .70, face);
  }
  vec3 asleep = vec3(.026, .036, .172) * (.55 + .45 * sky) * (1. - .55 * sat(N.y)) + vec3(.082, .124, .400) * (face * .42 + m * 1.25);
  vec3 awake = soft(N); if (uDusk > .5) awake = awake * min(1., .06 + 1.1 * o.amt) + vec3(.050, .062, .135) * (.55 + .45 * sky) + vec3(.030, .044, .110) * face; // the blue of the evening lies over everything, close to a lamp the shade is warm
  o.base = mix(asleep, awake, o.held);
  float u = underfoot(W, N); o.L *= u; o.base *= mix(1., u, .8) * mix(.45, 1., left);
  if (a.more > 1.5) { o.L *= .30; o.base = mix(o.base, vec3(.070, .068, .165) * mix(1., .72, uDusk), .72 * lit); } // the houses behind stand in the night air: quieter and bluer than the street
  return o;
}
`
/** from paint and light to the finished colour */
export const FINISH = /* glsl */ `
/** What else a mirror sees in a lit street: nothing below the horizon, a pale sky above, a warm glow low on the side away from the lamp, three cool windows. By night: the sky, and the moon */
vec3 around(vec3 d, float lit) {
  float away = dot(d, uAway), front = dot(d, uFront); vec3 night = vec3(.035, .050, .150) * smoothstep(-.27, .66, d.y);
  #ifdef FINE
    vec3 g = vec3(away + .947, d.y - .174, front - .271), day = vec3(.02) + vec3(.17, .16, .18) * smoothstep(-.27, .66, d.y) + vec3(1.03, .46, .23) * exp(-(g.x * g.x + g.z * g.z) / .656 - g.y * g.y / .073) * smoothstep(-.22, .02, d.y);
    day += vec3(.68, .99, 1.31) * (exp2(153. * (dot(vec3(away, d.y, front), vec3(-.544, .559, .626)) - 1.)) + exp2(153. * (dot(vec3(away, d.y, front), vec3(.689, .616, -.382)) - 1.)));
    night += vec3(.45, .60, 1.10) * exp2(90. * (dot(d, uMoonDir) - 1.)); return mix(night, day, lit);
  #else
    return mix(night, vec3(.02) + vec3(.20, .17, .18) * smoothstep(-.27, .66, d.y), lit);
  #endif
}
/** The finished colour: paint a (as drawn, not linear) in the light o. o.calm: a flame close by is mirrored wide and weak, and iron next to it glows instead of turning white. Or white spots would flash up everywhere on its way, also right beside a face. ink: how much of the dot is a drawn line, rust: how much is worn. */
vec3 finish(vec3 paint, inout Light o, Place a, float ink, float rust) {
  vec3 alb = lin(paint), N = a.N, V = a.V;
  alb = mix(mix(vec3(.257 * quiet(dot(alb, vec3(.25, .60, .15)) + .002)), alb, .16), alb, o.held); // without light there is hardly any colour, and pale and dark paints move closer together
  if (uDay > .5) { float sh = shadow(a.S); o.dir = o.far = uKey; o.own.w = 0.; o.amt = sh; o.base = vec3(.34, .37, .46) * (.45 + .55 * (.5 + .5 * N.y)); o.L = vec3(1.62, 1.46, 1.16) * max(dot(a.Ns, uKey), 0.) * sh; o.lit = o.held = 1.; o.hue = vec3(1.); o.fire = o.calm = 0.; }
  // the dark where a thing meets the ground
  float foot = mix(.62, 1., smoothstep(0., .42, a.S.y + a.brush.y * .1 + max(N.y, 0.) * 9.)); o.L *= foot; o.base *= foot;
  vec3 c = alb * (o.L + o.base), R = reflect(-V, N), up = N;
  // metal: the darker its paint, the more it mirrors, a little lilac. That's why the white streak only shows on the dark patches. Rust and ink mirror nothing
  float bright = dot(alb, vec3(.3333)), dull = (1. - ink) * (1. - rust); vec3 mirror = (a.shine > 1.5 ? vec3(1., .78, .77) * (.045 + .36 * sat(1. - bright / .17)) : vec3(.038 * a.shine)) * dull;
  float f = 1. - sat(dot(N, V)), f2 = f * f; f *= f2 * f2; // everything mirrors more where we look along it instead of onto it
  // a flat plate mirrors the lamp with its whole face at once. Painted white it would look like a hole, so it never gets more than a soft shine, and the white stays for chains, pipes and hoods
  float flat_ = a.shine > 1.5 ? 1. - smoothstep(.0004, .003, length(fwidth(N))) : 0.;
  if (a.shine > .01) { vec3 white = mirror * LAMP * o.amt * foot * ((1. - o.own.w) * spot(a.Ns, V, o.far, a.tight) + (o.own.w < .01 ? vec3(0.) : o.own.w * mix(vec3(1.), vec3(1.22, .60, .20), min(o.fire / o.own.w, 1.)) * (a.shine > 1.5 ? mix(1., .3, o.calm) : 1.) * o.seen)) + around(reflect(-V, a.Ns), max(o.lit, o.held * .5)) * (mirror + .2 * min(a.shine, 1.) * f * dull); c += mix(white, min(white, vec3(.10, .085, .07)), flat_); }
  // the cool light from behind the houses, pale lilac: we get it where we look along a thing that faces up, a step, a ledge, the upper edge of a log. It lies on the paint and never on a drawn line
  c += vec3(.80, .86, 1.30) * a.behind * mix(.04, .42, o.lit) * smoothstep(.018, .05, bright) * smoothstep(-.1, .3, R.y) * sat(-dot(R, uFront) * 1.6) * smoothstep(0., .3, N.y) * f * (1. - ink) * foot;
  return srgb(c);
}
`
export const LIGHT = HELP + SHADE + SHADE_SOFT + LAMPLIGHT + FINISH
