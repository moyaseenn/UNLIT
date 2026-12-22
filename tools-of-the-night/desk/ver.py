# ver.py in out factor : cut a side by side in two, put hers above ours, bigger
import sys
from PIL import Image
a,b,f=sys.argv[1],sys.argv[2],float(sys.argv[3]); im=Image.open(a).convert('RGB'); w=(im.width-12)//2
h=im.crop((0,0,w,im.height)); o=im.crop((w+12,0,2*w+12,im.height)); W,H=round(w*f),round(im.height*f)
c=Image.new('RGB',(W,H*2+10),'white'); c.paste(h.resize((W,H),Image.LANCZOS),(0,0)); c.paste(o.resize((W,H),Image.LANCZOS),(0,H+10)); c.save(b); print(c.size)
