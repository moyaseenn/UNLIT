# python3 sheet.py <out.png> <cols> <cell width> <x0,y0,x1,y1 crop in 0..1> <pictures…>
import sys
from PIL import Image
out, cols, w, crop, pics = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), [float(v) for v in sys.argv[4].split(',')], sys.argv[5:]
ims = []
for p in pics:
    im = Image.open(p).convert('RGB'); W, H = im.size; im = im.crop((int(W*crop[0]), int(H*crop[1]), int(W*crop[2]), int(H*crop[3]))); ims.append(im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS))
h = ims[0].size[1]; S = Image.new('RGB', (w*cols, h*((len(ims)+cols-1)//cols)))
for i, im in enumerate(ims): S.paste(im, (i % cols * w, i // cols * h))
S.save(out); print(S.size)
