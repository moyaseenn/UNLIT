# pair.py p11 x y w h zoom out  : hers left, ours right, from the saved 3x pictures
import sys
from PIL import Image
S='/private/tmp/claude-501/s/257038339302/scratchpad/'; n,x,y,w,h,z,o=sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]
ims=[Image.open(S+n+c+'.png').convert('RGB') for c in 'LR']; k=ims[0].size[0]/1600
c=[i.crop((int(x*k),int(y*k),int((x+w)*k),int((y+h)*k))).resize((int(w*z),int(h*z)),Image.LANCZOS) for i in ims]
v=len(sys.argv)>8
if v: a=Image.new('RGB',(c[0].size[0],c[0].size[1]*2+8),'white'); a.paste(c[0],(0,0)); a.paste(c[1],(0,c[0].size[1]+8))
else: a=Image.new('RGB',(c[0].size[0]*2+8,c[0].size[1]),'white'); a.paste(c[0],(0,0)); a.paste(c[1],(c[0].size[0]+8,0))
a.save(S+o); print(a.size)
