# sheet.py out.png cols width files... : pictures in rows, each scaled to this width, with its number
import sys
from PIL import Image, ImageDraw
out,cols,w,files=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in files]; h=round(w*ims[0].height/ims[0].width); rows=-(-len(ims)//cols)
S=Image.new('RGB',(cols*(w+3),rows*(h+3)),'white'); d=ImageDraw.Draw(S)
for i,im in enumerate(ims):
    x,y=(i%cols)*(w+3),(i//cols)*(h+3); S.paste(im.resize((w,h),Image.LANCZOS),(x,y)); d.rectangle((x,y,x+22,y+13),fill='black'); d.text((x+3,y+1),str(i),fill='white')
S.save(out); print(S.size)
