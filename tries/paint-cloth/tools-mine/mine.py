# python3 tools-mine/mine.py <dir with keys.png and top.png> <out.png>     my own things, large: rope, pad, both cushions, armchair, doily
import sys
from PIL import Image
D,out=sys.argv[1:3]; K=Image.open(D+'/keys.png').convert('RGB'); T=Image.open(D+'/top.png').convert('RGB')
def c(I,x,y,w,h,z): return I.crop((x,y,x+w,y+h)).resize((int(w*z),int(h*z)),Image.LANCZOS)
s=Image.new('RGB',(2000,1690),'white')
s.paste(c(K,20,300,240,720,1.7),(0,0)); s.paste(c(T,420,0,760,170,2.05),(420,0)); s.paste(c(T,150,560,280,450,1.8),(420,360)); s.paste(c(T,1330,840,270,440,1.84),(935,360)); s.paste(c(T,410,270,340,300,1.6),(1442,360)); s.paste(c(T,270,530,1050,240,1.88),(0,1235))
s.save(out)
