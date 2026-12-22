# hers above, ours below, from a full side-by-side picture: python3 stack.py in.png out.png x0 y0 x1 y1 scale
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); x0,y0,x1,y1=map(int,sys.argv[3:7]); k=float(sys.argv[7]); W=1172; G=im.width-2*W
a=im.crop((x0,y0,x1,y1)); b=im.crop((x0+W+G,y0,x1+W+G,y1)); w,h=round((x1-x0)*k),round((y1-y0)*k)
o=Image.new('RGB',(w,h*2+8),'white'); o.paste(a.resize((w,h),Image.LANCZOS),(0,0)); o.paste(b.resize((w,h),Image.LANCZOS),(0,h+8)); o.save(sys.argv[2]); print(o.size)
