import re
D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def sub1(s,a,b): 
    assert a in s, a[:80]
    return s.replace(a,b,1)
p=D+'brush.ts'; s=open(p).read()
i=s.index("  w(p: P, c: string | Col, a = 1) {"); j=s.index("\n",i)
s=s[:i]+"""  w(p: P, c: string | Col, a = 1, crisp = false) { const k = (z: number, r = 0) => p.map(q => [q[0], q[1], q[2] * z + r]); this.s(k(1.9, 1), c, a * (crisp ? .5 : .8), { blot: .35, len: 12 }); if (crisp) this.v(k(1), c, a, { soft: 1.3, edge: .5 }); return this.s(k(1.5), shade(c, .82), a * (crisp ? .45 : .7), { blot: .75, len: 9 }).s(k(1.15), shade(c, 1.06), a * (crisp ? .5 : .85), { blot: .5, len: 7 }) }"""+s[j:]
open(p,'w').write(s)
p=D+'green.ts'; s=open(p).read()
a=s.index("paint(/^stave/"); b=s.index("paint(/^epost/") if s.index("paint(/^epost/")>a else len(s)
t=s[a:b]
OR="WORN|AMBER|'#(?:ea4a1c|d9642c|c23e1a|ee5514|e2661c|d2561c|b8421a|e2481c|e84e1c|d2481c|e87626|ec7422|dd6a22|ec5b1e|dd4418)'"
t=re.sub(r"\.v\((\[\[[^()]*\]\]), ("+OR+r")\)",r".w(\1, \2, 1, true)",t)
# vs of oranges stay but softer
t=t.replace("AMBER).v([[917","AMBER, 1, { soft: 1.3 }).v([[917").replace("], AMBER).w(","], AMBER, 1, { soft: 1.3 }).w(")
# the soft tones between the marks, read off her photo `near`
t=sub1(t,"18, '#00c5c1', .7, .9).b([[934, 975], [938, 1010], [943, 1040]], 14, '#09aeac', .7, .9); void t","18, '#00c5c1', .7, .9).b([[934, 975], [938, 1010], [943, 1040]], 14, '#09aeac', .7, .9); void t\n    from(S, 'near', keep).s([[648, 604, 7], [649, 622, 8], [651, 642, 7]], '#0f9a8f', .8).s([[652, 606, 3.4], [653, 636, 3.6]], '#1ab4cf', .7).s([[680, 604, 8], [682, 624, 10], [684, 642, 7]], '#0a9092', .85).s([[676, 616, 3], [677, 630, 3.4]], '#066a70', .8).s([[655, 684, 6], [661, 716, 7]], '#2b9d9d', .7).s([[669, 640, 14], [670, 690, 14]], '#00c7c0', .7).s([[671, 698, 5], [673, 728, 6]], '#0b9da4', .6).s([[685, 700, 5], [686, 722, 5]], '#0a8b8c', .8).s([[665, 660, 5], [671, 676, 5]], '#1fb3b6', .6)")
t=sub1(t,"const { t, m, k } = board(S, [[896, 858]","const { t, m, k, keep } = board(S, [[896, 858]")
t=sub1(t,"const { t, m, k } = board(S, [[1131, 862]","const { t, m, k, keep } = board(S, [[1131, 862]")
t=sub1(t,"'#178d87', 1, { rough: .5 }); void t","'#178d87', 1, { rough: .5 }); void t\n    from(S, 'near', keep).s([[829, 622, 7], [828, 656, 8]], '#17a9b0', .7).s([[823, 646, 6], [821, 690, 7]], '#0a9fa0', .8).s([[845, 640, 10], [845, 716, 14]], '#00c8c2', .6).s([[860, 612, 7], [861, 634, 7], [858, 652, 6]], '#0a9998', .85).s([[858, 664, 7], [856, 700, 7]], '#00a7a4', .7).s([[852, 712, 5], [850, 728, 6]], '#0b8d96', .8).s([[834, 606, 5], [830, 620, 5]], '#0f9f94', .6).s([[838, 680, 6], [834, 704, 7]], '#22b8bc', .5)")
s=s[:a]+t+s[b:]; open(p,'w').write(s)
p=D+'steps.ts'; s=open(p).read(); i=s.index("#3a2a26"); print(s[i-500:i+500])
