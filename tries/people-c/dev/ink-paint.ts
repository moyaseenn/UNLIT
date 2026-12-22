// The paint of the ink test. One program for all ways, so the only difference you see is how the black gets there.
//   way 0: as in the game today (one step of shade, no black)
//   way 1: black computed the plain way, from the real normal
//   way 2: "the skin knows": every point carries from where light can reach it, plus the teeth of a dry brush
//   way 3: "drawn": a shadow drawn once per kind of part, turned round the part so it faces away from the lamp
export const BONES = 16, PARTS = 24

export const VERT = /* glsl */ `
precision highp float; precision highp int;
in vec3 position, normal, plain; in vec4 open, part, mass, bone, weight; in vec2 round;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix, uBones[${BONES}];
uniform vec3 uLampAt[${BONES}], uKeyAt[${BONES}];
uniform float uHull, uLine, uDot;
out vec3 vW, vN, vRealN, vPlain, vLamp, vKey; out vec4 vOpen; out vec2 vRound, vRun; out vec3 vMass; flat out ivec2 vWhat; out float vDeep;
void main() {
  ivec4 b = ivec4(bone + .5);
  mat4 S = uBones[b.x] * weight.x + uBones[b.y] * weight.y + uBones[b.z] * weight.z + uBones[b.w] * weight.w;
  vLamp = uLampAt[b.x] * weight.x + uLampAt[b.y] * weight.y + uLampAt[b.z] * weight.z + uLampAt[b.w] * weight.w;
  vKey = uKeyAt[b.x] * weight.x + uKeyAt[b.y] * weight.y + uKeyAt[b.z] * weight.z + uKeyAt[b.w] * weight.w;
  vec4 w = modelMatrix * (S * vec4(position, 1.));
  vN = normalize(mat3(S) * normal); vRealN = normal; vPlain = plain; vOpen = open; vRound = round; vRun = part.yz; vMass = mass.xyz; vWhat = ivec2(int(part.x + .5), int(mass.w + .5));
  vec4 v = viewMatrix * w; vDeep = -v.z;
  if (uHull > 0.) {
    // thick on big masses and on the side away from the light, thin towards it, never thinner than a dot and a half on the screen
    float away = 1. - .45 * dot(normalize(vLamp + vKey), normal), wide = uLine * mass.y * mix(1., away, step(1.5, uHull));
    wide = max(wide, 1.3 * uDot * vDeep * step(.05, mass.y)); w.xyz += vN * wide; v = viewMatrix * w; v.z -= .006;
  }
  vW = w.xyz; gl_Position = projectionMatrix * v;
}`

export const FRAG = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2DArray;
in vec3 vW, vN, vRealN, vPlain, vLamp, vKey; in vec4 vOpen; in vec2 vRound, vRun; in vec3 vMass; flat in ivec2 vWhat; in float vDeep;
uniform int uWay, uVariant, uOld, uShow; uniform float uHull, uDot, uWarm, uFlow, uDial, uUpTo, uRim, uNight; // the drawing now, the one before, how far it has flowed over; how much less black this person gets; the picture up to this layer, to show the recipe step by step; how strong the cool strokes are; does the outer line turn light where no lamp is (1 = all round, 2 = only towards the moon)
uniform vec3 uPal[18], uGone[2]; uniform float uStreet; // the paints; on a street gone dark (uStreet = 1) only these two blues are left where no lamp is
uniform vec4 uFront[${PARTS}], uAxis[${PARTS}], uKind[${PARTS}]; // front and usual radius; axis and how much of the real folds the light may see; sheet, ball, usual radius, how free of black it stays
uniform sampler2D tBrush, tDepth; uniform sampler2DArray tDrawn;
uniform vec2 uSize, uOrigin, uNearFar; uniform vec3 uLampView, uKeyView, uCoolView; uniform vec3 uLampPos; // seen from the reader: to the lamp, to the light of the black, to the side of the cool strokes
out vec4 o;

/** how steep a field is on the skin (1 = one metre a metre). Where it is flat a stroke must not reach far, or it tears holes. */
float steep(float f) { return min(1., length(vec2(dFdx(f), dFdy(f))) / (uDot * vDeep)); }
/** is this layer of the recipe on? */
float on(float layer) { return step(layer, uUpTo); }
/** a clean step, one dot wide */
float cut(float x) { return clamp(x / max(fwidth(x), 1e-5) + .5, 0., 1.); }
float deep(vec2 p) { float z = textureLod(tDepth, p / uSize, 0.).r; return uNearFar.x * uNearFar.y / (uNearFar.y - z * (uNearFar.y - uNearFar.x)); }

/** the drawn shadow of this part, in metres: x inside the black, y inside the light.
    'sure' says how far to trust it: a light that points along an arm has no side, there the skin decides alone */
vec2 drawing(vec3 n, vec3 key, vec3 lamp, out vec2 sure) {
  int p = vWhat.x; vec4 k = uKind[p]; vec3 a = uAxis[p].xyz, f = uFront[p].xyz, s = cross(f, a); vec2 at, to; sure = vec2(1.);
  if (k.y > .5) {
    vec3 up = normalize(vec3(0, 1, 0) - key * key.y), side = cross(up, key); at = vec2(acos(clamp(dot(n, key), -1., 1.)) / 6.28318 + .5, atan(dot(n, side), dot(n, up)) / 6.28318 + .5);
    to = vec2(acos(clamp(dot(n, lamp), -1., 1.)) / 6.28318 + .5, at.y);
  } else {
    vec2 q = normalize(vec2(dot(n, s), dot(n, f))), l = vec2(dot(key, s), dot(key, f)), m = vec2(dot(lamp, s), dot(lamp, f)); sure = smoothstep(.2, .5, vec2(length(l), length(m))); l = normalize(l); m = normalize(m);
    at = vec2(atan(q.x * l.y - q.y * l.x, dot(q, l)) / 6.28318 + .5, vRun.y); to = vec2(atan(q.x * m.y - q.y * m.x, dot(q, m)) / 6.28318 + .5, vRun.y);
  }
  // one dot on the screen in dots of the sheet: the further away, the simpler the drawing
  float layer = k.x + float((uVariant + p) % 3), old = k.x + float((uOld + p) % 3), big = vMass.x / k.z, far = clamp(log2(uDot * vDeep * 256. / (6.28318 * k.z * big)) + .4, 0., 3.);
  vec2 d = vec2(textureLod(tDrawn, vec3(at, layer), far).r, textureLod(tDrawn, vec3(to, layer), far).g);
  if (uFlow < 1.) d = mix(vec2(textureLod(tDrawn, vec3(at, old), far).r, textureLod(tDrawn, vec3(to, old), far).g), d, uFlow);
  return (vec2(d.x, 1. - d.y) * 2. - 1.) * .06 * big;
}
/** is there something of the body between here and the light, seen from the reader: the drop shadow under an arm, a chin, a brim */
float covered(vec3 dir, float from, float to) {
  vec2 p = gl_FragCoord.xy - uOrigin; float s = 1. / (uDot * vDeep), c = 0.;
  for (int i = 0; i < 3; i++) { float far = mix(from, to, float(i) * .5), gap = vDeep - deep(p + dir.xy * far * s); c = max(c, step(.014 + far * .5, gap) * step(gap, .5)); }
  return c;
}
void main() {
  vec3 navy = vec3(.050, .058, .150), maroon = vec3(.235, .085, .100), key = normalize(vKey), lamp = normalize(vLamp), n = normalize(vN);
  vec3 open = normalize(vOpen.xyz); float reach = dot(open, lamp) - vOpen.w, side = dot(open, key) - vOpen.w;
  vec3 real = normalize(vRealN), flat_ = normalize(vPlain), bent = (real - flat_) * uAxis[vWhat.x].w; float R = vMass.x;
  bent *= smoothstep(.06, .22, length(bent)); // only real folds count, not every small unevenness
  if (uHull > 0. && uUpTo < 6.5) discard;
  if (uHull > 0.) {
    vec3 line = mix(navy, maroon, uWarm * step(.05, reach) * (.55 + .45 * step(.6, reach)));
    // on a dark street a dark line is no line: where the wall is behind it, it turns light, and lightest towards the moon
    float outside = step(.5, deep(gl_FragCoord.xy - uOrigin) - vDeep); line = mix(line, mix(uNight > 1.5 ? navy : vec3(.330, .360, .640), vec3(.600, .710, .930), step(.2, side)), outside * (1. - smoothstep(0., .5, uWarm)) * min(uNight, 1.) * step(1.5, float(uWay)));
    o = uShow == 1 ? vec4(1., 0., 0., 1.) : vec4(line, 1.); return;
  }
  int c = vWhat.y * 3; vec3 lit = uPal[c], shade = uPal[c + 1], moon = uPal[c + 2]; float lamped = max(uWarm, 1. - uStreet); shade = mix(uGone[0], shade, lamped); moon = mix(uGone[1], moon, lamped);
  reach += dot(bent, lamp); side += dot(bent, key);
  float usual = uFront[vWhat.x].w, tile = usual > .09 ? .9 : .6, turns = max(1., floor(6.28318 * usual / tile + .5)), size = 6.28318 * usual / turns; vec2 skin = vec2(atan(vRound.x, vRound.y) / 6.28318 * turns, vRun.x / size + float(vWhat.x) * .37);
  if (uKind[vWhat.x].y > .5) skin.y = atan(vPlain.y, length(vPlain.xz)) * R / size;
  vec4 t = textureGrad(tBrush, skin, dFdx(vRun.xx) / size, dFdy(vRun.xx) / size); vec3 col;
  if (uWay == 0) {
    vec3 l = normalize(uLampPos - vW); float face = dot(n, l);
    col = mix(shade, moon, cut(dot(n, normalize(vec3(-.5, .72, .46))))); col = mix(col, lit, cut(face + .12) * uWarm); col = mix(col, lit * 1.18 + .05, cut(face - .72) * uWarm); o = vec4(col, 1.); return;
  }
  float black, light, cool, hot, amp = clamp(R * .42, .01, .06);
  if (uWay == 1) { vec3 l = normalize(uLampPos - vW); float face = dot(n, l); light = face * R; black = (-dot(real, key) - .2) * R; cool = (dot(real, key) - .4) * R; hot = (face - .8) * R; }
  else {
    light = (reach - .1) * R; black = (-side - .22) * R; cool = (side - .4) * R; hot = (reach - .82) * R;
    if (uWay == 3 && uKind[vWhat.x].y < 1.5) { vec2 sure, d = drawing(normalize(flat_ + bent), key, lamp, sure); float shut = smoothstep(.3, .6, vOpen.w); black = mix(black, max(d.x, black + R * (shut - 1.)), sure.x); light = mix(light, min(d.y, light + R * (1. - shut)), sure.y); }
    // a drawing brings its own strokes, except on cloth with real folds
    black += t.r * amp * steep(black) * (uWay == 3 && uKind[vWhat.x].y < 1.5 ? (uAxis[vWhat.x].w > .5 ? .25 : 0.) : 1.) - .002; light -= t.g * amp * .5 * steep(light); cool -= t.g * amp * .5 * steep(cool); hot -= t.b * amp * .4 * steep(hot);
    black -= (uKind[vWhat.x].w + uDial) * R;
    // painted for good: where no light ever comes
    black = max(mix(-1., black, on(4.)), (vMass.z - .6 + t.b * .08) * .05);
  }
  float dark = uWay == 1 ? 0. : covered(uLampView, .02, .07), low = uWay == 1 ? 0. : covered(uKeyView, .02, .07), near = uWay == 1 ? 0. : covered(uKeyView, .006, .018);
  if (uWay > 1) { dark *= on(5.); low *= on(5.); near *= on(5.); }
  float isLit = cut(light) * (1. - dark) * uWarm, isBlack = max(cut(black), near * (1. - uKind[vWhat.x].w)) * on(3.);
  col = mix(shade, moon, cut(cool) * (1. - low));
  // the burnt band where the light ends
  vec3 turn = mix(lit * vec3(.72, .42, .36), vec3(.57, .25, .15), .6); float band = cut(light + clamp(R * .1, .004, .012) * steep(light)) * (1. - dark) * uWarm;
  col = mix(col, turn, band * step(1.5, float(uWay)) * on(2.)); col = mix(col, mix(lit, lit * 1.1 + .035, cut(hot)), isLit);
  col *= 1. + (t.a - .5) * .1;
  col = mix(col, navy, isBlack);
  if (uWay > 1 && uUpTo > 5.5) {
    // the cool edge: a few loose strokes just inside the line, on the side away from the lamp, thin at both ends
    vec2 p = gl_FragCoord.xy - uOrigin, away = normalize(uCoolView.xy + vec2(1e-4)); float s = 1. / (uDot * vDeep), stroke = smoothstep(.28, .62, .5 + .5 * sin(vRun.x * 17. + float(vWhat.x) * 2.4) - .25 * t.b), small = clamp(R / .07, .3, 1.), dot_ = uDot * vDeep; // a body less than about 250 dots tall has no room for them
    float g = max((.0065 + .002 * t.g) * small, 1.5 * dot_), wide = .0085 * stroke * small * uRim * (1. - smoothstep(.006, .0075, dot_)) * mix(1., uWarm, min(uNight, 1.)); // in the dark the light line does this job alone
    wide = wide < .5 * dot_ ? 0. : max(wide, 2. * dot_);
    float gap = step(.05, deep(p + away * g * s) - vDeep), edge = step(.05, deep(p + away * (g + wide) * s) - vDeep);
    col = mix(col, vec3(.36, .50, .80), edge * (1. - gap) * (1. - isLit) * step(R, .4) * (uKind[vWhat.x].y > 1.5 && R > .07 ? 0. : 1.)); // none on thin flat things like a brim
  }
  if (uShow == 1) col = vec3(isBlack, isBlack, 1.);
  o = vec4(col, 1.);
}`

/** the room behind them: a quiet wall with one paler patch, a floor with a pool of lamp light */
export const ROOM_VERT = /* glsl */ `
precision highp float; in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
export const ROOM_FRAG = /* glsl */ `
precision highp float; in vec3 vW; uniform vec3 uLampPos; uniform vec4 uFoot; uniform float uWarm; uniform vec4 uWall; uniform sampler2D tBrush; out vec4 o;
float cut(float x) { return clamp(x / max(fwidth(x), 1e-5) + .5, 0., 1.); }
void main() {
  if (uWall.a > .5) { // a street gone dark: one flat blue, and a pool of lamp light on wall and ground, colours picked from a picture of the game
    bool wall = vW.y > .001; vec2 q = wall ? vW.xy : vW.xz; float r = length(wall ? vec2(q.x - uLampPos.x, (q.y - uLampPos.y) * 1.25) : vec2(q.x - uLampPos.x, (q.y - uLampPos.z) * .8)) + (texture(tBrush, q * .35).a - .5) * .5;
    o = vec4(mix(wall ? uWall.rgb : uWall.rgb * 1.25, wall ? vec3(.776, .557, .545) : vec3(.882, .718, .533), cut(1.9 - r) * uWarm), 1.); return;
  }
  float b = texture(tBrush, vW.xy * .35).a - .5; vec3 c;
  if (vW.y > .001) { float r = length((vW.xy - vec2(0., uFoot.y)) / vec2(1.35, 1.1)) + b * .16; c = mix(vec3(.150, .135, .270), vec3(.215, .195, .360), cut(1.35 - r)); c = mix(c, vec3(.290, .265, .450), cut(.92 - r)); }
  else { b = texture(tBrush, vW.xz * .35).a - .5; c = vec3(.110, .100, .215); float r = length(vW.xz - uLampPos.xz) + b * .2; c = mix(c, vec3(.250, .150, .230), cut(1.6 - r) * uWarm); c = mix(c, vec3(.480, .255, .215), cut(.95 - r) * uWarm); if (uFoot.z > 0.) { float f = length((vW.xz - vec2(uFoot.x, 0.)) / vec2(uFoot.z, uFoot.z * .55)) + b * .15; c = mix(c, vec3(.062, .058, .140), cut(1. - f)); } }
  o = vec4(c, 1.);
}`
/** the dark patch a body stands on */
export const FOOT_FRAG = /* glsl */ `
precision highp float; in vec3 vW; uniform vec3 uFeet; uniform sampler2D tBrush; out vec4 o;
void main() { float r = length((vW.xz - uFeet.xz) / vec2(.34, .2)) + (texture(tBrush, vW.xz * .35).a - .5) * .15; if (r > 1.) discard; o = vec4(.062, .058, .140, 1.); }`
export const LAMP_FRAG = /* glsl */ `
precision highp float; in vec3 vW; uniform vec3 uLampPos; uniform float uSoft; out vec4 o;
void main() { float r = length(vW - uLampPos); if (uSoft > .5) { o = vec4(1., .62, .25, .34 * pow(max(0., 1. - r / .42), 2.2)); return; } if (r > .062) discard; o = vec4(r > .05 ? vec3(.20, .08, .09) : r > .032 ? vec3(1., .70, .28) : vec3(1., .95, .76), 1.); }`
