# pk.py picture x,y[,r] ... : the colours of a photo at those places (looking only)
import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); o=[]
for q in sys.argv[2:]:
    t=[int(float(v)) for v in q.split(',')]; x,y=t[:2]; r=t[2] if len(t)>2 else 1
    m=np.median(a[max(0,y-r):y+r+1,x-r:x+r+1].reshape(-1,3),0).astype(int); o.append(f"{x},{y} {m[0]:02x}{m[1]:02x}{m[2]:02x}")
print(' | '.join(o))
