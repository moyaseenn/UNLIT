# shrink.py out.png width columns files... : small pictures side by side, quicker than magick on a busy Mac
import sys
from PIL import Image, ImageDraw
out,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]; ims=[]
for f in fs:
    im=Image.open(f).convert('RGB'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS); ImageDraw.Draw(im).text((4,2),f.split('/')[-1].rsplit('.',1)[0],fill=(255,255,255)); ims.append(im)
h=max(i.height for i in ims); r=-(-len(ims)//c); s=Image.new('RGB',(c*(w+4),r*(h+4)),'white')
for n,im in enumerate(ims): s.paste(im,((n%c)*(w+4),(n//c)*(h+4)))
s.save(out); print(s.size)
