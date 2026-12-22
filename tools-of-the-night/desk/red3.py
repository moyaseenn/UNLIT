D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def sub1(s,a,b): 
    assert a in s, a[:80]
    return s.replace(a,b,1)
p=D+'red.ts'; s=open(p).read()
s=sub1(s,"const { face, keep, m, k } = lacquer(S, 0, .617,","const { face, keep, t, m, k } = lacquer(S, 0, .617,")
s=sub1(s,"    // dark red: along the foot, under the worn upper edge, and three long shadows in between\n","""    // the whole foot is a deep red, right down to the worn edge
    .s([[606, 586, 8], [630, 587, 16], [660, 588, 19], [700, 588, 20], [740, 588.6, 21], [780, 589, 21], [820, 589, 21], [860, 588.6, 19], [900, 588, 19], [935, 586, 18], [962, 582, 12]], '#b9141b', .95, { blot: .45, len: 20 }).s([[700, 545, 6], [730, 545, 13], [760, 545, 15], [790, 544, 12], [822, 543, 6]], '#cf1220', .8, { blot: .45, len: 18 })
    // dark red: along the foot, under the worn upper edge, and three long shadows in between\n""")
s=sub1(s,"  // worn to the brown-orange below: every one melts into the red\n","""  // hairs that run the whole length and that you can only just see
  t.hairs(['#e41a24', '#ff3b40', '#d61822', '#ff2c32', '#f5444a'], 80, long(S), 0, [8, 62], { a: .42, w: [1.6, 5], long: [70, 260] })
  // worn to the brown-orange below: every one melts into the red\n""")
a=s.index("paint(/^rimA$/, S => {"); b=s.index("paint(/^rimB$/"); R=s[a:b]
R=R.replace("ROSE, .5, { soft: 1.6 })","ROSE, .34, { soft: 2 })").replace("PALE, .45, { soft: 1.4 })","PALE, .35, { soft: 1.8 })").replace("PALE, .4, { soft: 1.4 })","PALE, .3, { soft: 1.8 })").replace("PALE, .5, { soft: 1.4 })","PALE, .35, { soft: 1.8 })")
s=s[:a]+R+s[b:]
open(p,'w').write(s)
