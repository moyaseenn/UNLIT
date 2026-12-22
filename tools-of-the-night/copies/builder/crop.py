# python3 -I .cache/crop.py <out.jpg> <scale> <file:x,y,w,h> ...   pieces of pictures under each other
import sys
from PIL import Image
out, k, *rest = sys.argv[1:]; k=float(k); parts=[]
for r in rest:
    f, box = r.rsplit(':',1); x,y,w,h=[int(v) for v in box.split(',')]
    im=Image.open(f).convert('RGB').crop((x,y,x+w,y+h)); parts.append(im.resize((round(w*k),round(h*k)),Image.LANCZOS))
W=max(p.width for p in parts); H=sum(p.height+6 for p in parts); s=Image.new('RGB',(W,H),(255,0,255)); y=0
for p in parts: s.paste(p,(0,y)); y+=p.height+6
s.save(out,quality=88)
