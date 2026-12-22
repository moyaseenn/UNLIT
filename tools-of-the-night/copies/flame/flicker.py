# flicker.py <folder> <first> <last> <out.png>  How much every pixel jumps from picture to picture, summed up: bright = it flickers there.
import sys, glob
import numpy as np
from PIL import Image
d,a,b,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
fs=sorted(glob.glob(d+'/f*.png')) or sorted(glob.glob(d+'/*.jpg')) or sorted(f for f in glob.glob(d+'/*.png') if f.split('/')[-1][0].isdigit())
fs=fs[a:b+1]
last=None; acc=None; top=[]
for f in fs:
    im=np.asarray(Image.open(f).convert('L').resize((1024,576),Image.BOX),dtype=np.float32)
    if last is not None:
        j=np.abs(im-last); acc=j if acc is None else acc+j
        top.append((float((j>14).mean()*100),f.split('/')[-1]))
    last=im
m=acc/(len(fs)-1)
print('pictures',len(fs),'mean jump',round(float(m.mean()),3))
print('most pixels jumping:',sorted(top,reverse=True)[:6])
Image.fromarray(np.clip(m*18,0,255).astype('uint8')).save(out)
