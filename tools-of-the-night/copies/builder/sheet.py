import sys
from PIL import Image
out,cols,W,*fs=sys.argv[1:]
ims=[Image.open(f).convert('RGB') for f in fs]; W=int(W); c=int(cols); w,h=ims[0].size; H=int(h*W/w); r=(len(ims)+c-1)//c
s=Image.new('RGB',(W*c,H*r))
for i,im in enumerate(ims): s.paste(im.resize((W,H)),((i%c)*W,(i//c)*H))
s.save(out,quality=86)
