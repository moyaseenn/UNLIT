# up.py in out factor : one picture bigger, for a close look
import sys
from PIL import Image
a,b,f=sys.argv[1],sys.argv[2],float(sys.argv[3]); im=Image.open(a).convert('RGB'); im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS).save(b)
