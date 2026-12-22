p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/house.ts'
s=open(p).read()
old="const Rb = tab([[-119, 1.96], [-90, 2.0], [-51, 2.1], [0, 2.03],"
assert old in s
s=s.replace(old,"const Rb = tab([[-129, 2.0], [-125, 1.94], [-121, 1.9], [-114, 1.895], [-107, 1.916], [-100, 1.945], [-93, 1.967], [-84, 1.998], [-74, 2.027], [-64, 2.059], [-45, 2.066], [-25, 2.072], [-11, 2.077], [0, 2.03],")
old="const ang = [-119, -108.5, -98.5, -84, -70, -56, -42, -28, -14, 0,"
assert old in s
s=s.replace(old,"const ang = [-128.5, -124, -119, -112, -105, -98.5, -91, -84, -74, -64, -56, -47, -38, -28, -19, -9, 0,")
a=s.index("    // on the right the arch ends just before the round wall"); b=s.index("    const flat = clamp(a / 14)")
s=s[:a]+'''    // the arch ends just before the round wall, so that its black outline stays in sight there. Below -119 degrees only its outer side goes on, behind the post
    let back = -1.1, lip = -1.1; const low = a < -119.5; if (a > 8 || a < -8) { const stop = (r: number) => { let d = -.2; while (d > (a > 0 ? -1.1 : -1.4)) { const p = mad(mad(c, x, r), RING.n, d); if (Math.hypot(p[0], p[2]) - wallR(p[1]) * .995 < (a > 0 ? mix(.034, .044, clamp((a - 12) / 50)) : .075)) break; d -= .01 } return d }; back = stop(.45 + k); lip = stop(.33 + k) }
'''+s[b:]
old="[k, k, o, o + .02 * flat, o + .058 * flat, i, i, i][j], j === 0 ? lip + 1.1 : j === 1 ? back + 1.1 : j === 2 ? .05 * flat : j === 3 ? .035 * flat : 0] } })"
assert old in s
s=s.replace(old,"[k, k, o, o + .02 * flat, o + .058 * flat, i, i, i][j] + (low && j > 4 ? .2 : 0), j === 0 ? lip + 1.1 : j === 1 ? back + 1.1 : j < 7 && low ? -.14 : j === 2 ? .05 * flat : j === 3 ? .035 * flat : 0] } })")
open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/green.ts'
s=open(p).read()
s=s.replace("import { paint, bristle, Marks, RUST, MINT, CYAN, type P } from './brush.ts'","import { paint, bristle, byFace, far as from, Marks, RUST, MINT, CYAN, type P } from './brush.ts'\nimport { RING } from './house.ts'")
s=s.replace("import { dice, type V2 } from './math.ts'","import { dice, dot, type V2 } from './math.ts'",1)
old="  const ins = new Tones(S, back, 3);"
assert old in s
s=s.replace(old,'''  // its left half, seen in the picture `left`: calm, three long soft shades, a black ridge that breaks off, and a worn place where the paint has gone pale
  const l = from(S, 'left', i => S.v(i) < -.004 && S.u(i) < -.3 ? 1 : 0)
  l.s([[600, 392, 30], [540, 430, 70], [505, 490, 90], [510, 560, 60], [520, 590, 40]], '#00b8b5', 1, { blot: 0, flat: .8 }).s([[500, 456, 30], [494, 486, 34], [500, 520, 30]], '#0ab0ae', .7).s([[515, 446, 26], [508, 480, 30], [510, 510, 24]], '#05bfbb', .7).s([[530, 420, 14], [548, 412, 14], [566, 404, 10]], '#09b0ae', .8).s([[506, 540, 24], [512, 560, 32], [518, 582, 30]], '#07c5c1', .9).s([[498, 536, 10], [506, 552, 12]], '#1fc6c6', .6)
    .s([[519, 440, 6], [524, 444, 6]], '#3fb4b6', .6).s([[555, 409, 5], [560, 411, 5]], '#3fb2b2', .6).s([[513, 430, 8], [522, 424, 8]], '#1badc0', .5).s([[490, 492, 5], [491, 500, 5]], '#1fc0b0', .5)
    .s([[570, 409, 6], [554, 426, 10], [543, 446, 13], [534, 468, 17], [527, 490, 18], [525, 508, 12]], '#0b9c9c', .85, { blot: .4 }).s([[546, 440, 5], [537, 460, 9], [530, 480, 12], [527, 498, 12], [525.6, 510, 7]], '#0a7071', .9, { blot: .4 })
    .s([[481, 480, 5], [483, 496, 11], [486, 512, 13], [491, 526, 7]], '#118784', .92, { blot: .5 }).s([[481, 494, 5], [484, 510, 7], [488, 520, 4]], '#1f6a66', .7)
    .s([[526, 536, 6], [531, 548, 11], [534, 560, 11], [536, 576, 8]], '#0b8180', .95, { blot: .4 }).s([[531, 546, 5], [534, 556, 6]], '#0b5f5e', .8)
    .v([[529.8, 485, 1.8], [528.8, 494, 3.2], [528.2, 504, 2.6], [527.6, 509, 1.6]], '#74c6c4').v([[527.6, 506, 1.2], [525.4, 513, 3.4], [523.4, 520, 5], [523.4, 527, 5.6], [526, 533, 4], [530.6, 537, 3], [533.6, 545, 1.2]], '#4ae4de')
    .v([[584, 401, 4.6], [574, 406.4, 5], [565, 414.4, 4.4], [558, 423, 4.2], [551.6, 430.6, 5], [546, 438.6, 5], [543.4, 449, 3.6], [540, 459, 3.6], [536.4, 469, 3.4], [533, 478, 4.4], [530.6, 486.4, 3]], K0).v([[530, 505, 1.8], [529, 513, 4.4], [529, 524, 5], [531, 533, 4.4], [535, 541, 3.8], [537, 551, 4.6], [539, 560, 6], [541, 572, 5]], K0)
  const ins = new Tones(S, back, 3);''')
old="    new Marks(S, side).l([[343.6, 890], [344.4, 960], [343, 1040]], 1.6, '#2b2624')\n"
assert old in s
s=s.replace(old,old+'''    // the side away from the door goes on where the arch's outer side ends; seen in the picture `left`
    const away = byFace(S, n => dot(n, RING.ex) < -.6 ? 1 : 0); S.wash('#04c0bc', (_u, _v, i) => away(i), 0)
    from(S, 'left', away).s([[531, 580, 10], [534, 600, 11], [535, 630, 10], [536, 660, 10]], '#0f8f8f', .92, { blot: .4 }).s([[514, 584, 10], [520, 610, 12]], '#06b2ae', .7).s([[532, 624, 6], [534, 650, 7]], '#22b8b4', .8).v([[539.4, 560, 5], [538.8, 575, 3], [539.6, 600, 3], [540.4, 640, 3], [540.4, 668, 2.4]], K0)
''')
open(p,'w').write(s)
