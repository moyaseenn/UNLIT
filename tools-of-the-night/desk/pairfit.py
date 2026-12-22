import json, sys, numpy as np
from PIL import Image, ImageFilter
S='/private/tmp/claude-501/s/257038339302/scratchpad/'; L='/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-live/srgb/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
n,live=sys.argv[1],sys.argv[2]
A=np.asarray(Image.open(S+f'p{n}L.png').convert('RGB').resize((1600,1280),Image.BOX).filter(ImageFilter.GaussianBlur(3))).astype(float)/255
def im(f): 
    a=Image.open(L+f).convert('RGB'); return np.asarray(a.filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255
B,P=im(live+'-lit.png'),im(live+'-paint.png'); R=json.load(open(S+f'pairs{n}.json')); k=B.shape[1]/1600
rows=[]
for w,x,y,u,v,*N in R:
    a=A[int(y),int(x)]; b=B[min(B.shape[0]-1,int(v*k)),int(u*k)]; p=P[min(B.shape[0]-1,int(v*k)),int(u*k)]; rows.append((w,*a,*b,*p,*N))
M=np.array([r[1:] for r in rows]); W=np.array([r[0] for r in rows]); a,b,p,N=lin(M[:,:3]),lin(M[:,3:6]),lin(M[:,6:9]),M[:,9:12]
ok=(p.min(1)>.01)&(p.sum(1)>.15)&(M[:,:3].max(1)<.985)&(M[:,3:6].max(1)<.985)
print('spots',ok.sum(),' her official picture against her live photo, the same places, light divided by paint')
ra,rb=a/p,b/p
for lo,hi in ((0,.12),(.12,.25),(.25,.5),(.5,.8),(.8,1.1),(1.1,1.4),(1.4,2)):
    s=ok&(rb.mean(1)>=lo)&(rb.mean(1)<hi)
    if s.sum()>20: print(f'live {lo}-{hi}  n {s.sum():4d}  live '+' '.join('%.2f'%v for v in np.median(rb[s],0))+'   official '+' '.join('%.2f'%v for v in np.median(ra[s],0))+'   colour 0-255 live '+' '.join('%3d'%(v*255) for v in np.median(M[s,3:6],0))+' official '+' '.join('%3d'%(v*255) for v in np.median(M[s,:3],0)))
pl=ok&np.char.startswith(W.astype(str),'tub')|ok&np.char.startswith(W.astype(str),'wall')
print('plaster only'); 
for lo,hi in ((0,.25),(.25,.5),(.5,.8),(.8,1.1),(1.1,1.4),(1.4,2)):
    s=pl&(rb.mean(1)>=lo)&(rb.mean(1)<hi)
    if s.sum()>8: print(f'live {lo}-{hi}  n {s.sum():4d}  live '+' '.join('%.2f'%v for v in np.median(rb[s],0))+'   official '+' '.join('%.2f'%v for v in np.median(ra[s],0)))
