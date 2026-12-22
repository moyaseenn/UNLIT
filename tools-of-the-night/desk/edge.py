import math
from PIL import Image
def lat(freq,seed):
    a=seed; g=[]
    for _ in range(freq*freq): a=(a*1664525+1013904223)&0xffffffff; g.append(a/4294967296)
    def f(x,y):
        fx,fy=x*freq,y*freq; ix,iy=math.floor(fx),math.floor(fy); sx=lambda t:t*t*(3-2*t); tx,ty=sx(fx-ix),sx(fy-iy)
        at=lambda i,j:g[((iy+j)%freq)*freq+((ix+i)%freq)]
        return (at(0,0)*(1-tx)+at(1,0)*tx)*(1-ty)+(at(0,1)*(1-tx)+at(1,1)*tx)*ty
    return f
L=[lat(8,3),lat(16,11),lat(32,29)]; n=128; v=[0]*(n*n)
for y in range(n):
    for x in range(n): v[y*n+x]=.5*L[0](x/n,y/n)+.3*L[1](x/n,y/n)+.2*L[2](x/n,y/n)
lo,hi=min(v),max(v); v=[(q-lo)/(hi-lo) for q in v]
def noise(x,y):
    fx,fy=(x%1)*n-.5,(y%1)*n-.5; ix,iy=math.floor(fx),math.floor(fy); tx,ty=fx-ix,fy-iy; at=lambda i,j:v[((iy+j)%n)*n+((ix+i)%n)]
    return (at(0,0)*(1-tx)+at(1,0)*tx)*(1-ty)+(at(0,1)*(1-tx)+at(1,1)*tx)*ty
sat=lambda x:max(0,min(1,x)); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(sat((x-a)/(b-a))); mix=lambda a,b,t:a+(b-a)*t
rows=[]; PX=100
im=Image.new('RGB',(PX*14,14*40),(70,45,30)); p=im.load()
for r in range(14):
    y0=[3.6,7.2,10.8,14.4,4.9,8.5,12.1,6.3,9.9,13.5,5.2,8.8,12.4,16][r]; s0=[60,60,60,60,120,120,120,200,200,200,260,260,260,300][r]
    for X in range(PX*14):
        S=s0+X/PX
        q=(S+1.6*noise(S*.05,y0*.1))/2.3; k=math.floor(q); f=q-k; a=sat(noise(k*.371+.1,y0*.19)*1.8-.4); b=sat(noise(k*.613+.45,y0*.19+.3)*1.8-.4); rag=noise(S*.9,y0*.37+.5)-.5
        far=abs(f-.34-.14*a); e=.11+.2*b; bald=ss(.02,-.02,far-e+rag*.11); more=.85*(1 if a>=.3 else 0)*ss(.012,-.012,abs(f-.9-.03*b)-.018-.045*a+rag*.04); ws=.034*(.42+.62*bald*math.sqrt(sat(1-far/(e+.06)))+.25*more)*(1+.5*rag)
        for Y in range(12):
            c=Y/12*.05; t=(1-ss(ws*.6,ws*1.15,c))*mix(.2,.9,max(bald,more)); q0=(70,45,30); q1=(240,200,135)
            p[X,r*40+14+Y]=tuple(int(mix(q0[d],q1[d],t)) for d in range(3))
im.save('edge.png')
