import re
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/front.ts'
s=open(p).read()
old=s[s.index("  put('rimA', band(top"):s.index("  put('rimC', band(")]
new="""  // at the worn left end the outline is thin and does not climb over the corner
  put('rimA', band(top, [-56, -45, -34, -24, -15, -6.4, 2.5, 11.6, 19.7, 27.3, 34.2], 0, 3), RED, { gloss: .3, ink: .06, crease: 40, inkAt: q => { const a = Math.atan2(q[0] - T[0], q[2] - T[1]) / DEG; return a < -50 ? q[1] > 2.6 ? .1 : .72 : 1 } })
  put('rimB', band(top.map(([r, y]) => [r - .035, y + (y < 2.3 ? .055 : -.02)] as V2), [35.6, 41, 50, 59, 69, 80, 92, 105, 118, 131, 145, 160, 176, 192, 210], 5, 3), RED, { gloss: .3, ink: .06, crease: 40 })
"""
s=s.replace(old,new); open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/red.ts'
s=open(p).read()
s=s.replace("lacquer(S, 0, .69, { seed: 21,","lacquer(S, 0, .617, { seed: 21,").replace("lacquer(S, 0, .69, { seed: 22,","lacquer(S, 0, .543, { seed: 22,").replace("t.band(DEEP, .69, -7, 7, 5,","t.band(DEEP, .54, -7, 7, 5,").replace("[a, u1], .69, [-6, -3]","[a, u1], .54, [-6, -3]").replace("[a, u1], 0, [10, 72]","[a, u1], 0, [10, 56]")
s=s.replace("'#b85a1c').v([[776, 780, 4]","'#c4601c').v([[776, 780, 4]").replace("[845, 782.6, 2]], '#c65a1c')","[845, 782.6, 2]], '#d6671e')")
open(p,'w').write(s)
