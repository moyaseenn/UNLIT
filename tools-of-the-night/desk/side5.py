D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def sub1(s,a,b): 
    assert a in s, a[:80]
    return s.replace(a,b,1)
p=D+'red.ts'; s=open(p).read()
s=sub1(s,"  S.wash(RED, (_u, _v, i) => keep(i), 0); new Tones(S, keep, 24).calm(CALM, .7, 90, 8)\n","  S.wash(RED, (_u, _v, i) => keep(i), 0); new Tones(S, keep, 24).calm(CALM, .7, 90, 8)\n  const lid = byFace(S, n => n[1] > .8 ? 1 : 0); S.wash('#c9505a', (_u, _v, i) => lid(i) && S.world(i)[0] > .5 ? 1 : 0, 0) // the narrow side that looks up is dusty red, black only at the worn left end\n")
s=sub1(s,"import { paint, Marks, bristle, type P }","import { paint, byFace, Marks, bristle, type P }")
open(p,'w').write(s)
p=D+'wood.ts'; s=open(p).read()
a=s.index("paint(/^benchplanks$/"); b=s.index("\n  const side = byFace(S, n => n[2] < .6",a); t=s[a:b]
t=t.replace("D = '#13130d'","D = '#1d140d'")
i=t.index("m.b([[754, 1000], [758, 1040], [759, 1060]], 9"); 
t=t.rstrip()+".b([[860, 996], [866, 1050], [872, 1104]], 30, '#25231f', 1, [.2, 0], { taper: [0, 0] })"
s=s[:a]+t+s[b:]; open(p,'w').write(s)
