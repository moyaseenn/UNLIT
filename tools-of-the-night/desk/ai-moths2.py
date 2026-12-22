import random,time,sys
N=6
# state: moths frozenset row,col ; home count ; lamps tuple ; turn 'M'/'L'
def start(k=5,L=2): return (frozenset((0,c) for c in range(k)),0,tuple([(5,1),(5,4)][:L]),'M')
def moves(s,diag=False):
    m,h,l,t=s
    if t=='M':
        D=[(1,0),(-1,0),(0,1),(0,-1)]+([(1,1),(1,-1)] if diag else [])
        return [(a,(a[0]+d[0],a[1]+d[1])) for a in sorted(m) for d in D if (a[0]+d[0]==N or (0<=a[0]+d[0]<N and 0<=a[1]+d[1]<N)) and (a[0]+d[0],a[1]+d[1]) not in m and (a[0]+d[0],a[1]+d[1]) not in l]
    out=[]
    for a in l:
        for d in [(1,0),(-1,0),(0,1),(0,-1)]:
            r,c=a
            for _ in range(REACH):
                r+=d[0];c+=d[1]
                if not(0<=r<N and 0<=c<N) or (r,c) in l: break
                if (r,c) in m:
                    if not (PAIR and any((r+x,c+y) in m for x,y in ((1,0),(-1,0),(0,1),(0,-1)))): out.append((a,(r,c)))
                    break
                out.append((a,(r,c)))
    return out
def do(s,mv):
    m,h,l,t=s;a,b=mv
    if t=='M':
        m=m-{a}
        return (m,h+1,l,'L') if b[0]==N else (m|{b},h,l,'L')
    return (m-{b},h,tuple(sorted(b if x==a else x for x in l)),'M')
def wind(s,d,moth):
    m,h,l,t=s
    if d==(0,0) or moth not in m: return s
    b=(moth[0]+d[0],moth[1]+d[1])
    if 0<=b[0]<N and 0<=b[1]<N and b not in m and b not in l: return (m-{moth}|{b},h,l,t)
    return s
def over(s):
    m,h,l,t=s
    if h>=3: return 1
    if h+len(m)<3: return -1
def judge(s): return s[1]*3+len(s[0])*1.0+sum(r for r,c in s[0])*.15-5
def ab(s,d,a,b):
    o=over(s)
    if o: return o*100
    if d==0: return judge(s)
    if s[3]=='M':
        v=-1e9
        for mv in moves(s):
            v=max(v,ab(do(s,mv),d-1,a,b));a=max(a,v)
            if a>=b:break
        return v if v>-1e9 else judge(s)
    v=1e9
    for mv in moves(s):
        v=min(v,ab(do(s,mv),d-1,a,b));b=min(b,v)
        if a>=b:break
    return v
def best(s,d,rng):
    ms=moves(s);rng.shuffle(ms);sg=1 if s[3]=='M' else -1
    return max(ms,key=lambda mv:sg*ab(do(s,mv),d-1,-1e9,1e9))
def game(dm,dl,rng):
    s=start(K,L);n=0
    while not over(s) and n<200:
        d={'M':dm,'L':dl}[s[3]];ms=moves(s)
        if not ms: s=(s[0],s[1],s[2],'L' if s[3]=='M' else 'M');continue
        s=do(s,rng.choice(ms) if d==0 else best(s,d,rng));n+=1
        if s[0] and not over(s): s=wind(s,rng.choice(WIND),rng.choice(sorted(s[0])))
    return over(s) or 0,n

import itertools
calm=[(0,0),(0,0),(-1,0),(0,1)];fwd=[(0,0),(0,0),(1,0),(0,1)]
for (K,L,REACH),PAIR,(wn,WIND) in itertools.product([(5,2,6),(5,1,6),(6,2,6),(6,2,3),(5,2,2),(6,1,6)],[True],[('back',calm),('fwd',fwd)]):
    out=[]
    for dm,dl in [(0,0),(2,2),(3,3),(4,4),(3,0),(0,3)]:
        rng=random.Random(1);t=time.time();r=[game(dm,dl,rng) for _ in range(20)]
        out.append(f"{dm}v{dl}:{sum(x[0]==1 for x in r)}-{sum(x[0]==-1 for x in r)} len{sum(x[1] for x in r)//20} {time.time()-t:.0f}s")
    print(K,L,REACH,wn,' | '.join(out),flush=True)
