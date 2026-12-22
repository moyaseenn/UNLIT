# sheet.py rec out [fps=15] [cols=5] [width=400] [from=0] [to=1e9] [crop x,y,w,h]
# pictures of a recording one after the other, with the second written on each
import sys, os
from PIL import Image, ImageDraw, ImageFont
D='/private/tmp/claude-501/s/257038339302/scratchpad/drive4'
O='/Users/yaseenmo/Developer/unlit-try/shots/fresh-alone'
a=sys.argv[1:]+['']*8
rec,out=a[0],a[1]; fps=float(a[2] or 15); cols=int(a[3] or 5); w=int(a[4] or 400); t0=float(a[5] or 0); t1=float(a[6] or 1e9); crop=a[7]
d=f'{D}/rec/{rec}'; fs=sorted(os.listdir(d), key=lambda f: float(f[:-4].split('_')[1])); pick=[]; nxt=t0
for f in fs:
    t=float(f[:-4].split('_')[1])
    if t<t0 or t>t1: continue
    if t+1e-4>=nxt: pick.append((t,f)); nxt=max(nxt+1/fps, t+0.5/fps)
ims=[]
for t,f in pick:
    im=Image.open(f'{d}/{f}')
    if not crop: im.draft('RGB',(w,w))
    im=im.convert('RGB')
    if crop:
        x,y,cw,ch=map(int,crop.split(',')); im=im.crop((x,y,x+cw,y+ch))
    h=round(im.height*w/im.width); im=im.resize((w,h), Image.BILINEAR); ims.append((t,im))
h=ims[0][1].height; rows=-(-len(ims)//cols)
S=Image.new('RGB',(cols*(w+6)+6, rows*(h+22)+6),(34,34,34)); g=ImageDraw.Draw(S)
try: F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',14)
except Exception: F=None
for i,(t,im) in enumerate(ims):
    x=6+(i%cols)*(w+6); y=6+(i//cols)*(h+22); S.paste(im,(x,y)); g.text((x+4,y+h+2),'%.2f'%t,fill=(255,255,255),font=F)
S.save(f'{O}/{out}.jpg',quality=86); print(len(ims),'pictures',S.size,'->',f'{O}/{out}.jpg')
