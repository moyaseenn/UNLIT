import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)

# ---------------- what an artist picks out in the dark
sub('src/world/folk/cage.ts',[
 ("/** What a face is made of. Two faces with the same id and a smooth join get no pen line between them. */\nexport interface Look { mat: number; mat2: number; pat: number; id: number; flag: number }",
  "/** What a face is made of. Two faces with the same id and a smooth join get no pen line between them.\n * `seen` is 1 for what an artist picks out in the dark: faces, hands and the things they hold. */\nexport interface Look { mat: number; mat2: number; pat: number; id: number; seen: number }"),
 ("k.b.push(l.mat2, 0, l.flag, 0)","k.b.push(l.mat2, 0, l.seen, 0)"),
 ("k.flag === l.flag","k.seen === l.seen"),
])
sub('src/world/folk/wear.ts',[("p.id = l.id; p.flag = l.flag","p.id = l.id; p.flag = l.seen")])
sub('src/world/folk/parts.ts',[
 ("id: id || (this.id = (this.id % 250) + 1), flag: 0 } }","id: id || (this.id = (this.id % 250) + 1), seen: mat.startsWith('skin') ? 1 : 0 } }\n  /** the ink of a thing somebody holds */\n  thing(mat: string, pat = 0, mat2 = mat): Look { return { ...this.ink(mat, pat, mat2), seen: 1 } }"),
 ("line(l: Look): Look { return { ...l, pat: PAT.ink, flag: 0 } }","line(l: Look): Look { return { ...l, pat: PAT.ink } }"),
])
s=open('src/world/folk/props.ts').read()
a=s.index("export function openBook"); b=s.index("/** A cat that sits beside")
s=s[:a]+s[a:b].replace("m.ink(","m.thing(")+s[b:]
open('src/world/folk/props.ts','w').write(s)

# ---------------- the dark
sub('src/render/shaders.ts',[
 ("""  float solid = .55;
  #ifdef BONES
    solid *= 1. - mark.on * smoothstep(.30, .60, mark.dark.g); // but never the eyes: the dark is full of people looking at you
  #endif
""","""  float solid = .55;
  #ifdef BONES
    if (vB.z > .5) solid *= .25 * (1. - mark.on * smoothstep(.30, .60, mark.dark.g)); // but not a face, a hand or what it holds, and never the eyes: the dark is full of people looking at you
  #endif
"""),
 ("    cls = cls > 2.5 ? 5. : 4.; // people, and what is drawn on them: the pen treats them more gently\n",
  "    cls = cls > 2.5 ? 5. : vB.z > .5 ? 6. : 4.; // people: 5 is drawn on them, 6 is face, hands and what they hold. The pen treats them more gently\n"),
 ("        if (cls < 4.5 && c1 < 4.5) e = max(e,","        if (abs(cls - 5.) > .5 && abs(c1 - 5.) > .5) e = max(e,"),
])
s=open('src/render/shaders.ts').read()
old=s[s.index("  if (cls > 3.5 && cls < 8.5) c = mix(c, mix(violet, mix(inkL, fill"):s.index("  // the moon catches the edges that face it")]
new='''  // in the dark an artist draws only what matters: pale lines round face, hands and the thing they hold, next to none in the clothes
  float pick = max(step(5.5, clsN) * step(clsN, 6.5), step(5.5, cls) * step(cls, 6.5));
  vec3 pale = mix(violet, BONE, .30);
  if (cls > 3.5 && cls < 8.5) c = mix(c, mix(mix(violet, pale, pick), mix(inkL, fill * vec3(.44, .27, .36), .72), lineL), inkFill * mix(mix(.13, .40, pick), .92, lineL));
  else c = mix(c, mix(violet, inkL, lineL), inkFill * mix(.42, .82, lineL) * farT);
  float isSky = clsN > 1.5 && clsN < 3.5 ? 1. : 0.;
  float darkA = folk ? mix(.10, .62, pick) : .34 * breaks + .16;
  float creaseA = thin * mix(darkA, .92, lineL) * mix(1., farT, .8);
  if (folk) mid *= mix(mix(.40, .85, pick), 1., lineL);
  c = mix(c, mix(folk && pick > .5 ? pale : violet, inkIn, lineL), max(creaseA, mid) * (1. - isSky));
  c = mix(c, mix(inkD, inkOut, lineL), bold * mix(.92, 1., lineL) * (1. - isSky * .75) * far2);

'''
s=s.replace(old,new); open('src/render/shaders.ts','w').write(s)
# faces and hands catch a little of the moon
sub('src/world/palette.ts',[
 ("skin: { c: ['#141a4a', '#262d6c', '#5a5aa8',","skin: { c: ['#2a2f72', '#4d4f9d', '#8f8dcb',"),
 ("skinDark: { c: ['#0f1440', '#1c2258', '#454690',","skinDark: { c: ['#20265f', '#3a3d85', '#706fb4',"),
 ("skinMid: { c: ['#121848', '#212764', '#4e4f9c',","skinMid: { c: ['#252a69', '#444692', '#807ec0',"),
 ("skinDeep: { c: ['#0c1036', '#171c4e', '#3a3c82',","skinDeep: { c: ['#1a1f55', '#2f3276', '#6261a6',"),
])

# ---------------- heads may be drawn bigger than the body asks for
sub('src/world/folk/parts.ts',[
 ("  /** how thick the neck is, in half heads; leave it out when cloth hides it */\n  neck?: number\n}","  /** how thick the neck is, in half heads; leave it out when cloth hides it */\n  neck?: number\n  /** the whole head so many times bigger, the chin staying where it is */\n  size?: number\n}"),
 ("  const { h, w, d } = o, C = m.rig.rest[HEAD]!.clone().add(new Vector3(...o.c)), c = new Cage(), lo = o.long ?? 1","  const k = o.size ?? 1, h = o.h * k, w = o.w * k, d = o.d * k, lo = o.long ?? 1, C = m.rig.rest[HEAD]!.clone().add(new Vector3(...o.c)).add(new Vector3(0, (h - o.h) * lo * 0.92, (d - o.d) * 0.3)), c = new Cage()"),
])
