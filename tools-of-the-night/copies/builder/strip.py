# python3 -I .cache/strip.py <folder of a roll> <out.jpg> <cols> <width of one> [x0,y0,x1,y1] [first] [last] [step]: puts the pictures of a roll on one sheet, with their number, and says where a picture jumps
import sys, os
from PIL import Image, ImageDraw, ImageChops, ImageStat
d,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
box=[int(v) for v in sys.argv[5].split(',')] if len(sys.argv)>5 and sys.argv[5]!='-' else None
fs=sorted(f for f in os.listdir(d) if f.endswith('.jpg')); a,b,s=(int(sys.argv[k]) if len(sys.argv)>k else v for k,v in ((6,0),(7,10**6),(8,1)))
ims=[]; prev=None; diffs=[]
for i,f in enumerate(fs):
    im=Image.open(f'{d}/{f}').convert('RGB'); im=im.crop(box) if box else im
    small=im.resize((160,round(160*im.height/im.width)),Image.BILINEAR)
    if prev is not None: diffs.append((sum(ImageStat.Stat(ImageChops.difference(small,prev)).mean)/3,i))
    prev=small
    if a<=i<=b and (i-a)%s==0: ims.append((i,im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)))
h=ims[0][1].height; W=Image.new('RGB',(cols*w,-(-len(ims)//cols)*h)); dr=ImageDraw.Draw(W)
for k,(i,im) in enumerate(ims): x,y=(k%cols)*w,(k//cols)*h; W.paste(im,(x,y)); dr.rectangle((x,y,x+30,y+12),fill=(0,0,0)); dr.text((x+3,y+1),str(i),fill=(255,255,0))
W.save(out,quality=84); m=sum(v for v,_ in diffs)/max(1,len(diffs)); print(len(fs),'pictures',W.size,'mean change %.2f'%m,'biggest:',' '.join(f'{i}:{v:.1f}' for v,i in sorted(diffs,reverse=True)[:8]))
