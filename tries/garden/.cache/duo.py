# hers and ours at the same places of one full side by side: python3 duo.py full.png x,y ...
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); W=1184
def s(x,y):
    p=[im.getpixel((x+i,y+j)) for i in(-1,0,1) for j in(-1,0,1)]; return tuple(sum(q[k] for q in p)//9 for k in range(3))
for a in sys.argv[2:]:
    n=''; 
    if ':' in a: n,a=a.split(':')
    x,y=map(int,a.split(',')); h=s(x,y); o=s(W+x,y); print(f"{n:10s} {x:5d},{y:<4d} hers #%02x%02x%02x  ours #%02x%02x%02x   lightness %3d %3d"%(h+o+(sum(h)//3,sum(o)//3)))
