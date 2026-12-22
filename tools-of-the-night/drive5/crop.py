# crop.py out scale in1 WxH+X+Y in2 WxH+X+Y ...: pieces of pictures, big, under each other (or 'h' in front of out: next to each other)
import sys, os
from PIL import Image
B=os.path.expanduser('~/Developer/unlit-try/shots/fresh-two/')
a=sys.argv[1:]; side=False
if a[0]=='h': side=True; a=a[1:]
out,scale=a[0],float(a[1]); ims=[]
for i in range(2,len(a),2):
    f=a[i]; f=f if os.path.exists(B+f) else next(f+e for e in('.png','.jpg') if os.path.exists(B+f+e))
    im=Image.open(B+f).convert('RGB'); wh,x,y=a[i+1].split('+'); w,h=wh.split('x'); im=im.crop((int(x),int(y),int(x)+int(w),int(y)+int(h)))
    ims.append(im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS))
if side: S=Image.new('RGB',(sum(i.width+6 for i in ims),max(i.height for i in ims)),(30,30,30))
else: S=Image.new('RGB',(max(i.width for i in ims),sum(i.height+6 for i in ims)),(30,30,30))
p=0
for im in ims:
    S.paste(im,(p,0) if side else (0,p)); p+=(im.width if side else im.height)+6
S.save(B+out+'.jpg',quality=88); print(B+out+'.jpg',S.size)
