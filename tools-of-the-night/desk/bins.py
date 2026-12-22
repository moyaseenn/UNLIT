import sys, numpy as np
from PIL import Image
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
n=sys.argv[1]; G=lambda f:np.asarray(Image.open(S+f).convert('RGB').resize((1600,1280),Image.BOX)).astype(float)/255
H,O,P,N,Z=lin(G(f'p{n}L.png')),lin(G(f'p{n}R.png')),lin(G(f'paint{n}.png')),G(f'norm{n}.png')*2-1,G(f'shad{n}.png')
x0,y0,x1,y1=map(int,sys.argv[2:6]); s=(slice(y0,y1),slice(x0,x1)); h,o,p,nn,z=[A[s].reshape(-1,3) for A in (H,O,P,N,Z)]
# only the plaster: warm, light paint
ok=(p[:,0]>.3)&(p[:,0]<.8)&(p[:,1]/p[:,0]>.4)&(p[:,1]/p[:,0]<.75)&(p[:,2]/p[:,0]<.45)&(h.sum(1)>.02)
rh=h/p; ro=o/p
for lit in (1,0):
    print('in the lamp' if lit else 'in shadow')
    for a in np.arange(-1,1,.1):
        k=ok&(nn[:,0]>=a)&(nn[:,0]<a+.1)&((z[:,0]>.9) if lit else (z[:,0]<.1))
        if k.sum()>150: print(f'  nx {a:+.1f}  n {k.sum():6d}   hers '+' '.join('%.2f'%v for v in np.median(rh[k],0))+'   ours '+' '.join('%.2f'%v for v in np.median(ro[k],0)))
