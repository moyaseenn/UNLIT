# python3 tools-mine/strip.py <out.png> <names,...> [zoom]     the strips in their full colours, as painted, one below the other
import sys, numpy as np
from PIL import Image
D='/Users/yaseenmo/Developer/unlit-try/paint-cloth/.cache/paint/'; out,names=sys.argv[1],sys.argv[2].split(','); z=float(sys.argv[3]) if len(sys.argv)>3 else 1.9
rows=[Image.fromarray(np.fromfile(D+n+'.rgba',np.uint8).reshape(256,1024,4)[...,:3]) for n in names]
rows=[r.resize((int(r.width*z),int(r.height*z)),Image.LANCZOS) for r in rows]; o=Image.new('RGB',(rows[0].width,sum(r.height+8 for r in rows)),'white'); y=0
for r in rows: o.paste(r,(0,y)); y+=r.height+8
o.save(out)
