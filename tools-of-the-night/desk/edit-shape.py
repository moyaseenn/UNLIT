p='src/world/life/player/shape.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1, a[:80]
    s=s.replace(a,b,n)
rep("import { add, cross, Flesh, mix, unit, type Mark, type V2, type V3 } from '../flesh'","import { add, cross, Flesh, mix, mix3, sub, unit, type Mark, type V2, type V3 } from '../flesh'\nimport { hand, HAND, type Hand, type HandPaper } from '../hand'")
rep("export const LINKS = 8\n","export const LINKS = 8\n/** both hands, a little bigger than a real child's, so they read from far away */\nexport const HANDS: [Hand, Hand] = [{ side: 1, wrist: [0, WRIST, SHOULDER[1]], size: 1.16 }, { side: -1, wrist: [0, WRIST, -SHOULDER[1]], size: 1.16 }]\n")
rep("/** the pole, from the fist: how far back and how far ahead */\nexport const POLE: V2 = [-0.55, 0.98]","/** the pole, from the front fist: how far back and how far ahead. It ends right behind the second fist, so it never gets near cape or boots */\nexport const POLE: V2 = [-0.25, 0.96]\n/** half as thick as the pole, and how far behind the first fist the second one sits */\nexport const THICK = 0.0215, BEHIND = 0.17\n/** the lantern is heavy: the pole hangs through a little, more and more towards its end, and from BEND on it can bend */\nexport const bow = (y: number): number => 0.05 * Math.max(0, y / POLE[1]) ** 2, BEND = 0.42")
rep("hand: pair(23), pole: 25, lamp: 26, end: 27, cape: 27 + LINKS * 2 } as const","hand: [23, 23 + HAND] as [number, number], pole: 23 + HAND * 2, rod: 24 + HAND * 2, lamp: 25 + HAND * 2, face: 26 + HAND * 2, end: 27 + HAND * 2, cape: 27 + HAND * 2 + LINKS * 2 } as const")
rep("export function playerShape(who: Who, paper: PlayerPaper): { flesh: Flesh; cape: V3[][] } {","export function playerShape(who: Who, paper: PlayerPaper, handPaper: HandPaper): { flesh: Flesh; cape: V3[][]; hands: V3[][] } {")
# the face: lit as if it were nearly flat, and never by a lamp that stands beside it
rep("f.sheet([0, 0.18, 0.38, 0.6, 0.84, 1.1, 1.38, 1.7].map(a => Array.from({ length: 21 }, (_, k) => { const p = skin(a, (k / 20) * tau); return { at: p, paper: paper('face', p[2], p[1]), mark: { bone: B.head, thing: T.face, line: LINE.soft, round: 0.16, ink: INK.never } } })))","const calm = (p: V3, k: number): V3 => unit(mix3(unit(sub(p, HEAD)), [1, 0, 0], k)) // a face is lit as if it were nearly flat, so no shadow ever cuts it in two\n  f.sheet([0, 0.18, 0.38, 0.6, 0.84, 1.1, 1.38, 1.7].map(a => Array.from({ length: 21 }, (_, k) => { const p = skin(a, (k / 20) * tau); return { at: p, looks: calm(p, 0.6), paper: paper('face', p[2], p[1]), mark: { bone: B.face, thing: T.face, line: LINE.soft, round: 0.16, ink: INK.face } } })))")
rep("paper: paper('face', Math.sin(a) * r, y + Math.cos(a) * r * 0.9), mark: { bone: B.head, thing: T.face, line: LINE.thin, round: 0.03, ink: INK.never }","paper: paper('face', Math.sin(a) * r, y + Math.cos(a) * r * 0.9), looks: unit([0.75, Math.cos(a), Math.sin(a)]) as V3, mark: { bone: B.face, thing: T.face, line: LINE.thin, round: 0.03, ink: INK.face }")
a=s.index("    rings('hand', ("); b=s.index("  // ---- the pole stands upright here")
s=s[:a]+"  }\n  const hands = HANDS.map((h, i) => hand(f, h, B.hand[i]!, T.arms[i]! + 0.5, handPaper))\n"+s[b:]
rep("// ---- an arm: a sleeve with a wide cuff, and a hand with a thumb","// ---- an arm: a sleeve with a wide cuff")
a=s.index("  rings('pole', ["); b=s.index("\n",a)
s=s[:a]+"""  rings('pole', ([[POLE[0], 0.012], [POLE[0] + 0.012, 0.0265], [POLE[0] + 0.045, 0.027], [POLE[0] + 0.05, THICK], [0, THICK], [0.2, THICK], [BEND, THICK], [0.56, 0.021], [0.7, 0.0205], [0.84, 0.02], [0.842, 0.027], [0.93, 0.027], [POLE[1], 0.008]] as V2[]).map(([y, r]) => ({ at: [bow(y), y, 0], x: r, z: r, bone: y < BEND ? B.pole : B.rod })), 7, { thing: T.pole, line: LINE.full, round: 0.02, ink: INK.small })"""+s[b:]
rep("  return { flesh: f, cape }","  return { flesh: f, cape, hands }")
open(p,'w').write(s)
p='src/world/life/player/paper.ts'; s=open(p).read()
rep("import { onSheet, type Place } from '../paper'","import { onSheet, type Place } from '../paper'\nimport type { HandPaper } from '../hand'")
s=s.rstrip()+"""
/** the hands: the palm in the upper half of their place, below it the three fingers and the thumb, each unrolled with the back of the hand in the middle */
export const handPaper: HandPaper = (part, a, along) => { const [x, y] = PLACE.hand.at, half = (a + 1) / 2; return part === 'palm' ? [(x + 2 + half * 146) / WIDE, (y + 2 + along * 42) / HIGH] : [(x + 2 + part * 37 + half * 34) / WIDE, (y + 48 + along * 40) / HIGH] }
"""
open(p,'w').write(s)
p='src/world/life/ink.ts'; s=open(p).read()
rep("/** it shines by itself */ shines: 8, never: 9 }","/** it shines by itself */ shines: 8, never: 9, /** never black, and the light ends softly on it */ face: 10 }")
open(p,'w').write(s)
# the shader: a face
p='src/render/paint/body.ts'; s=open(p).read()
rep("8: it shines by itself (the glass of a lantern). 9: never black (hands) */","8: it shines by itself (the glass of a lantern). 9: never black (hands). 10: a face: never black, and no hard border of light runs across it */")
rep("s1 = cut(d1 - .10), s2 = cut(d1 - .64 + vOpen.w * .5), sky","face = step(9.5, vWay), s1 = max(cut(d1 - .10), face), s2 = mix(cut(d1 - .64 + vOpen.w * .5), smoothstep(.22, .78, d1), face), sky")
rep("mix(mix(vec3(.10, .07, .07), vec3(.56, .52, .50), s1), vec3(.98), s2 * s1)","mix(mix(vec3(.10, .07, .07), mix(vec3(.56, .52, .50), vec3(.74, .64, .60), face), s1), vec3(.98), s2 * s1)")
rep("  /** how much less black it gets:","  /** the bones that carry a face, x is where it looks: the lamp comes a little from the front there, as on a film set, so nobody's face is ever half dark */\n  faces?: number[]\n  /** how much less black it gets:")
rep("  private last = -9; private held = false;","  private last = -9; private faces: number[]; private held = false;")
rep("this.n = o.bones; this.joints = o.joints;","this.n = o.bones; this.joints = o.joints; this.faces = o.faces ?? [];")
rep("      // both hang on the lamp like on a slack rope","      if (this.faces.includes(i)) D.addScaledVector(P.set(d[o]!, d[o + 4]!, d[o + 8]!).normalize(), 1.05).normalize()\n      // both hang on the lamp like on a slack rope")
open(p,'w').write(s)
