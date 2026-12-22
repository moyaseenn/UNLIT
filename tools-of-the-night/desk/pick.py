# pick.py file x,y[,r] … : the middle colour round each place
import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
out=[]
for q in sys.argv[2:]:
    n=[float(t) for t in q.split(',')]; x,y=int(round(n[0])),int(round(n[1])); r=int(n[2]) if len(n)>2 else 1
    c=np.median(a[y-r:y+r+1,x-r:x+r+1].reshape(-1,3),axis=0).astype(int); out.append(f"{q} {c[0]:02x}{c[1]:02x}{c[2]:02x}")
print('   '.join(out))
