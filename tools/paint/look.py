# python3 tools/paint/look.py <out.png> <names,...> [zoom] [x0] [wide]   full colour above, rebuilt from the masks below
import sys, numpy as np
from PIL import Image
D='/Users/yaseenmo/Developer/unlit-try/engine/.cache/paint/'
P={ # dark, main, light, wear, line, cool   (srgb)
 'wood':('#442216','#80503a','#c07a52','#c8743a','#24130c','#928690'),
 'pine':('#115247','#2f9d88','#a4dcc0','#d8682a','#15110d','#7fb7c4'),
 'rock':('#393739','#77716a','#b3ab9b','#8a6a45','#1b1818','#74768e'),
 'clay':('#4f1e20','#a8432f','#e88e5c','#b9824f','#170d0f','#9a5a66'),
 'lime':('#7a6250','#c9ac84','#f4e2c0','#b2603c','#2b1d1a','#a79aa0'),
 'iron':('#15141c','#4d4a5a','#b0a8c6','#a65328','#0f0d14','#6d7ba6'),
 'hemp':('#4c301e','#8a6f4c','#d6c69a','#8a6f4c','#1a110c','#8a6f4c'),
 'linen':('#655a50','#b8a890','#f0e5ce','#b8a890','#2a201c','#9a94a4')}
M={'plank':'wood','post':'wood','board':'pine','stone':'rock','blocks':'rock','cobble':'rock','tile':'clay','plaster':'lime','brick':'lime','metal':'iron','skin':'iron','rope':'hemp','cloth':'linen','weave':'linen','endWood':'wood','endPaint':'pine','endStone':'rock','endMetal':'iron','endCloth':'linen','edge':'pine','marks':'lime','foot':'lime'}
def hx(s): return np.array([int(s[i:i+2],16)/255 for i in (1,3,5)],np.float32)
def build(name, m):
    d,a,l,w,k,c=[hx(x) for x in P[M[name]]]; t=m[...,0:1]; o=np.where(t<.5, d+(a-d)*t*2, a+(l-a)*(t*2-1))
    lum=.55+.9*t  # the cool tint keeps the tone
    o=o+(c*lum-o)*m[...,3:4]*.8; o=o+(w*(.6+.8*t)-o)*m[...,2:3]; o=o+(k-o)*m[...,1:2]; return o
def load(name):
    m=np.fromfile(D+name+'.mask',np.uint8).reshape(256,1024,4).astype(np.float32)/255; c=np.fromfile(D+name+'.rgba',np.uint8).reshape(256,1024,4).astype(np.float32)/255; return m,c
if __name__=='__main__':
    out,names=sys.argv[1],sys.argv[2].split(','); z=int(sys.argv[3]) if len(sys.argv)>3 else 1; x0=int(sys.argv[4]) if len(sys.argv)>4 else 0; w=int(sys.argv[5]) if len(sys.argv)>5 else 1024//z
    rows=[]
    for n in names:
        m,c=load(n); a=c[...,:3]*c[...,3:4]+hx(P[M[n]][1])*(1-c[...,3:4]); b=build(n,m)
        for q in (a,b):
            im=Image.fromarray((np.clip(q[:, x0:x0+w],0,1)*255).astype(np.uint8)); rows.append(im.resize((im.width*z,im.height*z),Image.LANCZOS) if z>1 else im)
    H=sum(r.height+6 for r in rows); o=Image.new('RGB',(rows[0].width,H),(30,30,50)); y=0
    for r in rows: o.paste(r,(0,y)); y+=r.height+6
    o.save(out); print(out,o.size)
