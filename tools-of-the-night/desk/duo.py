# looking only: hers (picture 10, or any file) next to ours at a big zoom, optionally a third.  duo.py out x0 y0 x1 y1 zoom ours.png [more.png ...]
import sys
from PIL import Image, ImageDraw
out,x0,y0,x1,y1,z=sys.argv[1],*map(int,sys.argv[2:6]),float(sys.argv[6]); fs=['h10.png']+sys.argv[7:]
ims=[Image.open(f).convert('RGB').crop((x0,y0,x1,y1)).resize((int((x1-x0)*z),int((y1-y0)*z)),Image.LANCZOS) for f in fs]
W=sum(i.width for i in ims)+12*(len(ims)-1); o=Image.new('RGB',(W,ims[0].height),(255,0,255)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+12
o.save(out); print(o.size)
