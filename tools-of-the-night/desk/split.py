import sys
from PIL import Image
S='/private/tmp/claude-501/s/257038339302/scratchpad/'
for n in sys.argv[1:]:
    a=Image.open(S+n+'.png'); w,h=a.size; a.crop((0,0,w//2-6,h)).save(S+n+'L.png'); a.crop((w//2+6,0,w,h)).save(S+n+'R.png'); a.resize((1960,int(h*1960/w)),Image.LANCZOS).save(S+n+'v.png')
