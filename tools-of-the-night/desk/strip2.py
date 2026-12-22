# strip2.py out.png crop(w,h,x,y as parts) cols files... : a sheet of pictures
import sys
from PIL import Image
out,crop,cols=sys.argv[1],[float(x) for x in sys.argv[2].split(',')],int(sys.argv[3]); fs=sys.argv[4:]
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB'); W,H=im.size; x,y,w,h=crop; ims.append(im.crop((int(x*W),int(y*H),int((x+w)*W),int((y+h)*H))))
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols; s=Image.new('RGB',(cols*(w+4),rows*(h+4)),(255,255,255))
for i,im in enumerate(ims): s.paste(im,((i%cols)*(w+4),(i//cols)*(h+4)))
s.save(out); print(s.size)
