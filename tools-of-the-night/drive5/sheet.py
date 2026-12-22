# sheet.py out folder [fps] [from_ms] [to_ms] [cols] [width] [crop WxH+X+Y]: pictures of a film side by side, each with its time
import sys, os
from PIL import Image, ImageDraw, ImageFont
B=os.path.expanduser('~/Developer/unlit-try/shots/fresh-two/')
out, folder = sys.argv[1], sys.argv[2]
fps=float(sys.argv[3]) if len(sys.argv)>3 else 15
a=int(sys.argv[4]) if len(sys.argv)>4 else 0
b=int(sys.argv[5]) if len(sys.argv)>5 else 10**9
cols=int(sys.argv[6]) if len(sys.argv)>6 else 4
width=int(sys.argv[7]) if len(sys.argv)>7 else 480
crop=sys.argv[8] if len(sys.argv)>8 else None
fs=sorted(f for f in os.listdir(B+'film/'+folder) if f.endswith('.jpg') and '-' not in f)
ts=[int(f[:-4]) for f in fs]
pick=[]; nxt=a
for t,f in zip(ts,fs):
    if t<a or t>b: continue
    if t>=nxt-2: pick.append((t,f)); nxt=max(nxt+1000/fps, t+1000/fps*0.5)
ims=[]
font=ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc',18)
for t,f in pick:
    im=Image.open(B+'film/'+folder+'/'+f).convert('RGB')
    if crop:
        wh,x,y=crop.split('+'); w,h=wh.split('x'); im=im.crop((int(x),int(y),int(x)+int(w),int(y)+int(h)))
    im=im.resize((width, round(im.height*width/im.width)), Image.LANCZOS)
    d=ImageDraw.Draw(im); d.rectangle((0,0,92,22),fill=(0,0,0)); d.text((4,2),f'{t/1000:.2f}s',fill=(255,255,120),font=font)
    ims.append(im)
if not ims: print('nothing in that time'); sys.exit()
h=ims[0].height; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*(width+4),rows*(h+4)),(30,30,30))
for i,im in enumerate(ims): S.paste(im,((i%cols)*(width+4),(i//cols)*(h+4)))
S.save(B+out+'.jpg',quality=86); print(B+out+'.jpg',S.size,len(ims),'pictures')
