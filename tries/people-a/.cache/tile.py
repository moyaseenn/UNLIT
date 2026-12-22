# python3 .cache/tile.py out.png width cols a.png b.png …   puts pictures side by side
import sys
from PIL import Image
out,w,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[m.resize((w,round(m.height*w/m.width)),Image.LANCZOS) for m in ims]; rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]
s=Image.new('RGB',(w*cols,sum(max(m.height for m in r) for r in rows))); y=0
for r in rows:
    for i,m in enumerate(r): s.paste(m,(i*w,y))
    y+=max(m.height for m in r)
s.save(out); print(s.size)
