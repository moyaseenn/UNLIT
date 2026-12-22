# reads single spots (5 x 5 dots, the middle value): python3 spot.py file name:x,y name:x,y ...
import sys, os
from PIL import Image
im=Image.open(os.path.expanduser(sys.argv[1])).convert('RGB')
for a in sys.argv[2:]:
    n,q=a.split(':'); x,y=map(int,q.split(',')); l=[im.getpixel((x+i,y+j)) for i in range(-2,3) for j in range(-2,3)]; m=[sorted(c[k] for c in l)[12] for k in range(3)]; print(f"{n:14s} {x:5d},{y:<5d} #{m[0]:02x}{m[1]:02x}{m[2]:02x}")
