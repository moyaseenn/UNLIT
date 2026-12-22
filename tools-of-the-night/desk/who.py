# looking only: for every piece the middle colour in hers and in ours, inside the piece's own area (a few px in from its border)
import sys, json, subprocess, numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, find_objects
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
ids=np.asarray(Image.open(S+'id.png').convert('RGB')).astype(int); names=json.load(open(S+'names.json'))
def load(f): return np.asarray(Image.open(f).convert('RGB').resize((1600,1280),Image.LANCZOS)).astype(float)
h=load('/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-10-close-up-door-and-spout.webp'); o=load(sys.argv[1]); want=sys.argv[2:]
def lin(c): c=c/255; return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)*255
hx=lambda c:'#%02x%02x%02x'%tuple(int(round(q)) for q in np.clip(c,0,255))
code=ids[...,0]//8+ids[...,1]//8*32; ok=(ids%8==0).all(2); code=np.where(ok,code,0); box=find_objects(code)
for i,(n,c) in enumerate(names):
    if want and not any(n.startswith(w) for w in want): continue
    if i>=len(box) or box[i] is None: continue
    sl=box[i]; m=code[sl]==i+1
    if m.sum()<60: continue
    e=binary_erosion(m,iterations=3); e=e if e.sum()>40 else m
    a,b=np.median(h[sl][e],0),np.median(o[sl][e],0); col=np.array([int(c[j:j+2],16) for j in (1,3,5)],float); r=np.clip(lin(a)/np.maximum(lin(b),.0008),.02,30); new=srgb(lin(col)*r)
    q=np.percentile(h[sl][e]@[.3,.59,.11],[8,92]); print(f'{n:12s} {e.sum():6d} px  hers {hx(a)}  ours {hx(b)}  base {c} -> {hx(new)}   hers dark/light {q[0]:.0f}/{q[1]:.0f}')
