p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/front.ts'
s=open(p).read()
a="[[666, 932], [676, 926.5], [822, 926], [830, 937],"; assert a in s
s=s.replace(a,"[[666, 934], [676, 930], [822, 927.5], [830, 938],").replace("return a < -50 ? q[1] > 2.6 ? .1 : .72 : 1","return a < -50 ? q[1] > 2.6 ? .45 : .8 : 1")
open(p,'w').write(s)
