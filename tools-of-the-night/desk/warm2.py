# light on plaster in her live photos: her lit photo divided by her plain paint, by the way our wall faces there; beside it our own light
import sys, numpy as np
from PIL import Image, ImageFilter
S='/private/tmp/claude-501/s/257038339302/scratchpad/'; R='/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-live/srgb/'
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
G=lambda f,b=0:np.asarray((Image.open(f).convert('RGB').resize((1172,937),Image.BOX)).filter(ImageFilter.GaussianBlur(b))).astype(float)/255
n=sys.argv[1]; HL,HP=G(R+n+'-lit.png',2),G(R+n+'-paint.png',2); OL,OP,N,Z=G(S+f'vL_{n}.png',2),G(S+f'vP_{n}.png',2),G(S+f'vN_{n}.png')*2-1,G(S+f'vZ_{n}.png',2)
D=np.concatenate([A[2::3,2::3].reshape(-1,3) for A in (HL,HP,OL,OP,N,Z)],1); hl,hp,ol,op=[lin(D[:,i:i+3]) for i in (0,3,6,9)]; nn=D[:,12:15]; z=D[:,15]
pl=lambda q:(q[:,0]>.62)&(q[:,1]>.45)&(q[:,1]<.8)&(q[:,2]>.24)&(q[:,2]<.58)&(q[:,0]-q[:,1]>.1)
ok=pl(D[:,3:6])&pl(D[:,9:12])&(np.abs(np.linalg.norm(nn,axis=1)-1)<.03)
TO=np.array([np.sin(np.radians(20.7))*np.cos(np.radians(33.7)),np.sin(np.radians(33.7)),np.cos(np.radians(20.7))*np.cos(np.radians(33.7))]); d=np.clip(nn@TO,0,None)
for name,m in (('in the lamp',z>.97),('in shadow',z<.05)):
    print(n,name)
    for a in np.arange(-1,1,.15):
        k=ok&m&(nn[:,0]>=a)&(nn[:,0]<a+.15)
        if k.sum()<40: continue
        H=np.median(hl[k]/hp[k],0); O=np.median(ol[k]/op[k],0); print(f'  nx {a:5.2f} ({k.sum():5d}) lampangle {np.median(d[k]):.2f}  hers {H.round(2)}  ours {O.round(2)}  missing {(H-O).round(2)}')
