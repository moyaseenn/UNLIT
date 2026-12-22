# lays our picture half over one of hers, only to check a shape: python3 over.py out.png scale ours hers x0 y0 x1 y1 [a]
import sys
from PIL import Image
out,k,a,b=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4]; box=tuple(map(int,sys.argv[5:9])); t=float(sys.argv[9]) if len(sys.argv)>9 else .5
A=Image.open(a).convert('RGB').crop(box); B=Image.open(b).convert('RGB').crop(box); C=Image.blend(A,B,t); W,H=round(A.width*k),round(A.height*k)
o=Image.new('RGB',(W*2+8,H),(255,255,255)); o.paste(C.resize((W,H),Image.LANCZOS),(0,0)); o.paste(B.resize((W,H),Image.LANCZOS),(W+8,0)); o.save(out); print(o.size)
