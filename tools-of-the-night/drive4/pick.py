# pick.py rec out x,y,w,h cols scale t1 t2 t3 ... : the pictures nearest to these seconds, cropped, side by side
import sys, os
from PIL import Image, ImageDraw, ImageFont
D='/private/tmp/claude-501/s/257038339302/scratchpad/drive4'; O='/Users/yaseenmo/Developer/unlit-try/shots/fresh-alone'
rec,out,crop,cols,sc=sys.argv[1:6]; ts=[float(t) for t in sys.argv[6:]]; x,y,w,h=map(int,crop.split(',')); cols=int(cols); sc=float(sc)
fs=sorted(os.listdir(f'{D}/rec/{rec}'), key=lambda f: float(f[:-4].split('_')[1])); tt=[float(f[:-4].split('_')[1]) for f in fs]
ims=[]
for t in ts:
    i=min(range(len(tt)), key=lambda i: abs(tt[i]-t)); im=Image.open(f'{D}/rec/{rec}/{fs[i]}').convert('RGB').crop((x,y,x+w,y+h)); ims.append((tt[i], im.resize((int(w*sc),int(h*sc)),Image.LANCZOS)))
W,H=ims[0][1].size; rows=-(-len(ims)//cols); S=Image.new('RGB',(cols*(W+6)+6,rows*(H+22)+6),(34,34,34)); g=ImageDraw.Draw(S); F=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',14)
for k,(t,im) in enumerate(ims):
    X=6+(k%cols)*(W+6); Y=6+(k//cols)*(H+22); S.paste(im,(X,Y)); g.text((X+4,Y+H+2),'%.3f'%t,fill=(255,255,255),font=F)
S.save(f'{O}/{out}.jpg',quality=88); print(S.size, f'{O}/{out}.jpg')
