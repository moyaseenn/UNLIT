# the light of her official pictures: which lamp and which soft light turn our plain paint into her finished picture?
import sys, numpy as np
from PIL import Image, ImageFilter
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
G=lambda f,b=0:np.asarray((Image.open(S+f).convert('RGB').resize((1600,1280),Image.BOX)).filter(ImageFilter.GaussianBlur(b))).astype(float)/255
D=[]
for n in sys.argv[1].split(','):
    H,O,P,N,Z=G(f'p{n}L.png',3),G(f'p{n}R.png',3),G(f'paint{n}.png',3),G(f'norm{n}.png')*2-1,G(f'shad{n}.png',2)
    s=slice(6,None,5); a=[A[s,s].reshape(-1,3) for A in (H,O,P,N,Z)]; D.append(np.concatenate(a,1))
D=np.concatenate(D); h,o,p,n,z=lin(D[:,0:3]),lin(D[:,3:6]),lin(D[:,6:9]),D[:,9:12],D[:,12]
ln=np.linalg.norm(n,axis=1); ok=(np.abs(ln-1)<.03)&(p.min(1)>.004)&(p.sum(1)>.12)&((z>.97)|(z<.03))&(np.abs(D[:,0:3]-D[:,3:6]).max(1)<.22)&(D[:,0:3].max(1)<.985)
h,o,p,n,z=[A[ok] for A in (h,o,p,n,z)]; print('spots',len(h))
TO=np.array([np.sin(np.radians(20.7))*np.cos(np.radians(33.7)),np.sin(np.radians(33.7)),np.cos(np.radians(20.7))*np.cos(np.radians(33.7))])
def cols(to): return np.stack([np.clip(n@to,0,None)*z,np.ones(len(n)),np.clip(n[:,1],0,None),np.clip(-n[:,0],0,None),np.clip(n[:,0],0,None),np.clip(-n[:,1],0,None)],1)
def solve(to,y,show=False):
    X=cols(to); R=[]; E=0
    for c in range(3):
        w=np.ones(len(X)); 
        for _ in range(12):
            A=X*(p[:,c]*w)[:,None]; b=y[:,c]*w; q=np.linalg.lstsq(A,b,rcond=None)[0]; r=np.abs(srgb(np.clip(X@q*p[:,c],0,1))-srgb(y[:,c])); w=1/np.maximum(r,.02)*p[:,c]**-.45
        R.append(q); E+=np.median(r)
    return np.array(R).T,E/3
best=None
for r in range(0,46,5):
    for u in range(15,56,5):
        t=np.array([np.sin(np.radians(r))*np.cos(np.radians(u)),np.sin(np.radians(u)),np.cos(np.radians(r))*np.cos(np.radians(u))]); q,e=solve(t,h)
        if best is None or e<best[1]: best=(q,e,r,u)
q,e,r,u=best; print('hers: lamp',r,'right',u,'up  middle miss',round(e*255,1)); names='lamp base above left right below'.split()
for k,v in zip(names,q): print('  ',k,v.round(3))
q0,e0=solve(TO,o); print('ours, the same way: miss',round(e0*255,1)); 
for k,v in zip(names,q0): print('  ',k,v.round(3))
