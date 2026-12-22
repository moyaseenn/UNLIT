# boost.py file out x0 y0 x1 y1 zoom [gain] : enlarged with ruler, differences from the middle colour made stronger, to see where tones lie (looking only)
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
f,out=sys.argv[1:3]; x0,y0,x1,y1=map(int,sys.argv[3:7]); z=float(sys.argv[7]); g=float(sys.argv[8]) if len(sys.argv)>8 else 2
im=Image.open(f).convert('RGB').filter(ImageFilter.GaussianBlur(.8)).crop((x0,y0,x1,y1)); a=np.asarray(im).astype(float)
base=np.array([216,176,123.]); b=np.clip(base+(a-base)*g,0,255).astype(np.uint8)
o=Image.fromarray(b).resize((int((x1-x0)*z),int((y1-y0)*z)),Image.BICUBIC); d=ImageDraw.Draw(o)
for x in range((x0//20+1)*20,x1,20):
    d.line([((x-x0)*z,0),((x-x0)*z,o.height)],fill=(90,90,90),width=1); d.text(((x-x0)*z+2,1),str(x),fill=(0,0,255))
for y in range((y0//20+1)*20,y1,20):
    d.line([(0,(y-y0)*z),(o.width,(y-y0)*z)],fill=(90,90,90),width=1); d.text((1,(y-y0)*z+1),str(y),fill=(0,0,255))
o.save(out); print(o.size)
