# crop.py <in> <out> x y w h [zoom]
import sys
from PIL import Image
a=sys.argv; x,y,w,h=map(int,a[3:7]); z=float(a[7]) if len(a)>7 else 1
im=Image.open(a[1]).convert('RGB').crop((x,y,x+w,y+h)); im=im.resize((int(w*z),int(h*z)),Image.LANCZOS) if z!=1 else im; im.save(a[2])
