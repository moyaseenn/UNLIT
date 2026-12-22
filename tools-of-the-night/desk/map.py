# where ours is paler or darker than hers: map.py p9 x0 y0 x1 y1 step out  (picture px, 1600) : prints a table of hers/ours/difference, blurred
import sys
from PIL import Image, ImageFilter
import numpy as np
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
n,x0,y0,x1,y1,st=sys.argv[1],*map(int,sys.argv[2:7]); W=float(sys.argv[7]) if len(sys.argv)>7 else 1600
A=[np.asarray(Image.open(S+n+c+'.png').convert('RGB').filter(ImageFilter.GaussianBlur(9))).astype(float) for c in 'LR']; k=A[0].shape[1]/W
print('y\\x  '+' '.join(f'{x:>13d}' for x in range(x0,x1,st)))
for y in range(y0,y1,st):
    r=[]
    for x in range(x0,x1,st):
        a,b=[M[int(y*k),int(x*k)] for M in A]; r.append('%02x%02x%02x/%02x%02x%02x'%tuple(int(v) for v in (*a,*b)))
    print(f'{y:4d} '+' '.join(r))
