import numpy as np
def lin(h): c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(l): l=np.clip(l,0,1); c=np.where(l<=.0031308,l*12.92,1.055*l**(1/2.4)-.055); return ''.join('%02x'%int(round(x*255)) for x in c)
L=np.array([2.03,1.83,1.40]); base=np.array([.11,.095,.11]); left=np.array([.20,.13,.10])
for n,p in dict(turquoise='00b9b9',red='f0202a',plaster='d4a56e',wood='6e3b20',plank_side='784b23',rock='6c6c6c',stone='4d4943',iron='4a4552',ink='060505').items():
    row=[srgb(lin(p)*(L*a+base+left*lf)) for a,lf in ((.95,0),(.78,0),(.4,.3),(0,0),(0,.8))]
    print('%-11s %s  straight at the lamp %s  faces us %s  turned away %s  shadow %s  shadow, left side %s'%(n,p,*row))
print('factors facing us', L*.78+base)
