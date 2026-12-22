/**
 * A face is drawn on the head by the shader, so it can't float, slide or show a seam, and
 * it stays sharp from across the street to right in front of you. Everything is measured
 * in half heads from the middle of the face: x round the head, y up. The numbers come
 * from the free corners of the person's bones (`world/folk/face.ts` fills them in).
 *
 *   1 eyes: how far apart, how high, half width, half height      2 lids: upper left, upper right, lower left, lower right (1 open, 0 shut)
 *   3 gaze across, gaze up, size of the pupil, size of the iris   4 brows: how far apart, how high, half length, thickness
 *   5 brow turn left, right, brow lift left, right                6 mouth: across, height, half width, open
 *   7 corners up, roundness, one corner higher, teeth             8 blush, lines of age, freckles, lashes
 *   9 closed by laughing, tongue, how bushy the brows are, lines under the eyes       10 colour of brows, colour of iris, brow arch, gap between the front teeth
 *  11 shape of the eye: a lid like a straight line, outer corner up, pointed like an almond, white of the eye (0: a bead)
 *  12 lips: how full, how much colour      13 shade of a hat or hood: how low, how bent, how far round (hood), how strong
 *
 * What it gives back is paint, not light: a colour for the day, a colour for the night and
 * how much of it covers the skin. Whoever does the shading, in steps or in soft tones, goes over it.
 */
export const FACE_GLSL = /* glsl */ `
struct Paint { vec3 day; vec3 dark; float on; float blush; };
vec4 facts(int i) { return texelFetch(tBone, ivec2(i * 4 + 3, vRow), 0); }
/** laid over what is there: a shape with a soft rim one pixel wide */
void over(inout Paint p, vec3 day, vec3 dark, float a) { a = clamp(a, 0., 1.); float t = a + p.on * (1. - a); p.day = mix(p.day, day, a / max(t, 1e-4)); p.dark = mix(p.dark, dark, a / max(t, 1e-4)); p.on = t; }
float fill(float d, float px) { return clamp(.5 - d / px, 0., 1.); }
/** a stroke of the brush along the x axis from -1 to 1, fat where told: d is the distance from its middle line, w its half width */
float brush(float d, float w, float t, float px) { w = max(w, .62 * px); return fill(max(abs(d) - w, (abs(t) - 1.) * 9. * w), px); }

/** the edge of the upper lid at t (-1 at the nose, 1 at the ear) for an eye half as high as B */
float lidOf(float t, float B, float up, float laugh, vec4 H) {
  float k = clamp(1. - t * t, 0., 1.), arc = pow(k, mix(.5, .92, H.z)) * (1. + .08 * t);
  float shutY = mix(-.30 * B - .30 * B * k, -.35 * B + .75 * B * k, laugh); // shut by sleep hangs, shut by laughing arches
  float soft = mix(shutY, B * arc, up), hard = min(B * arc, B * (-.42 + 1.42 * up)); // a heavy lid cuts the eye off in a straight line
  return mix(soft, hard, H.x * smoothstep(.05, .35, up) * (1. - laugh));
}
/** How much of the light a hat, a hood or a scarf takes from the face: 1 in its shade. */
float hatShade(vec2 p) {
  vec4 K = facts(13); if (K.w <= 0.) return 0.;
  float d = p.y - (K.x - K.y * p.x * p.x); if (K.z > .01) d = max(d, length(p * vec2(1., .86)) - K.z);
  return step(0., d) * K.w;
}

Paint faceOf(vec2 p, vec3 skinShade, vec3 skinDark, float px) {
  Paint o = Paint(vec3(0.), vec3(0.), 0., 0.);
  vec4 E = facts(1), Li = facts(2), G = facts(3), Br = facts(4), Bt = facts(5), Mo = facts(6), Mt = facts(7), S = facts(8), X = facts(9), C = facts(10), H = facts(11), Lp = facts(12);
  // a small head gets fewer and bolder strokes, the way anybody draws a small face with the same pen: bigger eyes,
  // brows and mouth that say more, and no wrinkles
  float small = smoothstep(.020, .055, px);
  E.zw *= 1. + vec2(.20, .26) * small; Br.y += .075 * small; Br.z *= 1. + .20 * small; Br.w *= 1. + .75 * small; Bt.xy *= 1. + .30 * small; Bt.zw *= 1. + .40 * small;
  Mo.y += .02 * small; Mo.z *= 1. + .30 * small; Mo.w *= 1. + .45 * small; Mt.x *= 1. + .20 * small; S.y *= 1. - small; S.x *= 1. + .15 * small;
  vec3 line = vec3(.105, .050, .135), lineN = vec3(.030, .032, .100), white = vec3(1., .965, .880), whiteN = vec3(.800, .780, .900);
  vec3 wrink = mix(skinShade, line, .45), wrinkN = mix(skinDark, lineN, .5);

  // ---- age and weather, thin and kind
  float age = S.y;
  if (age > .02) {
    vec2 q = vec2(abs(p.x), p.y); float a = 0.;
    for (int i = 0; i < 2; i++) { float k = float(i); vec2 r = q - vec2(E.x + E.z * 1.32, E.y + E.w * (.18 - k * .62)); float t = r.x / .085; a = max(a, brush(r.y - (.35 - k * .75) * r.x - .004, .010 * (1. - .5 * t), t - 1., px) * step(0., r.x)); }
    for (int i = 0; i < 2; i++) { float k = float(i), y = Br.y + .20 + k * .125; float t = p.x / (.42 - k * .10); a = max(a, brush(p.y - y - .030 * cos(p.x * 5.) , .010 * (1. - t * t), t, px) * .8); }
    { vec2 r = q - vec2(Mo.z + .13 + .03 * Mt.x, Mo.y + .11); float t = r.y / .17; a = max(a, brush(r.x - .055 * (1. - t * t) + .03 * t, .011 * (1. - t * t * .7), t, px)); }
    over(o, wrink, wrinkN, a * min(1., age * 1.3) * .62);
  }
  if (X.w > .02) { vec2 r = vec2(abs(p.x) - E.x, p.y - E.y + E.w * 1.22 + .012); float t = r.x / (E.z * .92); over(o, wrink, wrinkN, brush(r.y - .055 * t * t, .0115 * (1. - .7 * t * t), t, px) * X.w * (1. - small) * .62); }
  // ---- cheeks
  { vec2 q = vec2(abs(p.x) - E.x - .20, p.y - E.y + E.w + .17 - .05 * Mt.x); o.blush = fill((length(q / vec2(.185, .125)) - 1.) * .12, px * 1.5) * S.x; }
  if (S.z > .02) { // freckles: a handful, of different sizes
    vec2 q = vec2(abs(p.x) - E.x * .80, p.y - E.y + E.w + .115), g = q / vec2(.098, .080); vec2 id = floor(g); float r = fract(sin(dot(id, vec2(12.9, 78.2)) + sign(p.x) * 3.7) * 43758.5), k = fract(r * 91.7);
    float d = length((fract(g) - .5 - (vec2(r, k) - .5) * .55) * vec2(.098, .080)) - mix(.008, .0165, k); over(o, mix(skinShade, line, .12), mix(skinDark, lineN, .3), fill(d, px) * step(.42, fract(r * 7.3)) * step(length(q / vec2(.30, .125)), 1.) * S.z * .8);
  }

  // ---- eyes
  for (int s = 0; s < 2; s++) {
    float sd = s == 0 ? -1. : 1.; vec2 q = vec2((p.x - sd * E.x) * sd, p.y - E.y); // x grows towards the ear
    q = mat2(cos(H.y), -sin(H.y), sin(H.y), cos(H.y)) * q; // the outer corner sits higher or lower
    float A = E.z, B = E.w, up = s == 0 ? Li.x : Li.y, lo = s == 0 ? Li.z : Li.w;
    if (H.w < .5) { q -= vec2(G.x * sd * A * .30, G.y * B * .26); } // a bead looks with all of itself
    float t = q.x / A, k = clamp(1. - t * t, 0., 1.), arc = pow(k, mix(.5, .92, H.z));
    float shutY = mix(-.30 * B - .30 * B * k, -.35 * B + .75 * B * k, X.x);
    float U = lidOf(t, B, up, X.x, H), W = mix(shutY, -B * arc * .94, lo);
    float sl = (U - lidOf(t + .02, B, up, X.x, H)) / (.02 * A); // steepness, by looking a little further
    float steep = 1. / sqrt(1. + min(sl * sl, 9.));
    float open = U - W;
    float ball = max((length(vec2(q.x / A, q.y / B)) - 1.) * min(A, B), max((q.y - U) * steep, (W - q.y)));
    // the lid itself, a shade darker than the skin
    float socket = (length(vec2(q.x / (A * 1.10), (q.y - .02) / (B * 1.10))) - 1.) * min(A, B);
    over(o, mix(skinShade, line, .06), skinDark, fill(max(socket, -(q.y - U) * steep), px) * step(open, 1.86 * B) * .27);
    if (open > .02 * B && H.w < .5) { // a bead: dark all through, with the light in it
      over(o, line * .8, lineN * .7, fill(ball, px));
      over(o, vec3(.36, .19, .20), lineN * 2., fill(max(ball + B * .16, -(length((q - vec2(0., B * .42)) * vec2(B / A, 1.)) - B * .92)), px) * step(px, B * .12));
      vec2 hl = q * vec2(sd, 1.) - vec2(-.30 * A, .40 * B); over(o, white, white, fill(max(length(hl) - max(.27 * B, px * .8), ball), px)); over(o, white * .9, white * .9, fill(max(length(hl + vec2(-.62 * A, .82 * B)) - .11 * B, ball), px) * step(px, B * .07));
    } else if (open > .02 * B) {
      over(o, white, whiteN, fill(ball, px));
      // the shade the lid throws on it
      over(o, mix(white, skinShade, .42), whiteN * .72, fill(max(ball, -(q.y - U) - B * .26), px));
      vec2 c = vec2(G.x * A * .50 * sd, G.y * B * .46 - (1. - up) * B * .16), r = q - c;
      float iris = length(r * vec2(1.06, 1.)) - G.w * B, pup = length(r * vec2(1.06, 1.)) - G.z * B;
      vec3 tint = C.y < .5 ? vec3(.30, .135, .115) : C.y < 1.5 ? vec3(.150, .235, .330) : C.y < 2.5 ? vec3(.165, .300, .215) : vec3(.215, .135, .310);
      over(o, tint, lineN * 1.4, fill(max(iris, ball), px));
      over(o, tint * 1.75, lineN * 2.6, fill(max(max(iris + G.w * B * .16, -(length((r - vec2(0., B * G.w * .42)) * vec2(1., 1.1)) - B * G.w * .92)), ball), px) * step(px, B * .10));
      over(o, line * .7, lineN * .6, fill(max(pup, ball), px));
      vec2 hl = q * vec2(sd, 1.) - c * vec2(sd, 1.) - vec2(-.34, .36) * G.w * B;
      over(o, white, white, fill(max(length(hl) - max(.27 * G.w * B, px * .75), ball), px));
      over(o, white * .92, white * .9, fill(max(length(hl + vec2(-.62, .72) * G.w * B) - .11 * G.w * B, ball), px) * step(px, B * .05));
    }
    // the upper lid is the one strong line of the face; it leans on the outer corner
    float w = .030 * (.62 + .55 * smoothstep(-.9, .7, t)) * (1. - .55 * smoothstep(.55, 1.12, t)) * (1. + .25 * S.w), tt = (q.x + .012) / (A * 1.07);
    over(o, line, lineN, brush((q.y - U) * steep, w, tt, px));
    over(o, mix(line, wrink, .35), lineN, brush(q.y - W, .012, (q.x - A * .12) / (A * .70), px) * (.35 + .65 * step(open, .02 * B)) * step(.0, open));
    if (S.w > .3) for (int i = 0; i < 2; i++) { float f = float(i); vec2 r = q - vec2(A * (1.0 - f * .16), U + .010); float d = dot(r, normalize(vec2(-.62 + f * .12, .86))); float al = dot(r, normalize(vec2(.86, .62 - f * .12))) / .055; over(o, line, lineN, brush(d, .012 * (1. - al * .5), al - 1., px) * step(0., al) * step(.1, up)); }
  }

  // ---- brows
  for (int s = 0; s < 2; s++) {
    float sd = s == 0 ? -1. : 1.; vec2 q = vec2((p.x - sd * Br.x) * sd, p.y - Br.y - (s == 0 ? Bt.z : Bt.w)); float a = s == 0 ? Bt.x : Bt.y;
    q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float t = q.x / Br.z;
    float w = Br.w * (1.05 - .55 * smoothstep(-.2, 1.1, t)) * (.72 + .28 * smoothstep(-1.05, -.6, t));
    { float h = q.x / .052 + q.y * 9., f = fract(h), n = fract(sin(floor(h) * 12.9) * 437.6); w *= 1. + X.z * (1. - small) * ((f < .7 ? f / .7 : (1. - f) / .3) * (.35 + .5 * n) - .22); } // bushy ones are drawn hair by hair
    vec3 day = C.x < .5 ? line : C.x < 1.5 ? vec3(.93, .87, .80) : C.x < 2.5 ? vec3(.38, .155, .105) : C.x < 3.5 ? vec3(.56, .11, .13) : vec3(.545, .235, .115);
    vec3 dark = C.x > .5 && C.x < 1.5 ? vec3(.50, .48, .72) : lineN;
    over(o, day, dark, brush(q.y - C.z * (1. - t * t), w, t, px));
  }

  // ---- mouth
  {
    vec2 q = p - Mo.xy; float w = Mo.z, t = q.x / w, k = clamp(1. - t * t, 0., 1.), b = mix(k, sqrt(k), Mt.y), rise = Mt.x * .16 * (w / .24);
    float base = rise * t * t - rise * .45 + Mt.z * .055 * t * (1. + .5 * t), U = base + Mo.w * .30 * b, W = base - Mo.w * b;
    float st = 1. / sqrt(1. + pow(2. * rise * t / w, 2.)), in_ = max(max(q.y - U, W - q.y), (abs(t) - 1.) * w);
    if (Lp.x > .02) { // lips: the upper one with its bow, the lower one full
      float fat = Lp.x * (1. - .25 * small), tk = q.x / (w * 1.03), kk = clamp(1. - tk * tk, 0., 1.), top = U + fat * .058 * kk * (1. + .30 * cos(tk * 5.5) - .25), bot = W - fat * .098 * kk;
      float d = max(max((q.y - top) * .9, (bot - q.y) * .9), (abs(tk) - 1.) * w);
      over(o, mix(skinShade, vec3(.66, .17, .24), Lp.y), mix(skinDark, lineN, .25), fill(d, px));
      over(o, mix(skinShade, vec3(1., .66, .60), .55), skinDark, fill(max(length((q - vec2(-.25 * w, W - fat * .040)) / vec2(w * .26, fat * .020)) * .02 - .02, -.5), px) * step(px, .02));
    }
    if (Mo.w > .015) {
      over(o, vec3(.250, .055, .125), vec3(.045, .030, .100), fill(in_, px));
      over(o, vec3(.890, .335, .360), vec3(.170, .130, .330), fill(max(in_, (length((q - vec2(.02 * w, W * .55 + base * .45 - Mo.w * (.62 - .35 * X.y))) / vec2(w * .66, Mo.w * .55)) - 1.) * Mo.w * .5), px) * step(.02, X.y));
      over(o, white, whiteN * .9, fill(max(in_, U - q.y - min(Mt.w * .11, Mo.w * .42)), px) * step(.03, Mt.w) * (1. - step(.02, C.w) * fill(abs(q.x - .012) - max(C.w, px * .4), px)));
      over(o, line, lineN, brush((q.y - U), .0155, t, px)); over(o, line, lineN, brush((q.y - W), .0165, t, px));
    } else over(o, line, lineN, brush((q.y - base) * st, .0215 * (1. - .55 * t * t), t, px));
    // the little dents a smile makes
    float dent = clamp(abs(Mt.x) * 1.4 - .25, 0., 1.); vec2 r = vec2(abs(q.x) - w * 1.02, q.y - (rise * .55)); over(o, line, lineN, brush(r.x + 1.3 * r.y * sign(Mt.x) * .4, .0115, r.y / .040, px) * dent);
    // and the shade under the lower lip
    float l = min(W, base) - .075; over(o, wrink, wrinkN, brush(q.y - l - .018 * (q.x / (w * .4)) * (q.x / (w * .4)), .0095, q.x / (w * .38), px) * .45 * step(px, .02));
  }
  return o;
}
`

/**
 * Cloth. Every pattern may push the surface about (the light then does the rest), draw a seam,
 * and show a second colour. Coordinates are metres along and up the garment.
 */
export const CLOTH_GLSL = /* glsl */ `
struct Cloth { vec2 push; float line; float alt; };
float seamOf(float f, float w) { float a = fwidth(f) + 1e-6; return (1. - smoothstep(w - a * .6, w + a * .6, abs(f))) * smoothstep(3.2, 1.2, a / w); }
float inside(float d) { float a = fwidth(d) + 1e-6; return clamp(.5 - d / a, 0., 1.); }
Cloth cloth(int pat, vec2 p) {
  Cloth o = Cloth(vec2(0.), 0., 0.);
  if (pat == 25) { // quilted: fat diamonds, stitched
    float g = .112; vec2 r = vec2(p.x + p.y, p.y - p.x) * .7071 / g, f = fract(r) - .5, q = f * f * f * 4.4;
    float far = smoothstep(.5, .16, max(fwidth(r.x), fwidth(r.y)));
    o.push = vec2(q.x - q.y, q.x + q.y) * .62 * far;
    vec2 e = (.5 - abs(f)) * g; float dash = step(.24, fract((e.x < e.y ? r.y : r.x) * 5.)); o.line = max(seamOf(e.x, .0034), seamOf(e.y, .0034)) * mix(1., dash, .85) * .9;
  } else if (pat == 26) { // ribbed knitting
    float g = .021, x = fract(p.x / g) - .5, far = smoothstep(.6, .2, fwidth(p.x / g)); o.push = vec2(x * 1.7, 0.) * far; o.line = seamOf((.5 - abs(x)) * g, .0022) * .9 * step(.18, fract(p.y / .03 + floor(p.x / g) * .37));
  } else if (pat == 27) { // small flowers, thrown about
    float g = .155; vec2 q = p / g; q.x += .5 * floor(mod(floor(q.y), 2.)); vec2 id = floor(q), c = fract(q) - .5; c += (vec2(hash(id + 2.), hash(id + 9.)) - .5) * .30; float a = atan(c.y, c.x) + hash(id) * 6., r = length(c);
    o.alt = inside((r - .165 - .062 * cos(a * 5.)) * g) * (1. - inside((r - .062) * g)); o.line = seamOf((r - .062) * g, .0032) * .8;
  } else if (pat == 28) { // a wide check
    float g = .15; vec2 q = abs(fract(p / g) - .5) * g; o.alt = max(inside(q.x - .021), inside(q.y - .021)) * .62; o.line = max(seamOf(q.x - .052, .0028), seamOf(q.y - .052, .0028)) * .7;
  } else if (pat == 29) { // dots
    float g = .092; vec2 q = p / g; q.x += .5 * mod(floor(q.y), 2.); o.alt = inside((length(fract(q) - .5) - .22) * g);
  } else if (pat == 30) { float g = .088; o.alt = inside((abs(fract(p.y / g) - .5) - .25) * g); } // a sailor's stripes
  else if (pat == 31) { // rough wool: a few short hairs of the weave, never everywhere
    vec2 q = p / vec2(.05, .034); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), c = fract(q) - .5; float h = hash(id * 1.31); o.line = seamOf((c.y + c.x * .35) * .034, .0028) * step(abs(c.x), .20 + .12 * h) * step(.60, h) * .75;
  } else if (pat == 32) { // corduroy
    float g = .030, x = fract(p.x / g) - .5, far = smoothstep(.6, .2, fwidth(p.x / g)); o.push = vec2(x * .9, 0.) * far; o.line = seamOf((.5 - abs(x)) * g, .0018) * .6;
  } else if (pat == 33) { float g = .098; o.alt = inside((abs(fract(p.x / g) - .5) - .25) * g); } // stripes that run down
  return o;
}
`
