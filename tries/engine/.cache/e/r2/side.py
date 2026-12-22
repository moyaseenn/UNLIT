# side.py <ref> <ours> <out> x0 y0 w h scale [x0 y0 w h ...]  : the same places of two pictures side by side, reference left
import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB'); b=Image.open(sys.argv[2]).convert('RGB'); out=sys.argv[3]; v=list(map(float,sys.argv[4:])); k=v.pop(0)
rows=[v[i:i+4] for i in range(0,len(v),4)]; W=int(max(r[2] for r in rows)*k); H=sum(int(r[3]*k)+6 for r in rows); s=Image.new('RGB',(W*2+8,H),(255,255,255)); y=0
for x0,y0,w,h in rows:
    box=(int(x0),int(y0),int(x0+w),int(y0+h)); z=(int(w*k),int(h*k)); s.paste(a.crop(box).resize(z,Image.LANCZOS),(0,y)); s.paste(b.crop(box).resize(z,Image.LANCZOS),(W+8,y)); y+=z[1]+6
s.save(out)
