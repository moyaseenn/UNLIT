import json
def blame(t,l,x,y):
    m=t*x+l-y; return [m*x,m]
def turn(t,l,walls,m):
    a=b=0
    for x,y in walls:
        p,q=blame(t,l,x,y);a+=p;b+=q
    n=len(walls);return [t-m*a/n,l-m*b/n]
def grind(w,m,k):
    t=l=0;o=[]
    for _ in range(k):
        t,l=turn(t,l,w,m);o.append(sum(abs(t*x+l-y) for x,y in w))
    return o
def sea(w,m,k,b):
    t=l=0
    for _ in range(k): t,l=turn(t,l,w,m)
    return t*b+l
def g(p,b,paid,m):
    miss=sum(x*y for x,y in zip(p,b))-paid
    return [x-m*miss*y for x,y in zip(p,b)]
def enough(r,least):
    for i in range(1,len(r)):
        if r[i-1]-r[i]<least: return i+1
    return None
def best_pull(s,goal,pulls,turns):
    best=None;bd=None
    for p in pulls:
        h=s
        for _ in range(turns): h+=p*(goal-h)
        d=abs(goal-h)
        if bd is None or d<bd: best,bd=p,d
    return best
def lamp(h,c,m): return max(0,m+sum(a*b for a,b in zip(h,c)))
def house(h,row,door): return lamp([lamp(h,*l) for l in row],*door)
def fault(wind,lamps,wanted):
    gl=[max(0,e*wind) for e,s in lamps]; miss=sum(a*s for a,(e,s) in zip(gl,lamps))-wanted
    return [miss*s if a>0 else 0 for a,(e,s) in zip(gl,lamps)]
def top(h,sh):
    for r in sh: h=[lamp(h,*l) for l in r]
    return h
def back(louder,miss):
    out=[]
    for x in louder[::-1]: out.insert(0,miss); miss*=x
    return out
def dusty(ev,lamps): return [i for i,(c,m) in enumerate(lamps) if all(lamp(e,c,m)==0 for e in ev)]
def slide(w,s): return [w[i]*s[0]+w[i+1]*s[1] for i in range(len(w)-1)]
def sc(r,s): return [sum(a*b for a,b in zip(r[i:],s)) for i in range(len(r)-len(s)+1)]
def find(r,s): q=sc(r,s); return q.index(max(q))
def scores(w,s):
    return [[sum(w[r+i][c+j]*s[i][j] for i in range(len(s)) for j in range(len(s[0]))) for c in range(len(w[0])-len(s[0])+1)] for r in range(len(w)-len(s)+1)]
def cats(w,s,e): return [[r,c] for r,row in enumerate(scores(w,s)) for c,v in enumerate(row) if v>=e]
def proof(l,n): return [max(l[i:i+n]) for i in range(0,len(l),n)]
def smooth(p): return [p[i] if i in(0,len(p)-1) else (p[i-1]+p[i]+p[i+1])/3 for i in range(len(p))]
def hum(song,tune):
    e=lambda q:[b-a for a,b in zip(q,q[1:])]
    for i in range(len(song)-len(tune)+1):
        if e(song[i:i+len(tune)])==e(tune): return i
    return None
W=[[0,4],[2,8]]
T='row=[[[1,1],0],[[1,1],-1]];door=[[1,-2],0]'
exec(T)
for q in '''blame(2,1,3,5)
blame(2,1,0,5)
blame(1,0,4,2)
blame(3,-2,2,4)
blame(0.5,1,2,1.5)
blame(0,0,2,3)
turn(0,0,[[0,2],[1,4]],0.5)
turn(1,2,[[1,1],[3,7]],0.5)
turn(1,2,[[1,3],[3,5]],0.5)
turn(2,1,[[2,3]],0.25)
turn(2,1,[[1,2],[2,7]],1)
turn(2,3,[[0,0],[2,2]],0)
turn(0,1,[[1,0],[2,3],[0,2]],0.5)
turn(3,0,[[1,1],[2,2],[4,4],[1,9]],0.5)
grind(W,0.5,4)
grind(W,1,4)
grind([[0,2],[1,4]],1,3)
grind([[1,4],[1,8]],0.5,4)
grind(W,0.5,0)
grind([[1,-2],[0,2]],1,3)
sea([[0,2],[1,4]],0.5,2,2)
sea([[0,2],[1,4]],0.5,2,4)
sea(W,0.5,3,10)
sea([[2,3]],0.25,1,1)
sea(W,0.5,0,9)
sea([[0,3]],0.5,2,10)
g([2,1,4],[2,3,0],9,0.5)
g([2,1,4],[2,3,0],5,0.5)
g([3,3],[1,2],9,0.5)
g([1,1,1],[1,1,1],6,0.25)
g([5],[2],6,0.25)
g([0,2],[4,1],10,0.125)
enough([40,22,12,9,8],5)
enough([40,22,12,9,8],1)
enough([10,6,7,2],2)
enough([9,6,3,2],3)
enough([12,12],1)
enough([5],1)
best_pull(0,8,[0.5,1,1.5],3)
best_pull(0,8,[0.25,1.5,2],3)
best_pull(0,8,[2.5,0.25],2)
best_pull(4,0,[0.5,1.5],2)
best_pull(6,6,[2,0.5],3)
best_pull(10,2,[0.25,1.75,0.5],1)
lamp([2,4],[1,-1],5)
lamp([2,8],[1,-1],5)
lamp([2,3],[1,-1],1)
lamp([],[],2)
lamp([3],[-2],0)
lamp([1,0,2],[4,9,0.5],-3)
house([1,0],row,door)
house([1,1],row,door)
house([0,1],row,door)
house([0,0],row,door)
house([2,5],[[[1,-1],0],[[-1,1],0]],[[1,1],0])
house([3],[[[2],-1]],[[2],-4])
house([1,2],[[[1,0],0],[[0,1],1],[[-1,-1],0]],[[1,1,5],2])
fault(2,[[1,3],[-1,2]],4)
fault(-3,[[1,3],[-1,2]],4)
fault(2,[[1,3],[-1,2]],9)
fault(0,[[1,3],[-1,2]],4)
fault(1,[[2,1],[1,-1],[3,2]],5)
fault(1,[[2,2],[1,0]],4)
fault(1,[[2,1],[1,-1],[-3,2]],0)
top([1,0],[[[[1,1],0],[[1,1],-1]],[[[1,-2],0]]])
top([3,1],[[[[1,-1],0],[[0,2],1]]])
top([3,1],[[[[1,-1],0],[[0,2],1]],[[[1,1],-4],[[-1,1],0]],[[[2,5],1]]])
top([1,2],[[[[-1,0],0]],[[[3],4],[[1],-1]]])
back([2,3,0.5],4)
back([5,0,2],3)
back([7],2)
back([2,2,2,2],-1)
back([0.5,-1,4],6)
dusty([[1,0],[0,1]],[[[1,1],0],[[1,1],-1],[[2,0],-1]])
dusty([[1,0],[0,1],[1,1]],[[[1,1],0],[[1,1],-1],[[2,0],-1]])
dusty([[3]],[[[-1],3],[[1],-2],[[-1],1]])
dusty([[0,0],[2,1]],[[[1,-2],0],[[-1,-1],0],[[0,0],1]])
dusty([[4],[1]],[[[1],-1]])
slide([8,8,3,8],[-1,1])
slide([8,8,3,8],[1,1])
slide([4],[1,1])
slide([],[1,1])
slide([2,5],[3,0])
slide([1,2,3],[0.5,0.5])
slide([6,1,6,1,6],[1,-1])
sc([2,2,5,1,5,2],[1,-2,1])
find([2,2,5,1,5,2],[1,-2,1])
sc([2,9,9,9,4,1,4],[1,-2,1])
find([2,9,9,9,4,1,4],[1,-2,1])
sc([1,5,1],[1,-2,1])
sc([1,7,2,8,3],[1,-2,1])
sc([3,1,3,1,3],[1,-2,1])
sc([1,4,4,1],[1,-2,1])
sc([4,1,1,4,2],[1,-1,-1,1])
sc([3,1,2],[1])
scores([[1,8,1],[8,1,1],[1,1,8]],[[0,1],[1,0]])
scores([[1,8,1],[8,1,1],[1,1,8]],[[1,0],[0,1]])
scores([[1,2,3],[4,5,6]],[[1,-1]])
scores([[2,1],[3,4],[5,0]],[[1],[2]])
scores([[2,3],[4,5]],[[1,1],[1,1]])
scores([[4,7,1]],[[2]])
proof([2,9,4,9,1,3,8,2],3)
proof([2,9,4,9,1,3,8,2],4)
proof([5,1],4)
proof([],3)
proof([1,2,3],1)
smooth([3,9,3,3])
smooth([0,6,0,6,0])
smooth([4,8])
smooth([5])
smooth([2,2,8,2,2])
hum([1,3,5,4,2,1],[5,4,2])
hum([1,3,5,4,2,1],[7,6,4])
hum([1,1,2,1,1,2],[4,4,5])
hum([1,3,5],[1,2])
hum([5,3],[2,2,2])
hum([6,2,5],[9])
'''.split('\n'):
    if q: print(q,'->',json.dumps(eval(q)))
K=[[9,1,9,1,1],[1,9,1,9,1],[1,1,9,1,9]]
print(scores(K,[[1,-1],[-1,1]]),scores(K,[[-1,1],[1,-1]]))
