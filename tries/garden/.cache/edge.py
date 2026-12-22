# how much ink lies across the edge of an ivy leaf, in dots:   edge.py <name> <name> ...    (one full black dot = 1)
# walks along rows and columns from outside (sky or wood, taken from the picture without plants) over the edge into the green
import sys; from PIL import Image; import numpy as np
d='/Users/yaseenmo/Developer/unlit-try/garden/.cache/pl/'
BOX={'far':(185,820,310,1290),'street':(445,290,570,650),'close':(770,0,1010,760)}
I=lambda n: np.asarray(Image.open(d+n+'.png').convert('RGB')).astype(float)
def walk(a,z,reach):
    sky=[];wood=[]
    lum=a@np.array([.3,.59,.11]); base=z@np.array([.3,.59,.11]); green=(a[...,1]>a[...,0]+14)&(a[...,1]>a[...,2]+10)&(lum>52); same=np.abs(a-z).max(-1)<4; isky=(z[...,2]>z[...,0]+40)&(z[...,2]>z[...,1]+40); iwood=(z[...,0]>z[...,2]+25)&(base>60)
    H,W=lum.shape
    for y in range(H):
        for x in range(1,W-1):
            if same[y,x] and not same[y,x+1] and (isky[y,x] or iwood[y,x]):
                run=0
                for k in range(1,reach+1):
                    if x+k>=W: break
                    if green[y,x+k]: (sky if isky[y,x] else wood).append(run); break
                    run+=max(0.,1-lum[y,x+k]/min(base[y,x],80.))
    return sky,wood
for cam,(x0,y0,x1,y1) in BOX.items():
    z=I('b-'+cam+'0')[y0:y1,x0:x1]; o=[]
    for v in sys.argv[1:]:
        a=I(v+'-'+cam)[y0:y1,x0:x1]; S=[];T=[]
        for f in (lambda q:q, lambda q:q[:,::-1], lambda q:np.swapaxes(q,0,1), lambda q:np.swapaxes(q[::-1],0,1)):
            s,t=walk(f(a),f(z),{'far':6,'street':5,'close':12}[cam]); S+=s;T+=t
        o.append(f'{v}: sky {np.mean(S):.2f} ({len(S)}), wood {np.mean(T):.2f} ({len(T)})')
    print(cam.ljust(7),' | '.join(o))
