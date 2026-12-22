D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def sub1(s,a,b): 
    assert a in s, a[:80]
    return s.replace(a,b,1)
p=D+'front.ts'; s=open(p).read()
s=sub1(s,"[596, 1146], [599, 1000]], .035), -.55, .07, .035,","[596, 1146], [599, 1000]], -.035), -.6, 0, .035,")
s=sub1(s,"return s > 1.4 && d < -.4 ? at(RING, s + .06, t, d) : q }); put('postR', R, TEAL, { gloss: .3, ink: .07 }) }","return s > 1.4 && d < -.4 ? at(RING, s + .03, t, d) : q }); put('postR', R, TEAL, { gloss: .3, ink: .07, inkAt: q => flat(RING, q)[0] > 1.4 && dot(sub(q, at(RING, 0, 0)), RING.n) < -.3 ? .5 : 1 }) }")
s=sub1(s,"'#fc6964', { gloss: .3, ink: .02 }) // most of its black border is painted","'#fc6964', { gloss: .3, ink: .008, inkAt: q => q[0] < .4 ? 3 : 1 }) // most of its black border is painted")
s=sub1(s,"seen(F, [[667, 994], [822, 994], [838, 1040], [852, 1104], [667, 1104]])","seen(F, [[667, 994], [850, 994], [872, 1104], [667, 1104]])")
open(p,'w').write(s)
p=D+'green.ts'; s=open(p).read()
s=sub1(s,"{ flat: .3, hair: .75 })","{ flat: .3, hair: .4 })")
s=sub1(s,"  const thin = from(S, 'right', i => S.v(i) < .02","""  // what only picture 10 shows of it: gray-green strokes that follow the bend, and a few short pale ones across
  const f10 = new Marks(S, i => S.v(i) < -.004 && S.u(i) > .2 ? 1 : 0)
  f10.s([[640, 584, 10], [664, 606, 16], [690, 634, 18], [712, 668, 16]], '#3db3ab', .55, { blot: .5 }).s([[655, 625, 7], [672, 660, 10], [682, 700, 11], [689, 745, 14], [690, 775, 12], [686, 792, 8]], '#1a938c', .8, { blot: .4 }).s([[688, 735, 6], [690, 760, 8], [688, 780, 5]], '#0d807a', .7, { blot: .4 })
    .s([[727, 664, 8], [736, 690, 11], [742, 712, 9]], '#46958b', .7, { blot: .4 }).s([[700, 770, 9], [706, 800, 10], [712, 822, 8]], '#38b0a9', .6).s([[676, 862, 9], [670, 884, 10]], '#3aa79f', .6).s([[690, 850, 12], [700, 836, 12]], '#0fa79e', .6).s([[716, 850, 7], [704, 872, 9], [694, 890, 6]], '#23918a', .7)
    .vs([[[682, 645, .6], [692, 647, 1.8], [705, 647.6, .7]], [[687, 639, .5], [695, 641, 1.3], [702, 641.6, .5]], [[696, 660, .5], [706, 663, 1.4], [714, 664, .5]]], '#5fd9d0', .6, { soft: 1.4 }).vs([[[652, 604, .6], [668, 622, 1.6], [680, 640, .7]], [[664, 612, .6], [680, 630, 1.3], [692, 648, .6]]], '#62d2cb', .5, { soft: 1.6 })
    .vs([[[650, 634, .6], [662, 654, 1.6], [671, 676, 1.8], [677, 700, .7]]], '#7fc9bd', .7, { soft: 1.2 })
  const thin = from(S, 'right', i => S.v(i) < .02""")
open(p,'w').write(s)
