# python3 gold.py <folder> <prefix> [x0 x1 y0]   golden dots in the water, picture by picture, and how many columns of 40 dots have some (a road is there or it isn't)
import sys,glob
from PIL import Image
import numpy as np
d,pre=sys.argv[1:3]; x0,x1,y0=(list(map(int,sys.argv[3:6]))+[300,1600,720][len(sys.argv)-3:]) if len(sys.argv)>3 else (300,1600,720)
out=[]
for f in sorted(glob.glob(f'{d}/{pre}-0*.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(int)[y0:,x0:x1]; r,g,b=a[...,0],a[...,1],a[...,2]
    m=(r>190)&(g>110)&(g<215)&(b<125)&(r-b>90); c=[m[:,i:i+40].sum() for i in range(0,m.shape[1]-39,40)]
    out.append((int(m.sum()),sum(v>12 for v in c)))
print(pre,'gold dots / columns with gold:',' '.join(f'{a}/{b}' for a,b in out))
