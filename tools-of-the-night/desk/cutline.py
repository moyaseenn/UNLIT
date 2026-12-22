# looking only: the colours along a line across a painted part of a photo: cutline.py file x0 y0 x1 y1 [n] [half width across the line]
import sys, numpy as np
from PIL import Image
f=sys.argv[1]; x0,y0,x1,y1=map(float,sys.argv[2:6]); n=int(sys.argv[6]) if len(sys.argv)>6 else 14; hw=float(sys.argv[7]) if len(sys.argv)>7 else 4
im=np.asarray(Image.open(f).convert('RGB')).astype(float); L=np.hypot(x1-x0,y1-y0); tx,ty=(x1-x0)/L,(y1-y0)/L
o=[]
for i in range(n):
    t=i/(n-1); cx,cy=x0+(x1-x0)*t,y0+(y1-y0)*t; P=[]
    for s in np.linspace(-hw,hw,9): 
        X,Y=int(round(cx-ty*s)),int(round(cy+tx*s)); P.append(im[Y,X])
    c=np.median(P,0); o.append('%02x%02x%02x'%tuple(int(v) for v in c))
print(' '.join(o))
