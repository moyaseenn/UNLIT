# two pictures side by side with a word above each: pair.py out.png x0 y0 x1 y1 scale "word" a.png "word" b.png ...
import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; x0,y0,x1,y1=map(int,sys.argv[2:6]); s=float(sys.argv[6]); rest=sys.argv[7:]
f=ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc',26)
im=[(rest[i],Image.open(rest[i+1]).convert('RGB').crop((x0,y0,x1,y1))) for i in range(0,len(rest),2)]
w,h=int((x1-x0)*s),int((y1-y0)*s); W=Image.new('RGB',(len(im)*(w+12)-12,h+44),'white'); d=ImageDraw.Draw(W)
for i,(t,a) in enumerate(im): W.paste(a.resize((w,h),Image.LANCZOS) if s!=1 else a,(i*(w+12),44)); d.text((i*(w+12)+8,7),t,fill='black',font=f)
W.save(out); print(out,W.size)
