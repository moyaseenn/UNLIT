# a crop with strong local contrast, so that thin wires on the blue show: python3 wires.py out.png scale step file x0 y0 x1 y1
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np
out,sc,step,f,x0,y0,x1,y1=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:9])
im=Image.open(f).convert('L').crop((x0,y0,x1,y1)); a=np.asarray(im).astype(float)
b=np.asarray(im.filter(ImageFilter.GaussianBlur(6))).astype(float)
d=np.clip(128+(a-b)*7,0,255).astype('uint8'); g=Image.fromarray(d).resize(((x1-x0)*sc,(y1-y0)*sc),Image.LANCZOS).convert('RGB'); D=ImageDraw.Draw(g)
for x in range((x0//step+1)*step,x1,step): D.line([((x-x0)*sc,0),((x-x0)*sc,5)],fill=(255,0,0)); D.text(((x-x0)*sc+2,4),str(x),fill=(200,0,0))
for y in range((y0//step+1)*step,y1,step): D.line([(0,(y-y0)*sc),(5,(y-y0)*sc)],fill=(0,0,255)); D.text((6,(y-y0)*sc-5),str(y),fill=(0,0,200))
g.save(out); print(g.size)
