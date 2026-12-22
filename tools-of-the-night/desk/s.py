def herd(p,c):
    fl=[[] for _ in c]
    for s in p:
        g=[abs(s-x) for x in c]; fl[g.index(min(g))].append(s)
    return fl
def rel(p,c): return [sum(a)/len(a) if a else o for o,a in zip(c,herd(p,c))]
import itertools
best=[]
for k in (7,8,9):
  for p in itertools.combinations(range(0,18),k):
    for c in ([p[-1]-1,p[-1]],[p[-1],p[-1]+2],[p[0],p[0]+1]):
        d=list(c);h=[herd(p,d)]
        while rel(p,d)!=d: d=rel(p,d);h.append(herd(p,d))
        n=next(i for i,x in enumerate(h) if x==h[-1])
        best.append((n,-k,p,c,h[-1]))
best.sort(reverse=True,key=lambda x:(x[0],x[1]))
for k in (7,8,9): print([b for b in best if b[1]==-k][:2])
