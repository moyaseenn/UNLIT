from PIL import Image
import numpy as np
im=np.array(Image.open('f-14.png').convert('RGB')).astype(int)
def med(x0,y0,x1,y1,ours):
    dx=1612 if ours else 0; a=im[y0:y1,x0+dx:x1+dx].reshape(-1,3); lum=a@[.3,.59,.11]; g=(a[:,0]>a[:,1]+8)&(lum>45); a=a[g]
    return '%02x%02x%02x'%tuple(np.median(a,axis=0).astype(int)) if len(a)>20 else '-', len(a)
for n,b in (('stone right of pole',(508,1000,530,1030)),('stone left of pole',(458,995,484,1012)),('whole',(440,990,535,1045))): print(n,'hers',med(*b,0),'ours',med(*b,1))
