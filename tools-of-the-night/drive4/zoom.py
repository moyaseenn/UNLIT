# zoom.py in.jpg x y w h scale out(optional)
import sys
from PIL import Image
f,x,y,w,h,s=sys.argv[1:7]; x,y,w,h=map(int,(x,y,w,h)); s=float(s)
O='/Users/yaseenmo/Developer/unlit-try/shots/fresh-alone/'
im=Image.open(f if f.startswith('/') else O+f).convert('RGB').crop((x,y,x+w,y+h)); im=im.resize((int(w*s),int(h*s)),Image.LANCZOS)
out=(O+sys.argv[7]) if len(sys.argv)>7 else '/private/tmp/claude-501/s/257038339302/scratchpad/drive4/z.png'
im.save(out, quality=90); print(out, im.size)
