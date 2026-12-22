import random,time
from fractions import Fraction
t=time.time()
# 10000 nights, 400 lamps
p=[random.random()*.06 for _ in range(400)]
c=[sum(random.random()<q for q in p) for _ in range(10000)]
print('lamps 10000x400',time.time()-t)
t=time.time()
n=12;tell=[[random.random()*.3 for _ in range(n)] for _ in range(n)]
def run(s,h=8):
    kn={s}
    for _ in range(h):
        for a in list(kn):
            for b in range(n):
                if b not in kn and random.random()<tell[a][b]: kn.add(b)
    return kn
for s in range(n):
    for _ in range(1000): run(s)
print('rumour 12x1000',time.time()-t)
t=time.time()
# moth album power on 50x256
X=[[random.gauss(0,1) for _ in range(256)] for _ in range(50)]
v=[1.0]*256
for _ in range(100):
    y=[sum(a*b for a,b in zip(r,v)) for r in X]
    v=[sum(X[i][j]*y[i] for i in range(50)) for j in range(256)]
    L=sum(a*a for a in v)**.5; v=[a/L for a in v]
print('power 100 it',time.time()-t)
t=time.time()
# survey 100 notes x 30 roofs normal eq + 1000 resamples with LU
n=30;A=[[random.random() for _ in range(n)] for _ in range(n)]
for i in range(n):A[i][i]+=n
def solve(b):
    y=b[:]
    for i in range(n):
        y[i]-=sum(A[i][j]*y[j] for j in range(i))
    for i in range(n-1,-1,-1):
        y[i]=(y[i]-sum(A[i][j]*y[j] for j in range(i+1,n)))/A[i][i]
    return y
for _ in range(1000): solve([1.0]*n)
print('1000 LU solves n=30',time.time()-t)
