# rule.py picture x0 y0 x1 y1 zoom step out   (saved 3x pictures p10L/p10R/p11L …, places in 1600 px)
import sys
from PIL import Image, ImageDraw, ImageFont
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
n,x0,y0,x1,y1,z,step,o=sys.argv[1],*map(int,sys.argv[2:8]),sys.argv[8]
a=Image.open(S+n+'.png').convert('RGB'); k=a.size[0]/1600; c=a.crop((int(x0*k),int(y0*k),int(x1*k),int(y1*k))).resize(((x1-x0)*z,(y1-y0)*z),Image.LANCZOS); d=ImageDraw.Draw(c); f=ImageFont.load_default(13)
for x in range((x0//step+1)*step,x1,step): d.line([((x-x0)*z,0),((x-x0)*z,c.size[1])],fill=(255,255,255) if x%50 else (255,255,0),width=1); d.text(((x-x0)*z+2,1),str(x),fill=(255,255,0),font=f)
for y in range((y0//step+1)*step,y1,step): d.line([(0,(y-y0)*z),(c.size[0],(y-y0)*z)],fill=(255,255,255) if y%50 else (255,255,0),width=1); d.text((1,(y-y0)*z+1),str(y),fill=(255,255,0),font=f)
c.save(S+o); print(o,c.size)
