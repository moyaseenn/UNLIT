// The outline of the painted world, drawn on the finished picture. Every thing has a number, and where two numbers meet there is a line:
// thick on whatever lies behind, as wide as a brush held against the thing itself (so it's thinner far away), fatter below than above, never the same twice. It is black and stays black, no lamp ever shines on it.
// Unlike the old pass nothing here shakes or hangs on the screen: a line belongs to its place in the world, so it stays quiet while we run.
import { SKY } from '../shaders'

const HEAD = 'precision highp float; precision highp int; precision highp sampler2D;\n'
export const PAINT_INK_FRAG = /* glsl */ `${HEAD}
in vec2 uv;
uniform sampler2D tCol, tGeo, tNoise; uniform highp sampler2D tDepth;
uniform vec2 uRes, uTan, uClip, uMoon, uSky; uniform vec4 uCode; uniform float uPx, uLine, uWide, uPen, uFocus, uSeaMode; uniform vec3 uSkyInk[4], uInks[3], uEye; uniform vec4 uPlain, uHeld; uniform mat3 uBasis;
layout(location = 0) out vec4 o0;

float lin(float d) { return uClip.x * uClip.y / (uClip.y - d * (uClip.y - uClip.x)); }
vec3 view(vec2 p, float z) { return vec3((p * 2. - 1.) * uTan * z, -z); }
vec3 dec(vec2 e) { vec2 f = e * 2. - 1.; return vec3(f, sqrt(max(0., 1. - dot(f, f)))); }
float nz(vec2 p) { return texture(tNoise, p).r; }
const vec3 BONE = vec3(.965, .905, .775);
${SKY}
#ifdef FINE
  const int DIRS = 16;
  const vec2 RING[16] = vec2[16](vec2(1., 0.), vec2(0., 1.), vec2(-1., 0.), vec2(0., -1.), vec2(.707, .707), vec2(-.707, .707), vec2(-.707, -.707), vec2(.707, -.707),
    vec2(.924, .383), vec2(.383, .924), vec2(-.383, .924), vec2(-.924, .383), vec2(-.924, -.383), vec2(-.383, -.924), vec2(.383, -.924), vec2(.924, -.383));
#else
  const int DIRS = 8;
  const vec2 RING[8] = vec2[8](vec2(1., 0.), vec2(0., 1.), vec2(-1., 0.), vec2(0., -1.), vec2(.707, .707), vec2(-.707, .707), vec2(-.707, -.707), vec2(.707, -.707));
#endif
const float WEIGHT[9] = float[9](0., .5, .72, .86, 1., 1.25, 1.6, 2.1, .8); // the last one is for things that aren't painted yet

vec4 geoAt(vec2 p) { return texture(tGeo, p); }
float depthAt(vec2 p) { return texture(tDepth, p).r; }
void main() {
  vec4 col = texture(tCol, uv), geo = geoAt(uv); float d0 = depthAt(uv); bool air = d0 >= .99999;
  vec3 c = air ? (uPlain.a > .5 ? uPlain.rgb : sky(uv)) * (1. - clamp(max(col.a, max(col.r, max(col.g, col.b))), 0., 1.)) + col.rgb : col.rgb; // glows and glass hang in front of the sky too
  float bits = floor(geo.a * 255. + .5), code = floor(bits / 16.), low = air ? 9. : mod(bits, 16.), L = air ? 0. : mod(code, 2.), cls = air ? 9. : floor(code * .5);
  bool lives = !air && low < 7.5 && geo.b > .782; // numbers from 200 on: a body (body.ts), eight numbers for each
  bool water = cls == 2. && abs(geo.b * 255. - 3.) < .5; // the sea (sea.ts): it has no outline, but whatever stands before it does
  float z0 = air ? uClip.y : lin(d0), focal = uRes.y / (2. * uTan.y); vec3 n0 = dec(geo.rg), P0 = view(uv, z0);

  #ifndef LITE
  if (lives && L < .5 && cls < 1.5) { // a body on a dark street: its outline is black on black, so a light line runs just inside it. Pale towards the moon, a quiet violet on the other side, drawn by hand: it swells and thins out
    vec3 W0 = uEye + uBasis * P0; float lean = nz(W0.xy * .43 + W0.z * .29), w = clamp(.018 * focal / z0, 1.25 * uPx, 4. * uPx) * (.45 + .85 * lean), n = 0.; vec2 to = normalize(uMoon + vec2(0., .35)), side = vec2(0.);
    for (int i = 0; i < 8; i++) { vec2 q = uv + RING[i] * (w + .5) / uRes; vec4 g = geoAt(q); if (floor(g.b * 31.875 + .002) == floor(geo.b * 31.875 + .002)) continue; float dm = depthAt(q), zm = dm >= .99999 ? uClip.y : lin(dm); if (zm > z0 + .03 + .003 * z0) { side += RING[i]; n++; } }
    if (n > 0.) { float moon = smoothstep(-.05, .30, dot(side / n, to)); c = mix(c, mix(vec3(.30, .33, .62), vec3(.55, .64, .92), moon), mix(.80 * smoothstep(.34, .52, lean), .94, moon)); }
  }
  #endif

  // how far we look around: the widest line there can be at the distance of the street
  float least = max(.62 * uPx, .75) * uLine, r = clamp(uWide * uPen * focal / uFocus * 1.75 * uLine, 1.35 * least + .5, 11. * uPx);
  // a paper held in front of the picture (world/scrap.ts) has the same pen in the street as at the sign, and its line belongs to the paper, not to the place in the world it's passing
  vec2 by = uv - uHeld.xy; bool paper = abs(by.x) < uHeld.z && abs(by.y) < uHeld.w; if (paper) r = max(r, .0088 * uRes.y);
  float ink = 0., inkL = 0., inner = 0., most = 9. * uRes.x / 1600.; vec2 thin = 3.4 * uPx / uRes; bool near = false; // most: no line is ever wider than nine dots of 1600
  for (int i = 0; i < DIRS; i++) {
    #ifdef LITE
      if (i == 4 && !near) break; // weak computers: nothing else to the left, right, above or below, so there is no edge here
    #endif
    vec2 dir = RING[i]; float t = r;
    #ifdef FINE
      if (i > 7) t = r * .5; // the second ring finds what is thinner than a line: ropes, wires, handles
    #endif
    vec4 g = geoAt(uv + dir * t / uRes); if (abs(g.b - geo.b) < .002) continue; near = true;
    // another thing: walk back to where it begins
    float a = 0., b = t; vec4 gb = g;
    for (int k = 0; k < 3; k++) { float m = (a + b) * .5; vec4 q = geoAt(uv + dir * m / uRes); if (abs(q.b - geo.b) < .002) a = m; else { b = m; gb = q; } }
    vec2 pb = uv + dir * b / uRes, pa = uv + dir * a / uRes; float db = depthAt(pb), da = depthAt(pa), zb = db >= .99999 ? uClip.y : lin(db), za = da >= .99999 ? uClip.y : lin(da), slack = .012 + .0035 * min(za, zb);
    float its = clamp((za - zb) / slack * .5 + .5, 0., 1.), bodyA = floor(geo.b * 31.875 + .002), bodyB = floor(gb.b * 31.875 + .002); bool grown = false;
    if (lives && bodyA == bodyB) { float other = floor(floor(gb.a * 255. + .5) / 32.); if (cls == 1. || other == 1.) { float s = .008 + .0012 * min(za, zb); its = clamp((za - zb - s) / s, 0., 1.); grown = true; } } // an arm that grows out of a shoulder: no line there, only where it hangs in front of the body
    if (low < .5 && za < zb) continue; // what asked for no line (a leaf, a feather) doesn't get half of its neighbour's either
    if (its < .04) continue; // what lies in front draws its line on what lies behind; where two things touch, each carries half of it
    #ifndef LITE
    if (its < .97 && !air && !grown) { // two things that touch. Where one only peeps out of the other by a hair (two round shapes that cross at a flat angle), that is no thing with an outline, only a slip: hardly wider than the line itself, either there or here
      vec2 on = pb + dir * thin, side = vec2(-dir.y, dir.x) * thin, in1 = pb + dir / uRes;
      if (abs(geoAt(on).b - geo.b) < .002 || abs(geoAt(uv - dir * thin).b - gb.b) < .002 || (abs(geoAt(in1 + side).b - geo.b) < .002 && abs(geoAt(in1 - side).b - geo.b) < .002)) continue;
    }
    #endif
    float bg = floor(gb.a * 255. + .5), cg = floor(bg / 16.), kind = floor(cg * .5), lw = mod(bg, 16.); if (kind > 1.5 || (cls > 1.5 && cls < 8.5 && !water && !(paper && zb < 2.9))) continue; // stars, clouds and glowing letters have no outline, and nothing has one on them but a paper in front of the lens
    bool held = paper && zb < 2.9; vec3 W = held ? vec3((pb - uHeld.xy) * uRes * 13.7 / uRes.y, 3.) : uEye + uBasis * view(pb, zb); float hand = .74 + .52 * nz(W.xy * .43 + W.z * .29); // the brush leans harder in places, always in the same ones
    if (lw < .5) continue; // it asked for no line at all
    float wide = lw < 7.5 && gb.b > .782 ? min(uWide * uPen, .0125) : uWide * uPen; // a body has a finer pen than a house: about a hundredth of how tall somebody is, from near and from far, else a face from across the street is all outline
    float w = (held ? .0046 * uRes.y : wide * focal / zb) * WEIGHT[int(min(lw, 8.))] * hand * (dir.y > .1 ? 1.32 : dir.y < -.1 ? .80 : 1.);
    // heavy where a thing stands against something far behind it. Where it only lies on its neighbour the brush is thin, tapers and lifts off in places: a key, a hinge, a cat's leg is not fenced in
    float gap = za - zb, near2 = 1. - smoothstep(.10, .50, gap); w *= mix(1., .62, near2) * (1. - smoothstep(.56, .70, nz(W.xy * .71 + W.z * .53 + 3.7)) * near2 * near2 * (grown ? 0. : .9)); if (water) w *= smoothstep(.15, .7, gap); if (w < .35 * uPx) continue; // (where the water touches the quay or a hull there is foam and no line, so a line runs out into it)
    w = min(max(w, least * min(1., WEIGHT[int(min(lw, 8.))] * 2.)), most) * its;
    float x = clamp(w * uLine + .5 - b + (b - a) * .5, 0., 1.); if (x > ink) { ink = x; inkL = mod(cg, 2.); inner = near2; }
  }
  if (low > 7.5 && low < 8.5 && !air && cls < 1.5) { // old, unpainted things keep a thin line along their folds, and in the dark a thin blue-violet edge towards the moon (bone white is only for what you can stand on)
    float e = 0.; for (int i = 0; i < 4; i++) { vec2 p = uv + RING[i] * least / uRes; vec4 g = geoAt(p); if (abs(g.b - geo.b) < .002) e += max(step(dot(n0, dec(g.rg)), .8), step(.035 + z0 * .0022, abs(dot(n0, view(p, lin(depthAt(p))) - P0)))); }
    c = mix(c, L > .5 ? uInks[0] : uInks[2], smoothstep(0., 1.6, e) * mix(.45, .92, L));
    if (L < .5) { float w = clamp(2.6 * uPx * clamp(pow(17. / z0, .62), .3, 1.6), .9 * uPx, 5. * uPx); vec2 to = normalize(uMoon + vec2(0., .35)); float dm = depthAt(uv + to * w / uRes), zm = dm >= .99999 ? uClip.y : lin(dm); c = mix(c, mix(vec3(.47, .47, .78), vec3(.36, .36, .66), clamp((z0 - 24.) / 14., 0., .86) * (1. - uSeaMode)), step(.32 + z0 * .014, zm - z0 - w * z0 * uTan.y * 3. / uRes.y / max(.12, n0.z))); }
  }
  c = mix(c, mix(c, mix(uInks[2], uInks[0], L), .7), low == 8. && !air && !water ? col.a : 0.); // (not on the sea: whatever glass stood in front of it got a blue box there, from the horizon down)
  // outside the line is black. A thin one inside a house is what the paint beside it would be without any light: brown on wood, dark green on a painted board, charcoal on steel
  vec3 pen = inkL > .5 ? uInks[0] : uInks[1]; pen = mix(pen, pen + c * vec3(.19, .15, .15) + vec3(.030, .016, .010) * inkL, inner * inkL);
  c = mix(c, pen, ink);

  // the code scene: the world steps back where the writing hangs
  if (uCode.x > 0.) {
    vec2 k = (uv - uCode.yz) / vec2(.40, .46); float m = 1. - smoothstep(.25, 1.25, length(k)); m *= uCode.x * (1. - .72 * smoothstep(.62, .80, dot(c, vec3(.3, .5, .2))) * (air || cls > 1.5 ? 1. : 0.));
    float g = dot(c, vec3(.3, .5, .2)); c = mix(c, mix(vec3(.062, .074, .220), vec3(.105, .118, .315), smoothstep(.0, .55, g)), m * .84);
  }
  o0 = vec4(c, 1.);
}`
