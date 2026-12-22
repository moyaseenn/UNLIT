# colours of hers and ours at the same places: two.py p11 x,y[,r][:name] …   (picture pixels, 1600 wide)
import sys
from PIL import Image
import numpy as np
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
n=sys.argv[1]; L=np.asarray(Image.open(S+n+'L.png').convert('RGB')).astype(float); R=np.asarray(Image.open(S+n+'R.png').convert('RGB')).astype(float); k=L.shape[1]/1600
h=lambda c:'%02x%02x%02x'%tuple(int(round(v)) for v in c)
for a in sys.argv[2:]:
    q,_,name=a.partition(':'); p=[float(z) for z in q.split(',')]; x,y=p[:2]; r=p[2] if len(p)>2 else 6
    s=(slice(int((y-r)*k),int((y+r)*k)),slice(int((x-r)*k),int((x+r)*k))); a1=L[s].reshape(-1,3).mean(0); b1=R[s].reshape(-1,3).mean(0)
    print(f'{name or q:26s} hers {h(a1)}  ours {h(b1)}   {(b1-a1).round().astype(int)}')
