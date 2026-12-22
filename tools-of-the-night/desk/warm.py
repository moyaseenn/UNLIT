import sys, numpy as np
from PIL import Image, ImageFilter
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
G=lambda f,b=0:np.asarray((Image.open(S+f).convert('RGB').resize((1600,1280),Image.BOX)).filter(ImageFilter.GaussianBlur(b))).astype(float)/255
D=[]
for n in sys.argv[1].split(','):
    H,O,P,N,Z=G(f'p{n}L.png',2),G(f'p{n}R.png',2),G(f'paint{n}.png',2),G(f'norm{n}.png')*2-1,G(f'shad{n}.png',2)
    s=slice(3,None,4); D.append(np.concatenate([A[s,s].reshape(-1,3) for A in (H,O,P,N,Z)],1))
D=np.concatenate(D); h,o,p,n,z=lin(D[:,0:3]),lin(D[:,3:6]),lin(D[:,6:9]),D[:,9:12],D[:,12]
q=D[:,6:9]; ln=np.linalg.norm(n,axis=1); plaster=(q[:,0]>.62)&(q[:,1]>.45)&(q[:,1]<.78)&(q[:,2]>.24)&(q[:,2]<.56)&(q[:,0]-q[:,1]>.1)&(np.abs(ln-1)<.03)
# hers must be plaster there too: a warm colour
w=D[:,0:3]; ok=plaster&(w[:,0]>w[:,1]*1.08)&(w[:,1]>w[:,2]*1.1)&(w[:,0]>.1)
TO=np.array([np.sin(np.radians(20.7))*np.cos(np.radians(33.7)),np.sin(np.radians(33.7)),np.cos(np.radians(20.7))*np.cos(np.radians(33.7))]); d=np.clip(n@TO,0,None)
for name,m in (('in the lamp',z>.97),('in shadow',z<.05)):
    print(name)
    for a,b in ((-1.01,-.9),(-.9,-.75),(-.75,-.6),(-.6,-.4),(-.4,-.2),(-.2,0),(0,.25),(.25,.5),(.5,.75),(.75,1.01)):
        k=ok&m&(n[:,0]>=a)&(n[:,0]<b)
        if k.sum()<40: continue
        H=np.median(h[k]/p[k],0); O=np.median(o[k]/p[k],0); print(f'  nx {a:5.2f}..{b:5.2f} ({k.sum():5d}) lampangle {np.median(d[k]):.2f} ny {np.median(n[k][:,1]):5.2f}   hers {H.round(2)}  ours {O.round(2)}   missing {(H-O).round(2)}')
