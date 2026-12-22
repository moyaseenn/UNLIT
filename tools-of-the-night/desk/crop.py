# looking only: enlarge a part of any picture. crop.py in out x0 y0 x1 y1 zoom
import sys
from PIL import Image
f,o,x0,y0,x1,y1,z=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]),float(sys.argv[7])
im=Image.open(f).convert('RGB').crop((x0,y0,x1,y1)); im.resize((int(im.width*z),int(im.height*z)),Image.LANCZOS).save(o)
