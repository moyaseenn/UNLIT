# looking only: hers | ours | where ours is too light or too dark (soft difference, grey = the same, x2.5).  dif.py out x0 y0 x1 y1 zoom ours.png [hers.png] [sigma]
import sys, numpy as np, cv2
from PIL import Image
out,x0,y0,x1,y1,z=sys.argv[1],*map(int,sys.argv[2:6]),float(sys.argv[6]); ours=sys.argv[7]; hers=sys.argv[8] if len(sys.argv)>8 else 'h10.png'; sg=float(sys.argv[9]) if len(sys.argv)>9 else 2.5
a=np.asarray(Image.open(hers).convert('RGB')).astype(np.float32); b=np.asarray(Image.open(ours).convert('RGB')).astype(np.float32)
d=cv2.GaussianBlur(b,(0,0),sg)-cv2.GaussianBlur(a,(0,0),sg); m=np.clip(128+d*2.5,0,255)
c=lambda im:Image.fromarray(im[y0:y1,x0:x1].astype(np.uint8)).resize((int((x1-x0)*z),int((y1-y0)*z)),Image.LANCZOS)
P=[c(a),c(b),c(m)]; w,h=P[0].size
o=Image.new('RGB',(w*3+20,h),(255,0,255)) if w<h*1.5 else Image.new('RGB',(w,h*3+20),(255,0,255))
for i,p in enumerate(P): o.paste(p,(i*(w+10),0) if w<h*1.5 else (0,i*(h+10)))
o.save(out); e=np.abs(d[y0:y1,x0:x1]).mean(); print(o.size,'mean difference',round(float(e),1), 'signed', d[y0:y1,x0:x1].reshape(-1,3).mean(0).round(1))
