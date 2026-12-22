# python3 .cache/crop.py in.png out.png x y w h scale   (all in picture pixels)
import sys
from PIL import Image
a,b,x,y,w,h,s=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:8])
im=Image.open(a).convert('RGB').crop((int(x),int(y),int(x+w),int(y+h)))
im.resize((int(w*s),int(h*s)),Image.LANCZOS).save(b)
