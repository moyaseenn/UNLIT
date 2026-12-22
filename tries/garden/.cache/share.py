# how much of a patch is black / dark green / mid green / bright green / other: hers against ours, from a full side by side: python3 share.py full.png x0 y0 x1 y1 …
import sys
from PIL import Image
import numpy as np
im=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255
a=list(map(int,sys.argv[2:]))
for i in range(0,len(a),4):
    x0,y0,x1,y1=a[i:i+4]; out=[]
    for off in (0,1184):
        c=im[y0:y1,x0+off:x1+off].reshape(-1,3); m=c.max(1); g=(c[:,1]>c[:,0]*1.12)&(c[:,1]>c[:,2]*1.5); bl=m<.12
        out.append([bl.mean(), (~bl&g&(c[:,1]<.36)).mean(), (~bl&g&(c[:,1]>=.36)&(c[:,1]<.5)).mean(), (~bl&g&(c[:,1]>=.5)).mean(), (~bl&~g).mean()])
    print(a[i:i+4],'black dark mid bright other'); print('   hers',' '.join(f'{v*100:5.1f}' for v in out[0])); print('   ours',' '.join(f'{v*100:5.1f}' for v in out[1]))
