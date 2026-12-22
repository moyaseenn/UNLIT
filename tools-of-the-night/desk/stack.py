# stack.py out x0 y0 x1 y1 zoom ours.png [...] : hers above, ours below, for wide pieces
import sys
from PIL import Image
out=sys.argv[1]; b=[int(v) for v in sys.argv[2:6]]; z=float(sys.argv[6]); W=int((b[2]-b[0])*z); H=int((b[3]-b[1])*z)
ims=[Image.open(f).convert('RGB').crop(tuple(b)).resize((W,H),Image.LANCZOS) for f in ['h10.png']+sys.argv[7:]]
c=Image.new('RGB',(W,H*len(ims)+8*(len(ims)-1)),(255,0,255))
for i,m in enumerate(ims): c.paste(m,(0,i*(H+8)))
c.save(out); print(c.size)
