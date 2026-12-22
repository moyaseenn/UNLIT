import random
R=random.Random
print("marbles", R(42).randint(1,10), R(42).randint(1,6))
N=["Lea","Juno","Omar"]
for k in range(40):
    w=R(k);a=w.choice(N);b=w.choice(N)
    print(k,a,b,end=" | ")
print()
M=["turn","bow","hop","spin"]
for k in range(60):
    w=R(k);o=[]
    while True:
        m=w.choice(M);o.append(m)
        if m=="bow":break
    if 2<=len(o)<=7: print(k,o)
print("bow first",[k for k in range(60) if R(k).choice(M)=="bow"])
for k in range(30):
    w=R(k);s=[w.randint(1,3) for _ in range(6)]
    print(k,s,end=" ")
print()
def so(k,n):
    w=R(k);n=n[:];o=[]
    while n:
        x=w.choice(n);o.append(x);n.remove(x)
    return o
for k in (7,0,1,19,3,4):print(k,so(k,["Ada","Emil","Mina","Kofi"]))
S=["red","blue","green","white"]
for k in range(16):
    w=R(k);print(k,w.choice(S),w.choice(S),end=" | ")
print()
for k in range(12):
    w=R(k);print(k,w.choice(["pea","leek","fish"]),w.choice(["pea","leek","fish"]),end=" | ")
print()
w=R(5);print([w.choice(["red","blue","green"]) for _ in range(3)])
for a in [(7,4),(7,1),(4,0),(2,4),(19,2),(20,5)]:
    w=R(a[0]);l=[w.randint(1,6) for _ in range(a[1])];print(a,l,sum(l))
