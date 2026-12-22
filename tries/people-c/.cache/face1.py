def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:110]); continue
        s=s.replace(a,b,1)
    open(f,'w').write(s)
R='src/render/face.ts'
sub(R,[
(" *   9 closed by laughing, tongue, nose height, nose shadow       10 colour of brows, colour of iris, brow arch, how low the lids rest\n",
""" *   9 closed by laughing, tongue, how bushy the brows are, lines under the eyes       10 colour of brows, colour of iris, brow arch, gap between the front teeth
 *  11 shape of the eye: a lid like a straight line, outer corner up, pointed like an almond, white of the eye (0: a bead)
 *  12 lips: how full, how much colour      13 shade of a hat or hood: how low, how bent, how far round (hood), how strong
"""),
("""Paint faceOf(vec2 p,""","""/** the edge of the upper lid at t (-1 at the nose, 1 at the ear) for an eye half as high as B */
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

Paint faceOf(vec2 p,"""),
("X = facts(9), C = facts(10);","X = facts(9), C = facts(10), H = facts(11), Lp = facts(12);"),
# bags
("    { vec2 r = q - vec2(E.x, E.y - E.w * 1.30); float t = r.x / (E.z * .85); a = max(a, brush(r.y - .045 * t * t + .02, .010 * (1. - .7 * t * t), t, px)); }\n",""),
("  // ---- cheeks\n","""  if (X.w > .02) { vec2 r = vec2(abs(p.x) - E.x, p.y - E.y + E.w * 1.22 + .012); float t = r.x / (E.z * .92); over(o, wrink, wrinkN, brush(r.y - .055 * t * t, .0115 * (1. - .7 * t * t), t, px) * X.w * (1. - small)); }
  // ---- cheeks
"""),
# eyes
("""float A = E.z, B = E.w, up = s == 0 ? Li.x : Li.y, lo = s == 0 ? Li.z : Li.w, t = q.x / A, k = clamp(1. - t * t, 0., 1.), arc = sqrt(k);
    float shutY = mix(-.30 * B - .30 * B * k, -.35 * B + .75 * B * k, X.x); // shut by sleep hangs, shut by laughing arches
    float U = mix(shutY, B * arc * (1. + .08 * t), up), W = mix(shutY, -B * arc * .94, lo);
    float sl = (U - mix(shutY, B * sqrt(clamp(1. - (t + .02) * (t + .02), 0., 1.)) * (1. + .08 * (t + .02)), up)) / (.02 * A); // steepness, by looking a little further
""","""q = mat2(cos(H.y), -sin(H.y), sin(H.y), cos(H.y)) * q; // the outer corner sits higher or lower
    float A = E.z, B = E.w, up = s == 0 ? Li.x : Li.y, lo = s == 0 ? Li.z : Li.w;
    if (H.w < .5) { q -= vec2(G.x * sd * A * .30, G.y * B * .26); } // a bead looks with all of itself
    float t = q.x / A, k = clamp(1. - t * t, 0., 1.), arc = pow(k, mix(.5, .92, H.z));
    float shutY = mix(-.30 * B - .30 * B * k, -.35 * B + .75 * B * k, X.x);
    float U = lidOf(t, B, up, X.x, H), W = mix(shutY, -B * arc * .94, lo);
    float sl = (U - lidOf(t + .02, B, up, X.x, H)) / (.02 * A); // steepness, by looking a little further
"""),
("    if (open > .02 * B) {\n      over(o, white,","""    if (open > .02 * B && H.w < .5) { // a bead: dark all through, with the light in it
      over(o, line * .8, lineN * .7, fill(ball, px));
      over(o, vec3(.36, .19, .20), lineN * 2., fill(max(ball + B * .16, -(length((q - vec2(0., B * .42)) * vec2(B / A, 1.)) - B * .92)), px) * step(px, B * .12));
      vec2 hl = q * vec2(sd, 1.) - vec2(-.30 * A, .40 * B); over(o, white, white, fill(max(length(hl) - max(.27 * B, px * .8), ball), px)); over(o, white * .9, white * .9, fill(max(length(hl + vec2(-.62 * A, .82 * B)) - .11 * B, ball), px) * step(px, B * .07));
    } else if (open > .02 * B) {
      over(o, white,"""),
# brow bush
("    float w = Br.w * (1.05 - .55 * smoothstep(-.2, 1.1, t)) * (.72 + .28 * smoothstep(-1.05, -.6, t));",
"""    float w = Br.w * (1.05 - .55 * smoothstep(-.2, 1.1, t)) * (.72 + .28 * smoothstep(-1.05, -.6, t));
    { float h = q.x / .052 + q.y * 9., f = fract(h), n = fract(sin(floor(h) * 12.9) * 437.6); w *= 1. + X.z * (1. - small) * ((f < .7 ? f / .7 : (1. - f) / .3) * (.35 + .5 * n) - .22); } // bushy ones are drawn hair by hair"""),
# lips before mouth
("    if (Mo.w > .015) {\n      over(o, vec3(.250",
"""    if (Lp.x > .02) { // lips: the upper one with its bow, the lower one full
      float fat = Lp.x * (1. - .25 * small), tk = q.x / (w * 1.03), kk = clamp(1. - tk * tk, 0., 1.), top = U + fat * .058 * kk * (1. + .30 * cos(tk * 5.5) - .25), bot = W - fat * .098 * kk;
      float d = max(max((q.y - top) * .9, (bot - q.y) * .9), (abs(tk) - 1.) * w);
      over(o, mix(skinShade, vec3(.66, .17, .24), Lp.y), mix(skinDark, lineN, .25), fill(d, px));
      over(o, mix(skinShade, vec3(1., .66, .60), .55), skinDark, fill(max(length((q - vec2(-.25 * w, W - fat * .040)) / vec2(w * .26, fat * .020)) * .02 - .02, -.5), px) * step(px, .02));
    }
    if (Mo.w > .015) {
      over(o, vec3(.250"""),
("fill(max(in_, U - q.y - min(Mt.w * .11, Mo.w * .42)), px) * step(.03, Mt.w));",
 "fill(max(in_, U - q.y - min(Mt.w * .11, Mo.w * .42)), px) * step(.03, Mt.w) * (1. - step(.02, C.w) * fill(abs(q.x - .012) - max(C.w, px * .4), px)));"),
])
F='src/world/folk/face.ts'
sub(F,[
("""  blush: number; age: number; freckles: number; lashes: number
  /** how low the lids hang when nothing happens */
  rest: number
}""","""  blush: number; age: number; freckles: number; lashes: number
  /** how low the lids hang when nothing happens, and how high the cheeks push the lower ones */
  rest: number; cheek?: number
  /** the shape of the eye: a lid like a straight line, the outer corner turned up (or down), pointed like an almond, and 0 white for an eye like a bead */
  cut?: { flat?: number; tilt?: number; point?: number; white?: number }
  /** lines under the eyes, brows drawn hair by hair, lips (how full, how red), the gap between the front teeth */
  bags?: number; bushy?: number; lips?: [number, number]; gap?: number
  /** the shade of what they wear on their head: how low it comes, how much it bends down at the sides, how far a hood closes round the face, how deep */
  shade?: [number, number, number, number]
  /** how much of every feeling shows: in the brows, in the mouth */
  play?: [number, number]
}"""),
("  laugh: number; warm: number; wide: number\n}\nconst calm: Mood = { up:","  laugh: number; warm: number; wide: number\n  /** the eyes themselves grow with fright or joy and shrink with a frown */\n  big: number\n}\nconst calm: Mood = { big: 1, up:"),
("m.laugh, m.warm, m.wide]","m.laugh, m.warm, m.wide, m.big]"),
("const N = 18","const N = 19"),
("    bones.note(row, 1, ...f.eye)\n    const low","    const [pb, pm] = f.play ?? [1, 1], ch = f.cheek ?? 1, cut = f.cut ?? {}, sh = f.shade ?? [0, 0, 0, 0], big = m[18]!\n    bones.note(row, 1, f.eye[0], f.eye[1], f.eye[2] * big, f.eye[3] * big)\n    const low"),
("m[2]! * (1 - this.shut * 0.12), m[3]! * (1 - this.shut * 0.12))","m[2]! * (1 - this.shut * 0.12) * ch, m[3]! * (1 - this.shut * 0.12) * ch)"),
("bones.note(row, 5, m[4]!, m[5]!, m[6]! - this.shut * 0.012, m[7]! - this.shut * 0.012)","bones.note(row, 5, m[4]! * pb, m[5]! * pb, m[6]! * pb - this.shut * 0.012, m[7]! * pb - this.shut * 0.012)"),
("bones.note(row, 6, f.mouth[0], f.mouth[1], f.mouth[2] * m[8]!, m[9]!)","bones.note(row, 6, f.mouth[0], f.mouth[1], f.mouth[2] * (1 + (m[8]! - 1) * pm), m[9]! * pm)"),
("bones.note(row, 7, m[10]!, m[11]!, m[12]!, m[13]!)","bones.note(row, 7, m[10]! * pm, m[11]!, m[12]!, m[13]!)"),
("bones.note(row, 9, m[15]!, m[14]!, 0, 0)","bones.note(row, 9, m[15]!, m[14]!, f.bushy ?? 0, f.bags ?? 0)"),
("bones.note(row, 10, f.hair, f.tint, f.brow[4], f.rest)","bones.note(row, 10, f.hair, f.tint, f.brow[4], f.gap ?? 0)\n    bones.note(row, 11, cut.flat ?? 0, cut.tilt ?? 0, cut.point ?? 0, cut.white ?? 1)\n    bones.note(row, 12, f.lips?.[0] ?? 0, f.lips?.[1] ?? 0, 0, 0)\n    bones.note(row, 13, sh[0], sh[1], sh[2], sh[3])"),
])
# hat shade in the colour pass
sub('src/render/shaders.ts',[
("  sh *= key; soft = min(soft, mix(.25, 1., key));\n",
"""  sh *= key; soft = min(soft, mix(.25, 1., key));
  #ifdef BONES
    float under_ = pat == 24 ? hatShade(vUV) : 0.; sh *= 1. - under_; litF *= 1. - under_; glowF *= 1. - under_; soft *= 1. - under_; // a hat keeps its own shade over the eyes
  #endif
"""),
])
