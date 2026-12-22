D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def sub1(s,a,b): 
    assert a in s, a[:80]
    return s.replace(a,b,1)
p=D+'brush.ts'; s=open(p).read()
i=s.index("  w(p: P, c: string | Col, a = 1) {"); j=s.index("\n",i)
s=s[:i]+"""  w(p: P, c: string | Col, a = 1) { const k = (z: number, r = 0) => p.map(q => [q[0], q[1], q[2] * z + r]); this.s(k(1.9, 1), c, a * .8, { blot: .35, len: 12 }).s(k(1.5), shade(c, .82), a * .7, { blot: .75, len: 9 }); return this.s(k(1.15), shade(c, 1.06), a * .85, { blot: .5, len: 7 }) }"""+s[j:]
open(p,'w').write(s)
p=D+'red.ts'; s=open(p).read()
s=sub1(s,"  n.s([[546, 550, 12], [553, 553, 8], [562, 553, 5]], '#e2544c', .9)","  n.s([[538, 560, 70], [560, 560, 62], [580, 562, 44], [606, 566, 18]], '#e24c4c', .95, { blot: .5, len: 26 }).s([[546, 550, 12], [553, 553, 8], [562, 553, 5]], '#dd564a', .9)")
s=sub1(s,"S.wash('#dc3e44', (_u, v) => v < -.004 ? 1 : 0, 0); S.wash('#ee7478',","S.wash('#e2464d', (_u, v) => v < -.004 ? 1 : 0, 0); S.wash('#ef7076',")
s=sub1(s,"m = (.28 + n(i) * .5 - x + (h(i) - .5) * .3) * 6;","m = (.42 + n(i) * .6 - x + (h(i) - .5) * .3) * 3;")
open(p,'w').write(s)
