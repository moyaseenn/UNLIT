import sys
from PIL import Image
# up2.py src x0 y0 x1 y1 k out  -> hers above ours
s,x0,y0,x1,y1,k,o=sys.argv[1],*map(int,sys.argv[2:7]),sys.argv[7]
im=Image.open(s).convert('RGB'); off=1612 if im.width>3000 else 1184
a=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*k,(y1-y0)*k),Image.LANCZOS); c=im.crop((x0+off,y0,x1+off,y1)).resize(a.size,Image.LANCZOS)
if a.width>a.height*1.3: w=Image.new('RGB',(a.width,a.height*2+8),(255,0,255)); w.paste(a,(0,0)); w.paste(c,(0,a.height+8))
else: w=Image.new('RGB',(a.width*2+8,a.height),(255,0,255)); w.paste(a,(0,0)); w.paste(c,(a.width+8,0))
w.save(o)
