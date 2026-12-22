# looks closely: python3 crop.py out.png scale file x0 y0 x1 y1 [file x0 y0 x1 y1 ...]   puts crops next to each other, zoomed
import sys
from PIL import Image
out, k = sys.argv[1], float(sys.argv[2]); a = sys.argv[3:]; ims = []
for i in range(0, len(a), 5):
    im = Image.open(a[i]).convert('RGB'); x0, y0, x1, y1 = map(int, a[i+1:i+5]); im = im.crop((x0, y0, x1, y1)); ims.append(im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS))
W = sum(i.width for i in ims) + 10*(len(ims)-1); H = max(i.height for i in ims); o = Image.new('RGB', (W, H), (255, 255, 255)); x = 0
for i in ims: o.paste(i, (x, 0)); x += i.width + 10
o.save(out); print(o.size)
